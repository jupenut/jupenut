// Leaving Check text for another page and coming back keeps the check, its
// decisions and the place you were at. A settings change since is pointed out.

import { expect, test, type Page } from '@playwright/test';

const APP = 'http://localhost:4173/';

async function checkWillows(page: Page): Promise<void> {
  await page.goto(`${APP}#try`);
  await page.locator('section').filter({ has: page.getByRole('heading', { name: 'The Wind in the Willows' }) }).getByRole('button', { name: 'Check it now' }).click();
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
}

test('results and decisions survive a visit to another page', async ({ page }) => {
  await checkWillows(page);
  const card = page.locator('#review-card');
  const before = await card.locator('.meta').innerText();
  await card.getByRole('button', { name: /^(Ignore|Got it)$/ }).click();
  const after = await card.locator('.meta').innerText();
  expect(after).not.toBe(before);
  for (const name of ['About', 'Settings', 'Try it']) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).click();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Check text', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
    await expect(card.locator('.meta')).toHaveText(after);
  }
  await expect(page.getByRole('button', { name: 'Check this text' })).toHaveCount(0);
  await expect(page.getByText('Your settings have changed')).toHaveCount(0);
});

test('a settings change since the check is pointed out, with Check again', async ({ page }) => {
  await checkWillows(page);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Settings', exact: true }).click();
  await page.getByRole('radio', { name: /^American English/ }).check();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Check text', exact: true }).click();
  await expect(page.getByText('Your settings have changed since this check.')).toBeVisible();
  await page.getByRole('button', { name: 'Check again' }).click();
  await expect(page.getByText('Your settings have changed since this check.')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
});

test('opening a different text starts a fresh check', async ({ page }) => {
  await checkWillows(page);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Try it', exact: true }).click();
  await page.locator('section').filter({ has: page.getByRole('heading', { name: 'Pride and Prejudice' }) }).getByRole('button', { name: 'Check it now' }).click();
  await expect(page.getByText('It is a truth universally acknowledged')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Check this text' })).toBeVisible();
});
