// Picking up where you left off after the app is closed, in the built app.

import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const APP = 'http://localhost:4173/';
const sheet = (page: Page) => page.locator('.sheet');

async function paste(page: Page, lines: string[]): Promise<void> {
  const html = lines.map((t) => `<p style="margin:0;text-indent:36pt">${t}</p>`).join('');
  await page.getByRole('textbox', { name: 'Paste your text here' }).evaluate((el, h) => {
    const data = new DataTransfer();
    data.setData('text/html', h);
    data.setData('text/plain', 'x');
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', { value: data });
    el.dispatchEvent(event);
  }, html);
  await expect(page.getByRole('heading', { name: 'Your text' })).toBeVisible();
}

test('carries on with the check and every decision after the app is reloaded', async ({ page }) => {
  await page.goto(APP);
  await paste(page, ['"Hi," she said...', 'What??', 'Why!!']);
  await page.getByRole('button', { name: 'Check this text' }).click();
  await page.locator('#review-card').getByRole('button', { name: 'Accept' }).click();
  await expect(sheet(page)).toContainText('What?');
  await page.waitForTimeout(800);

  await page.reload();
  const prompt = page.getByRole('complementary', { name: 'Pick up where you left off?' });
  await expect(prompt).toContainText('Pasted text');
  await expect(prompt).toContainText('4 corrections made, 1 still to review.');
  await prompt.getByRole('button', { name: 'Carry on' }).click();
  await expect(sheet(page)).toContainText('“Hi,” she said…');
  await expect(sheet(page)).toContainText('What?');
  await expect(sheet(page)).not.toContainText('What??');
  await expect(page.locator('#review-card')).toContainText('1 of 1');
});

test('carries on with light edits made before checking', async ({ page }) => {
  await page.goto(APP);
  await paste(page, ['First paragraph.', 'Second paragraph.']);
  await page.getByRole('button', { name: 'Paragraph 1. Tap to edit.' }).click();
  await page.getByRole('textbox', { name: 'Edit paragraph 1' }).fill('Edited first paragraph.');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForTimeout(900);
  await page.reload();
  await expect(page.getByText('Not checked yet.')).toBeVisible();
  await page.getByRole('button', { name: 'Carry on' }).click();
  await expect(sheet(page)).toContainText('Edited first paragraph.');
});

test('carries on with a Word file, and can still save it', async ({ page }) => {
  await page.goto(APP);
  await page.getByLabel('Word file').setInputFiles(resolve('tests/fixtures/docx/python-docx-novel.docx'));
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByText(/Every integrity check passed/)).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(800);
  await page.reload();
  await expect(page.getByRole('complementary', { name: 'Pick up where you left off?' })).toContainText('python-docx-novel.docx');
  await page.getByRole('button', { name: 'Carry on' }).click();
  await expect(page.getByText(/Every integrity check passed/)).toBeVisible({ timeout: 15000 });
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save corrected Word file' }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('python-docx-novel_Corrected.docx');
});

test('Start fresh and Finish both delete saved progress', async ({ page }) => {
  await page.goto(APP);
  await paste(page, ['Some text.']);
  await page.waitForTimeout(500);
  await page.reload();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Start fresh' }).click();
  await expect(page.getByText('Pick up where you left off?')).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Check your writing' })).toBeVisible();
  await expect(page.getByText('Pick up where you left off?')).toHaveCount(0);

  await paste(page, ['Two  spaces.']);
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Finish and clear' }).click();
  await page.waitForTimeout(300);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Check your writing' })).toBeVisible();
  await expect(page.getByText('Pick up where you left off?')).toHaveCount(0);
});

test('Clear all temporary data removes saved progress but keeps settings', async ({ page }) => {
  await page.goto(`${APP}#settings`);
  await page.getByLabel('En dash with spaces').check();
  await page.goto(APP);
  await paste(page, ['Some text to keep.']);
  await page.waitForTimeout(500);
  await page.goto(`${APP}#settings`);
  await expect(page.getByText(/Saved now: Pasted text/)).toBeVisible();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Clear all temporary data' }).click();
  await expect(page.getByText('Temporary data cleared. Your settings weren’t touched.')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('En dash with spaces')).toBeChecked();
  await page.goto(APP);
  await expect(page.getByRole('heading', { name: 'Check your writing' })).toBeVisible();
  await expect(page.getByText('Pick up where you left off?')).toHaveCount(0);
});
