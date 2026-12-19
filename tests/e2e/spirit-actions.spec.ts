import { expect, test } from '@playwright/test';

/**
 * Cada ação do anjinho pode ser forçada com `?espirito=<ação>`, então dá para conferir uma por uma
 * em vez de esperar o sorteio. O teste checa que a ação é a pedida, que o estado aparece no DOM e
 * que nada estoura erro de console.
 */
const ACOES = [
  'point',
  'shoot',
  'hearts',
  'fade',
  'teleport',
  'abduct',
  'wave',
  'bounce',
  'sleep',
  'blink'
];

for (const acao of ACOES) {
  test(`ação ${acao}: roda sem erro e se identifica`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto(`/?espirito=${acao}`);
    const spirit = page.locator('[data-testid=spirit]');

    await expect(spirit).toHaveAttribute('data-spirit-state', new RegExp(`angel:${acao}`), {
      timeout: 8000
    });
    await expect(page.locator('[data-testid=spirit] canvas')).toBeVisible();

    expect(errors).toEqual([]);
  });
}

test('o cometa voa com a cabeça na frente', async ({ page }) => {
  await page.goto('/');

  const amostras: { x: number; y: number; heading: number; state: string }[] = [];
  for (let i = 0; i < 70; i++) {
    const el = page.locator('[data-testid=spirit]');
    const [px, heading, state] = await Promise.all([
      el.getAttribute('data-spirit-px'),
      el.getAttribute('data-spirit-heading'),
      el.getAttribute('data-spirit-state')
    ]);
    if (px && heading && state) {
      const [x, y] = px.split(',').map(Number);
      amostras.push({ x, y, heading: Number(heading), state });
    }
    await page.waitForTimeout(180);
  }

  const viagens = amostras.filter(
    (a) => a.state.startsWith('comet') || a.state.startsWith('meteor')
  );
  expect(viagens.length).toBeGreaterThan(0);

  // entre duas amostras em viagem, o deslocamento tem de concordar com o rumo (senão é cauda na frente)
  let conferidos = 0;
  for (let i = 1; i < amostras.length; i++) {
    const a = amostras[i - 1];
    const b = amostras[i];
    if (!b.state.startsWith('comet') && !b.state.startsWith('meteor')) continue;

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (Math.hypot(dx, dy) < 6) continue; // parado ou quase: nada a conferir

    const rad = (b.heading * Math.PI) / 180;
    // nesta tela y cresce para baixo, então a componente vertical do rumo inverte de sinal
    const alinhamento = (dx * Math.cos(rad) + -dy * Math.sin(rad)) / Math.hypot(dx, dy);
    expect(alinhamento).toBeGreaterThan(0.6);
    conferidos += 1;
  }

  expect(conferidos).toBeGreaterThan(0);
});
