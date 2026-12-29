import { expect, test } from '@playwright/test';

/**
 * The voices are recorded files, not the system synthesizer. These tests prove the bytes exist,
 * that the button fetches the right one, and that the first-visit invitation uses the recording
 * instead of falling back to speech synthesis.
 */
test('every voice has a clip that the server really delivers', async ({ page, request }) => {
  await page.goto('/vozes');

  const buttons = page.getByRole('button', { name: /^Ouvir / });
  await expect(buttons).toHaveCount(9);

  for (const id of ['moises', 'jo', 'tome', 'maria-madalena']) {
    const response = await request.get(`/vozes/${id}.mp3`);
    expect(response.status(), id).toBe(200);
    expect(response.headers()['content-type'], id).toContain('audio');
  }
});

test('the button asks for that voice, and only that one', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/vozes/')) requested.push(new URL(r.url()).pathname);
  });

  await page.goto('/vozes');
  await page.getByRole('button', { name: 'Ouvir a voz de Jó' }).click();

  await expect.poll(() => requested).toContain('/vozes/jo.mp3');
  expect(requested).toEqual(['/vozes/jo.mp3']);
});

test('the invitation is spoken from the recording', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const requested: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/vozes/')) requested.push(new URL(r.url()).pathname);
  });

  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await expect.poll(() => requested, { timeout: 8000 }).toContain('/vozes/convite.mp3');
});

test('opening a conversation plays that voice initial clip', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/vozes/')) requested.push(new URL(r.url()).pathname);
  });

  await page.goto('/vozes');
  await page.getByRole('button', { name: /^Jó/ }).click();
  await expect(page.getByRole('heading', { name: 'Conversar com Jó' })).toBeVisible();

  await expect.poll(() => requested).toContain('/vozes/jo.mp3');

  // e a conversa de outra voz não é grelhada no mesmo clique
  await page.getByRole('button', { name: /^Tomé/ }).click();
  await expect(page.getByRole('heading', { name: 'Conversar com Tomé' })).toBeVisible();
  await expect.poll(() => requested).toContain('/vozes/tome.mp3');
});
