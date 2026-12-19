import { expect, test } from '@playwright/test';

/**
 * Clicar em ouvir tem de dar sinal: o botão muda para "tocando…" e o <html> registra em data-clip se
 * o clipe começou, terminou ou foi bloqueado. Sem isso, silêncio e arquivo quebrado são a mesma coisa.
 */
test('o botão ouvir avisa que está tocando, e termina limpo', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 900 });
  await page.goto('/vozes', { waitUntil: 'networkidle' });

  const botao = page.getByRole('button', { name: 'Ouvir a voz de Moisés' });
  await botao.click();

  await expect(page.locator('html')).toHaveAttribute('data-clip', /playing \/vozes\/moises\.mp3/);
  await expect(botao).toContainText('tocando');

  await expect(page.locator('html')).toHaveAttribute('data-clip', /ended \/vozes\/moises\.mp3/, {
    timeout: 12000
  });
  await expect(botao).toContainText('ouvir');
});
