import { describe, expect, it } from 'vitest';
import { applyCorrections, applyTextFix, mixedFormatting } from '../../src/engine/apply';
import { scanManuscript } from '../../src/engine/scan';
import { paragraphText, plainRun, type Run } from '../../src/engine/model';
import { findings, ms, para, prefs } from './check-helpers';

const story = 'An ordinary paragraph of the story, long enough to read like body text, with a sentence or two about the rain.';
const body = { text: story };
const heading = (text: string, extra = {}) => ({ text, align: 'center' as const, indentFirstPt: 0, ...extra });

describe('blank paragraphs', () => {
  it('flags extra blank lines and blanks at the start and end', () => {
    const m = ms(['', body, body, '', '', body, body, '']);
    const f = findings('blank-paragraphs', m);
    expect(f.map((x) => [x.paragraph, x.fix?.type])).toEqual([[0, 'delete-paragraph'], [4, 'delete-paragraph'], [7, 'delete-paragraph']]);
  });

  it('leaves a single scene-break blank line alone', () => {
    expect(findings('blank-paragraphs', ms([body, body, '', body, body]))).toEqual([]);
  });

  it('explains blank-line separation once instead of flagging every line', () => {
    const plain = { text: story, indentFirstPt: 0 };
    const f = findings('blank-paragraphs', ms([plain, '', plain, '', plain, '', plain, '', plain]));
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ paragraph: 1, confidence: 'uncertain', fix: null });
  });
});

describe('chapter headings', () => {
  it('flags a heading whose alignment differs from the others', () => {
    const m = ms([heading('Chapter One'), body, heading('Chapter Two'), body, heading('Chapter Three', { align: 'left' }), body]);
    const f = findings('chapter-headings', m);
    expect(f.map((x) => x.paragraph)).toEqual([4]);
    expect(f[0]!.fix).toEqual({ type: 'paragraph', props: { align: 'center' } });
  });

  it('needs at least three headings to learn a pattern', () => {
    expect(findings('chapter-headings', ms([heading('Chapter One'), body, heading('Chapter Two', { align: 'left' }), body]))).toEqual([]);
  });

  it('doesn’t treat a subtitle as a second heading', () => {
    const m = ms([heading('Chapter One'), heading('The Beginning'), body, heading('Chapter Two'), body, heading('Chapter Three'), body]);
    expect(findings('chapter-headings', m)).toEqual([]);
  });
});

describe('chapter numbering', () => {
  it('spots a missing chapter and a repeat', () => {
    const m = ms([heading('Chapter 1'), body, heading('Chapter 2'), body, heading('Chapter 4'), body, heading('Chapter 4'), body]);
    expect(findings('chapter-numbering', m).map((f) => f.message)).toEqual(['Chapter 4 follows Chapter 2. Is Chapter 3 missing?', 'Chapter 4 appears twice.']);
  });

  it('reads words and Roman numerals', () => {
    const m = ms([heading('Chapter One'), body, heading('Chapter Two'), body, heading('Chapter Three'), body]);
    expect(findings('chapter-numbering', m)).toEqual([]);
    expect(findings('chapter-numbering', ms([heading('Chapter I'), body, heading('Chapter II'), body, heading('Chapter IV'), body]))).toHaveLength(1);
  });

  it('suggests the usual number style', () => {
    const m = ms([heading('Chapter One'), body, heading('Chapter Two'), body, heading('Chapter 3'), body, heading('Chapter Four'), body]);
    const [f] = findings('chapter-numbering', m);
    expect(f!.fix).toEqual({ type: 'text', start: 8, end: 9, replacement: 'Three' });
  });

  it('keeps part numbers separate from chapter numbers', () => {
    const m = ms([heading('Part One'), heading('Chapter 1'), body, heading('Chapter 2'), body, heading('Part Two'), heading('Chapter 3'), body]);
    expect(findings('chapter-numbering', m)).toEqual([]);
  });
});

describe('scene breaks', () => {
  it('offers your marker when you’ve asked for one', () => {
    const m = ms([body, body, '***', body, body, '#', body]);
    const f = findings('scene-breaks', m, prefs({ standardiseSceneBreaks: true, sceneBreakMarker: '* * *' }));
    expect(f.map((x) => [x.paragraph, x.fix && 'replacement' in x.fix ? x.fix.replacement : null])).toEqual([[2, '* * *'], [5, '* * *']]);
  });

  it('otherwise points out breaks that differ from your usual one', () => {
    const m = ms([body, '* * *', body, '* * *', body, '#', body]);
    const f = findings('scene-breaks', m);
    expect(f.map((x) => x.paragraph)).toEqual([5]);
  });

  it('says nothing when every break is the same', () => {
    expect(findings('scene-breaks', ms([body, '* * *', body, '* * *', body]))).toEqual([]);
  });
});

