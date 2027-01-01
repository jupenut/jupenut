// End-to-end tests of the built app, exactly as it is published.

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { settingsSaved } from './saved';
import { expect, test, type Page } from '@playwright/test';

const APP = 'http://localhost:4173/';
const sample = (name: string) => readFileSync(resolve('tests/fixtures/clipboard', name), 'utf8');

/** Sends a real paste event to the paste box, as the system Paste command would. */
async function paste(page: Page, html: string, text: string): Promise<void> {
  const box = page.getByRole('textbox', { name: 'Paste your text here' });
  await box.focus();
  await box.evaluate(
    (el, [h, t]) => {
      const data = new DataTransfer();
      if (h) data.setData('text/html', h);
      data.setData('text/plain', t!);
      const event = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
      // Firefox hides the data of a paste event made by a script, and older
      // WebKit ignores it, so attach it directly. The app's handler is unchanged.
      Object.defineProperty(event, 'clipboardData', { value: data });
      el.dispatchEvent(event);
    },
    [html, text],
  );
}

function trackOutsideRequests(page: Page): string[] {
  const outside: string[] = [];
  page.on('request', (r) => {
    const url = r.url();
    if (!url.startsWith(APP) && !url.startsWith('data:') && !url.startsWith('blob:') && !url.startsWith('about:')) outside.push(url);
  });
  return outside;
}

test('opens with the paste box and contacts nothing else', async ({ page }) => {
  const outside = trackOutsideRequests(page);
  await page.goto(APP);
  await expect(page.getByRole('heading', { name: 'Check your writing' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Paste your text here' })).toBeVisible();
  expect(outside).toEqual([]);
});

test('the security policy blocks connections to other sites', async ({ page }) => {
  await page.goto(APP);
  const result = await page.evaluate(async () => {
    try {
      await fetch('https://example.com/', { mode: 'no-cors' });
      return 'connected';
    } catch {
      return 'blocked';
    }
  });
  expect(result).toBe('blocked');
});

test('pasting from Google Docs shows the text with its formatting and notes', async ({ page }) => {
  const outside = trackOutsideRequests(page);
  await page.goto(APP);
  await paste(page, sample('google-docs-web.html'), 'plain');
  await expect(page.getByRole('heading', { name: 'Your text' })).toBeVisible();
  await expect(page.getByText('Pasted from Google Docs:')).toBeVisible();
  await expect(page.getByText(/1 image was left out/)).toBeVisible();

  const never = page.locator('.sheet span', { hasText: /^Never$/ });
  await expect(never).toHaveCSS('font-style', 'italic');
  await expect(page.locator('.sheet .para', { hasText: 'Underlined and a link' })).toHaveCSS('text-indent', '48px');
  await expect(page.getByText('(blank line)')).toBeVisible();
  expect(outside).toEqual([]);
});

test('a light edit changes the words and keeps the italics', async ({ page }) => {
  await page.goto(APP);
  await paste(page, sample('google-docs-web.html'), 'plain');
  await page.getByRole('button', { name: 'Paragraph 2. Tap to edit.' }).click();
  const editor = page.getByRole('textbox', { name: 'Edit paragraph 2' });
  await expect(editor).toHaveValue("She whispered, 'Never.'  Two spaces there. ");
  await editor.fill("He whispered, 'Never.'  Two spaces there. ");
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.locator('.sheet .para', { hasText: 'He whispered' })).toBeVisible();
  await expect(page.locator('.sheet span', { hasText: /^Never$/ })).toHaveCSS('font-style', 'italic');
});

test('plain text shows a note that no formatting arrived', async ({ page }) => {
  await page.goto(APP);
  await paste(page, '', 'Only words.\nMore words.');
  await expect(page.getByText(/Only plain text arrived/)).toBeVisible();
  await expect(page.getByText('Pasted from plain text: 4 words, 2 paragraphs.')).toBeVisible();
});

test('copying puts formatted HTML and plain text on the clipboard', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium lets tests read the clipboard back.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: APP });
  await page.goto(APP);
  await paste(page, sample('google-docs-web.html'), 'plain');
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Copy with formatting' }).click();
  await expect(page.getByText('Copied with formatting.')).toBeVisible();
  const copied = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    return {
      html: await (await item!.getType('text/html')).text(),
      text: await (await item!.getType('text/plain')).text(),
    };
  });
  expect(copied.html).toContain('font-style:italic">Never</span>');
  expect(copied.html).toContain('text-indent:36pt');
  expect(copied.text.split('\n')[1]).toBe("She whispered, 'Never.'  Two spaces there. ");
});

