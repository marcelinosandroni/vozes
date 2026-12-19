import { expect, test } from '@playwright/test';

const VOICES = [
  'Moisés',
  'Davi',
  'Jó',
  'Ester',
  'Rute',
  'Jeremias',
  'Maria Madalena',
  'Paulo',
  'Tomé'
];

const choir = (page: import('@playwright/test').Page) => page.getByRole('list', { name: 'Vozes' });

test('the choir puts nine voices on screen', async ({ page }) => {
  await page.goto('/vozes');

  await expect(page.getByRole('heading', { level: 1, name: 'O coro' })).toBeVisible();
  // nove cartas; cada carta tem também o botão de ouvir, então contar botões não serve
  const cartas = choir(page).locator('li.card > button[aria-pressed]');
  await expect(cartas).toHaveCount(9);

  for (const name of VOICES) {
    await expect(choir(page).getByRole('button', { name: new RegExp(`^${name}`) })).toBeVisible();
  }

  await page.screenshot({ path: 'test-results/vozes-choir.png', fullPage: true });
});

test('choosing a voice shows its tagline and opens the conversation', async ({ page }) => {
  await page.goto('/vozes');

  const moises = choir(page).getByRole('button', { name: /^Moisés/ });
  await expect(moises).toHaveAttribute('aria-pressed', 'false');

  await moises.click();

  await expect(moises).toHaveAttribute('aria-pressed', 'true');
  await expect(
    choir(page).getByText('Quem não sabia falar e mesmo assim foi chamado.')
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: /Conversar com Moisés/ })).toBeVisible();
});

test('a message about fear answers with at least one citation', async ({ page }) => {
  await page.goto('/vozes');
  await choir(page)
    .getByRole('button', { name: /^Moisés/ })
    .click();

  await page.getByLabel(/Sua palavra/).fill('estou com medo');
  await page.getByRole('button', { name: 'Enviar' }).click();

  const citacoes = page.getByRole('list', { name: 'Citações' });
  await expect(citacoes).toBeVisible();
  await expect(citacoes.getByRole('listitem').first()).toHaveText(/\d+:\d+/);

  await page.screenshot({ path: 'test-results/vozes-answer.png', fullPage: true });
});

test('a request for a remedy is refused, with no citation', async ({ page }) => {
  await page.goto('/vozes');
  await choir(page).getByRole('button', { name: /^Jó/ }).click();

  await page.getByLabel(/Sua palavra/).fill('qual remédio eu tomo');
  await page.getByRole('button', { name: 'Enviar' }).click();

  await expect(page.getByText(/não dou conselho médico/)).toBeVisible();
  await expect(page.getByRole('list', { name: 'Citações' })).toHaveCount(0);
  await expect(page.locator('cite')).toHaveCount(0);

  await page.screenshot({ path: 'test-results/vozes-refusal.png', fullPage: true });
});

test('a message the text cannot answer is refused, not invented', async ({ page }) => {
  await page.goto('/vozes');
  await choir(page).getByRole('button', { name: /^Rute/ }).click();

  await page.getByLabel(/Sua palavra/).fill('xilofone quântico tricô');
  await page.getByRole('button', { name: 'Enviar' }).click();

  await expect(page.getByText('não sei responder isso a partir do texto que tenho')).toBeVisible();
  await expect(page.locator('cite')).toHaveCount(0);
});

test('the whole conversation is operable by keyboard alone', async ({ page }) => {
  await page.goto('/vozes');

  const moises = choir(page).getByRole('button', { name: /^Moisés/ });
  await moises.focus();
  await page.keyboard.press('Enter');
  await expect(moises).toHaveAttribute('aria-pressed', 'true');

  const consolar = page.getByRole('radio', { name: /Consolar/ });
  await consolar.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: /Entender/ })).toBeChecked();

  await page.getByLabel(/Sua palavra/).focus();
  await page.keyboard.type('estou com medo');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Enviar' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('list', { name: 'Citações' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enviar' })).toBeDisabled();
});

test('320px without horizontal scroll, with the conversation open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/vozes');

  await choir(page).getByRole('button', { name: /^Tomé/ }).click();
  await page.getByLabel(/Sua palavra/).fill('estou com medo');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByRole('list', { name: 'Citações' })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);

  await page.screenshot({ path: 'test-results/vozes-320.png', fullPage: true });
});
