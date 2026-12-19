import { expect, test } from '@playwright/test';

/**
 * At 626px the old rail became a strip of fourteen links you had to drag sideways to reach the
 * last one. The narrow window now gets a disclosure instead, and nothing overflows.
 */
test.describe('narrow window', () => {
  test.use({ viewport: { width: 626, height: 760 } });

  test('the nav becomes a menu, and it opens without pushing the page sideways', async ({
    page
  }) => {
    await page.goto('/');

    const strip = page.locator('.rail-nav');
    await expect(strip).toBeHidden();

    const menu = page.getByRole('button', { name: /menu/i });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');

    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');

    const panel = page.locator('#mobile-menu');
    await expect(panel).toBeVisible();
    expect(await panel.getByRole('link').count()).toBeGreaterThanOrEqual(12);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('choosing a destination leaves the menu behind', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /menu/i }).click();

    await page.locator('#mobile-menu').getByRole('link', { name: 'Orar' }).click();

    await expect(page).toHaveURL(/\/orar/);
    await expect(page.locator('#mobile-menu')).toHaveCount(0);
  });
});

test.describe('wide window', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('the rail stays a rail, with no menu button', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.rail-nav')).toBeVisible();
    await expect(page.getByRole('button', { name: /menu/i })).toBeHidden();
  });
});
