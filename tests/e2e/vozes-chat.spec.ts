import { expect, test, type Page } from '@playwright/test';

/**
 * The conversation now asks `POST /api/vozes/chat`. Every test here mocks that endpoint with
 * `page.route` — no test ever calls the real model. The local server, when not mocked, has no
 * API key, so the rest of the suite still answers through the local engine.
 */

const choir = (page: Page) => page.getByRole('list', { name: 'Vozes' });

const modelAnswer = (fala: string, citacoes: string[]) => ({
  fala,
  citacoes,
  contexto: 'A voz respondeu a partir do que viveu, e a citação está ao lado.',
  recusas: [],
  fonte: 'modelo'
});

const fulfil = (route: import('@playwright/test').Route, fala: string, citacoes: string[]) =>
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(modelAnswer(fala, citacoes))
  });

async function openVoice(page: Page, name: string) {
  await page.goto('/vozes');
  await choir(page)
    .getByRole('button', { name: new RegExp(`^${name}`) })
    .click();
}

async function send(page: Page, text: string) {
  await page.getByLabel(/Sua palavra/).fill(text);
  await page.getByRole('button', { name: 'Enviar' }).click();
}

test('a model answer appears as a bubble with its citation, and the request carries the voice', async ({
  page
}) => {
  const requests: unknown[] = [];
  await page.route('**/api/vozes/chat', async (route) => {
    requests.push(route.request().postDataJSON());
    await fulfil(route, 'Eu tive medo e mesmo assim fiquei.', ['Êxodo 3:1-4']);
  });

  await openVoice(page, 'Moisés');
  await send(page, 'estou com medo');

  await expect(page.getByText('Eu tive medo e mesmo assim fiquei.')).toBeVisible();
  const citacoes = page.getByRole('list', { name: 'Citações' });
  await expect(citacoes).toBeVisible();
  await expect(citacoes.getByRole('listitem')).toHaveText(['Êxodo 3:1-4']);

  expect(requests).toHaveLength(1);
  const body = requests[0] as {
    voiceId: string;
    mensagens: { role: string; content: string }[];
  };
  expect(body.voiceId).toBe('moises');
  expect(body.mensagens.at(-1)).toEqual({ role: 'user', content: 'estou com medo' });
});

test('the waiting state is visible while the answer has not arrived', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route('**/api/vozes/chat', async (route) => {
    await gate;
    await fulfil(route, 'A resposta chegou depois.', ['Êxodo 3:1-4']);
  });

  await openVoice(page, 'Moisés');
  await send(page, 'estou com medo');

  const conversation = page.getByRole('region', { name: /Conversar com Moisés/ });
  const loading = conversation.getByRole('status');
  await expect(loading).toBeVisible();
  await expect(loading).toContainText('Moisés');

  release();

  await expect(page.getByText('A resposta chegou depois.')).toBeVisible();
  await expect(loading).toHaveCount(0);
});

test('an invented citation never reaches the screen', async ({ page }) => {
  await page.route('**/api/vozes/chat', (route) =>
    fulfil(route, 'Eu vi o arbusto que ardia.', ['Êxodo 3:1-4', 'João 20:16', 'Gênesis 1:1'])
  );

  await openVoice(page, 'Moisés');
  await send(page, 'o que você viu?');

  await expect(page.getByText('Eu vi o arbusto que ardia.')).toBeVisible();
  await expect(page.locator('cite')).toHaveText(['Êxodo 3:1-4']);
  await expect(page.getByText('João 20:16')).toHaveCount(0);
  await expect(page.getByText('Gênesis 1:1')).toHaveCount(0);
});

test('a response whose only citations are invented falls back to the local engine', async ({
  page
}) => {
  await page.route('**/api/vozes/chat', (route) =>
    fulfil(route, 'Eu inventei tudo isso.', ['Gênesis 1:1'])
  );

  await openVoice(page, 'Moisés');
  await send(page, 'estou com medo');

  await expect(page.getByText('Eu inventei tudo isso.')).toHaveCount(0);
  await expect(
    page.getByRole('list', { name: 'Citações' }).getByRole('listitem').first()
  ).toHaveText(/\d+:\d+/);
});

test('a failing endpoint falls back to the local engine without breaking the screen', async ({
  page
}) => {
  await page.route('**/api/vozes/chat', (route) =>
    route.fulfill({ status: 500, contentType: 'text/plain', body: 'provider stack trace' })
  );

  await openVoice(page, 'Moisés');
  await send(page, 'estou com medo');

  await expect(page.getByRole('list', { name: 'Citações' })).toBeVisible();
  await expect(page.locator('cite').first()).toHaveText(/\d+:\d+/);
  await expect(page.getByText('provider stack trace')).toHaveCount(0);
});

test('a dropped connection also falls back to the local engine', async ({ page }) => {
  await page.route('**/api/vozes/chat', (route) => route.abort());

  await openVoice(page, 'Moisés');
  await send(page, 'estou com medo');

  await expect(page.getByRole('list', { name: 'Citações' })).toBeVisible();
  await expect(page.locator('cite').first()).toHaveText(/\d+:\d+/);
});

test('switching voices keeps the conversation of each one', async ({ page }) => {
  await page.route('**/api/vozes/chat', async (route) => {
    const body = route.request().postDataJSON() as { voiceId: string };
    const answers: Record<string, { fala: string; citacoes: string[] }> = {
      moises: { fala: 'Moisés falou do mar aberto.', citacoes: ['Êxodo 3:1-4'] },
      davi: { fala: 'Davi falou das ovelhas.', citacoes: ['1 Samuel 16:11'] }
    };
    const answer = answers[body.voiceId] ?? answers.moises;
    await fulfil(route, answer.fala, answer.citacoes);
  });

  await openVoice(page, 'Moisés');
  await send(page, 'tenho medo do mar');
  await expect(page.getByText('Moisés falou do mar aberto.')).toBeVisible();

  await choir(page).getByRole('button', { name: /^Davi/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /Conversar com Davi/ })).toBeVisible();
  await expect(page.getByText('Moisés falou do mar aberto.')).toHaveCount(0);

  await send(page, 'tenho medo do gigante');
  await expect(page.getByText('Davi falou das ovelhas.')).toBeVisible();

  await choir(page)
    .getByRole('button', { name: /^Moisés/ })
    .click();
  await expect(page.getByText('Moisés falou do mar aberto.')).toBeVisible();
  await expect(page.getByText('Davi falou das ovelhas.')).toHaveCount(0);
  await expect(page.getByText('tenho medo do mar')).toBeVisible();
});
