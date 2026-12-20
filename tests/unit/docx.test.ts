// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { openDocx, DocxError } from '../../src/engine/docx/read';
import { writeDocx, correctedName, wellFormed } from '../../src/engine/docx/write';
import { editPPr } from '../../src/engine/docx/ppr';
import { extract, readZip } from '../../src/engine/docx/zip';
import { scanManuscript } from '../../src/engine/scan';
import { paragraphText } from '../../src/engine/model';
import { defaultPreferences } from '../../src/engine/prefs';
import type { Finding } from '../../src/engine/checks/types';
import { DEFAULT_STYLES, THEME, makeDocx, para, run } from './docx-helpers';

const prefs = () => ({ ...defaultPreferences('en-GB'), dialogueStyle: 'double' as const });
const texts = async (bytes: Uint8Array) => (await openDocx(bytes, 'x.docx')).manuscript.paragraphs.map(paragraphText);

async function correctAll(bytes: Uint8Array, autoChecks: string[] = []) {
  const opened = await openDocx(bytes, 'Chapter.docx');
  const p = prefs();
  for (const id of autoChecks) p.checks[id] = 'auto';
  const result = scanManuscript(opened.manuscript, p);
  const auto = result.decisions.filter((d) => d.outcome === 'corrected').map((d) => d.finding);
  const written = await writeDocx(opened, auto, DEFAULT_STYLES, THEME);
  return { opened, result, auto, written };
}

const textFix = (paragraph: number, start: number, end: number, replacement: string, extra: Partial<Finding> = {}): Finding => ({
  id: `t${paragraph}:${start}`, check: 'test', paragraph, start, end, confidence: 'certain', message: '',
  fix: { type: 'text', start, end, replacement }, ...extra,
});

describe('opening Word files', () => {
  it('joins a sentence split across runs and keeps each run’s formatting', async () => {
    const bytes = await makeDocx({ body: para(run('She whispered, ‘') + run('Never', '<w:i/>') + run('.’')) });
    const { manuscript } = await openDocx(bytes, 'Chapter.docx');
    const p = manuscript.paragraphs[0]!;
    expect(paragraphText(p)).toBe('She whispered, ‘Never.’');
    expect(p.runs.map((r) => [r.text, r.italic])).toEqual([['She whispered, ‘', false], ['Never', true], ['.’', false]]);
    expect(manuscript).toMatchObject({ source: 'docx', fileName: 'Chapter.docx', reliable: { fontSize: true, spaceBefore: true } });
  });

  it('works out formatting from defaults, styles, theme fonts and direct formatting', async () => {
    const bytes = await makeDocx({
      body:
        para(run('Chapter One'), '<w:pStyle w:val="Heading1"/>') +
        para(run('Body ') + run('emphasis', '<w:rStyle w:val="Emphasis"/>') + run(' and ') + run('serif', '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>')) +
        para(run('Justified, hanging.'), '<w:ind w:hanging="360"/><w:jc w:val="both"/>'),
    });
    const [heading, body, last] = (await openDocx(bytes, 'x.docx')).manuscript.paragraphs;
    expect(heading).toMatchObject({ kind: 'heading', headingLevel: 1, align: 'center', indentFirstPt: 0 });
    expect(heading!.runs[0]).toMatchObject({ bold: true, sizePt: 16, font: 'Garamond' });
    expect(body).toMatchObject({ align: 'left', indentFirstPt: 36, spaceAfterPt: 0, lineSpacing: 2 });
    expect(body!.runs.map((r) => [r.text, r.italic, r.font, r.sizePt])).toEqual([
      ['Body ', false, 'Garamond', 12], ['emphasis', true, 'Garamond', 12], [' and ', false, 'Garamond', 12], ['serif', false, 'Times New Roman', 12],
    ]);
    expect(last).toMatchObject({ align: 'justify', indentFirstPt: -18 });
  });

  it('switches bold off when a bold character style sits in a bold heading (Word’s toggle rule)', async () => {
    const bytes = await makeDocx({
      body: para(run('Plain ') + run('toggled', '<w:rStyle w:val="Strong"/>') + run(' forced', '<w:rStyle w:val="Strong"/><w:b/>'), '<w:pStyle w:val="Heading1"/>'),
    });
    const runs = (await openDocx(bytes, 'x.docx')).manuscript.paragraphs[0]!.runs;
    expect(runs.map((r) => [r.text, r.bold])).toEqual([['Plain ', true], ['toggled', false], [' forced', true]]);
  });

  it('locks tracked changes and fields, skips text boxes, and reads footnotes', async () => {
    const bytes = await makeDocx({
      body:
        para(run('Kept ') + `<w:ins w:id="1" w:author="A"><w:r><w:t>"inserted"</w:t></w:r></w:ins>` + `<w:del w:id="2" w:author="A"><w:r><w:delText>gone</w:delText></w:r></w:del>`) +
        para(run('Page ') + '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>PAGE</w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>4</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>') +
        para(run('Box: ') + '<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><w:txbxContent><w:p><w:r><w:t>inside box</w:t></w:r></w:p></w:txbxContent></w:drawing></mc:Choice><mc:Fallback><w:pict><w:txbxContent><w:p><w:r><w:t>inside box</w:t></w:r></w:p></w:txbxContent></w:pict></mc:Fallback></mc:AlternateContent></w:r>') +
        para(run('A note.') + '<w:r><w:footnoteReference w:id="1"/></w:r>'),
      footnotes: `<w:footnote w:id="1">${para('<w:r><w:footnoteRef/></w:r>' + run(' The note"s text.'))}</w:footnote>`,
    });
    const { manuscript } = await openDocx(bytes, 'x.docx');
    expect(manuscript.paragraphs.map(paragraphText)).toEqual(['Kept "inserted"', 'Page 4', 'Box: ', 'A note.', ' The note"s text.']);
    expect(manuscript.paragraphs[0]!.runs.map((r) => [r.text, Boolean(r.locked)])).toEqual([['Kept ', false], ['"inserted"', true]]);
    expect(manuscript.paragraphs[1]!.runs.at(-1)).toMatchObject({ text: '4', locked: true });
    expect(manuscript.paragraphs[4]).toMatchObject({ part: 'footnote', noteNumber: 1 });
    expect(manuscript.notes.map((n) => n.code)).toEqual(['tracked', 'text-boxes']);
  });

  it('explains files it can’t open', async () => {
    const ole = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0, 0, 0, 0]);
    await expect(openDocx(ole, 'Old.doc')).rejects.toThrow(/older Word file/);
    await expect(openDocx(ole, 'Secret.docx')).rejects.toThrow(/password-protected/);
    await expect(openDocx(new Uint8Array([1, 2, 3]), 'Book.pages')).rejects.toThrow(/Pages/);
    await expect(openDocx(new TextEncoder().encode('hello'), 'notes.txt')).rejects.toThrow(DocxError);
  });
});

