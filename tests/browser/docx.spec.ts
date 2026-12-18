// Opening, checking and saving Word files in the built app.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { openDocx } from '../../src/engine/docx/read';
import { paragraphText } from '../../src/engine/model';

const APP = 'http://localhost:4173/';
const FILE = resolve('tests/fixtures/docx/python-docx-novel.docx');

test('opens a Word file, checks it and saves a corrected copy', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(APP) && !r.url().startsWith('blob:')) outside.push(r.url()); });
  await page.goto(APP);
  await page.getByLabel('Word file').setInputFiles(FILE);
  await expect(page.getByText(/Opened python-docx-novel\.docx: [\d,]+ words/)).toBeVisible();
  await expect(page.getByText(/2 tracked changes/)).toBeVisible();
  await expect(page.locator('.sheet')).toContainText('Footnote 1:');

  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByText(/Every integrity check passed/)).toBeVisible({ timeout: 15000 });

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save corrected Word file' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('python-docx-novel_Corrected.docx');

  const saved = await openDocx(new Uint8Array(readFileSync(await download.path())), 'saved.docx');
  const texts = saved.manuscript.paragraphs.map(paragraphText);
  expect(texts).toContain('“Come here,” she said. He didn’t move.');
  expect(texts).toContain('An editor added "this bit" later.');
  expect(outside).toEqual([]);
});

test('explains files it can’t open', async ({ page }) => {
  await page.goto(APP);
  await page.getByLabel('Word file').setInputFiles({ name: 'Novel.pages', mimeType: 'application/octet-stream', buffer: Buffer.from('not really pages') });
  await expect(page.getByText(/In Pages, choose Export To > Word/)).toBeVisible();
  await page.getByLabel('Word file').setInputFiles({ name: 'Old.doc', mimeType: 'application/msword', buffer: Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0]) });
  await expect(page.getByText(/older Word file \(\.doc\)/)).toBeVisible();
});
