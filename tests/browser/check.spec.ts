// Checking pasted text end to end, in the built app.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { settingsSaved } from './saved';
import { expect, test, type Page } from '@playwright/test';

const APP = 'http://localhost:4173/';

async function paste(page: Page, html: string, text: string): Promise<void> {
  await page.getByRole('textbox', { name: 'Paste your text here' }).evaluate(
    (el, [h, t]) => {
      const data = new DataTransfer();
      if (h) data.setData('text/html', h);
      data.setData('text/plain', t!);
      const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'clipboardData', { value: data });
      el.dispatchEvent(event);
    },
    [html, text],
  );
  await expect(page.getByRole('heading', { name: 'Your text' })).toBeVisible();
}

const MESSY = [
  '"Come here," she said.  He waved - then left...',
  "He didn't answer . The girls' coats hung by the door.",
  'What??',
].map((t) => `<p style="margin:0;text-indent:36pt">${t}</p>`).join('');

test('checking corrects what’s certain and lists the rest for review', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(APP)) outside.push(r.url()); });
  await page.goto(APP);
  await paste(page, MESSY, 'plain');
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();

  // Automatic: quotes, apostrophes, the double space, the ellipsis, the space before the full stop.
  await expect(page.locator('.sheet')).toContainText('“Come here,” she said. He waved - then left…');
  await expect(page.locator('.sheet')).toContainText('He didn’t answer. The girls’ coats');
  // Suggestions wait for review: the hyphen and the doubled question mark stay as they were.
  await expect(page.locator('.sheet')).toContainText('What??');
  await expect(page.getByText(/corrections made/)).toBeVisible();

  await page.locator('summary', { hasText: 'Mixed dashes' }).click();
  await expect(page.locator('.items').getByText('Hyphens used as a dash. Your setting uses an em dash here.')).toBeVisible();
  expect(outside).toEqual([]);
});

test('checking follows the settings', async ({ page }) => {
  await page.goto(`${APP}#settings`);
  await page.getByRole('combobox', { name: 'Straight quotes' }).selectOption('ignore');
  await settingsSaved(page, (p) => (p.checks as Record<string, string>)['straight-quotes'] === 'ignore');
  await page.goto(APP);
  await paste(page, '<p>"Hi," she said.</p>', 'plain');
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
  await expect(page.locator('.sheet')).toContainText('"Hi," she said.');
});

test('a chapter laid out like the Google Docs app sample gets one note, and nothing changes', async ({ page }) => {
  await page.goto(APP);
  await paste(page, readFileSync(resolve('tests/fixtures/clipboard/google-docs-iphone.html'), 'utf8'), 'plain');
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByText('0 corrections made')).toBeVisible();
  await expect(page.locator('#review-card')).toContainText('Blank lines separate your paragraphs');
});

test('going back to editing sets the corrections aside', async ({ page }) => {
  await page.goto(APP);
  await paste(page, '<p>Two  spaces.</p>', 'plain');
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.locator('.sheet')).toContainText('Two spaces.');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Discard check and edit' }).click();
  await expect(page.getByRole('button', { name: 'Check this text' })).toBeVisible();
  await expect(page.locator('.sheet')).toContainText('Two  spaces.');
});

test('a clean text says so', async ({ page }) => {
  await page.goto(APP);
  await paste(page, '<p>“All fine,” she said. It’s done.</p>', 'plain');
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByText('Nothing to correct. Every check came back clean.')).toBeVisible();
});

test('the scan worker has no network tools', async ({ page }) => {
  await page.goto('http://localhost:5173/tests/browser/harness.html');
  await page.waitForFunction(() => window.harnessReady === true);
  expect(await page.evaluate(() => window.workerNetworkBlocked())).toBe(true);
});