describe('saving corrections into Word files', () => {
  it('corrects quotes inside their own runs, and keeps the italics', async () => {
    const bytes = await makeDocx({ body: para(run('"Come ') + run('here', '<w:i/>') + run(',"  she said.')) });
    const { written } = await correctAll(bytes);
    expect(written.problems).toEqual([]);
    const opened = await openDocx(written.bytes!, 'out.docx');
    const p = opened.manuscript.paragraphs[0]!;
    expect(paragraphText(p)).toBe('“Come here,” she said.');
    expect(p.runs.map((r) => [r.text, r.italic])).toEqual([['“Come ', false], ['here', true], [',” she said.', false]]);
  });

  it('turns three full stops split across runs into one ellipsis in the first run', async () => {
    const bytes = await makeDocx({ body: para(run('And then.') + run('..') + run(' nothing.')) });
    const { written } = await correctAll(bytes);
    expect(await texts(written.bytes!)).toEqual(['And then… nothing.']);
  });

  it('turns a tab used as an indent into a real indent, with properties in Word’s order', async () => {
    const bytes = await makeDocx({
      styles: DEFAULT_STYLES.replace('<w:pPr><w:ind w:firstLine="720"/></w:pPr>', ''),
      body: [0, 1, 2].map(() => para(run('Body text with no indent at all, long enough to be ordinary story text.'))).join('') +
        para('<w:r><w:tab/></w:r>' + run('Tabbed in.'), '<w:pStyle w:val="Normal"/><w:jc w:val="left"/>'),
    });
    const { written, auto } = await correctAll(bytes, ['tab-indents']);
    expect(auto.map((f) => f.check)).toContain('tab-indents');
    expect(written.problems).toEqual([]);
    const { manuscript, parts } = await openDocx(written.bytes!, 'out.docx');
    expect(paragraphText(manuscript.paragraphs[3]!)).toBe('Tabbed in.');
    expect(manuscript.paragraphs[3]!.indentFirstPt).toBe(36);
    expect(parts[0]!.xml).toContain('<w:pPr><w:pStyle w:val="Normal"/><w:ind w:firstLine="720"/><w:jc w:val="left"/></w:pPr>');
  });

  it('adds Word’s keep-spaces marker when a text element gains a space at its edge', async () => {
    const bytes = await makeDocx({ body: para('<w:r><w:t>Hello,</w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>you</w:t></w:r>') });
    const opened = await openDocx(bytes, 'x.docx');
    const written = await writeDocx(opened, [textFix(0, 6, 6, ' ')], DEFAULT_STYLES, THEME);
    expect(written.problems).toEqual([]);
    const out = await openDocx(written.bytes!, 'x.docx');
    expect(out.parts[0]!.xml).toContain('<w:t xml:space="preserve">Hello, </w:t>');
    expect(paragraphText(out.manuscript.paragraphs[0]!)).toBe('Hello, you');
  });

  it('corrects footnotes too', async () => {
    const bytes = await makeDocx({ body: para(run('Text.')), footnotes: `<w:footnote w:id="1">${para(run('A "quoted" note.'))}</w:footnote>` });
    const { written } = await correctAll(bytes);
    expect((await texts(written.bytes!))[1]).toBe('A “quoted” note.');
  });

  it('holds back anything inside a tracked change or a field', async () => {
    const bytes = await makeDocx({ body: para(run('Kept ') + `<w:ins w:id="1" w:author="A"><w:r><w:t>"inserted"</w:t></w:r></w:ins>`) });
    const opened = await openDocx(bytes, 'x.docx');
    const written = await writeDocx(opened, [textFix(0, 5, 6, '“')], DEFAULT_STYLES, THEME);
    expect(written.applied).toEqual([]);
    expect(written.heldBack[0]!.reason).toMatch(/tracked change/);
  });

  it('never automatically corrects text in a tracked change (the scan sends it to review)', async () => {
    const bytes = await makeDocx({ body: para(run('Kept ') + `<w:ins w:id="1" w:author="A"><w:r><w:t>"inserted"</w:t></w:r></w:ins>`) });
    const { result } = await correctAll(bytes);
    expect(result.decisions.filter((d) => d.outcome === 'corrected')).toEqual([]);
    expect(result.decisions.find((d) => d.finding.check === 'straight-quotes')!.finding.message).toMatch(/can’t be changed automatically/);
    expect(result.decisions.find((d) => d.finding.check === 'leftover-markup')!.finding.message).toMatch(/a tracked change in the Word file/);
  });

  it('leaves every untouched part of the file byte for byte identical', async () => {
    const image = new Uint8Array(5000).map((_, i) => (i * 7) % 256);
    const bytes = await makeDocx({ body: para(run('Two  spaces.')), extra: [{ name: 'word/media/image1.png', data: image }] });
    const { written } = await correctAll(bytes);
    const before = readZip(bytes);
    const after = readZip(written.bytes!);
    expect(after.entries.map((e) => e.name)).toEqual(before.entries.map((e) => e.name));
    for (const entry of before.entries) {
      if (entry.name === 'word/document.xml') continue;
      const twin = after.entries.find((e) => e.name === entry.name)!;
      expect(Buffer.from(twin.local).equals(Buffer.from(entry.local))).toBe(true);
    }
    expect(await extract(after, after.entries.find((e) => e.name === 'word/media/image1.png')!)).toEqual(image);
  });

  it('keeps section breaks and everything outside the corrected text', async () => {
    const sect = '<w:sectPr><w:type w:val="nextPage"/></w:sectPr>';
    const bytes = await makeDocx({ body: para(run('End of part one ...'), sect) + para(run('Part two.')) });
    const { written } = await correctAll(bytes);
    const out = await openDocx(written.bytes!, 'x.docx');
    expect(out.parts[0]!.xml).toContain(sect);
    expect(out.manuscript.paragraphs[0]!.sectionBreak).toBe(true);
  });

  it('names the corrected copy after the original', () => {
    expect(correctedName('Chapter 5.docx')).toBe('Chapter 5_Corrected.docx');
    expect(correctedName('Novel.DOCX')).toBe('Novel_Corrected.docx');
  });
});

