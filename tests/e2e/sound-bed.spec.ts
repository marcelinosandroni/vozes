import { expect, test } from '@playwright/test';

/**
 * O fundo musical é um vídeo do YouTube, montado só depois do aceite. A rede não é confiável no CI,
 * então o teste exige o contrato: ou o player aparece, ou o sintetizador assume — nunca silêncio
 * por acidente, e nunca um player antes do gesto.
 */
// O convite é de desktop por projeto do produto (em tela pequena ele interromperia quem veio ler
// um versículo). O teste fixa a janela, então roda igual nos dois projetos do Playwright.
test.use({ viewport: { width: 1280, height: 900 } });

test('o fundo só entra depois do aceite, e alguém assume', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await expect(page.locator('#vozes-youtube-bed')).toHaveCount(0);

  await page.getByRole('button', { name: 'Ouvir agora' }).click();

  const player = page.locator('#vozes-youtube-bed iframe');
  await expect
    .poll(async () => {
      const mounted = await player.count();
      if (mounted) {
        const src = await player.first().getAttribute('src');
        return src?.includes('youtube.com/embed') ? 'youtube' : 'erro';
      }
      return (await page.evaluate(() => document.documentElement.dataset.audio)) === 'running'
        ? 'synth'
        : 'esperando';
    }, { timeout: 15000 })
    .toMatch(/youtube|synth/);
});

test('recusar não cria player nenhum', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  await page.getByRole('button', { name: 'Prefiro silêncio' }).click();
  await page.waitForTimeout(800);

  await expect(page.locator('#vozes-youtube-bed')).toHaveCount(0);
});