import { expect, type APIRequestContext, type Page } from '@playwright/test';

/**
 * Duas provas para áudio, e nenhuma delas escuta evento de rede.
 *
 * Contar `page.on('response')` de mídia é corrida: o navegador pede por faixa, pode servir do cache,
 * e o evento às vezes não chega na página. Isso já produziu teste que passa sozinho e falha no
 * conjunto. Aqui a prova é o arquivo servido (200/206) e o próprio player dizendo no <html> o que fez.
 */

export async function expectClipServed(request: APIRequestContext, clip: string): Promise<void> {
  const resposta = await request.get(clip);
  expect([200, 206], `${clip} não foi servido`).toContain(resposta.status());
  expect(resposta.headers()['content-type'] ?? '').toContain('audio');
}

export async function expectClipPlaying(page: Page, clip: string): Promise<void> {
  await expect
    .poll(async () => page.evaluate(() => document.documentElement.dataset.clip ?? ''), {
      message: `o player não começou ${clip}`
    })
    .toContain(`playing ${clip}`);
}
