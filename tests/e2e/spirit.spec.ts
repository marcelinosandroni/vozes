import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';

/**
 * O espírito é decoração: precisa existir, se mover, e nunca atrapalhar. Estes testes cobrem as três
 * coisas — e a quarta, que é sumir do movimento quando a pessoa pede menos movimento.
 */
const hash = (buffer: Buffer) => createHash('sha1').update(buffer).digest('hex');

test('o espírito se move, e para entre um trecho e outro', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/', { waitUntil: 'networkidle' });
  const canvas = page.locator('[data-testid=spirit] canvas');
  await expect(canvas).toBeVisible();
  await expect(page.locator('[data-testid=spirit]')).toHaveCSS('pointer-events', 'none');

  // o ciclo do espírito tem viagem e pausa; com a máquina carregada (suíte inteira em paralelo)
  // as cinco janelas fixas podem cair todas na pausa. Espera a mudança aparecer, com teto de 20s,
  // em vez de exigir que caia nos 6 primeiros segundos.
  const frames: string[] = [];
  const until = Date.now() + 20_000;
  while (Date.now() < until && new Set(frames).size < 2) {
    frames.push(hash(await canvas.screenshot()));
    await page.waitForTimeout(800);
  }

  expect(new Set(frames).size).toBeGreaterThan(1);
  expect(errors).toEqual([]);
});

test('o overlay não engole clique nenhum', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('main').getByRole('link').first();
  const target = await link.getAttribute('href');
  await link.click();
  await expect(page).toHaveURL(new RegExp((target ?? '/').replace(/^\//, '\\/')));
});

test('com menos movimento, a estrela fica parada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });

  const canvas = page.locator('[data-testid=spirit] canvas');
  await expect(canvas).toBeVisible();

  const first = hash(await canvas.screenshot());
  await page.waitForTimeout(1600);
  const second = hash(await canvas.screenshot());

  expect(second).toBe(first);
});