describe('integrity checks', () => {
  it('spots XML that isn’t well formed', () => {
    expect(wellFormed('<a><b/></a>')).toBeNull();
    expect(wellFormed('<a><b></a>')).toMatch(/doesn’t match/);
    expect(wellFormed('<a>')).toMatch(/never closed/);
  });
});

describe('editing paragraph formatting', () => {
  it('slots new elements into Word’s required order', () => {
    expect(editPPr('<w:pPr><w:pStyle w:val="Normal"/><w:jc w:val="left"/></w:pPr>', 'w', { indentFirstPt: 36 }))
      .toBe('<w:pPr><w:pStyle w:val="Normal"/><w:ind w:firstLine="720"/><w:jc w:val="left"/></w:pPr>');
    expect(editPPr('', 'w', { spaceAfterPt: 12, align: 'justify' })).toBe('<w:pPr><w:spacing w:after="240"/><w:jc w:val="both"/></w:pPr>');
    expect(editPPr('<w:pPr/>', 'w', { align: 'center' })).toBe('<w:pPr><w:jc w:val="center"/></w:pPr>');
  });

  it('changes existing settings in place and drops ones that would override them', () => {
    expect(editPPr('<w:pPr><w:ind w:left="0" w:hanging="360" w:firstLineChars="2"/><w:rPr><w:b/></w:rPr></w:pPr>', 'w', { indentFirstPt: 36 }))
      .toBe('<w:pPr><w:ind w:left="0" w:firstLine="720"/><w:rPr><w:b/></w:rPr></w:pPr>');
    expect(editPPr('<w:pPr><w:spacing w:before="0" w:after="200" w:afterAutospacing="1"/></w:pPr>', 'w', { spaceAfterPt: 0 }))
      .toBe('<w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr>');
  });
});
