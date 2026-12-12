/**
 * Ports — the interfaces the domain needs and the infrastructure satisfies.
 *
 * Nothing here knows about SQL, HTTP, SvelteKit or `RequestEvent`. That is what makes
 * every use case testable with an object literal instead of a database.
 */

import type { ProgressKind, ProgressRecord } from '../domain/progress';
import type { User, UserWithPassword } from '../domain/user';

export type CreateUserInput = {
  email: string;
  passwordHash: string;
  displayName: string | null;
};

export interface UserRepository {
  /**
   * `null` when the e-mail is already taken — the unique index decides, not a prior
   * `findByEmail`, so two simultaneous sign-ups cannot both win.
   */
  create(input: CreateUserInput): Promise<User | null>;
  findByEmail(email: string): Promise<UserWithPassword | null>;
  findById(id: string): Promise<User | null>;
  /** Deleting the person cascades settings, progress and sessions in the database. */
  deleteById(id: string): Promise<void>;
}

export type CreateSessionInput = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

export type StoredSession = {
  userId: string;
  expiresAt: Date;
};

export interface SessionRepository {
  create(input: CreateSessionInput): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<StoredSession | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
  /** Housekeeping: an expired row is a row nobody will ever read again. */
  deleteExpired(now: Date): Promise<void>;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  /** Must compare in constant time and never throw on a malformed stored value. */
  verify(password: string, stored: string): Promise<boolean>;
}

export type SaveProgressInput = {
  userId: string;
  kind: ProgressKind;
  ref: string;
  payload: Record<string, unknown>;
};

export interface ProgressRepository {
  /** Upsert on `(user_id, kind, ref)`: the same station twice is one row, not two. */
  save(input: SaveProgressInput): Promise<ProgressRecord>;
  listByUser(userId: string): Promise<ProgressRecord[]>;
}
