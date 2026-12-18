import { describe, expect, it } from 'vitest';
import { editParagraphText } from '../../src/engine/edit';
import { paragraphText, plainRun, type Paragraph, type Run } from '../../src/engine/model';

const font = 'Times New Roman';
const run = (text: string, extra: Partial<Run> = {}): Run => ({ ...plainRun(text, font, 12), ...extra });
const para = (runs: Run[]): Paragraph => ({
  id: 0, kind: 'paragraph', headingLevel: null, align: 'left', indentFirstPt: 36, indentLeftPt: 0,
  spaceBeforePt: 0, spaceAfterPt: 0, lineSpacing: 2, runs,
});
const shape = (p: Paragraph) => p.runs.map((r) => [r.text, r.italic, r.bold]);

describe('light edits keep formatting', () => {
  const original = para([run('She whispered, ‘'), run('Never', { italic: true }), run('.’')]);

  it('leaves untouched text exactly as it was', () => {
    const edited = editParagraphText(original, 'He whispered, ‘Never.’');
    expect(shape(edited)).toEqual([
      ['He whispered, ‘', false, false],
      ['Never', true, false],
      ['.’', false, false],
    ]);
    expect(edited.indentFirstPt).toBe(36);
  });

  it('gives typed text the formatting of the character before it', () => {
    const edited = editParagraphText(original, 'She whispered, ‘Never ever.’');
    expect(shape(edited)).toEqual([
      ['She whispered, ‘', false, false],
      ['Never ever', true, false],
      ['.’', false, false],
    ]);
  });

  it('handles deleting across runs', () => {
    const edited = editParagraphText(original, 'She whispered.’');
    expect(paragraphText(edited)).toBe('She whispered.’');
    expect(edited.runs.every((r) => !r.italic)).toBe(true);
  });

  it('can empty a paragraph and fill an empty one', () => {
    const emptied = editParagraphText(original, '');
    expect(emptied.runs).toEqual([]);
    const filled = editParagraphText(emptied, 'New text');
    expect(paragraphText(filled)).toBe('New text');
  });

  it('returns the same paragraph when nothing changed', () => {
    expect(editParagraphText(original, 'She whispered, ‘Never.’')).toBe(original);
  });

  it('copes with repeated letters at the edit point', () => {
    const p = para([run('aaa'), run('bbb', { bold: true })]);
    const edited = editParagraphText(p, 'aaaabbb');
    expect(shape(edited)).toEqual([
      ['aaaa', false, false],
      ['bbb', false, true],
    ]);
  });
});
