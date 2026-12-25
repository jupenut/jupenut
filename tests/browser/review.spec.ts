// Reviewing findings, undo, Before and after, reports and Finish, in the built app.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { settingsSaved } from './saved';
import { expect, test, type Page } from '@playwright/test';
import { openDocx } from '../../src/engine/docx/read';
import { paragraphText } from '../../src/engine/model';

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

test('accepting and ignoring suggestions one at a time', async ({ page }) => {
  await pasteAndCheck(page, ['What?? she asked.', 'He waved - then left.']);
  await expect(card(page)).toContainText('1 of 2');
  await expect(card(page)).toContainText('Repeated punctuation');
  await card(page).getByRole('button', { name: 'Accept' }).click();
  await expect(sheet(page)).toContainText('What? she asked.');
  await expect(card(page)).toContainText('1 of 1');
  await expect(card(page)).toContainText('Mixed dashes');
  await card(page).getByRole('button', { name: 'Ignore', exact: true }).click();
  await expect(page.getByText('Nothing left to review.')).toBeVisible();
  await expect(sheet(page)).toContainText('He waved - then left.');
});

test('previous and next move through the queue', async ({ page }) => {
  await pasteAndCheck(page, ['What??', 'Why!!', 'He waved - then left.']);
  await expect(card(page)).toContainText('1 of 3');
  await card(page).getByRole('button', { name: 'Next' }).click();
  await expect(card(page)).toContainText('2 of 3');
  await card(page).getByRole('button', { name: 'Previous' }).click();
  await expect(card(page)).toContainText('1 of 3');
});

test('ignore all like this, and always ignore saved to settings', async ({ page }) => {
  await pasteAndCheck(page, ['What??', 'Really??', 'Oh!!']);
  await card(page).getByRole('button', { name: 'Ignore all 2 like this' }).click();
  await expect(card(page)).toContainText('1 of 1');
  page.once('dialog', (d) => d.accept());
  await card(page).getByRole('button', { name: 'Always ignore this' }).click();
  await expect(page.getByText('Nothing left to review.')).toBeVisible();
  await settingsSaved(page, (p) => (p.exceptions as unknown[]).length > 0);
  await page.goto(`${APP}#settings`);
  await expect(page.locator('.exceptions')).toContainText('!!');
  await expect(page.locator('.exceptions')).toContainText('Repeated punctuation');
});

test('undoing and redoing corrections, including automatic ones', async ({ page }) => {
  await pasteAndCheck(page, ['"Hi," she said...']);
  await expect(sheet(page)).toContainText('“Hi,” she said…');
  await page.getByRole('tab', { name: /Corrections/ }).click();
  const ellipsis = page.locator('.item', { hasText: '…' });
  await ellipsis.getByRole('button', { name: 'Undo' }).click();
  await expect(sheet(page)).toContainText('“Hi,” she said...');
  await ellipsis.getByRole('button', { name: 'Redo' }).click();
  await expect(sheet(page)).toContainText('“Hi,” she said…');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Undo all corrections' }).click();
  await expect(sheet(page)).toContainText('"Hi," she said...');
});

test('Before and after on a correction shows its sentence both ways', async ({ page }) => {
  await pasteAndCheck(page, ['"Hi,"  she said.', 'Unchanged paragraph.']);
  await expect(page.getByRole('tab')).toHaveText([/^Review/, /^Corrections/, 'Repetition']);
  await page.getByRole('tab', { name: /Corrections/ }).click();
  const item = page.locator('.items .item').filter({ hasText: 'Straight quotes' }).first();
  const toggle = item.getByRole('button', { name: 'Before and after' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(item.locator('.pair del')).toHaveText('"');
  await expect(item.locator('.pair ins')).toHaveText('“');
  await expect(item.locator('.pair')).toContainText('Hi,');
  await toggle.click();
  await expect(item.locator('.pair')).toHaveCount(0);
});

test('the list of changes downloads from the Corrections tab, as a spreadsheet and a web page', async ({ page }) => {
  await pasteAndCheck(page, ['"Hi,"  she said.', 'What??']);
  await page.getByRole('tab', { name: /Corrections/ }).click();
  const csvPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'List of changes (spreadsheet)' }).click();
  const csv = await csvPromise;
  expect(csv.suggestedFilename()).toMatch(/^Pasted-text-changes-\d{4}-\d{2}-\d{2}\.csv$/);
  const csvText = readFileSync(await csv.path(), 'utf8');
  expect(csvText).toContain('"Straight quotes","Paragraph 1","Corrected automatically"');
  expect(csvText).toContain('"Repeated punctuation","Paragraph 2","Not reviewed"');

  const htmlPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'List of changes (web page)' }).click();
  const html = readFileSync(await (await htmlPromise).path(), 'utf8');
  expect(html).toContain('<title>Changes: Pasted text</title>');
  await expect(page.getByText('List of changes saved.')).toBeVisible();
});

