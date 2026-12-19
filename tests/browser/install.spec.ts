// The install card offers the right help for each kind of device.

import { expect, test } from '@playwright/test';

const APP = 'http://localhost:4173/';

test('Chrome and Edge get an Install button when the browser offers one', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium browsers offer installing');
  await page.goto(APP);
  await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & Record<string, unknown>;
    event.prompt = () => { (window as unknown as Record<string, boolean>).prompted = true; return Promise.resolve(); };
    event.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(event);
  });
  const card = page.getByRole('complementary').filter({ hasText: 'Install it as an app' });
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Install' }).click();
  await expect(card).toBeHidden();
  expect(await page.evaluate(() => (window as unknown as Record<string, boolean>).prompted)).toBe(true);
});

test('Safari on a Mac is told to use Add to Dock', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
  });
  const page = await context.newPage();
  await page.goto(APP);
  const card = page.getByRole('complementary').filter({ hasText: 'Install it as an app' });
  await expect(card).toContainText('Add to Dock');
  await card.getByRole('button', { name: 'Got it' }).click();
  await expect(card).toBeHidden();
  await context.close();
});

test('nothing is offered where installing isn’t possible', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0',
  });
  const page = await context.newPage();
  await page.goto(APP);
  await expect(page.getByRole('heading', { name: 'Check your writing' })).toBeVisible();
  await expect(page.getByText('Install it as an app')).toHaveCount(0);
  await context.close();
});
