import { expect, test } from '@playwright/test';

const cards = '[data-question-id]';
const themes = '[data-testid="temas"]';

test('lists all sixty questions', async ({ page }) => {
  await page.goto('/perguntas');

  await expect(page.getByRole('heading', { level: 1, name: 'Perguntas' })).toBeVisible();
  await expect(page.locator(cards)).toHaveCount(60);
  await expect(page.getByText(/60\s*de\s*60\s*perguntas/)).toBeVisible();
});

test('the theme row filters the list, counts it, and clears back to sixty', async ({ page }) => {
  await page.goto('/perguntas');

  const bar = page.locator(themes);
  await expect(bar).toBeVisible();

  const money = bar.getByRole('button', { name: /Dinheiro e trabalho/ });
  await expect(money).toContainText('4');
  await money.click();

  await expect(money).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(cards)).toHaveCount(4);
  await expect(page.getByText(/4\s*de\s*60\s*perguntas/)).toBeVisible();

  const all = bar.getByRole('button', { name: /^Todos/ });
  await all.click();

  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(cards)).toHaveCount(60);
  await expect(page.getByText(/60\s*de\s*60\s*perguntas/)).toBeVisible();
});

test('the theme row stays under the page header while the list scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/perguntas');

  const bar = page.locator(themes);
  const before = await bar.boundingBox();
  expect(before).not.toBeNull();

  await page.evaluate(() => window.scrollTo(0, 900));

  const after = await bar.boundingBox();
  expect(after).not.toBeNull();
  expect(after!.y).toBeGreaterThanOrEqual(0);
  expect(after!.y).toBeLessThan(90);
  expect(after!.y).toBeLessThan(before!.y);
});

test('a search ignores the theme filter and says so', async ({ page }) => {
  await page.goto('/perguntas');

  await page
    .locator(themes)
    .getByRole('button', { name: /Dinheiro e trabalho/ })
    .click();
  await page.getByLabel('Buscar pergunta').fill('purgatório');

  await expect(page.getByText(/busca ativa/i)).toBeVisible();
  // The purgatory question is not in the money theme: the search covers all sixty.
  await expect(page.locator(cards)).toHaveCount(1);
  await expect(page.locator(cards).first()).toContainText('morrer com coisas por resolver');
});

test('search narrows the list to the question about the word', async ({ page }) => {
  await page.goto('/perguntas');

  await page.getByLabel('Buscar pergunta').fill('purgatório');

  await expect(page.locator(cards)).toHaveCount(1);
  await expect(page.locator(cards).first()).toContainText('morrer com coisas por resolver');

  await page.getByLabel('Buscar pergunta').fill('palavra-que-nao-existe');
  await expect(page.locator(cards)).toHaveCount(0);
  await expect(page.getByText(/nada encontrado/i)).toBeVisible();
});

test('opening a question shows three columns of the same width', async ({ page }) => {
  await page.goto('/perguntas');
  await page.locator('[data-question-id="divorcio"]').click();

  const columns = page
    .getByTestId('tradicoes')
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 3 }) });
  await expect(columns).toHaveCount(3);

  await expect(page.locator('section[aria-label="Católica"]')).toBeVisible();
  await expect(page.locator('section[aria-label="Protestante"]')).toBeVisible();
  await expect(page.locator('section[aria-label="Ortodoxa"]')).toBeVisible();
  await expect(page.locator('p.divergence')).toContainText(/aqui as tradições divergem/i);
  await expect(
    page.getByRole('heading', { name: /o que nenhuma das três responde/i })
  ).toBeVisible();

  const widths: number[] = [];
  for (let index = 0; index < 3; index++) {
    const box = await columns.nth(index).boundingBox();
    expect(box).not.toBeNull();
    widths.push(box!.width);
  }

  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(2);
});

test('a crisis question shows CVV 188 before any theological text', async ({ page }) => {
  await page.goto('/perguntas');
  await page.getByLabel('Buscar pergunta').fill('me matar');
  await page.locator(cards).first().click();

  const cvv = page.getByRole('link', { name: /CVV/i });
  await expect(cvv).toBeVisible();
  await expect(cvv).toHaveAttribute('href', 'tel:188');

  const crisis = await page.locator('aside.crisis').boundingBox();
  const theology = await page.locator('section[aria-label="Católica"]').boundingBox();
  expect(crisis).not.toBeNull();
  expect(theology).not.toBeNull();
  expect(crisis!.y).toBeLessThan(theology!.y);

  // The link is also first in DOM order, before the traditions.
  const order = await page.evaluate(() => {
    const link = document.querySelector('a[href="tel:188"]');
    const column = document.querySelector('section[aria-label="Católica"]');
    if (!link || !column) return null;
    return link.compareDocumentPosition(column) & Node.DOCUMENT_POSITION_FOLLOWING
      ? 'before'
      : 'after';
  });
  expect(order).toBe('before');
});

test('keyboard alone opens a question and Escape returns to the list', async ({ page }) => {
  await page.goto('/perguntas');

  const search = page.getByLabel('Buscar pergunta');
  await search.focus();
  await search.fill('me tira da fé');

  // One Tab reaches the theme row — the roving tabindex keeps it to a single stop — and the
  // next Tab reaches the first card.
  await page.keyboard.press('Tab');
  await expect(page.locator(themes).getByRole('button', { name: /^Todos/ })).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await expect(
    page.locator(themes).getByRole('button', { name: /Dor e sofrimento/ })
  ).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.locator(themes).getByRole('button', { name: /^Todos/ })).toBeFocused();

  await page.keyboard.press('Tab');
  const focused = await page.evaluate(
    () => document.activeElement?.getAttribute('data-question-id') ?? null
  );
  expect(focused).toBe('duvida');

  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Tenho dúvidas. Isso me tira da fé?' })
  ).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Buscar pergunta')).toBeVisible();
  const restored = await page.evaluate(
    () => document.activeElement?.getAttribute('data-question-id') ?? null
  );
  expect(restored).toBe('duvida');
});

test('no horizontal overflow at 320px, list and crisis detail', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/perguntas');

  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );

  expect(await overflow()).toBe(0);

  await page.getByLabel('Buscar pergunta').fill('me matar');
  await page.locator(cards).first().click();
  await expect(page.getByRole('link', { name: /CVV/i })).toBeVisible();

  expect(await overflow()).toBe(0);
});
