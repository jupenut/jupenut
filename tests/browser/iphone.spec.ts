// Pasting on an iPhone. Safari converts the app's clipboard and can strip the
// markers that say which app it came from, while the font sizes arrive
// inflated (a 12 point chapter came back as 24 point after a round trip).

import { devices, expect, test } from '@playwright/test';

test.use({ ...devices['iPhone 13'] });
test.skip(({ browserName }) => browserName !== 'webkit', 'iPhones run WebKit.');

// No Google Docs or converter markers: just inflated sizes, as Safari hands them over.
const CONVERTED =
  '<p style="margin:0;text-indent:48px;font:25px \'Times New Roman\'">She said it was <i>fine</i>. It was not.</p>' +
  '<p style="margin:0;text-indent:48px;font:25px \'Times New Roman\'">The next paragraph.</p>';

test('font sizes from an iPhone paste are never copied back out', async ({ page }) => {
  await page.goto('http://localhost:5173/tests/browser/harness.html');
  await page.waitForFunction(() => window.harnessReady === true);
  const html = await page.evaluate((h) => window.runCopyHtml(h, ''), CONVERTED);
  expect(html).not.toContain('font-size');
  expect(html).toContain('font-style:italic">fine</span>');
  expect(html).toContain('text-indent:36pt');
});

test('the preview shows normal-sized text and explains why', async ({ page }) => {
  await page.goto('http://localhost:4173/');
  const box = page.getByRole('textbox', { name: 'Paste your text here' });
  await box.evaluate((el, h) => {
    const data = new DataTransfer();
    data.setData('text/html', h);
    data.setData('text/plain', 'x');
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: data });
    el.dispatchEvent(event);
  }, CONVERTED);
  await expect(page.getByText(/Font sizes can’t be trusted when pasting on an iPhone or iPad/)).toBeVisible();
  // 12 point is 16 CSS pixels.
  await expect(page.locator('.sheet span', { hasText: /^fine$/ })).toHaveCSS('font-size', '16px');
});
