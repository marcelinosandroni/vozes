import { expect, test } from '@playwright/test';

test('lectio: pick 5 minutes, start, run, pause and hold the clock', async ({ page }) => {
  await page.goto('/lectio');

  await expect(page.getByRole('heading', { level: 1, name: 'Lectio divina' })).toBeVisible();

  await page.getByRole('button', { name: '5 minutos' }).click();

  const timer = page.getByRole('timer');
  await expect(timer).toHaveText('01:15');
  await expect(timer).toHaveAttribute('aria-live', 'off');

  await page.getByRole('button', { name: 'Começar' }).click();

  // The clock is owned by the component and moves on its own.
  await expect(timer).not.toHaveText('01:15', { timeout: 5000 });

  await page.getByRole('button', { name: 'Pausar' }).click();
  const held = (await timer.innerText()).trim();
  expect(held).toMatch(/^\d{2}:\d{2}$/);
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible();

  await page.waitForTimeout(2400);
  expect((await timer.innerText()).trim()).toBe(held);
  await expect(page.getByRole('button', { name: 'Pausar' })).toHaveCount(0);
});

test('lectio: no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/lectio');

  await page.getByRole('button', { name: '20 minutos' }).click();
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('timer')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
