/**
 * `profiles` as a UserRepository. Every value is a parameter; nothing here builds SQL
 * from input.
 */

import type { CreateUserInput, UserRepository } from '../application/ports';
import type { User, UserWithPassword } from '../domain/user';
import { db } from './db';

type Row = {
  id: string;
  email: string | null;
  display_name: string | null;
  locale: string;
  created_at: Date;
  password_hash: string | null;
};

/** `profiles.email` is nullable (a profile can exist before an account); an account has one. */
function toUser(row: Row): User | null {
  if (row.email === null) return null;
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    locale: row.locale,
    createdAt: new Date(row.created_at)
  };
}

export class PostgresUserRepository implements UserRepository {
  async create(input: CreateUserInput): Promise<User | null> {
    const rows = await db()<Row[]>`
      insert into profiles (email, display_name, password_hash)
      values (${input.email}, ${input.displayName}, ${input.passwordHash})
      on conflict (email) do nothing
      returning id, email, display_name, locale, created_at, password_hash
    `;

    // No row means the unique index rejected the e-mail — a duplicate, not an error.
    const row = rows[0];
    return row ? toUser(row) : null;
  }

  async findByEmail(email: string): Promise<UserWithPassword | null> {
    const rows = await db()<Row[]>`
      select id, email, display_name, locale, created_at, password_hash
      from profiles
      where email = ${email}
      limit 1
    `;

    const row = rows[0];
    const user = row ? toUser(row) : null;
    if (user === null || row.password_hash === null) return null;
    return { ...user, passwordHash: row.password_hash };
  }

  async findById(id: string): Promise<User | null> {
    const rows = await db()<Row[]>`
      select id, email, display_name, locale, created_at, password_hash
      from profiles
      where id = ${id}::uuid
      limit 1
    `;

    const row = rows[0];
    return row ? toUser(row) : null;
  }

  async deleteById(id: string): Promise<void> {
    await db()`delete from profiles where id = ${id}::uuid`;
  }
}
