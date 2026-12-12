import { expect, test } from '@playwright/test';

/** Seed the path as if the last check-in had happened `daysAgo` days ago. */
async function seedGap(page: import('@playwright/test').Page, daysAgo: number) {
  await page.addInitScript((offset) => {
    // Seed once: the script runs on every navigation, and a reload must keep the
    // check-in that the test just made.
    if (localStorage.getItem('vozes.caminho')) return;
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const pad = (value: number) => String(value).padStart(2, '0');
    const key = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    localStorage.setItem('vozes.caminho', JSON.stringify({ day: 4, returns: 0, lastDate: key }));
  }, daysAgo);
}

test('check-in counts the day and the day survives a reload', async ({ page }) => {
  await page.goto('/caminho');

  await expect(page.getByRole('heading', { level: 1, name: 'O caminho' })).toBeVisible();
  await expect(page.getByTestId('day')).toHaveText('0');
  await expect(page.getByTestId('returns')).toHaveText('0');

  await page.getByRole('button', { name: /fazer o check-in de hoje/i }).click();

  await expect(page.getByTestId('day')).toHaveText('1');
  await expect(page.getByTestId('returns')).toHaveText('0');
  await expect(page.getByRole('button', { name: /já está feito/i })).toBeDisabled();

  await page.reload();

  await expect(page.getByTestId('day')).toHaveText('1');
  await expect(page.getByRole('button', { name: /já está feito/i })).toBeDisabled();

  await page.screenshot({ path: 'test-results/caminho-checked-in.png', fullPage: true });
});

test('a gap is a return, never a failure', async ({ page }) => {
  await seedGap(page, 5);
  await page.goto('/caminho');

  await expect(page.getByTestId('day')).toHaveText('4');
  await expect(page.locator('body')).not.toContainText(/falhou|você perdeu|quebrou|streak/i);

  await page.getByRole('button', { name: /fazer o check-in de hoje/i }).click();

  // The day does not reset; the return is counted and the sequence continues.
  await expect(page.getByTestId('day')).toHaveText('4');
  await expect(page.getByTestId('returns')).toHaveText('1');
  await expect(page.getByText('Bem-vindo de volta')).toBeVisible();
  await expect(page.locator('body')).not.toContainText(/falhou|você perdeu|quebrou|streak/i);

  await page.reload();

  await expect(page.getByTestId('day')).toHaveText('4');
  await expect(page.getByTestId('returns')).toHaveText('1');
});

test('silence hides the count and still accepts the check-in', async ({ page }) => {
  await page.goto('/caminho');

  await page.getByRole('button', { name: '7 dias' }).click();

  await expect(page.getByTestId('silence')).toBeVisible();
  await expect(page.getByTestId('day')).toHaveCount(0);

  await page.getByRole('button', { name: /fazer o check-in de hoje/i }).click();

  await page.reload();
  await expect(page.getByTestId('silence')).toBeVisible();

  await page.getByRole('button', { name: /sair do silêncio/i }).click();
  await expect(page.getByTestId('day')).toHaveText('1');
});

test('the path has no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/caminho');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
