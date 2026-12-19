import { expect, test } from '@playwright/test';

/**
 * The viewport readout exists only for local review. The suite runs against localhost, so it must
 * be there — and it must follow a resize, otherwise it is a number someone typed once.
 */
test('the local viewport readout follows the window', async ({ page }) => {
  await page.goto('/');

  const badge = page.getByTestId('local-viewport');
  await expect(badge).toBeVisible();

  const size = await page.evaluate(() => `${window.innerWidth}×${window.innerHeight}`);
  await expect(badge).toContainText(size);

  await page.setViewportSize({ width: 900, height: 640 });
  await expect(badge).toContainText('900×640');
});

test('the readout is marked as local-only in the markup it ships', async ({ page }) => {
  await page.goto('/');

  const badge = page.getByTestId('local-viewport');
  await expect(badge).toHaveAttribute('title', /localhost/i);
});
