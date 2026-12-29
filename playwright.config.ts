import { createHash } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

/**
 * Several git worktrees can run this suite at the same time. A fixed port makes one run
 * reuse another branch's preview build and test the wrong application, so the port is
 * derived from the checkout path: same worktree, same port; different worktree, different
 * port.
 */
const offset = createHash('sha1').update(process.cwd()).digest()[0] % 200;
const port = Number(process.env.PW_PORT ?? 4200 + offset);
const baseURL = `http://127.0.0.1:${port}`;

/**
 * The app asks about sound on the first desktop visit. That modal is correct for a person and
 * fatal for a suite, so every test starts already answered; `sound.spec.ts` clears the flag
 * itself to exercise the question.
 */
const stateFile = 'test-results/state.json';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // Twelve workers against one preview server makes a sixty-press keyboard walk race
  // hydration. Four keeps the suite under twenty seconds and stable.
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  globalSetup: './tests/global-setup.ts',
  use: {
    baseURL,
    storageState: stateFile,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }
    },
    { name: 'phone', use: { ...devices['Pixel 7'] } }
  ],
  webServer: {
    // pnpm passes a literal `--` through to vite, which then ignores --port and binds the default,
    // leaving Playwright waiting on a port nobody is serving. `exec` avoids the extra argument.
    command: `pnpm run build && pnpm exec vite preview --port ${port} --host 127.0.0.1`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    // Accounts and progress live in Postgres. The same URL the migrations use, so the
    // suite and `pnpm run db:migrate` can never point at different databases.
    env: {
      DATABASE_URL: process.env.DATABASE_URL ?? 'postgres://postgres:***@127.0.0.1:55432/postgres',
      // The suite never calls the real model: no key means the preview server answers
      // through the local engine unless a test mocks /api/vozes/chat itself.
      OPENCODE_GO_API_KEY: ''
    }
  }
});
