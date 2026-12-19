import { expect, test } from '@playwright/test';

test('o header mostra a versão e o build, mesmo sem pipeline', async ({ page }) => {
  await page.goto('/');

  const badge = page.getByTestId('app-version');
  await expect(badge).toBeVisible();
  await expect(badge).toContainText(/v\d+\.\d+\.\d+/);

  // o build fica ao lado: sete caracteres do sha gerado no build
  await expect(badge).toContainText(/\b([0-9a-f]{7}|local)\b/);

  const title = await badge.getAttribute('title');
  expect(title).toMatch(/build/);
});
