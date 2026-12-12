import { expect, test } from '@playwright/test';

const STATES = [
  'Ansiedade',
  'Medo',
  'Luto',
  'Culpa',
  'Vergonha',
  'Solidão',
  'Insônia',
  'Raiva',
  'Inveja',
  'Exaustão',
  'Decisão',
  'Doença',
  'Dinheiro',
  'Família',
  'Vício',
  'Perdão difícil',
  'Dúvida',
  'Espera'
];

test('lists all eighteen emotional states', async ({ page }) => {
  await page.goto('/orar');

  await expect(page.getByRole('heading', { level: 1, name: 'Orar' })).toBeVisible();
  await expect(page.locator('main button[aria-expanded]')).toHaveCount(STATES.length);

  for (const label of STATES) {
    await expect(page.getByRole('button', { name: label, exact: true })).toBeVisible();
  }
});

test('clicking a state shows its prayer and its reference', async ({ page }) => {
  await page.goto('/orar');

  const luto = page.getByRole('button', { name: 'Luto', exact: true });
  await luto.click();

  await expect(luto).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator('#orar-luto-prayer');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Salmo 34:18');
  await expect(panel).toContainText('Não vou pedir que a saudade passe rápido');
});

test('keyboard reaches the first state and Enter opens it', async ({ page }) => {
  await page.goto('/orar');

  const first = page.getByRole('button', { name: 'Ansiedade', exact: true });
  let reached = false;
  for (let presses = 0; presses < 40 && !reached; presses++) {
    await page.keyboard.press('Tab');
    reached = await first.evaluate((element) => element === document.activeElement);
  }
  expect(reached).toBe(true);

  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#orar-ansiedade-prayer')).toBeVisible();
});

test('no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/orar');

  await page.getByRole('button', { name: 'Ansiedade', exact: true }).click();
  await expect(page.locator('#orar-ansiedade-prayer')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
