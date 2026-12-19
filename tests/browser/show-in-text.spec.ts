// Show in text: jumps to the change in the text below, flashes the old and new
// characters, and Back to review returns to where you were.

import { expect, test, type Page } from '@playwright/test';

const APP = 'http://localhost:4173/';

async function checkWillows(page: Page): Promise<void> {
  await page.goto(`${APP}#try`);
  await page.locator('section').filter({ has: page.getByRole('heading', { name: 'The Wind in the Willows' }) }).getByRole('button', { name: 'Check it now' }).click();
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible();
}

test('an automatic correction flashes between the old and new characters, then settles', async ({ page }) => {
  await checkWillows(page);
  await page.getByRole('tab', { name: /Corrections/ }).click();
  await page.locator('.items .item').first().getByRole('button', { name: 'Show in text' }).click();
  const flash = page.locator('.sheet .flash');
  await expect(flash).toBeInViewport();
  await expect(flash.locator('.old')).toHaveText("'");
  await expect(flash.locator('.new')).toHaveText('’', { timeout: 3000 });
  await expect(flash.locator('.new.settled')).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole('status').filter({ hasText: 'Straight quotes' })).toBeVisible();
  await page.getByRole('button', { name: 'Replay' }).click();
  await expect(flash.locator('.old')).toBeVisible();
});

test('a suggestion to review flashes too, and Back to review returns to the card', async ({ page }) => {
  await checkWillows(page);
  const card = page.locator('#review-card');
  await card.getByRole('button', { name: 'Show in text' }).click();
  await expect(page.locator('.sheet .lit')).toBeVisible();
  await expect(card).not.toBeInViewport();
  await page.getByRole('button', { name: 'Back to review' }).click();
  await expect(card).toBeInViewport();
  await expect(page.locator('.sheet .lit')).toHaveCount(0);
});

test('with reduced motion, old and new are shown side by side without flashing', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await checkWillows(page);
  await page.getByRole('tab', { name: /Corrections/ }).click();
  await page.locator('.items .item').first().getByRole('button', { name: 'Show in text' }).click();
  const flash = page.locator('.sheet .flash');
  await expect(flash.locator('del')).toHaveText("'");
  await expect(flash.locator('ins')).toHaveText('’');
  await page.waitForTimeout(1500);
  await expect(flash.locator('del')).toHaveText("'");
  await expect(page.getByRole('button', { name: 'Replay' })).toHaveCount(0);
  await context.close();
});

test('Before and after says characters, not text', async ({ page }) => {
  await checkWillows(page);
  await page.getByRole('tab', { name: 'Before and after' }).click();
  await expect(page.getByText('Removed characters are struck through; added characters are highlighted.')).toBeVisible();
});

test('Before and after can show all of a paragraph’s changes at once, or one by tapping it', async ({ page }) => {
  await checkWillows(page);
  await page.getByRole('tab', { name: 'Before and after' }).click();
  await expect(page.getByText('Every paragraph with a correction in it')).toBeVisible();
  const first = page.locator('article.compare').first();
  const all = first.getByRole('button', { name: /^Show all \d+ changes in text$/ });
  const n = Number((await all.innerText()).match(/\d+/)![0]);
  await all.click();
  await expect(page.locator('.sheet .flash')).toHaveCount(n);
  await expect(page.locator('.spot-bar')).toContainText(`${n} corrections in this paragraph`);
  await page.getByRole('button', { name: 'Back to review' }).click();
  await first.locator('.side').first().getByRole('button', { name: /Show this change/ }).first().click();
  await expect(page.locator('.sheet .flash')).toHaveCount(1);
});
