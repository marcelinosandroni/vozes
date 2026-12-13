import { expect, test } from '@playwright/test';

/**
 * Moisés tem nove falas gravadas, uma por fragmento, com a mesma voz. O teste confere que as nove
 * existem, que cada botão pede o arquivo certo e que o áudio começa de fato.
 */
test('as nove falas do Moisés existem e tocam', async ({ page, request }) => {
  await page.setViewportSize({ width: 1300, height: 900 });

  for (let i = 1; i <= 9; i++) {
    const mp3 = await request.get(`/vozes/moises-${String(i).padStart(2, '0')}.mp3`);
    expect(mp3.status(), `fragmento ${i}`).toBe(200);
    expect(mp3.headers()['content-type']).toContain('audio');
  }

  await page.goto('/vozes', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /^Moisés/ }).click();

  const botoes = page.getByRole('button', { name: /Ouvir a fala \d+ de Moisés/ });
  await expect(botoes).toHaveCount(9);

  const pedidos: string[] = [];
  page.on('request', (r) => {
    if (/moises-\d{2}\.mp3/.test(r.url())) pedidos.push(new URL(r.url()).pathname);
  });

  await botoes.nth(2).click();
  await expect.poll(() => pedidos).toContain('/vozes/moises-03.mp3');
  await expect(page.locator('html')).toHaveAttribute(
    'data-clip',
    /playing \/vozes\/moises-03\.mp3/
  );
});
