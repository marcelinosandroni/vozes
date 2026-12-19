import { expect, test } from '@playwright/test';
import { expectClipPlaying, expectClipServed } from './support/clip';

/**
 * A primeira etapa da jornada: a cena existe e desenha, a narração toca, o texto e o versículo
 * aparecem no tempo da voz, e os controles levam do começo ao fim sem quebrar.
 */
test('a cena abre e o primeiro beat é narração', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 900 });
  await page.goto('/jornada', { waitUntil: 'networkidle' });

  await expect(page.getByRole('heading', { level: 1, name: 'O arbusto que ardia' })).toBeVisible();
  await expect(page.getByText('Narração', { exact: true })).toBeVisible();
  await expect(page.getByText('Oitenta anos. O rebanho do sogro.')).toBeVisible();

  const cena = page.getByTestId('jornada-cena');
  const canvas = cena.locator('canvas');
  await expect(canvas).toBeVisible();
  const caixa = await canvas.boundingBox();
  expect(caixa!.width).toBeGreaterThan(300);
  expect(caixa!.height).toBeGreaterThan(150);
});

test('a fala de Moisés chega com o versículo do lado', async ({ page }) => {
  await page.goto('/jornada', { waitUntil: 'networkidle' });

  await page.getByRole('button', { name: 'Avançar' }).click();
  await page.getByRole('button', { name: 'Avançar' }).click();

  await expect(page.getByText('Moisés', { exact: true })).toBeVisible();
  await expect(page.getByText('Eu estava com o rebanho quando vi um arbusto')).toBeVisible();
  await expect(page.getByText('Êxodo 3:1-4')).toBeVisible();
});

test('começar toca a narração, e o arquivo é servido', async ({ page, request }) => {
  await expectClipServed(request, '/vozes/j-01-arbusto-a.mp3');

  await page.goto('/jornada', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Começar' }).click();

  await expectClipPlaying(page, '/vozes/j-01-arbusto-a.mp3');
});

test('avançar até o fim mostra o encerramento e permite ver de novo', async ({ page }) => {
  // a cena é WebGL em software no runner do CI: cada Avançar redesenha o canvas e a animação
  // leva bem mais que os 30 s padrão; o produto não mudou, o relógio do teste precisa dizer isso
  test.slow();
  await page.goto('/jornada', { waitUntil: 'networkidle' });

  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'Avançar' }).click();
  }

  await expect(page.getByText('A cena termina onde o texto termina')).toBeVisible();
  await page.getByRole('button', { name: 'Ver de novo' }).click();
  await expect(page.getByText('Narração', { exact: true })).toBeVisible();
});

test('sem overflow horizontal a 320px, e a cena encolhe junto', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/jornada', { waitUntil: 'networkidle' });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);

  const caixa = await page.getByTestId('jornada-cena').boundingBox();
  expect(caixa!.width).toBeLessThanOrEqual(320);
});
