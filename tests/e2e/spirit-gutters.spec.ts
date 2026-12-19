import { expect, test } from '@playwright/test';

/**
 * A estrela é enfeite: se ela parar em cima do parágrafo, virou obstáculo. O componente publica a
 * própria posição em `data-spirit`, então dá para provar isso sem ler pixels.
 */
test('a estrela fica nas margens, nunca sobre a coluna de leitura', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(800);

  // Só o repouso conta: atravessar a coluna durante a viagem é o voo, não um pouso sobre o texto.
  const samples: { x: number; y: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const el = page.locator('[data-testid=spirit]');
    const [raw, state] = await Promise.all([
      el.getAttribute('data-spirit'),
      el.getAttribute('data-spirit-state')
    ]);
    const resting = state?.startsWith('star') || state?.startsWith('angel');
    if (raw && resting) {
      const [x, y] = raw.split(',').map(Number);
      samples.push({ x, y });
    }
    await page.waitForTimeout(300);
  }

  expect(samples.length).toBeGreaterThan(5);

  // O que importa é não cobrir as letras: medimos os blocos de texto, não a caixa do main (que
  // inclui o preenchimento e chega até a borda).
  const texto = await page.evaluate(() => {
    const alvos = document.querySelectorAll(
      'main h1, main h2, main h3, main p, main li, main blockquote'
    );
    return [...alvos]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 30 && r.height > 8)
      .map((r) => ({
        x0: r.left / innerWidth,
        x1: r.right / innerWidth,
        y0: r.top / innerHeight,
        y1: r.bottom / innerHeight
      }));
  });

  const inside = samples.filter((p) =>
    texto.some(
      (t) => p.x > t.x0 - 0.01 && p.x < t.x1 + 0.01 && p.y > t.y0 - 0.01 && p.y < t.y1 + 0.01
    )
  );

  expect(inside, `parou sobre o texto em: ${JSON.stringify(inside.slice(0, 3))}`).toHaveLength(0);
});
