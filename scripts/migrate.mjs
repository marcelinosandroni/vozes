import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import postgres from 'postgres';

const url = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@127.0.0.1:54322/postgres';
const dir = join(process.cwd(), 'db', 'migrations');
const sql = postgres(url, { onnotice: () => {} });

await sql`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;

const applied = new Set((await sql`select name from schema_migrations`).map((r) => r.name));
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.sql'))
  .sort();

let count = 0;
for (const file of files) {
  if (applied.has(file)) continue;
  const body = readFileSync(join(dir, file), 'utf8');
  await sql.begin(async (tx) => {
    await tx.unsafe(body);
    await tx`insert into schema_migrations (name) values (${file})`;
  });
  count++;
  console.log(`applied ${file}`);
}

await sql.end();
console.log(count === 0 ? 'database already up to date' : `${count} migration(s) applied`);
