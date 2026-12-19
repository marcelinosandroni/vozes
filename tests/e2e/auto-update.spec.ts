import { expect, test } from '@playwright/test';

/**
 * O app se atualiza sozinho quando o build muda. O teste não espera vinte segundos: intercepta a
 * resposta de `/version.json` com um sha novo e confere que a página recarrega — e que não
 * recarrega enquanto alguém está digitando.
 */
test('recarrega sozinho quando existe build novo', async ({ page }) => {
  // headless no CI pode reportar a aba como oculta, e o guard de segurança barra o reload — a
  // visibilidade é parte do cenário, então o teste a fixa antes de qualquer navegação
  await page.addInitScript(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
  });

  await page.goto('/');

  let reloads = 0;
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) reloads += 1;
  });

  await page.route('**/version.json*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ commits: 9999, sha: 'ffff999', builtAt: new Date().toISOString() })
    })
  );

  // dispara a checagem sem esperar o intervalo: o componente reage ao visibilitychange
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect.poll(() => reloads, { timeout: 8000 }).toBeGreaterThan(1);
});

test('não recarrega com o cursor dentro de um campo', async ({ page }) => {
  await page.goto('/perguntas');

  let reloads = 0;
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame()) reloads += 1;
  });

  await page.route('**/version.json*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ commits: 9999, sha: 'ffff999', builtAt: new Date().toISOString() })
    })
  );

  const search = page.getByLabel('Buscar pergunta');
  await search.focus();
  await search.type('fé');

  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForTimeout(1500);

  await expect(page.getByTestId('update-notice')).toBeVisible();
  expect(reloads).toBe(1);
});
