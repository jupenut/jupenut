// Try it, end to end: check a sample straight away, copy one, and open the
// sample Word file.

import { expect, test } from '@playwright/test';

const APP = 'http://localhost:4173/';

test('the start screen links to Try it, and a sample can be checked straight away', async ({ page }) => {
  await page.goto(APP);
  await page.getByRole('link', { name: 'Try it with a sample' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Try it' })).toBeVisible();
  const card = page.locator('section').filter({ has: page.getByRole('heading', { name: 'The Wind in the Willows' }) });
  await card.getByRole('button', { name: 'Check it now' }).click();
  await expect(page.getByText('The Mole had been working very hard')).toBeVisible();
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
  await expect(page.getByText(/\d+ corrections? made/)).toBeVisible();
});

test('a sample can be copied with its formatting', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'reading the clipboard back needs Chromium permissions');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`${APP}#try`);
  const card = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Pride and Prejudice' }) });
  await card.getByRole('button', { name: 'Copy' }).click();
  await expect(card.getByRole('button', { name: 'Copied' })).toBeVisible();
  const html = await page.evaluate(async () => {
    const items = await navigator.clipboard.read();
    return (await items[0]!.getType('text/html')).text();
  });
  expect(html).toContain('It is a truth universally acknowledged');
  expect(html).toContain('<em>');
});

test('the whole book loads and checks in reasonable time', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'one browser is enough for the big one');
  test.setTimeout(120_000);
  await page.goto(`${APP}#try`);
  const card = page.locator('section').filter({ has: page.getByRole('heading', { name: 'The Adventures of Sherlock Holmes' }) });
  await card.getByRole('button', { name: 'Check it now' }).click();
  await page.getByRole('button', { name: 'Check this text' }).click({ timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible({ timeout: 60_000 });
});

test('the sample Word file opens and checks', async ({ page }) => {
  await page.goto(APP);
  await page.locator('input[type="file"]').setInputFiles('public/samples/The-Adventures-of-Sherlock-Holmes-sample.docx');
  await page.getByRole('button', { name: 'Check this text' }).click({ timeout: 60_000 });
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible({ timeout: 60_000 });
});
