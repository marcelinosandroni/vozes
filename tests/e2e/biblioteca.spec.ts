import { expect, test } from '@playwright/test';

const HONEST =
  'Este app não traz o texto completo deste livro — mostra o que tem e diz quando não tem.';

test('shows the whole canon: 66 books in 8 sections', async ({ page }) => {
  await page.goto('/biblioteca');

  await expect(page.getByRole('heading', { level: 1, name: 'Biblioteca' })).toBeVisible();
  await expect(page.getByText('66 livros · 1.189 capítulos')).toBeVisible();
  await expect(page.locator('[data-book]')).toHaveCount(66);
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(8);
  await expect(page.getByRole('heading', { level: 2, name: 'Profetas menores' })).toBeVisible();

  await page.screenshot({ path: 'tests/e2e/screenshots/biblioteca.png', fullPage: true });
});

test('typing a reference jumps to the book', async ({ page }) => {
  await page.goto('/biblioteca');

  await page.getByRole('searchbox', { name: /referência/i }).fill('jo 3');

  await expect(page.getByText('21 capítulos no livro')).toBeVisible();
  await page.getByRole('button', { name: 'Abrir João' }).click();

  await expect(page.getByRole('heading', { level: 2, name: 'João' })).toBeVisible();
  await expect(page.getByText('João 3:16').first()).toBeVisible();
});

test('a book without shipped text says so instead of inventing a chapter', async ({ page }) => {
  await page.goto('/biblioteca');

  await page.getByRole('button', { name: /^Obadias/ }).click();

  await expect(page.getByRole('heading', { level: 2, name: 'Obadias' })).toBeVisible();
  await expect(page.getByText(/Nenhum versículo deste livro está disponível/)).toBeVisible();
  await expect(page.getByText(HONEST)).toBeVisible();
});

test('a theme search reaches the seeded verse', async ({ page }) => {
  await page.goto('/biblioteca');

  await page.getByRole('searchbox', { name: /referência/i }).fill('ansiedade');

  await expect(page.getByText('Filipenses 4:6')).toBeVisible();
  await expect(page.getByText(/ansiedade/i).first()).toBeVisible();
});

test('a word search keeps its own panel, not the reference one', async ({ page }) => {
  await page.goto('/biblioteca');

  await page.getByRole('searchbox', { name: /referência/i }).fill('pastor');

  await expect(page.locator('.results .eyebrow')).toHaveText('Palavra');
});

test('the search row sticks under the header and keeps the query in sight', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/biblioteca');

  const field = page.getByRole('searchbox', { name: /referência/i });
  const before = await field.boundingBox();
  expect(before).not.toBeNull();

  await page.evaluate(() => window.scrollTo(0, 1400));

  const after = await field.boundingBox();
  expect(after).not.toBeNull();
  expect(after!.y).toBeGreaterThanOrEqual(0);
  expect(after!.y).toBeLessThan(120);
  expect(after!.y).toBeLessThan(before!.y);

  await field.fill('ansiedade');
  await page.evaluate(() => window.scrollTo(0, 1600));

  await expect(field).toBeVisible();
  await expect(field).toHaveValue('ansiedade');
  await expect(page.getByText(/Buscando “ansiedade” nos 66 livros/)).toBeVisible();
});

test('an empty search says so, and invents nothing to fill the screen', async ({ page }) => {
  await page.goto('/biblioteca');

  await page.getByRole('searchbox', { name: /referência/i }).fill('zebedeu-quimera');

  await expect(page.getByText('Nada encontrado', { exact: true })).toBeVisible();
  await expect(page.getByText(/Nada é inventado para preencher a tela/)).toBeVisible();
  await expect(page.locator('.verses')).toHaveCount(0);
});

test('no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/biblioteca');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
