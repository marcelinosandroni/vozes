/**
 * The database client, created on first use.
 *
 * Lazily, because `vite build` imports this module while bundling and must not need a
 * database to do it. The error only appears when a request actually needs a row.
 */

import { env } from '$env/dynamic/private';
import postgres, { type Sql } from 'postgres';

let client: Sql | null = null;

export const DEFAULT_DATABASE_URL = 'postgres://postgres:postgres@127.0.0.1:54322/postgres';

export function databaseUrl(): string {
  return env.DATABASE_URL ?? DEFAULT_DATABASE_URL;
}

export function db(): Sql {
  if (client === null) {
    client = postgres(databaseUrl(), {
      max: 10,
      idle_timeout: 20,
      // Notices from `create table if not exists` are noise at this level.
      onnotice: () => {}
    });
  }
  return client;
}

/** Tests and one-shot scripts need to let go of the pool; the app never does. */
export async function closeDb(): Promise<void> {
  if (client === null) return;
  const open = client;
  client = null;
  await open.end({ timeout: 5 });
}
