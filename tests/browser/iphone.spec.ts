// Pasting on an iPhone. Safari converts the app's clipboard and can strip the
// markers that say which app it came from, while the font sizes arrive
// inflated (a 12 point chapter came back as 24 point after a round trip).

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { devices, expect, test } from '@playwright/test';
import type { Manuscript } from '../../src/engine/model';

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
  await expect(page.getByText(/Text pasted on an iPhone or iPad doesn’t bring its font sizes/)).toBeVisible();
  // 12 point is 16 CSS pixels.
  await expect(page.locator('.sheet span', { hasText: /^fine$/ })).toHaveCSS('font-size', '16px');
});

test('reads a real Google Docs app paste: paragraphs, blank lines and italics, with no extra line at the end', async ({ page }) => {
  await page.goto('http://localhost:5173/tests/browser/harness.html');
  await page.waitForFunction(() => window.harnessReady === true);
  const html = readFileSync(resolve('tests/fixtures/clipboard/google-docs-iphone.html'), 'utf8');
  const m = (await page.evaluate((h) => window.runImport(h, ''), html)) as Manuscript;
  expect(m.paragraphs.map((p) => p.runs.map((r) => r.text).join(''))).toEqual([
    'Chapter Two: The Long Road',
    '',
    'The morning came grey and slow over the hills, and the house was quiet.',
    '',
    'Too early. Far too early.',
    '',
    'No. She would wait until the light came.',
  ]);
  expect(m.paragraphs[6]!.runs[0]).toMatchObject({ text: 'No.', italic: true, font: 'Georgia' });
  expect(m.reliable).toEqual({ fontSize: false, spaceBefore: false });

  const copied = await page.evaluate((h) => window.runCopyHtml(h, ''), html);
  expect(copied).not.toContain('font-size');
  expect(copied).toContain('color:#000000');
});
