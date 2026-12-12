/**
 * `progress` as a ProgressRepository. One row per `(user, kind, ref)` — the path writes
 * the same ref every day and the table keeps the latest, which is what a person means
 * by "where I stopped".
 */

import type { ProgressRepository, SaveProgressInput } from '../application/ports';
import type { JSONValue } from 'postgres';
import { readPayload, type ProgressKind, type ProgressRecord } from '../domain/progress';
import { db } from './db';

type Row = {
  kind: ProgressKind;
  ref: string;
  payload: unknown;
  updated_at: Date;
};

function toRecord(row: Row): ProgressRecord {
  return {
    kind: row.kind,
    ref: row.ref,
    payload: readPayload(row.payload),
    updatedAt: new Date(row.updated_at)
  };
}

export class PostgresProgressRepository implements ProgressRepository {
  async save(input: SaveProgressInput): Promise<ProgressRecord> {
    const rows = await db()<Row[]>`
      insert into progress (user_id, kind, ref, payload, updated_at)
      values (${input.userId}::uuid, ${input.kind}, ${input.ref}, ${db().json(input.payload as JSONValue)}, now())
      on conflict (user_id, kind, ref)
      do update set payload = excluded.payload, updated_at = now()
      returning kind, ref, payload, updated_at
    `;

    const row = rows[0];
    if (!row) throw new Error('progress row was not written');
    return toRecord(row);
  }

  async listByUser(userId: string): Promise<ProgressRecord[]> {
    const rows = await db()<Row[]>`
      select kind, ref, payload, updated_at
      from progress
      where user_id = ${userId}::uuid
      order by updated_at desc
    `;

    return rows.map(toRecord);
  }
}