test.describe('settings', () => {
  test('changes are kept after reloading', async ({ page }) => {
    await page.goto(`${APP}#settings`);
    await page.getByLabel('En dash with spaces').check();
    await page.getByRole('combobox', { name: 'Fonts' }).selectOption('ignore');
    await settingsSaved(page, (p) => p.dashStyle === 'en-spaced' && (p.checks as Record<string, string>).fonts === 'ignore');
    await page.reload();
    await expect(page.getByLabel('En dash with spaces')).toBeChecked();
    await expect(page.getByRole('combobox', { name: 'Fonts' })).toHaveValue('ignore');
  });

  test('submission layout: off by default, never automatic, and a custom layout is kept', async ({ page }) => {
    await page.goto(`${APP}#settings`);
    const check = page.getByRole('combobox', { name: 'Submission layout' });
    await expect(check).toHaveValue('ignore');
    expect(await check.locator('option').allTextContents()).toEqual(['Ask me', 'Ignore']);
    await expect(page.getByRole('combobox', { name: 'Compare with' })).toHaveCount(0);
    await check.selectOption('review');
    await expect(page.locator('.layout').getByText('Times New Roman, 12 pt, double spacing')).toBeVisible();
    await page.getByRole('combobox', { name: 'Compare with' }).selectOption('custom');
    await page.getByRole('combobox', { name: 'Font', exact: true }).selectOption('Georgia');
    await page.getByRole('combobox', { name: 'Margins' }).selectOption('any');
    await settingsSaved(page, (p) => {
      const layout = p.submission as Record<string, string>;
      return layout.preset === 'custom' && layout.font === 'Georgia' && layout.margins === 'any';
    });
    await page.reload();
    await expect(page.getByRole('combobox', { name: 'Font', exact: true })).toHaveValue('Georgia');
    await expect(page.getByRole('combobox', { name: 'Margins' })).toHaveValue('any');
    await expect(page.getByRole('combobox', { name: 'Text size' })).toHaveValue('12');
  });

  test('contractions: narration, dialogue and formal characters are kept, with a note for single quotes', async ({ page }) => {
    await page.goto(`${APP}#settings`);
    await expect(page.getByRole('combobox', { name: 'In narration' })).toHaveValue('off');
    await page.getByRole('combobox', { name: 'In narration' }).selectOption('prefer');
    await page.getByRole('combobox', { name: 'In dialogue' }).selectOption('prefer');
    await page.getByLabel('Character’s name').fill('Rumbold');
    await page.getByRole('button', { name: 'Add name' }).click();
    await expect(page.getByRole('button', { name: 'Remove Rumbold' })).toBeVisible();
    const note = page.getByText('You use single quotes for dialogue.');
    await page.getByLabel('Double quotes').check();
    await expect(note).toHaveCount(0);
    await page.getByLabel('Single quotes').check();
    await expect(note).toBeVisible();
    await settingsSaved(page, (p) => {
      const c = p.contractions as { narration: string; dialogue: string; formal: string[] };
      return c.narration === 'prefer' && c.dialogue === 'prefer' && c.formal.join() === 'Rumbold' && p.dialogueStyle === 'single';
    });
    await page.reload();
    await expect(page.getByRole('combobox', { name: 'In narration' })).toHaveValue('prefer');
    await expect(page.getByRole('button', { name: 'Remove Rumbold' })).toBeVisible();
    await page.getByRole('button', { name: 'Remove Rumbold' }).click();
    await page.getByRole('combobox', { name: 'In dialogue' }).selectOption('off');
    await expect(note).toBeVisible();
    await page.getByRole('combobox', { name: 'In narration' }).selectOption('off');
    await expect(note).toHaveCount(0);
  });

  test('checks that can’t correct on their own don’t offer it', async ({ page }) => {
    await page.goto(`${APP}#settings`);
    const options = await page.getByRole('combobox', { name: 'Unmatched quotes and brackets' }).locator('option').allTextContents();
    expect(options).toEqual(['Ask me', 'Ignore']);
  });

  test('exceptions can be added and removed', async ({ page }) => {
    await page.goto(`${APP}#settings`);
    await page.getByLabel('Text to leave alone').fill('’em');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.locator('.exceptions')).toContainText('’em');
    await page.getByRole('button', { name: 'Remove exception ’em' }).click();
    await expect(page.getByText('None yet.')).toBeVisible();
  });

  test('preferences export to a file and import back', async ({ page }) => {
    await page.goto(`${APP}#settings`);
    await page.getByLabel('Spaced full stops').check();
    // No share sheet in the test browsers, so exporting downloads the file.
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export preferences' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^Manuscript-tool-preferences-\d{4}-\d{2}-\d{2}\.json$/);
    const exported = readFileSync(await download.path(), 'utf8');
    expect(JSON.parse(exported).preferences.ellipsisStyle).toBe('spaced');

    await page.getByLabel('One ellipsis character').check();
    await page.locator('input[type=file][accept*="json"]').setInputFiles({ name: 'prefs.json', mimeType: 'application/json', buffer: Buffer.from(exported) });
    await expect(page.getByText('Preferences imported.')).toBeVisible();
    await expect(page.getByLabel('Spaced full stops')).toBeChecked();
  });

  test('a file that isn’t preferences is refused politely', async ({ page }) => {
    await page.goto(`${APP}#settings`);
    const dir = mkdtempSync(join(tmpdir(), 'prefs-'));
    const file = join(dir, 'novel.json');
    writeFileSync(file, '{"chapter": 1}');
    await page.locator('input[type=file][accept*="json"]').setInputFiles(file);
    await expect(page.getByText('That file isn’t a preferences file from this app.')).toBeVisible();
  });
});

