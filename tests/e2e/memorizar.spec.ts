import { expect, test, type Page } from '@playwright/test';

const collectionButtons = (page: Page) =>
  page.getByRole('navigation', { name: 'Coleções', exact: true }).getByRole('button');

const verseButtons = (page: Page) =>
  page.getByRole('navigation', { name: 'Versículos da coleção', exact: true }).getByRole('button');

const practice = (page: Page) => page.getByRole('region', { name: 'Prática', exact: true });

const card = (page: Page) => practice(page).getByRole('article');

/** Focus walker: proves the flow needs no mouse, without faking focus with a locator. */
async function tabTo(page: Page, name: RegExp, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    if ((await focused.count()) === 0) continue;
    const text = await focused.innerText().catch(() => '');
    if (name.test(text ?? '')) return text;
  }
  throw new Error(`keyboard focus never reached ${name}`);
}

test('lists the five collections and opens one at stage 1', async ({ page }) => {
  await page.goto('/memorizar');

  await expect(page.getByRole('heading', { level: 1, name: 'Memorizar' })).toBeVisible();
  await expect(collectionButtons(page)).toHaveCount(5);
  await expect(collectionButtons(page).first()).toContainText('8 versículos');

  await collectionButtons(page).filter({ hasText: 'Coragem' }).click();

  await expect(verseButtons(page)).toHaveCount(8);
  await expect(practice(page).getByRole('heading', { level: 2 })).toHaveText('Ler inteiro');
  await expect(practice(page)).toContainText('Não to mandei eu? Esforça-te e tem bom ânimo');
  await expect(practice(page)).not.toContainText('____');
});

test('advancing to stage 2 blanks a word and keeps the word count', async ({ page }) => {
  await page.goto('/memorizar');

  await collectionButtons(page).filter({ hasText: 'Consolo' }).click();
  await verseButtons(page).filter({ hasText: 'Salmos 23:1' }).click();

  const verse = practice(page).locator('blockquote.masked');
  await expect(verse).toBeVisible();

  const before = (await verse.innerText()).trim().split(/\s+/).length;
  await expect(practice(page)).toContainText('O Senhor é o meu pastor; nada me faltará.');

  await practice(page)
    .getByRole('group', { name: 'Estágio de prática' })
    .getByRole('button', { name: '2. Completar lacunas' })
    .click();

  await expect(practice(page).getByRole('heading', { level: 2 })).toHaveText('Completar lacunas');
  await expect(verse).toContainText('____');
  expect((await verse.innerText()).trim().split(/\s+/).length).toBe(before);
});

test('stage 4 shows the reference alone until the verse is asked for', async ({ page }) => {
  await page.goto('/memorizar');

  await collectionButtons(page).filter({ hasText: 'Sabedoria' }).click();
  await verseButtons(page).filter({ hasText: 'Tiago 1:5' }).click();

  await practice(page)
    .getByRole('group', { name: 'Estágio de prática' })
    .getByRole('button', { name: '4. Recitar' })
    .click();

  await expect(practice(page)).toContainText('Nada na tela além da referência');
  await expect(practice(page)).not.toContainText('peça-a a Deus');

  const reveal = practice(page).getByRole('button', { name: 'Mostrar versículo' });
  await expect(reveal).toHaveAttribute('aria-expanded', 'false');

  await reveal.click();
  await expect(practice(page)).toContainText('peça-a a Deus');
  await expect(practice(page).getByRole('button', { name: 'Ocultar versículo' })).toHaveAttribute(
    'aria-expanded',
    'true'
  );
});

test('a correct answer moves the date and a miss brings it back to today', async ({ page }) => {
  await page.goto('/memorizar');

  await expect(practice(page)).toContainText('Revisão para hoje.');

  await practice(page).getByRole('button', { name: 'Lembrei' }).click();
  await expect(practice(page)).toContainText(/Próxima revisão em \d{1,2} de \w+/);

  await practice(page).getByRole('button', { name: 'Esqueci' }).click();
  await expect(practice(page)).toContainText('Revisão para hoje.');
  await expect(card(page)).not.toContainText(/pontos|ranking|sequência|perdeu|acertos/);
});

test('reaches a verse and a stage with the keyboard alone', async ({ page }) => {
  test.slow();
  await page.goto('/memorizar');

  // Start the walk at the top of the document, not wherever a previous await left focus.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  await tabTo(page, /Coragem/);
  await page.keyboard.press('Enter');
  await expect(collectionButtons(page).filter({ hasText: 'Coragem' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  await tabTo(page, /Isaías 41:10/);
  await page.keyboard.press('Enter');
  await expect(practice(page)).toContainText('Não temas, porque eu sou contigo');

  await tabTo(page, /2\. Completar lacunas/);
  await page.keyboard.press('Enter');
  await expect(practice(page).locator('blockquote.masked')).toContainText('____');
});

test('no horizontal overflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/memorizar');

  await collectionButtons(page).filter({ hasText: 'Promessas' }).click();
  await practice(page)
    .getByRole('group', { name: 'Estágio de prática' })
    .getByRole('button', { name: '2. Completar lacunas' })
    .click();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
