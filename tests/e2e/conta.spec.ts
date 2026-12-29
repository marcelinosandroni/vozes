import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

/**
 * The `/entrar` and `/conta` flow, against the real database.
 *
 * Nothing here is faked: a skipped database is a skipped test with the reason printed,
 * because a green suite that never touched Postgres would prove the wrong thing.
 */

const DB_URL = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@127.0.0.1:55432/postgres';

let dbUp = true;
let dbError = '';

test.beforeAll(async () => {
  try {
    const { default: postgres } = await import('postgres');
    const sql = postgres(DB_URL, { max: 1, connect_timeout: 3 });
    await sql`select 1`;
    await sql.end({ timeout: 2 });
  } catch (error) {
    dbUp = false;
    dbError = error instanceof Error ? error.message : String(error);
  }
});

function skipIfNoDatabase(): void {
  test.skip(!dbUp, `Postgres is not reachable at ${DB_URL}: ${dbError}. Run: pnpm run db:up`);
}

function accountEmail(testInfo: { parallelIndex: number }): string {
  return `conta-${Date.now()}-${testInfo.parallelIndex}@exemplo.com`;
}

const PASSWORD = 'cavalo-vermelho-11';

async function createAccount(page: import('@playwright/test').Page, email: string) {
  await page.goto('/entrar');
  await page.getByRole('tab', { name: 'Criar conta' }).click();

  await page.getByLabel(/como quer ser chamado/i).fill('Maria');
  await page.getByTestId('criar-email').fill(email);
  await page.getByTestId('criar-senha').fill(PASSWORD);
  await page.getByTestId('criar-enviar').click();
}

async function signIn(page: import('@playwright/test').Page, email: string) {
  await page.goto('/entrar');
  await page.getByTestId('entrar-email').fill(email);
  await page.getByTestId('entrar-senha').fill(PASSWORD);
  await page.getByTestId('entrar-enviar').click();
}

test('create account, keep progress, export it, delete it', async ({ page }, testInfo) => {
  skipIfNoDatabase();

  const email = accountEmail(testInfo);

  // 1. Create the account and land signed in.
  await createAccount(page, email);
  await expect(page).toHaveURL(/\/conta$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Maria');
  await expect(page.getByTestId('conta-email')).toHaveText(email);

  // The session cookie is the whole security boundary: httpOnly, lax, thirty days.
  const session = (await page.context().cookies()).find((cookie) => cookie.name === 'vozes.sessao');
  expect(session).toBeDefined();
  expect(session?.httpOnly).toBe(true);
  expect(session?.sameSite).toBe('Lax');
  expect(session?.expires).toBeGreaterThan(Date.now() / 1000 + 29 * 24 * 60 * 60);
  expect(page.url()).not.toContain(PASSWORD);

  // 2. Check in on /caminho; the row is written to the account, not to this browser.
  await page.goto('/caminho');
  await page.getByRole('button', { name: /fazer o check-in de hoje/i }).click();
  await expect(page.getByTestId('day')).toHaveText('1');
  await expect(page.getByTestId('save-state')).toHaveText(/guardado na sua conta/i);

  await page.reload();
  await expect(page.getByTestId('day')).toHaveText('1');
  await expect(page.getByRole('button', { name: /já está feito/i })).toBeDisabled();

  // 3. Sign out: the account is gone from this browser, the progress is not.
  await page.goto('/conta');
  await page.getByTestId('conta-sair').click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto('/conta');
  await expect(page).toHaveURL(/\/entrar/);

  // 4. Sign back in and the progress is restored.
  await signIn(page, email);
  await expect(page).toHaveURL(/\/conta$/);

  await page.goto('/caminho');
  await expect(page.getByTestId('day')).toHaveText('1');

  // 5. Export downloads a JSON file with the account and the progress in it.
  await page.goto('/conta');
  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('conta-exportar').click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('vozes-dados.json');

  const file = await download.path();
  if (!file) throw new Error('the export produced no file');
  const document = JSON.parse(readFileSync(file, 'utf8')) as {
    user: { email: string };
    progress: { kind: string; ref: string; payload: { day?: number } }[];
  };

  expect(document.user.email).toBe(email);
  expect(document.progress).toHaveLength(1);
  expect(document.progress[0].kind).toBe('path');
  expect(document.progress[0].payload.day).toBe(1);

  // 6. Delete the account: back to anonymous, and the credentials no longer exist.
  await page.getByTestId('conta-apagar-confirmar').check();
  await page.getByTestId('conta-apagar').click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto('/conta');
  await expect(page).toHaveURL(/\/entrar/);

  await signIn(page, email);
  await expect(page.getByTestId('entrar-erro')).toHaveText('E-mail ou senha não conferem.');
});

test('a wrong password and an unknown e-mail answer the same sentence', async ({ page }) => {
  skipIfNoDatabase();

  const email = accountEmail({ parallelIndex: 90 });
  await createAccount(page, email);
  await expect(page).toHaveURL(/\/conta$/);

  await page.goto('/conta');
  await page.getByTestId('conta-sair').click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto('/entrar');
  await page.getByTestId('entrar-email').fill(email);
  await page.getByTestId('entrar-senha').fill('esta-nao-e-a-senha-9');
  await page.getByTestId('entrar-enviar').click();
  const wrongPassword = await page.getByTestId('entrar-erro').textContent();

  await page.goto('/entrar');
  await page.getByTestId('entrar-email').fill(`nao-existe-${Date.now()}@exemplo.com`);
  await page.getByTestId('entrar-senha').fill(PASSWORD);
  await page.getByTestId('entrar-enviar').click();
  const unknownEmail = await page.getByTestId('entrar-erro').textContent();

  expect(wrongPassword).toBe('E-mail ou senha não conferem.');
  expect(unknownEmail).toBe(wrongPassword);

  // Leave nothing behind.
  await signIn(page, email);
  await expect(page).toHaveURL(/\/conta$/);
  await page.getByTestId('conta-apagar-confirmar').check();
  await page.getByTestId('conta-apagar').click();
  await expect(page).toHaveURL(/\/$/);
});

test('a weak password is refused before an account exists', async ({ page }, testInfo) => {
  skipIfNoDatabase();

  const email = accountEmail(testInfo);

  await page.goto('/entrar');
  await page.getByRole('tab', { name: 'Criar conta' }).click();
  await page.getByTestId('criar-email').fill(email);
  // Twelve characters that clear the length rule and still lose it.
  await page.getByTestId('criar-senha').fill('florflorflor');
  await page.getByTestId('criar-enviar').click();

  await expect(page.getByTestId('criar-erro')).toContainText(/repetir/i);
  await expect(page).toHaveURL(/\/entrar/);

  // No account exists yet, so the same e-mail can still sign up properly.
  await page.getByTestId('criar-senha').fill(PASSWORD);
  await page.getByTestId('criar-enviar').click();
  await expect(page).toHaveURL(/\/conta$/);

  await page.getByTestId('conta-apagar-confirmar').check();
  await page.getByTestId('conta-apagar').click();
  await expect(page).toHaveURL(/\/$/);
});
