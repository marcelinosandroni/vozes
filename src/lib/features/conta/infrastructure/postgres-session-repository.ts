/**
 * `sessions` as a SessionRepository. The token never reaches this table: the caller
 * hashes it first, and the lookup is by hash.
 */

import type { CreateSessionInput, SessionRepository, StoredSession } from '../application/ports';
import { db } from './db';

type Row = {
  user_id: string;
  expires_at: Date;
};

export class PostgresSessionRepository implements SessionRepository {
  async create(input: CreateSessionInput): Promise<void> {
    await db()`
      insert into sessions (user_id, token_hash, expires_at)
      values (${input.userId}::uuid, ${input.tokenHash}, ${input.expiresAt})
    `;
  }

  async findByTokenHash(tokenHash: string): Promise<StoredSession | null> {
    const rows = await db()<Row[]>`
      select user_id, expires_at
      from sessions
      where token_hash = ${tokenHash}
      limit 1
    `;

    const row = rows[0];
    if (!row) return null;
    return { userId: row.user_id, expiresAt: new Date(row.expires_at) };
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await db()`delete from sessions where token_hash = ${tokenHash}`;
  }

  async deleteExpired(now: Date): Promise<void> {
    await db()`delete from sessions where expires_at <= ${now}`;
  }
}
