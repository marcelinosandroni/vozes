import { expect, test } from '@playwright/test';

const NUMBERS = ['188', '192', '100', '190'];
const TEL_HREFS = NUMBERS.map((number) => `tel:${number}`).sort();

test('/ajuda shows CVV 188 above the fold', async ({ page }) => {
  await page.goto('/ajuda');

  const cvv = page.locator('a[href="tel:188"]');
  await expect(cvv).toBeVisible();
  await expect(cvv).toContainText('188');

  const box = await cvv.boundingBox();
  const viewport = page.viewportSize();
  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height);
});

test('every service is a tel: link with the number as text and a 44px target', async ({ page }) => {
  await page.goto('/ajuda');

  const links = page.locator('a[href^="tel:"]');
  await expect(links).toHaveCount(4);

  const hrefs = await links.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('href') ?? '')
  );
  expect(hrefs.sort()).toEqual(TEL_HREFS);

  for (const number of NUMBERS) {
    const link = page.locator(`a[href="tel:${number}"]`);
    await expect(link).toContainText(number);

    const box = await link.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

test('the keyboard reaches all four numbers', async ({ page }) => {
  await page.goto('/ajuda');

  const reached = new Set<string>();
  for (let press = 0; press < 40 && reached.size < TEL_HREFS.length; press++) {
    await page.keyboard.press('Tab');
    const href = await page.evaluate(() => {
      const active = document.activeElement;
      return active instanceof HTMLAnchorElement ? active.getAttribute('href') : null;
    });
    if (href?.startsWith('tel:')) reached.add(href);
  }

  expect([...reached].sort()).toEqual(TEL_HREFS);
});

test('the crisis panel is a labelled region headed by an h1', async ({ page }) => {
  await page.goto('/ajuda');

  const region = page.getByRole('region', { name: 'Ajuda agora' });
  await expect(region).toBeVisible();

  const headings = page.locator('h1');
  await expect(headings).toHaveCount(1);
  await expect(headings).toHaveText('Ajuda agora');
});

test('no verse, prayer or citation appears above the numbers', async ({ page }) => {
  await page.goto('/ajuda');

  const firstHeadingIsCrisisTitle = await page.evaluate(
    () => document.querySelector('main h1')?.textContent?.trim() ?? ''
  );
  expect(firstHeadingIsCrisisTitle).toBe('Ajuda agora');

  const verseBeforeNumbers = await page.evaluate(() => {
    const firstNumber = document.querySelector('a[href^="tel:"]');
    if (!firstNumber) return true;
    return Array.from(document.querySelectorAll('blockquote, .scripture')).some((verse) =>
      Boolean(firstNumber.compareDocumentPosition(verse) & Node.DOCUMENT_POSITION_PRECEDING)
    );
  });
  expect(verseBeforeNumbers).toBe(false);
});

test('320px without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/ajuda');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});
