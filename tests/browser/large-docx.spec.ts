// A 200,000-word Word file in the built app: open, check, review and save,
// timing each step and measuring the longest the screen freezes.

import { writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
// The Stage 0 generator: a 200,000-word manuscript laid out like Word's own files.
// @ts-expect-error -- plain JavaScript from Stage 0, without type declarations
import { generateManuscript as generate } from '../../public/lab/lib/generate.js';

const generateManuscript = generate as (options: { words: number }) => Promise<{ bytes: Uint8Array; words: number }>;

const APP = 'http://localhost:4173/';

/** Starts watching for gaps between animation frames, i.e. moments the screen couldn't update. */
async function watchFrames(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __longest: number; __watching: boolean };
    w.__longest = 0;
    w.__watching = true;
    let last = performance.now();
    const tick = (now: number) => {
      w.__longest = Math.max(w.__longest, now - last);
      last = now;
      if (w.__watching) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
const longestFrame = (page: Page) => page.evaluate(() => Math.round((window as unknown as { __longest: number }).__longest));

test('a 200,000-word Word file stays responsive', async ({ page, browserName }, info) => {
  test.slow();
  test.setTimeout(240_000);
  const { bytes, words } = await generateManuscript({ words: 200000 });
  const results: Record<string, number | string> = { browser: browserName, words };

  await page.goto(APP);
  await watchFrames(page);
  let t = Date.now();
  await page.getByLabel('Word file').setInputFiles({ name: 'Big novel.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: Buffer.from(bytes) });
  await expect(page.getByText(/Opened Big novel\.docx/)).toBeVisible({ timeout: 60000 });
  results.openSeconds = (Date.now() - t) / 1000;
  results.openLongestFrameMs = await longestFrame(page);

  await watchFrames(page);
  t = Date.now();
  await page.getByRole('button', { name: 'Check this text' }).click();
  await expect(page.getByRole('heading', { name: 'What the check found' })).toBeVisible({ timeout: 90000 });
  results.checkSeconds = (Date.now() - t) / 1000;
  results.checkLongestFrameMs = await longestFrame(page);

  // Review decisions: each should feel instant.
  await page.waitForTimeout(1500);
  await watchFrames(page);
  t = Date.now();
  const card = page.locator('#review-card');
  for (let i = 0; i < 3; i++) {
    const before = await card.locator('.meta').textContent();
    await card.getByRole('button', { name: /^(Ignore|Got it)$/ }).click();
    await expect(card.locator('.meta')).not.toHaveText(before ?? '', { timeout: 10000 });
  }
  results.threeDecisionsSeconds = (Date.now() - t) / 1000;
  results.decisionLongestFrameMs = await longestFrame(page);

  await expect(page.getByText(/Every integrity check passed/)).toBeVisible({ timeout: 90000 });
  results.saveReadyLongestFrameMs = await longestFrame(page);

  const summary = JSON.stringify(results);
  console.log(summary);
  writeFileSync(info.outputPath('timings.json'), summary);
  // Generous limits for shared test machines. The real targets (15 s on an older
  // iPhone, no freeze over 0.1 s) are checked by hand on devices.
  expect(results.checkSeconds as number).toBeLessThan(60);
  expect(results.decisionLongestFrameMs as number).toBeLessThan(1000);
});
