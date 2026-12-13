import { expect, test } from '@playwright/test';

/**
 * The invite reads a stored flag, so every test starts from a clean storage. `addInitScript`
 * cannot be used for that: it runs on every navigation and would erase the very flag the test
 * is proving survived a reload.
 */
async function freshVisit(page: import('@playwright/test').Page, width: number, path = '/') {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(path);
  await page.evaluate(() => {
    localStorage.removeItem('vozes.sound.invited');
    localStorage.removeItem('vozes.sound');
  });
  await page.reload();
}

test.describe('sound', () => {
  test('first desktop visit asks about the immersive sound and remembers the answer', async ({
    page
  }) => {
    await freshVisit(page, 1440);

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Quer ouvir o som imersivo?');

    await dialog.getByRole('button', { name: 'Prefiro silêncio' }).click();
    await expect(dialog).toBeHidden();

    await page.reload();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('accepting turns the sound on and the toggle reflects it', async ({ page }) => {
    await freshVisit(page, 1440);

    await page.getByRole('dialog').getByRole('button', { name: 'Ouvir agora' }).click();

    const toggle = page.getByRole('button', { name: /som ambiente/i });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    // Not just a flag: the audio graph has to be running.
    await expect(page.locator('html')).toHaveAttribute('data-audio', 'running');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await page.reload();
    await expect(page.getByRole('button', { name: /som ambiente/i })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  test('phone does not interrupt the first visit with the dialog', async ({ page }) => {
    await freshVisit(page, 390);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('a voice can be heard from the choir', async ({ page }) => {
    await freshVisit(page, 1440, '/vozes');

    // The invite is a modal: dismiss it before touching the choir behind it.
    const dialog = page.getByRole('dialog');
    if (await dialog.isVisible()) {
      await dialog.getByRole('button', { name: 'Prefiro silêncio' }).click();
    }

    // the card and its hear button both mention the name: pick the card by its era line
    await page.getByRole('button', { name: /^Moisés/ }).click();
    const listen = page.getByRole('button', { name: /Ouvir Moisés/ });
    await expect(listen).toBeVisible();
    await listen.click();
    await expect(listen).toBeEnabled();
  });
});
