// @vitest-environment node
// Word-file checks added in 1.7.0: tracked changes and comments, and submission layout.

import { describe, expect, it } from 'vitest';
import { findings, ms } from './check-helpers';
import { makeDocx, para as wpara, run as wrun } from './docx-helpers';
import { readWordFile } from '../../src/engine/docx';
import { scanManuscript } from '../../src/engine/scan';
import { defaultPreferences } from '../../src/engine/prefs';

const openDocx = async (bytes: Uint8Array, name: string) => ({ manuscript: await readWordFile(bytes, name) });

describe('tracked changes and comments (Word files)', () => {
  it('points to each paragraph that still has them', async () => {
    const body =
      wpara(wrun('Clean.')) +
      wpara(wrun('Kept ') + '<w:ins w:id="1" w:author="A"><w:r><w:t>added</w:t></w:r></w:ins>') +
      wpara('<w:commentRangeStart w:id="0"/>' + wrun('Noted.') + '<w:commentRangeEnd w:id="0"/>');
    const { manuscript } = await openDocx(await makeDocx({ body }), 'a.docx');
    const found = findings('leftover-markup', manuscript);
    expect(found.map((f) => f.paragraph)).toEqual([1, 2]);
    expect(found[0]!.message).toBe('This paragraph still has a tracked change in the Word file. Anyone you send it to can see it. In Word, accept or reject the change before you send it.');
    expect(found[1]!.message).toContain('delete the comment');
    expect(found.every((f) => f.fix === null)).toBe(true);
  });

  it('does nothing for pasted text', () => {
    expect(findings('leftover-markup', ms(['Text.']))).toEqual([]);
  });
});

describe('submission layout (Word files)', () => {
  const TNR = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>';
  const body = (pPr: string, rPr = `${TNR}<w:sz w:val="24"/>`) =>
    Array.from({ length: 6 }, (_, i) => wpara(wrun(`Paragraph ${i + 1} of the story goes on for a while.`, rPr), pPr)).join('');

  it('is off by default', () => {
    expect(defaultPreferences().checks['submission-layout']).toBe('ignore');
  });

  it('says what differs from the usual standard', async () => {
    const pPr = '<w:spacing w:line="240" w:lineRule="auto"/><w:ind w:firstLine="720"/>';
    const sect = '<w:pPr><w:sectPr><w:pgMar w:top="1134" w:bottom="1134" w:left="1134" w:right="1134"/></w:sectPr></w:pPr>';
    const { manuscript } = await openDocx(await makeDocx({ body: body(pPr, '<w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:sz w:val="22"/>') + `<w:p>${sect}</w:p>` }), 'a.docx');
    const found = findings('submission-layout', manuscript);
    expect(found).toHaveLength(1);
    expect(found[0]!.message).toBe('Compared with the usual submission layout, the font is Georgia (usually Times New Roman), the text is 11 pt (usually 12 pt), the line spacing is single (usually double), the margins are 2 cm (usually 2.5 cm) and there are no page numbers (usually in the header or footer). Agents and publishers each have their own guidelines, so check theirs first.');
  });

  it('is quiet when the layout matches', async () => {
    const pPr = '<w:spacing w:line="480" w:lineRule="auto"/><w:ind w:firstLine="720"/>';
    const sect = '<w:pPr><w:sectPr><w:pgMar w:top="1440" w:bottom="1440" w:left="1440" w:right="1440"/></w:sectPr></w:pPr>';
    const footer = { name: 'word/footer1.xml', data: '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>' };
    const { manuscript } = await openDocx(await makeDocx({ body: body(pPr) + `<w:p>${sect}</w:p>`, extra: [footer] }), 'a.docx');
    expect(manuscript.page).toEqual({ margins: { top: 72, bottom: 72, left: 72, right: 72 }, pageNumbers: true });
    expect(findings('submission-layout', manuscript)).toEqual([]);
  });

  it('runs once switched on', async () => {
    const { manuscript } = await openDocx(await makeDocx({ body: body('') }), 'a.docx');
    const prefs = defaultPreferences();
    expect(scanManuscript(manuscript, prefs).decisions.some((d) => d.finding.check === 'submission-layout')).toBe(false);
    prefs.checks['submission-layout'] = 'review';
    expect(scanManuscript(manuscript, prefs).decisions.some((d) => d.finding.check === 'submission-layout')).toBe(true);
  });

  it('compares with a custom layout, skipping anything set to don’t check', async () => {
    const pPr = '<w:spacing w:line="360" w:lineRule="auto"/><w:ind w:firstLine="720"/>';
    const sect = '<w:pPr><w:sectPr><w:pgMar w:top="1440" w:bottom="1440" w:left="1440" w:right="1440"/></w:sectPr></w:pPr>';
    const { manuscript } = await openDocx(await makeDocx({ body: body(pPr, '<w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:sz w:val="24"/>') + `<w:p>${sect}</w:p>` }), 'a.docx');
    const prefs = defaultPreferences();
    prefs.submission = { preset: 'custom', font: 'Georgia', size: '11', spacing: '2', margins: '3', pageNumbers: 'any' };
    const found = findings('submission-layout', manuscript, prefs);
    expect(found[0]!.message).toBe('Compared with your submission layout, the text is 12 pt (your layout: 11 pt), the line spacing is 1.5 lines (your layout: double) and the margins are 2.5 cm (your layout: 3 cm).');
    prefs.submission = { preset: 'custom', font: 'Georgia', size: 'any', spacing: '1.5', margins: 'any', pageNumbers: 'any' };
    expect(findings('submission-layout', manuscript, prefs)).toEqual([]);
  });

  it('keeps a custom layout through export and import, and repairs a damaged one', async () => {
    const { validatePreferences } = await import('../../src/engine/prefs');
    const custom = { preset: 'custom', font: 'Garamond', size: '11', spacing: '1.5', margins: '3.81', pageNumbers: 'any' };
    expect(validatePreferences({ version: 1, submission: custom }).preferences.submission).toEqual(custom);
    const broken = validatePreferences({ version: 1, submission: { preset: 'custom', font: 'Comic Sans', size: '99' } });
    expect(broken.preferences.submission).toEqual({ preset: 'custom', font: 'Times New Roman', size: '12', spacing: '2', margins: '2.54', pageNumbers: 'required' });
    expect(broken.warnings.join(' ')).toMatch(/submission layout/);
    expect(validatePreferences({ version: 1 }).preferences.submission.preset).toBe('standard');
  });
});
