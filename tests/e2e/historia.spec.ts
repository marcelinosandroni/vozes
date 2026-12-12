import { expect, test, type Page } from '@playwright/test';

const TOTAL = 28;

const stationLinks = (page: Page) =>
  page.getByRole('navigation', { name: 'Estações', exact: true }).getByRole('link');

/** Focus walker: proves the flow needs no mouse, without faking focus with a locator. */
async function tabTo(page: Page, name: RegExp, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    if ((await focused.count()) === 0) continue;
    const text = await focused.innerText().catch(() => '');
    if (name.test(text ?? '')) return text;
  }
  throw new Error(`keyboard focus never reached ${name}`);
}

test('walks all 28 stations with next and prev', async ({ page }) => {
  await page.goto('/historia');

  await expect(page.getByRole('heading', { level: 1, name: 'A história' })).toBeVisible();
  await expect(page.getByText('5 de 13 eras nesta entrega')).toBeVisible();
  await expect(stationLinks(page)).toHaveCount(TOTAL);
  await expect(page.getByText(`Estação 1 de ${TOTAL}`)).toBeVisible();
  await expect(page.getByRole('link', { name: /anterior/i })).toHaveCount(0);

  for (let n = 2; n <= TOTAL; n++) {
    await page.getByRole('link', { name: /próxima/i }).click();
    await expect(page.getByText(`Estação ${n} de ${TOTAL}`)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`estacao=${n}`));
  }

  await expect(page.getByRole('link', { name: /próxima/i })).toHaveCount(0);

  for (let n = TOTAL - 1; n >= 1; n--) {
    await page.getByRole('link', { name: /anterior/i }).click();
    await expect(page.getByText(`Estação ${n} de ${TOTAL}`)).toBeVisible();
  }
});

test('era filter narrows the list and keeps the position honest', async ({ page }) => {
  await page.goto('/historia');

  await page
    .getByRole('navigation', { name: 'Filtrar por era', exact: true })
    .getByRole('link', { name: /Êxodo/ })
    .click();

  await expect(stationLinks(page)).toHaveCount(6);
  await expect(stationLinks(page).first()).toContainText('O nome que arde');
  await expect(stationLinks(page).last()).toContainText('O bezerro de ouro');
  await expect(page.getByText('Estação 1 de 6')).toBeVisible();

  await expect(page.getByRole('link', { name: /anterior/i })).toHaveCount(0);

  await page
    .getByRole('navigation', { name: 'Filtrar por era', exact: true })
    .getByRole('link', { name: /^Todas/ })
    .click();

  await expect(stationLinks(page)).toHaveCount(TOTAL);
});

test('reaches a station with the keyboard alone', async ({ page }) => {
  await page.goto('/historia');

  await tabTo(page, /Conquista e Juízes/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/era=conquista/);
  await expect(stationLinks(page)).toHaveCount(5);
  await expect(
    page
      .getByRole('navigation', { name: 'Filtrar por era', exact: true })
      .getByRole('link', { name: /Conquista e Juízes/ })
  ).toHaveAttribute('aria-current', 'true');

  await tabTo(page, /Gideão e os trezentos/);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Gideão e os trezentos');
  await expect(page.getByText('Estação 4 de 5')).toBeVisible();

  await tabTo(page, /Próxima: /);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Sem rei em Israel');
});

test('no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/historia');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
