// Pasted text can be saved as a Word file, which opens again in Curly Quotes
// with the corrections in it. Word files keep their own save button instead.

import { expect, test } from '@playwright/test';

const APP = 'http://localhost:4173/';

test('pasted text saves as a Word file that opens again with the corrections', async ({ page }) => {
  await page.goto(`${APP}#try`);
  await page.locator('section').filter({ has: page.getByRole('heading', { name: 'The Wind in the Willows' }) }).getByRole('button', { name: 'Check it now' }).click();
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save as a web page' })).toHaveCount(0);
  const before = (await page.locator('.sheet').innerText()).replace(/\s+/g, ' ').trim();
  const save = page.getByRole('button', { name: 'Save as Word file' });
  await expect(save).toBeEnabled();
  const download = page.waitForEvent('download');
  await save.click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^Checked-text-\d{4}-\d{2}-\d{2}\.docx$/);
  const path = await file.path();

  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Finish and clear' }).click();
  await page.locator('input[type="file"][accept*="docx"]').setInputFiles(path!);
  await expect(page.getByText('The Mole had been working very hard')).toBeVisible();
  // Exactly the corrected text that was on screen when it was saved.
  await expect.poll(async () => (await page.locator('.sheet').innerText()).replace(/\s+/g, ' ').trim()).toBe(before);
});

test('a Word file has Save corrected Word file, not Save as Word file', async ({ page }) => {
  await page.goto(APP);
  await page.locator('input[type="file"][accept*="docx"]').setInputFiles('public/samples/The-Adventures-of-Sherlock-Holmes-sample.docx');
  await page.getByRole('button', { name: 'Check this text' }).click({ timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('button', { name: /Save corrected Word file|Preparing/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save as Word file' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Save as a web page' })).toHaveCount(0);
});
