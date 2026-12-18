// Times a 200,000-word paste in the Google Docs format, and checks the screen
// never freezes for long while it's read. Stage 0 measured a real one at
// 7,076 paragraphs and 3.5 million characters of HTML.

import { expect, test } from '@playwright/test';
import type { Manuscript } from '../../src/engine/model';

const HARNESS = 'http://localhost:5173/tests/browser/harness.html';

test('reads a 200,000-word paste in slices', async ({ page, browserName }) => {
  test.slow();
  await page.goto(HARNESS);
  await page.waitForFunction(() => window.harnessReady === true);

  const result = await page.evaluate(async () => {
    const words = 'the quiet house stood at the end of a lane where nobody walked after dark'.split(' ');
    const span = (text: string, italic = false) =>
      `<span style="font-size:12pt;font-family:'Times New Roman',serif;color:#000000;background-color:transparent;font-weight:400;font-style:${italic ? 'italic' : 'normal'};font-variant:normal;text-decoration:none;vertical-align:baseline;white-space:pre;white-space:pre-wrap;">${text}</span>`;
    const paragraphs: string[] = [];
    let total = 0;
    let i = 0;
    while (total < 200_000) {
      const length = 18 + (i % 40);
      const text: string[] = [];
      for (let w = 0; w < length; w++) text.push(words[(i + w) % words.length]!);
      total += length;
      const cut = Math.floor(length / 2);
      paragraphs.push(
        `<p dir="ltr" style="line-height:2;text-indent: 36pt;margin-top:0pt;margin-bottom:0pt;">${span(text.slice(0, cut).join(' ') + ' ')}${span(text[cut]!, true)}${span(' ' + text.slice(cut + 1).join(' ') + '.')}</p>`,
      );
      i++;
    }
    const html = `<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-test">${paragraphs.join('')}</b>`;

    // Measure the longest gap between animation frames while importing.
    let longest = 0;
    let last = performance.now();
    let running = true;
    const tick = (now: number) => {
      longest = Math.max(longest, now - last);
      last = now;
      if (running) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const start = performance.now();
    const m = (await window.runImport(html, '')) as Manuscript;
    const seconds = (performance.now() - start) / 1000;
    running = false;
    return { seconds, longestFrameMs: longest, paragraphs: m.paragraphs.length, htmlLength: html.length };
  });

  console.log(`${browserName}: ${result.paragraphs} paragraphs, ${(result.htmlLength / 1e6).toFixed(1)} MB HTML, ${result.seconds.toFixed(2)} s, longest frame ${Math.round(result.longestFrameMs)} ms`);
  expect(result.paragraphs).toBeGreaterThan(5000);
  // Generous limits for shared test machines; the real targets are checked on
  // an iPhone at the end of the stage.
  expect(result.seconds).toBeLessThan(30);
  expect(result.longestFrameMs).toBeLessThan(1500);
});
