// @vitest-environment node
// Saving pasted text as a new Word file: it must open, and come back with the
// same text and formatting.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createDocx, newDocxName } from '../../src/engine/docx/create';
import { openDocx } from '../../src/engine/docx/read';
import { wellFormed } from '../../src/engine/docx/write';
import { extract, readZip } from '../../src/engine/docx/zip';
import { paragraphText, plainRun } from '../../src/engine/model';
import { fromPlainText } from '../../src/engine/paste/assemble';
import { sampleText, type SampleParagraph } from '../../src/samples';
import { ms } from './check-helpers';

const roundTrip = async (m: Parameters<typeof createDocx>[0]) => (await openDocx(await createDocx(m), 'x.docx')).manuscript;

describe('Save as Word file', () => {
  it('writes well-formed parts', async () => {
    const zip = readZip(await createDocx(ms([{ text: 'Hello & <goodbye> "there"', indentFirstPt: 36 }])));
    for (const e of zip.entries) {
      if (e.name.endsWith('.xml') || e.name.endsWith('.rels')) expect(wellFormed(new TextDecoder().decode(await extract(zip, e))), e.name).toBeNull();
    }
  });

  it('keeps the text, including tabs, line breaks and special characters', async () => {
    const text = ['“Curly” quotes — dashes… & <angles>', 'Tab\there, then a\nline break', ''];
    const back = await roundTrip(ms(text.map((t) => ({ text: t }))));
    expect(back.paragraphs.map(paragraphText)).toEqual(text);
  });

  it('keeps paragraph formatting', async () => {
    const m = ms([
      { text: 'Chapter One', align: 'center', spaceBeforePt: 24, spaceAfterPt: 12, pageBreakBefore: true },
      { text: 'First line indented.', indentFirstPt: 36, lineSpacing: 1.5 },
      { text: 'Block quote.', indentLeftPt: 72, align: 'justify' },
      { text: 'Hanging.', indentLeftPt: 36, indentFirstPt: -18, align: 'right' },
    ]);
    const back = (await roundTrip(m)).paragraphs;
    expect(back[0]).toMatchObject({ align: 'center', spaceBeforePt: 24, spaceAfterPt: 12, pageBreakBefore: true });
    expect(back[1]).toMatchObject({ indentFirstPt: 36, lineSpacing: 1.5 });
    expect(back[2]).toMatchObject({ indentLeftPt: 72, align: 'justify' });
    expect(back[3]).toMatchObject({ indentLeftPt: 36, indentFirstPt: -18, align: 'right' });
  });

  it('keeps character formatting, fonts, sizes and links', async () => {
    const runs = [
      { ...plainRun('Bold ', 'Georgia', 14), bold: true },
      { ...plainRun('italic ', 'Georgia', 14), italic: true },
      { ...plainRun('under ', 'Georgia', 14), underline: true },
      { ...plainRun('struck', 'Georgia', 14), strike: true },
      { ...plainRun('1', 'Georgia', 14), position: 'super' as const },
      { ...plainRun(' link', 'Georgia', 14), link: 'https://example.com/a?b=1&c=2' },
    ];
    const back = (await roundTrip(ms([{ text: 'x', runs }]))).paragraphs[0]!.runs;
    expect(back.map((r) => r.text).join('')).toBe('Bold italic under struck1 link');
    expect(back[0]).toMatchObject({ bold: true, italic: false, font: 'Georgia', sizePt: 14 });
    expect(back[1]).toMatchObject({ italic: true, bold: false });
    expect(back[2]).toMatchObject({ underline: true });
    expect(back[3]).toMatchObject({ strike: true });
    expect(back[4]).toMatchObject({ position: 'super' });
    expect(back.find((r) => r.text.includes('link'))!.link).toBeTruthy();
  });

  it('points links at the right address', async () => {
    const m = ms([{ text: 'x', runs: [{ ...plainRun('here', 'Arial', 12), link: 'https://example.com/a?b=1&c=2' }] }]);
    const zip = readZip(await createDocx(m));
    const rels = new TextDecoder().decode(await extract(zip, zip.entries.find((e) => e.name === 'word/_rels/document.xml.rels')!));
    expect(rels).toContain('Target="https://example.com/a?b=1&amp;c=2" TargetMode="External"');
  });

  it('leaves sizes out when the source couldn’t be trusted with them (iPhone pastes)', async () => {
    const m = ms([{ text: 'x', runs: [plainRun('Small', 'Arial', 7)] }]);
    m.reliable.fontSize = false;
    const back = (await roundTrip(m)).paragraphs[0]!.runs[0]!;
    expect(back.sizePt).toBe(12);
  });

  it('handles a whole novel', async () => {
    const items = JSON.parse(readFileSync('public/samples/whole-book.json', 'utf8')) as SampleParagraph[];
    const m = fromPlainText(sampleText(items));
    const bytes = await createDocx(m);
    const back = await openDocx(bytes, 'x.docx');
    expect(back.manuscript.paragraphs.map(paragraphText)).toEqual(m.paragraphs.map(paragraphText));
  });

  it('names the file by date', () => {
    expect(newDocxName(new Date('2026-12-20T10:00:00Z'))).toBe('Checked-text-2026-12-20.docx');
  });
});
