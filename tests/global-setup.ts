import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

/** Same default the app and `scripts/migrate.mjs` use, so one command starts everything. */
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://postgres:***@127.0.0.1:54322/postgres';

/**
 * Writes the storage state every test starts from. The app asks about sound on the first desktop
 * visit; that question is correct for a person and would block every other spec, so the suite
 * starts already answered. `sound.spec.ts` clears the flag to exercise the question itself.
 *
 * The preview port is derived from the checkout path — the same rule `playwright.config.ts` uses,
 * because two worktrees must never share one server.
 */
export default function globalSetup() {
  const offset = createHash('sha1').update(process.cwd()).digest()[0] % 200;
  const port = Number(process.env.PW_PORT ?? 4200 + offset);

  // The account suite needs a schema, not just a server. When the database is down this fails
  // quietly and that suite skips itself with the command that fixes it.
  try {
    execFileSync('node', ['scripts/migrate.mjs'], {
      stdio: 'ignore',
      timeout: 30_000,
      env: { ...process.env, DATABASE_URL }
    });
  } catch {
    // No database: the rest of the suite still runs against what does not need one.
  }

  mkdirSync('test-results', { recursive: true });
  writeFileSync(
    'test-results/state.json',
    JSON.stringify({
      cookies: [],
      origins: [
        {
          origin: `http://127.0.0.1:${port}`,
          localStorage: [{ name: 'vozes.sound.invited', value: 'yes' }]
        }
      ]
    })
  );
}
