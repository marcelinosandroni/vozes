import { expect, test } from '@playwright/test';

/**
 * A estrela é enfeite: se ela parar em cima do parágrafo, virou obstáculo. O componente publica a
 * própria posição em `data-spirit`, então dá para provar isso sem ler pixels.
 */
test('a estrela fica nas margens, nunca sobre a coluna de leitura', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(800);

  const samples: { x: number; y: number }[] = [];
  for (let i = 0; i < 18; i++) {
    const raw = await page.locator('[data-testid=spirit]').getAttribute('data-spirit');
    if (raw) {
      const [x, y] = raw.split(',').map(Number);
      samples.push({ x, y });
    }
    await page.waitForTimeout(400);
  }

  expect(samples.length).toBeGreaterThan(5);

  const box = await page.locator('main').boundingBox();
  const viewport = page.viewportSize()!;
  const content = {
    x0: box!.x / viewport.width,
    x1: (box!.x + box!.width) / viewport.width,
    y0: box!.y / viewport.height,
    y1: (box!.y + box!.height) / viewport.height
  };

  const inside = samples.filter(
    (p) => p.x > content.x0 + 0.01 && p.x < content.x1 - 0.01 && p.y > content.y0 + 0.01 && p.y < content.y1 - 0.01
  );

  expect(inside, `parou sobre o texto em: ${JSON.stringify(inside.slice(0, 3))}`).toHaveLength(0);
});
