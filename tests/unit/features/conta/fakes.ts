/**
 * In-memory doubles for the `conta` ports. They exist so every use case can be tested in
 * a millisecond, and so the cascade the database performs has a witness: deleting a user
 * here deletes their sessions and their progress, exactly like the foreign keys do.
 */

import type {
  CreateSessionInput,
  CreateUserInput,
  PasswordHasher,
  ProgressRepository,
  SaveProgressInput,
  SessionRepository,
  StoredSession,
  UserRepository
} from '$features/conta/application/ports';
import type { ProgressRecord } from '$features/conta/domain/progress';
import type { User, UserWithPassword } from '$features/conta/domain/user';

type SessionRow = StoredSession & { tokenHash: string };
type ProgressRow = ProgressRecord & { userId: string };

export type Store = {
  users: Map<string, UserWithPassword>;
  sessions: Map<string, SessionRow>;
  progress: Map<string, ProgressRow>;
};

export function emptyStore(): Store {
  return { users: new Map(), sessions: new Map(), progress: new Map() };
}

export class MemoryUserRepository implements UserRepository {
  private nextId = 1;

  constructor(private readonly store: Store) {}

  async create(input: CreateUserInput): Promise<User | null> {
    for (const user of this.store.users.values()) {
      if (user.email === input.email) return null;
    }

    const user: UserWithPassword = {
      id: `user-${this.nextId++}`,
      email: input.email,
      displayName: input.displayName,
      locale: 'pt-BR',
      createdAt: new Date('2026-12-12T12:00:00Z'),
      passwordHash: input.passwordHash
    };

    this.store.users.set(user.id, user);
    return strip(user);
  }

  async findByEmail(email: string): Promise<UserWithPassword | null> {
    for (const user of this.store.users.values()) {
      if (user.email === email) return { ...user };
    }
    return null;
  }

  async findById(id: string): Promise<User | null> {
    const user = this.store.users.get(id);
    return user ? strip(user) : null;
  }

  /** `on delete cascade`, modelled: the owner goes and everything keyed to it goes. */
  async deleteById(id: string): Promise<void> {
    this.store.users.delete(id);
    for (const [key, session] of this.store.sessions) {
      if (session.userId === id) this.store.sessions.delete(key);
    }
    for (const [key, row] of this.store.progress) {
      if (row.userId === id) this.store.progress.delete(key);
    }
  }
}

export class MemorySessionRepository implements SessionRepository {
  constructor(private readonly store: Store) {}

  async create(input: CreateSessionInput): Promise<void> {
    this.store.sessions.set(input.tokenHash, {
      userId: input.userId,
      expiresAt: input.expiresAt,
      tokenHash: input.tokenHash
    });
  }

  async findByTokenHash(tokenHash: string): Promise<StoredSession | null> {
    const row = this.store.sessions.get(tokenHash);
    if (!row) return null;
    return { userId: row.userId, expiresAt: row.expiresAt };
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    this.store.sessions.delete(tokenHash);
  }

  async deleteExpired(now: Date): Promise<void> {
    for (const [key, row] of this.store.sessions) {
      if (row.expiresAt.getTime() <= now.getTime()) this.store.sessions.delete(key);
    }
  }
}

export class MemoryProgressRepository implements ProgressRepository {
  constructor(
    private readonly store: Store,
    private readonly now: () => Date = () => new Date('2026-12-12T12:00:00Z')
  ) {}

  async save(input: SaveProgressInput): Promise<ProgressRecord> {
    const key = `${input.userId}:${input.kind}:${input.ref}`;
    const existing = this.store.progress.get(key);
    const row: ProgressRow = {
      userId: input.userId,
      kind: input.kind,
      ref: input.ref,
      payload: input.payload,
      // First write keeps its timestamp; an upsert moves it forward.
      updatedAt: existing?.updatedAt ?? this.now()
    };
    this.store.progress.set(key, row);
    return { kind: row.kind, ref: row.ref, payload: row.payload, updatedAt: row.updatedAt };
  }

  async listByUser(userId: string): Promise<ProgressRecord[]> {
    return [...this.store.progress.values()]
      .filter((row) => row.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .map((row) => ({
        kind: row.kind,
        ref: row.ref,
        payload: row.payload,
        updatedAt: row.updatedAt
      }));
  }
}

/**
 * A hasher that is deliberately not cryptographic: the tests care about who called it and
 * with what, not about scrypt. `ScryptPasswordHasher` has its own test.
 */
export class RecordingHasher implements PasswordHasher {
  readonly hashed: string[] = [];
  readonly verified: { password: string; stored: string }[] = [];

  async hash(password: string): Promise<string> {
    this.hashed.push(password);
    return `memory$${Buffer.from(password, 'utf8').toString('base64')}`;
  }

  async verify(password: string, stored: string): Promise<boolean> {
    this.verified.push({ password, stored });
    return stored === `memory$${Buffer.from(password, 'utf8').toString('base64')}`;
  }
}

function strip(user: UserWithPassword): User {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    locale: user.locale,
    createdAt: user.createdAt
  };
}
