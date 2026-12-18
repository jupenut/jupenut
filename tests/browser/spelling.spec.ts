// British and American spelling, end to end: choose it in Settings, check
// some text, then accept one flag and ignore the deliberate one.

import { settingsSaved } from './saved';
import { expect, test, type Page } from '@playwright/test';

const APP = 'http://localhost:4173/';

async function pasteAndCheck(page: Page, lines: string[]): Promise<void> {
  await page.goto(APP);
  const html = lines.map((t) => `<p style="margin:0;text-indent:36pt">${t}</p>`).join('');
  await page.getByRole('textbox', { name: 'Paste your text here' }).evaluate((el, h) => {
    const data = new DataTransfer();
    data.setData('text/html', h);
    data.setData('text/plain', 'x');
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: data });
    el.dispatchEvent(event);
  }, html);
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
}

const card = (page: Page) => page.locator('#review-card');
const sheet = (page: Page) => page.locator('.sheet');
const TEXT = ['The scanner was a donut shaped device.', 'Later he ate a donut and felt better.'];

test('spelling is off until chosen', async ({ page }) => {
  await pasteAndCheck(page, TEXT);
  await expect(page.getByText('Nothing left to review.')).toBeVisible();
});

test('British English flags American spellings, and each can be accepted or ignored', async ({ page }) => {
  await page.goto(`${APP}#settings`);
  await page.getByRole('radio', { name: /^British English colour, realise/ }).check();
  await settingsSaved(page, (p) => p.spelling === 'british');
  await pasteAndCheck(page, TEXT);
  await expect(card(page)).toContainText('1 of 2');
  await expect(card(page)).toContainText('British and American spelling');
  await expect(card(page)).toContainText('“donut” is an American spelling. British English uses “doughnut”.');
  // The scanner's donut is deliberate.
  await card(page).getByRole('button', { name: 'Ignore', exact: true }).click();
  await expect(card(page)).toContainText('1 of 1');
  await card(page).getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByText('Nothing left to review.')).toBeVisible();
  await expect(sheet(page)).toContainText('a donut shaped device');
  await expect(sheet(page)).toContainText('ate a doughnut');
});

test('American English flags British spellings', async ({ page }) => {
  await page.goto(`${APP}#settings`);
  await page.getByRole('radio', { name: /^American English/ }).check();
  await settingsSaved(page, (p) => p.spelling === 'american');
  await pasteAndCheck(page, ['The colour of the doughnut was grey.']);
  await expect(card(page)).toContainText('1 of 1');
  await expect(card(page)).toContainText('“colour” is a British spelling. American English uses “color”.');
});