test('works offline after the first visit', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright only supports offline service-worker testing reliably in Chromium.');
  await page.goto(APP);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect(page.getByText('Ready to work offline.')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Check your writing' })).toBeVisible();
  await page.goto(`${APP}#settings`);
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
});

test('the installable app manifest is valid', async ({ request }) => {
  const manifest = await (await request.get(`${APP}manifest.webmanifest`)).json();
  expect(manifest).toMatchObject({ id: './', display: 'standalone', start_url: './', scope: './' });
  for (const icon of manifest.icons) {
    expect((await request.get(`${APP}${icon.src}`)).status()).toBe(200);
  }
});

test('every Home Screen icon the page names can be loaded', async ({ page, request }) => {
  await page.goto(APP);
  const hrefs = await page.locator('link[rel^="apple-touch-icon"], link[rel="icon"]').evaluateAll((links) => links.map((l) => (l as HTMLLinkElement).href));
  expect(hrefs.length).toBeGreaterThanOrEqual(3);
  for (const href of hrefs) {
    const response = await request.get(href);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  }
});

test('paragraphs in the preview start exactly where their text starts, with no stray space', async ({ page }) => {
  await page.goto(APP);
  await paste(page, '<p style="margin:0;text-indent:0">First paragraph.</p><p style="margin:0;text-indent:0"><br></p><p style="margin:0;text-indent:0">Second.</p>', 'x');
  // Compared exactly (no whitespace tidying), retrying until the paragraphs are drawn.
  await expect.poll(() => page.locator('.sheet .para').allTextContents()).toEqual(['First paragraph.', '(blank line)', 'Second.']);
});

test('About links to What’s new, which lists the current version', async ({ page }) => {
  await page.goto('http://localhost:4173/#about');
  await page.getByRole('main').getByRole('link', { name: 'What’s new' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'What’s new' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /^Version \d+\.\d+\.\d+/ }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: '← About' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
});

test('the footer is on every page and Contact us opens the contact section', async ({ page }) => {
  for (const hash of ['', '#settings', '#about', '#whats-new']) {
    await page.goto(`http://localhost:4173/${hash}`);
    await expect(page.getByRole('contentinfo')).toContainText(/© 2026(–20\d\d)? Curly Quotes · Free to use · Version \d+\.\d+\.\d+/);
  }
  await page.goto('http://localhost:4173/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Contact us' }).click();
  await expect(page.getByRole('heading', { name: 'Contact and feature requests' })).toBeInViewport();
  await page.getByRole('contentinfo').getByRole('link', { name: 'Poss Reader' }).click();
  await expect(page.getByRole('heading', { name: 'Poss Reader' })).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Open Poss Reader' })).toHaveAttribute('href', 'https://reader.curlyquotes.uk/');
  await expect(page.getByRole('link', { name: 'Open Poss Reader' })).toHaveAttribute('target', '_blank');
  await page.getByRole('contentinfo').getByRole('link', { name: 'What’s new' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'What’s new' })).toBeVisible();
});
