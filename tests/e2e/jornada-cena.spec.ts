import { expect, test } from '@playwright/test';

/**
 * Guarda contra o defeito que já aconteceu: um mapa de grão escuro multiplicou as dunas e a cena
 * saiu preta. A cena publica luminância do grão, número de chamas e de dunas — e o teste cobra.
 * Não é decoração: é o que impede a próxima regressão silenciosa.
 */
test('a cena publica o que desenhou, e o grão não apaga a areia', async ({ page }) => {
  test.slow(); // WebGL em software no CI: o canvas demora a assentar
  await page.setViewportSize({ width: 1200, height: 820 });
  await page.goto('/jornada', { waitUntil: 'networkidle' });

  const cena = page.getByTestId('jornada-cena');
  await expect(cena.locator('canvas')).toBeVisible();

  await expect.poll(async () => cena.getAttribute('data-grain-luma')).not.toBeNull();

  const luma = Number(await cena.getAttribute('data-grain-luma'));
  expect(luma, 'grão escuro apaga as dunas: mapa precisa ser claro').toBeGreaterThan(200);
  expect(luma).toBeLessThanOrEqual(255);

  // sete línguas de corpo, mais os núcleos claros das ímpares
  const chamas = Number(await cena.getAttribute('data-flames'));
  expect(chamas).toBeGreaterThanOrEqual(7);
  expect(chamas).toBeLessThanOrEqual(14);
  expect(await cena.getAttribute('data-dunes')).toBe('3');
});

test('a cena desenha pixels de verdade, não um retângulo de cor', async ({ page }) => {
  test.slow(); // screenshot de canvas grande em WebGL de software: rápido no GPU, lento no runner
  await page.setViewportSize({ width: 1200, height: 820 });
  await page.goto('/jornada', { waitUntil: 'networkidle' });

  const buffer = await page.getByTestId('jornada-cena').screenshot();
  // PNG varia de tamanho com detalhe; cena chapada comprime a quase nada
  expect(buffer.length, 'cena sem detalhe').toBeGreaterThan(20_000);
});