describe('page breaks', () => {
  it('flags a page break inside a chapter, and a chapter without one', () => {
    const m = ms([
      heading('Chapter One'), body, { ...body, pageBreakBefore: true },
      { ...heading('Chapter Two'), pageBreakBefore: true }, body,
      { ...heading('Chapter Three'), pageBreakBefore: true }, body,
      heading('Chapter Four'), body,
    ]);
    expect(findings('page-breaks', m).map((f) => [f.paragraph, f.message])).toEqual([
      [2, 'A page break in the middle of a chapter.'],
      [7, 'This chapter doesn’t start on a new page, where your others do.'],
    ]);
  });

  it('says nothing for pasted text with no page breaks', () => {
    expect(findings('page-breaks', ms([heading('Chapter One'), body, heading('Chapter Two'), body]))).toEqual([]);
  });
});

describe('applying corrections keeps formatting', () => {
  const run = (text: string, extra: Partial<Run> = {}): Run => ({ ...plainRun(text, 'Georgia', 12), ...extra });

  it('swaps a quote mark inside an italic run without touching the italics', () => {
    const p = para({ runs: [run('She said, '), run('"never"', { italic: true }), run('.')] });
    const out = applyTextFix(applyTextFix(p, 16, 17, '”'), 10, 11, '“');
    expect(out.runs.map((r) => [r.text, r.italic])).toEqual([['She said, ', false], ['“never”', true], ['.', false]]);
  });

  it('puts an ellipsis into the run of its first dot', () => {
    const p = para({ runs: [run('Wait', { italic: true }), run('...')] });
    expect(applyTextFix(p, 4, 7, '…').runs.map((r) => [r.text, r.italic])).toEqual([['Wait', true], ['…', false]]);
  });

  it('spots mixed formatting, but ignores italic on spaces', () => {
    const p = para({ runs: [run('a..', { italic: true }), run('.'), run(' ', { italic: true }), run(' b')] });
    expect(mixedFormatting(p, 1, 4)).toBe(true);
    expect(mixedFormatting(p, 4, 6)).toBe(false);
  });

  it('never touches the original', () => {
    const m = ms(['Two  spaces.']);
    const before = JSON.stringify(m);
    const [f] = findings('double-spaces', m);
    const corrected = applyCorrections(m, [f!]);
    expect(paragraphText(corrected.paragraphs[0]!)).toBe('Two spaces.');
    expect(JSON.stringify(m)).toBe(before);
  });
});

describe('the scan', () => {
  it('corrects only certain findings in automatic mode, and sends the rest to review', () => {
    const m = ms(['"Hello," she said.  He waved - then left.']);
    const result = scanManuscript(m, prefs());
    const by = (o: string) => result.decisions.filter((d) => d.outcome === o).map((d) => d.finding.check);
    expect(by('corrected')).toEqual(['straight-quotes', 'straight-quotes', 'double-spaces']);
    expect(by('review')).toEqual(['mixed-dashes']);
    expect(paragraphText(result.corrected.paragraphs[0]!)).toBe('“Hello,” she said. He waved - then left.');
  });

  it('sends everything to review when a check is set to Ask me, and drops ignored checks', () => {
    const p = prefs();
    p.checks = { ...p.checks, 'straight-quotes': 'review', 'double-spaces': 'ignore' };
    const result = scanManuscript(ms(['"Hello,"  she said.']), p);
    expect(result.decisions.map((d) => [d.finding.check, d.outcome])).toEqual([['straight-quotes', 'review'], ['straight-quotes', 'review']]);
    expect(paragraphText(result.corrected.paragraphs[0]!)).toBe('"Hello,"  she said.');
  });

  it('honours permanent exceptions, matching straight and curly marks', () => {
    const p = prefs();
    p.exceptions = [{ check: 'any', text: '’em' }, { check: 'repeated-punctuation', text: '!!' }];
    const result = scanManuscript(ms(["Give 'em hell!! Now."]), p);
    expect(result.decisions.map((d) => d.finding.check)).toEqual([]);
  });

  it('never corrects characters with mixed formatting automatically', () => {
    const m = ms([{ runs: [{ ...plainRun('Wait.', 'Georgia', 12), italic: true }, plainRun('.. then', 'Georgia', 12)] }]);
    const result = scanManuscript(m, prefs());
    const d = result.decisions.find((x) => x.finding.check === 'three-full-stops')!;
    expect(d.outcome).toBe('review');
    expect(d.finding.message).toMatch(/different formatting/);
  });

  it('shows a finding as covered when an earlier check already corrects the same characters', () => {
    const result = scanManuscript(ms(['Word  , word.']), prefs());
    const outcomes = result.decisions.map((d) => [d.finding.check, d.outcome]);
    expect(outcomes).toContainEqual(['space-before-punctuation', 'corrected']);
    expect(outcomes).toContainEqual(['double-spaces', 'covered']);
  });

  it('skips formatting checks for plain text, and says why', () => {
    const m = ms(['One.', 'Two.'], { sourceApp: 'plain-text', reliable: { fontSize: false, spaceBefore: false } });
    expect(scanManuscript(m, prefs()).skipped.map((s) => s.check)).toEqual(['paragraph-spacing', 'first-line-indent', 'alignment', 'fonts']);
  });

  it('reports progress up to the end', () => {
    const seen: number[] = [];
    scanManuscript(ms(['Text.']), prefs(), (f) => seen.push(f));
    expect(seen.at(-1)).toBe(1);
  });
});