test('the review comes first, then what to do when you’re done, then the text', async ({ page }) => {
  await pasteAndCheck(page, ['"Hi,"  she said.', 'What??']);
  const top = async (selector: string) => (await page.locator(selector).first().boundingBox())!.y;
  const review = await top('#review-card');
  const done = await top('h2#done-heading');
  const sheet = await top('.sheet');
  expect(review).toBeLessThan(done);
  expect(done).toBeLessThan(sheet);
  await expect(page.locator('.card.actions')).not.toContainText('List of changes');
  await expect(page.locator('.card.actions')).toContainText('Undo any of them under Corrections. The Word file');
});

test('Finish clears the text and returns to the start', async ({ page }) => {
  await pasteAndCheck(page, ['Two  spaces.']);
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Finish and clear' }).click();
  await expect(page.getByRole('heading', { name: 'Check your writing' })).toBeVisible();
});

test('a Word file is saved with the decisions made in review', async ({ page }) => {
  await page.goto(APP);
  await page.getByLabel('Word file').setInputFiles(resolve('tests/fixtures/docx/python-docx-novel.docx'));
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByText(/Every integrity check passed/)).toBeVisible({ timeout: 15000 });

  // Undo one automatic correction and accept one suggestion.
  await page.getByRole('tab', { name: /Corrections/ }).click();
  await page.locator('.item', { hasText: 'Come here' }).first().getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('tab', { name: /^Review/ }).click();
  await page.locator('summary', { hasText: 'Repeated punctuation' }).click();
  await page.locator('.item', { hasText: 'What??' }).first().getByRole('button', { name: 'Review this' }).click();
  await card(page).getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByText(/Every integrity check passed/)).toBeVisible({ timeout: 15000 });

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save corrected Word file' }).click();
  const saved = await openDocx(new Uint8Array(readFileSync(await (await downloadPromise).path())), 'saved.docx');
  const texts = saved.manuscript.paragraphs.map(paragraphText);
  expect(texts.filter((t) => t.includes('Come here')).some((t) => t.startsWith('"Come here,'))).toBe(true);
  expect(texts.some((t) => t.startsWith('What? Nobody'))).toBe(true);
});

test('automatic corrections can be undone straight from the list', async ({ page }) => {
  await pasteAndCheck(page, ['"Hi," she said...']);
  await expect(page.getByText('Nothing left to review.')).toBeVisible();
  await expect(page.getByText(/corrected automatically. You can undo any of those/)).toBeVisible();
  await page.locator('summary', { hasText: 'Three full stops' }).click();
  const item = page.locator('.items .item', { hasText: '…' });
  await item.getByRole('button', { name: 'Undo' }).click();
  await expect(sheet(page)).toContainText('“Hi,” she said...');
  await item.getByRole('button', { name: 'Redo' }).click();
  await expect(sheet(page)).toContainText('“Hi,” she said…');
});

test('the Repetition tab lists words to watch and echoes, and points to them in the text', async ({ page }) => {
  await page.goto(`${APP}#settings`);
  await page.getByLabel('Word', { exact: true }).fill('gaze');
  await page.getByRole('button', { name: 'Add word' }).click();
  await expect(page.getByRole('button', { name: 'Remove gaze' })).toBeVisible();
  await page.goto(APP);
  await pasteAndCheck(page, ['Her gaze fell on the door. The door was locked, and she gazed at it.', 'Nothing else.']);
  await page.getByRole('tab', { name: 'Repetition' }).click();
  const panel = page.locator('.repetition');
  await expect(panel.getByText('Your words to watch')).toBeVisible();
  await expect(panel.locator('summary').filter({ hasText: 'gaze' }).first()).toContainText('twice');
  await expect(panel.getByText('This needs at least 2,000 words')).toBeVisible();
  const door = panel.locator('details').filter({ has: page.locator('summary strong', { hasText: /^door$/ }) });
  await door.locator('summary').click();
  await door.getByRole('button', { name: 'Show in text' }).first().click();
  await expect(page.locator('.spot-bar')).toContainText('door');
  await expect(page.locator('.spot-bar').getByRole('button', { name: 'Replay' })).toHaveCount(0);
  await expect(page.locator('.sheet .flash')).toHaveCount(2);
  await page.getByRole('button', { name: 'Back to review' }).click();
  await expect(page.locator('.spot-bar')).toHaveCount(0);
});

test('the three review tabs fit on a phone without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await pasteAndCheck(page, ['"Hi,"  she said.', 'What??']);
  const [scroll, client] = await page.locator('.tabs').evaluate((el) => [el.scrollWidth, el.clientWidth]);
  expect(scroll).toBeLessThanOrEqual(client);
});
