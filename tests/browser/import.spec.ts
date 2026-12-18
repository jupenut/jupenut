// Replays clipboard samples through the real paste importer in all three
// browser engines, and checks the formatting that comes out.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import type { Manuscript, Paragraph } from '../../src/engine/model';

const HARNESS = 'http://localhost:5173/tests/browser/harness.html';
const sample = (name: string) => readFileSync(resolve('tests/fixtures/clipboard', name), 'utf8');
const text = (p: Paragraph | undefined) => (p ? p.runs.map((r) => r.text).join('') : '');

async function importHtml(page: Page, html: string, plain = ''): Promise<Manuscript> {
  await page.goto(HARNESS);
  await page.waitForFunction(() => window.harnessReady === true);
  return (await page.evaluate(([h, t]) => window.runImport(h!, t!), [html, plain])) as Manuscript;
}

test.describe('pasting from Google Docs in a browser', () => {
  let m: Manuscript;
  test.beforeEach(async ({ page }) => {
    m = await importHtml(page, sample('google-docs-web.html'), 'plain version');
  });

  test('recognises the source and trusts its measurements', () => {
    expect(m.sourceApp).toBe('google-docs');
    expect(m.reliable).toEqual({ fontSize: true, spaceBefore: true });
    expect(m.notes.map((n) => n.code)).toEqual(['images']);
  });

  test('keeps every paragraph, including a blank line', () => {
    expect(m.paragraphs.map(text)).toEqual([
      'Chapter One',
      "She whispered, 'Never.'  Two spaces there. ",
      'Underlined and a link.2',
      '',
      '* * *',
      'Line one\nline two.',
    ]);
  });

  test('ignores the bold wrapper that isn’t bold, and keeps real formatting', () => {
    const [heading, speech, third] = m.paragraphs;
    expect(heading!.align).toBe('center');
    expect(heading!.runs[0]).toMatchObject({ bold: true, sizePt: 14, font: 'Times New Roman' });
    expect(speech!.runs.map((r) => [r.text, r.italic, r.bold])).toEqual([
      ["She whispered, '", false, false],
      ['Never', true, false],
      [".'  Two spaces there. ", false, false],
    ]);
    expect(third!.indentFirstPt).toBe(36);
    expect(third!.runs.find((r) => r.text === 'Underlined')).toMatchObject({ underline: true });
    expect(third!.runs.find((r) => r.text === 'link')).toMatchObject({ link: 'https://example.com/' });
    expect(third!.runs.find((r) => r.text === '2')).toMatchObject({ position: 'super' });
  });

  test('reads spacing and line spacing', () => {
    expect(m.paragraphs[0]!.spaceAfterPt).toBe(12);
    expect(m.paragraphs[5]!.spaceBeforePt).toBe(6);
    expect(m.paragraphs[1]!.lineSpacing).toBe(2);
  });
});

test.describe('pasting from Word', () => {
  let m: Manuscript;
  test.beforeEach(async ({ page }) => {
    m = await importHtml(page, sample('word-desktop.html'));
  });

  test('applies Word’s style sheet', () => {
    expect(m.sourceApp).toBe('word');
    const [heading, first, second] = m.paragraphs;
    expect(heading).toMatchObject({ kind: 'heading', headingLevel: 1, align: 'center' });
    expect(text(heading)).toBe('Chapter Two');
    expect(first!.indentFirstPt).toBe(0);
    expect(second!.indentFirstPt).toBe(36);
    expect(second!.lineSpacing).toBe(2);
    expect(second!.runs[0]).toMatchObject({ font: 'Times New Roman', sizePt: 12 });
  });

  test('collapses Word’s line wrapping but keeps its deliberate spaces', () => {
    expect(text(m.paragraphs[1])).toBe('The rain had not stopped for three days, and nobody mentioned it.');
    expect(text(m.paragraphs[2])).toBe('“Come here,” she said.\u00a0 He didn’t.');
    expect(m.paragraphs[2]!.runs.find((r) => r.text === 'didn’t')).toMatchObject({ bold: true });
  });

  test('keeps the empty paragraph, the footnote mark and a stray font', () => {
    expect(text(m.paragraphs[3])).toBe('\u00a0');
    expect(text(m.paragraphs[4])).toBe('Note[1] here.');
    expect(m.paragraphs[5]!.runs[0]!.font).toBe('Arial');
    expect(m.notes.map((n) => n.code)).toContain('footnotes');
  });
});

