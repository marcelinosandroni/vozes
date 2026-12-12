import { expect, test, type Page } from '@playwright/test';

const TOTAL = 26;

const routeLinks = (page: Page) =>
  page.getByRole('navigation', { name: 'Rotas', exact: true }).getByRole('link');

/** Focus walker: proves the flow needs no mouse, without faking focus with a locator. */
async function tabTo(page: Page, name: RegExp, max = 80) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    if ((await focused.count()) === 0) continue;
    const text = await focused.innerText().catch(() => '');
    if (name.test(text ?? '')) return text;
  }
  throw new Error(`keyboard focus never reached ${name}`);
}

test('lists all twenty-six routes and opens the first one', async ({ page }) => {
  await page.goto('/jornadas');

  await expect(page.getByRole('heading', { level: 1, name: 'Jornadas' })).toBeVisible();
  await expect(page.getByText(`${TOTAL} rotas ·`, { exact: false })).toBeVisible();
  await expect(routeLinks(page)).toHaveCount(TOTAL);
  await expect(page.getByText(`Rota 1 de ${TOTAL}`)).toBeVisible();
  await expect(page.getByRole('link', { name: /anterior/i })).toHaveCount(0);
});

test('opening a route shows its stops with place and reference', async ({ page }) => {
  await page.goto('/jornadas');

  await routeLinks(page).filter({ hasText: 'A conquista da terra' }).click();

  await expect(page).toHaveURL(/rota=conquista/);
  await expect(page.getByRole('heading', { level: 2, name: 'A conquista da terra' })).toBeVisible();

  const stops = page
    .getByRole('list', { name: /Paradas de A conquista da terra/ })
    .getByRole('listitem');
  await expect(stops).toHaveCount(8);
  await expect(stops.first()).toContainText('Sitim');
  await expect(stops.first()).toContainText('Josué 3:1');
  await expect(stops.last()).toContainText('Siquém');
  await expect(stops.last()).toContainText('Josué 24:1');

  await routeLinks(page).filter({ hasText: 'Primeira viagem de Paulo' }).click();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Primeira viagem de Paulo' })
  ).toBeVisible();
  await expect(
    page.getByRole('list', { name: /Paradas de Primeira viagem de Paulo/ }).getByRole('listitem')
  ).toHaveCount(10);
});

test('a traditional route says so in words', async ({ page }) => {
  const reader = page.getByRole('region', { name: 'Rota' });

  await page.goto('/jornadas?rota=paixao');

  await expect(
    page.getByRole('heading', { level: 2, name: 'A paixão em Jerusalém' })
  ).toBeVisible();
  await expect(reader.getByText('Tradicional', { exact: true })).toBeVisible();
  await expect(reader.getByText(/apontado pela tradição, não por escavação/)).toBeVisible();
  await expect(reader.getByText('Documentada', { exact: true })).toHaveCount(0);

  await page.goto('/jornadas?rota=roma');
  await expect(reader.getByText('Documentada', { exact: true })).toBeVisible();
  await expect(
    reader.getByText('O texto nomeia as etapas e os lugares são identificados no terreno.')
  ).toBeVisible();
});

test('walks routes with the keyboard alone', async ({ page }) => {
  await page.goto('/jornadas');

  await tabTo(page, /Emaús: o caminho de volta/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/rota=emaus/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Emaús: o caminho de volta' })
  ).toBeVisible();
  await expect(routeLinks(page).filter({ hasText: 'Emaús: o caminho de volta' })).toHaveAttribute(
    'aria-current',
    'true'
  );

  await tabTo(page, /Próxima: /);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/rota=paulo-1/);
  await expect(
    page.getByRole('heading', { level: 2, name: 'Primeira viagem de Paulo' })
  ).toBeVisible();

  await tabTo(page, /Anterior: /);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/rota=emaus/);
});

test('no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/jornadas?rota=paixao');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);

  await expect(routeLinks(page)).toHaveCount(TOTAL);
});
