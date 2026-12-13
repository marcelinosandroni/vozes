import { expect, test } from '@playwright/test';

test('home shows the verse of the day and the three ways in', async ({ page }) => {
  await page.goto('/');

  const main = page.getByRole('main');

  await expect(page.getByRole('heading', { level: 1, name: 'Hoje' })).toBeVisible();
  await expect(page.getByRole('blockquote')).toBeVisible();
  // Scoped to main: the rail carries an "Orar" link too, and a global query would match both.
  await expect(main.getByRole('link', { name: /ler/i })).toBeVisible();
  await expect(main.getByRole('link', { name: /orar/i })).toBeVisible();
  await expect(main.getByRole('link', { name: /memorizar/i })).toBeVisible();

  await page.screenshot({ path: 'tests/e2e/screenshots/home.png', fullPage: true });
});

test('theme toggle flips the document and survives a reload', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: /tema/i });

  const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  await toggle.click();
  const after = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  expect(after).toBe(!before);

  await page.reload();
  const reloaded = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  expect(reloaded).toBe(after);
});

test('navigation reaches every top-level screen', async ({ page }) => {
  await page.goto('/');

  const menu = page.getByRole('button', { name: /Menu/ });
  const abrirMenu = async () => {
    // abaixo de 860px o rail vira um disclosure: sem abrir, os links não existem na tela
    if ((await menu.count()) > 0 && (await menu.getAttribute('aria-expanded')) === 'false') {
      await menu.click();
    }
  };

  for (const [label, heading] of [
    ['A história', 'A história'],
    ['O coro', 'O coro'],
    ['Biblioteca', 'Biblioteca'],
    ['Perguntas', 'Perguntas'],
    ['Ajustes', 'Ajustes']
  ] as const) {
    await abrirMenu();
    await page.getByRole('link', { name: label }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
  }
});

test('no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