test.describe('pasting converted rich text from an iPhone app', () => {
  test('reads PostScript font names as italic and bold, and distrusts sizes', async ({ page }) => {
    const m = await importHtml(page, sample('apple-converted.html'));
    expect(m.sourceApp).toBe('apple-converted');
    expect(m.reliable).toEqual({ fontSize: false, spaceBefore: false });
    expect(m.notes.map((n) => n.code)).toEqual(['font-size-unreliable', 'space-before-lost']);

    const [heading, body, last] = m.paragraphs;
    expect(heading!.runs[0]).toMatchObject({ text: 'Chapter Three', bold: true, italic: false, font: 'Times New Roman' });
    expect(heading!.align).toBe('center');
    expect(body!.runs.find((r) => r.text === 'fine')).toMatchObject({ italic: true, font: 'Times New Roman' });
    expect(body!.indentFirstPt).toBe(36);
    expect(body!.spaceBeforePt).toBeNull();
    expect(last!.spaceAfterPt).toBe(12);
  });
});

test.describe('pasting from LibreOffice', () => {
  test('reads inline styling, lists and tables', async ({ page }) => {
    const m = await importHtml(page, sample('libreoffice.html'));
    expect(m.sourceApp).toBe('libreoffice');
    expect(m.paragraphs.map(text)).toEqual(['Plain words with italic and underline.', 'Right aligned.', 'A list item', 'Cell text']);
    expect(m.paragraphs[0]!.indentFirstPt).toBe(36);
    expect(m.paragraphs[0]!.runs.find((r) => r.text === 'italic')).toMatchObject({ italic: true, font: 'Liberation Serif' });
    expect(m.paragraphs[1]!.align).toBe('right');
    expect(m.paragraphs[2]!.kind).toBe('list-item');
    expect(m.notes.map((n) => n.code)).toEqual(['tables', 'lists']);
  });
});

test.describe('other pastes', () => {
  test('falls back to plain text when there’s no HTML', async ({ page }) => {
    const m = await importHtml(page, '', 'First line.\n\nSecond line.');
    expect(m.sourceApp).toBe('plain-text');
    expect(m.paragraphs.map(text)).toEqual(['First line.', '', 'Second line.']);
  });

  test('handles blank lines and line breaks in loose HTML', async ({ page }) => {
    const m = await importHtml(page, '<div>One</div><div><br></div><div>Two<br>still two</div>Loose<br><br>text');
    expect(m.paragraphs.map(text)).toEqual(['One', '', 'Two\nstill two', 'Loose', '', 'text']);
  });

  test('skips hidden text', async ({ page }) => {
    const m = await importHtml(page, '<p>Seen</p><p style="display:none">Hidden</p><p>Also <span style="display:none">not </span>seen</p>');
    expect(m.paragraphs.map(text)).toEqual(['Seen', 'Also seen']);
  });

  test('a hostile paste runs nothing and contacts nothing', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => {
      if (!r.url().startsWith('http://localhost:5173/')) requests.push(r.url());
    });
    let dialogs = 0;
    page.on('dialog', async (d) => {
      dialogs++;
      await d.dismiss();
    });
    const m = await importHtml(
      page,
      '<style>@import url(https://evil.example/a.css); p{background:url(https://evil.example/b.png)}</style>' +
        '<p onmouseover="alert(1)">Safe <img src="https://evil.example/c.png" onerror="alert(2)">text</p>' +
        '<script>alert(3)</script><iframe src="https://evil.example/"></iframe>' +
        '<link rel="stylesheet" href="https://evil.example/d.css"><svg><image href="https://evil.example/e.png"/></svg>',
    );
    await page.waitForTimeout(300);
    expect(m.paragraphs.map(text)).toEqual(['Safe text']);
    expect(requests).toEqual([]);
    expect(dialogs).toBe(0);
  });
});

test.describe('copying out what was pasted', () => {
  test('keeps italics, indents and spacing in the copied HTML', async ({ page }) => {
    await page.goto(HARNESS);
    await page.waitForFunction(() => window.harnessReady === true);
    const html = await page.evaluate((h) => window.runCopyHtml(h, ''), sample('google-docs-web.html'));
    expect(html).toContain('<em><span style="font-family:\'Times New Roman\';font-size:12pt;font-style:italic">Never</span></em>');
    expect(html).toContain('text-indent:36pt');
    expect(html).toContain('line-height:2');
    expect(html).toContain('<sup>');
  });

  test('pasting the copied text back in gives the same paragraphs', async ({ page }) => {
    await page.goto(HARNESS);
    await page.waitForFunction(() => window.harnessReady === true);
    const blocks = ['One paragraph, no indent.<br>', '', 'Second paragraph with <i>italics</i>.', '', '', 'Third.']
      .map((t) => `<p style="margin:0">${t || '<br>'}</p>`)
      .join('');
    const first = (await page.evaluate((h) => window.runImport(h, ''), blocks)) as Manuscript;
    const copied = await page.evaluate((h) => window.runCopyHtml(h, ''), blocks);
    const second = (await page.evaluate((h) => window.runImport(h, ''), copied)) as Manuscript;
    expect(second.paragraphs.map(text)).toEqual(first.paragraphs.map(text));
    expect(first.paragraphs.map(text)).toEqual(['One paragraph, no indent.', '', 'Second paragraph with italics.', '', '', 'Third.']);
  });
});
