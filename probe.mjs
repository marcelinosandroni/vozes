import { chromium, devices } from '@playwright/test';
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Pixel 7'] });
const page = await ctx.newPage();
await page.goto('http://127.0.0.1:5199/orar');
const seq = [];
for (let i = 0; i < 24; i++) {
  await page.keyboard.press('Tab');
  seq.push(await page.evaluate(() => {
    const a = document.activeElement;
    return a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 24);
  }));
}
console.log(seq.join(' | '));
await browser.close();
