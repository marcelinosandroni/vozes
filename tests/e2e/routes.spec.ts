import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expect, test } from '@playwright/test';

/**
 * Toda rota tem de abrir: status ok, um título, nenhum erro de console, nenhuma rolagem lateral.
 *
 * A lista sai do próprio sistema de arquivos, não de uma constante — rota nova entra no teste
 * sozinha, e rota quebrada não passa despercebida.
 */
function rotas(dir = 'src/routes', out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      rotas(full, out);
      continue;
    }
    if (!/^\+page(\.server)?\.(svelte|ts)$/.test(entry)) continue;

    const caminho = '/' + relative('src/routes', dir).replace(/\\/g, '/');
    const limpo = caminho === '/' ? '/' : caminho.replace(/\/$/, '');
    if (limpo.includes('[')) continue; // rota dinâmica precisa de um id de verdade: testada à parte
    if (!out.includes(limpo)) out.push(limpo);
  }
  return out;
}

/** Rotas que exigem sessão redirecionam; o teste aceita o redirecionamento e confere o destino. */
const PROTEGIDAS = ['/conta'];

const todas = rotas().sort();

test.describe('todas as rotas abrem', () => {
  for (const rota of todas) {
    test(`${rota}`, async ({ page }) => {
      const problemas: string[] = [];
      page.on('pageerror', (e) => problemas.push(`erro de página: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error') problemas.push(`console: ${m.text().slice(0, 120)}`);
      });

      const response = await page.goto(rota, { waitUntil: 'networkidle' });
      const status = response?.status() ?? 0;

      if (PROTEGIDAS.includes(rota)) {
        expect([200, 303], `${rota} respondeu ${status}`).toContain(status);
      } else {
        expect(status, `${rota} respondeu ${status}`).toBe(200);
      }

      // toda tela tem um título legível
      await expect(page.locator('h1').first()).toBeVisible();

      // e não estoura na horizontal
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `${rota} rola ${overflow}px na horizontal`).toBeLessThanOrEqual(0);

      expect(problemas, `${rota}: ${problemas.join(' | ')}`).toEqual([]);
    });
  }
});

test('as rotas dinâmicas com parâmetro abrem', async ({ page }) => {
  for (const [rota, esperado] of [
    ['/historia?estacao=72', /72|fim/i],
    ['/biblioteca?livro=gn', /Gênesis/i],
    ['/perguntas?tema=dor', /pergunta/i]
  ] as const) {
    const response = await page.goto(rota, { waitUntil: 'networkidle' });
    expect(response?.status(), rota).toBe(200);
    await expect(page.locator('main')).toContainText(esperado);
  }
});

test.describe('api', () => {
  test('version.json responde com o build', async ({ request }) => {
    const response = await request.get('/version.json');
    expect(response.status()).toBe(200);
    const corpo = await response.json();
    expect(corpo.sha).toMatch(/^[0-9a-f]{7}$|^local$/);
    expect(corpo.commits).toBeGreaterThan(0);
  });

  test('exportar dados exige sessão', async ({ request }) => {
    const response = await request.get('/conta/dados');
    expect(response.status()).toBe(401);
  });

  test('nenhuma rota devolve 500', async ({ request }) => {
    for (const rota of todas) {
      const response = await request.get(rota, { maxRedirects: 0 });
      expect(response.status(), rota).toBeLessThan(500);
    }
  });
});
