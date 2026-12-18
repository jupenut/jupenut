import { describe, expect, it } from 'vitest';
import { chapterNumber, isChapterHeadingText, isSceneBreakText, labelParagraphs, numberInStyle, romanToNumber, wordsToNumber } from '../../src/engine/label';
import { plainRun } from '../../src/engine/model';
import { context, findings, ms } from './check-helpers';

const body = (text = 'An ordinary paragraph of the story, long enough to read like body text, with a sentence or two about the rain and the house.') => ({ text, indentFirstPt: 36 });

describe('chapter heading wording', () => {
  it.each([
    'Chapter One', 'Chapter 1', 'CHAPTER TWELVE', 'Chapter Twenty-One', 'Chapter XII', 'Chapter Five: The Ghost of the Permafrost',
    'Prologue', 'Epilogue', 'Part Two', 'Book III',
  ])('recognises %s', (t) => expect(isChapterHeadingText(t)).toBe(true));

  it.each([
    'Chapter one of her life was over.', 'Part of me wanted to stay', 'Introduction of the guests took an hour.',
    'One more thing.', 'The chapter ended badly', '',
  ])('doesn’t mistake %j for a heading', (t) => expect(isChapterHeadingText(t)).toBe(false));
});

describe('chapter numbers', () => {
  it.each([
    ['Chapter 12', 12, 'digits'], ['Chapter Twelve', 12, 'words'], ['CHAPTER TWENTY-ONE', 21, 'words'],
    ['Chapter XII', 12, 'roman'], ['XIV', 14, 'roman'], ['7', 7, 'digits'], ['Chapter Five: The Ghost', 5, 'words'],
  ])('%s is %i in %s', (t, value, style) => expect(chapterNumber(t)).toMatchObject({ value, style }));

  it('converts between styles', () => {
    expect(romanToNumber('MCMXCIV')).toBe(1994);
    expect(wordsToNumber('forty-two')).toBe(42);
    expect(numberInStyle(12, 'words', 'Five')).toBe('Twelve');
    expect(numberInStyle(21, 'words', 'Five')).toBe('Twenty-one');
    expect(numberInStyle(21, 'words', 'FIVE')).toBe('TWENTY-ONE');
    expect(numberInStyle(14, 'roman', 'XII')).toBe('XIV');
    expect(numberInStyle(9, 'digits', '3')).toBe('9');
  });
});

describe('scene break wording', () => {
  it.each(['* * *', '***', '#', '~', '⁂', '* * * *', '◆'])('recognises %s', (t) => expect(isSceneBreakText(t)).toBe(true));
  it.each(['A sentence.', '0', '-', 'Chapter One', ''])('rejects %j', (t) => expect(isSceneBreakText(t)).toBe(false));
});

describe('labelling paragraphs', () => {
  it('labels a typical chapter', () => {
    const m = ms([
      'My Novel', 'by A. Writer',
      { text: 'Chapter One', align: 'center' },
      body(), body(), body(),
      '* * *',
      body(), body(),
      { text: 'Chapter Two', align: 'center' },
      body(), body(),
    ]);
    expect(labelParagraphs(m)).toEqual([
      'front-matter', 'front-matter', 'chapter-heading', 'chapter-opening', 'body', 'body',
      'scene-break', 'scene-opening', 'body', 'chapter-heading', 'chapter-opening', 'body',
    ]);
  });

  it('treats a lone blank line between body paragraphs as a scene break', () => {
    expect(labelParagraphs(ms([body(), body(), '', body(), body()]))).toEqual(['body', 'body', 'scene-break', 'scene-opening', 'body']);
  });

  it('handles text that separates every paragraph with a blank line, like yours', () => {
    const plain = (t: string) => ({ text: t, indentFirstPt: 0 });
    const labels = labelParagraphs(ms([
      plain('Chapter Five: The Ghost of the Permafrost'), '',
      plain('The light came through the slits of the cabin, flat and sallow.'), '',
      plain('Too warm. Fever.'), '',
      plain('Or something worse.'), '',
      plain('No. Not that.'), '', '',
      plain('Later, the storm passed and the cabin was quiet.'), '',
      plain('He slept.'),
    ]));
    expect(labels).toEqual([
      'chapter-heading', 'blank', 'chapter-opening', 'blank', 'body', 'blank', 'body', 'blank', 'body',
      'scene-break', 'scene-break', 'scene-opening', 'blank', 'body',
    ]);
  });

  it('recognises a styled subtitle and a bare styled number', () => {
    const m = ms([
      { text: '12', align: 'center' }, { text: 'The Long Road', align: 'center' },
      body(), body(),
    ]);
    expect(labelParagraphs(m)).toEqual(['chapter-heading', 'chapter-heading', 'chapter-opening', 'body']);
  });

  it('doesn’t take an unstyled one-word line as a heading', () => {
    expect(labelParagraphs(ms([body(), { text: 'Three.', indentFirstPt: 36 }, body()]))).toEqual(['body', 'body', 'body']);
  });

  it('only calls text before the first heading front matter when it’s short lines', () => {
    const labels = labelParagraphs(ms([body(), body(), { text: 'Chapter Two', align: 'center' }, body()]));
    expect(labels.slice(0, 2)).toEqual(['body', 'body']);
  });
});

describe('patterns', () => {
  it('learns the usual indent, spacing, alignment and font from body text', () => {
    const { patterns } = context(ms([body(), body(), body(), { ...body(), indentFirstPt: 0 }]));
    expect(patterns).toMatchObject({ bodyIndentPt: 36, bodySpaceAfterPt: 0, bodyAlign: 'left', bodyFont: 'Times New Roman', bodySizePt: 12 });
  });
});

describe('first-line indent', () => {
  it('flags body paragraphs that differ, but not openings', () => {
    const m = ms([{ text: 'Chapter One', align: 'center' }, { ...body(), indentFirstPt: 0 }, body(), body(), { ...body(), indentFirstPt: 0 }, body(), { ...body(), indentFirstPt: 18 }]);
    const f = findings('first-line-indent', m);
    expect(f.map((x) => x.paragraph)).toEqual([4, 6]);
    expect(f[0]!.fix).toEqual({ type: 'paragraph', props: { indentFirstPt: 36 } });
    expect(f[0]!.message).toMatch(/no first-line indent, where most have 36 pt/);
  });

  it('respects a manuscript with no indents', () => {
    const plain = { text: 'Body text paragraph.', indentFirstPt: 0 };
    expect(findings('first-line-indent', ms([plain, plain, plain, plain]))).toEqual([]);
  });
});

describe('paragraph spacing', () => {
  it('flags spacing that differs from body text', () => {
    const f = findings('paragraph-spacing', ms([body(), body(), { ...body(), spaceAfterPt: 12 }, body()]));
    expect(f.map((x) => x.paragraph)).toEqual([2]);
    expect(f[0]!.fix).toEqual({ type: 'paragraph', props: { spaceAfterPt: 0 } });
  });

  it('only compares space after when space before was lost', () => {
    const m = ms([body(), body(), { ...body(), spaceBeforePt: 12 }, body()], { reliable: { fontSize: true, spaceBefore: false } });
    expect(findings('paragraph-spacing', m)).toEqual([]);
  });
});

describe('alignment', () => {
  it('flags a justified paragraph among left-aligned ones, but not headings or scene breaks', () => {
    const m = ms([{ text: 'Chapter One', align: 'center' }, body(), body(), { ...body(), align: 'justify' }, { text: '* * *', align: 'center' }, body()]);
    expect(findings('alignment', m).map((f) => f.paragraph)).toEqual([3]);
  });
});

describe('fonts', () => {
  const run = (text: string, extra = {}) => ({ ...plainRun(text, 'Times New Roman', 12), ...extra });

  it('flags a stray font but never italic or bold', () => {
    const m = ms([
      body(), body(), body(),
      { runs: [run('Normal text, '), run('pasted from the web', { font: 'Arial' }), run(' and back, with '), run('italics', { italic: true }), run('.')] },
    ]);
    const f = findings('fonts', m);
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ paragraph: 3, start: 13, end: 32, fix: { type: 'format', font: 'Times New Roman' } });
  });

  it('flags odd sizes only when sizes can be trusted', () => {
    const odd = { runs: [run('Bigger text', { sizePt: 14 })] };
    expect(findings('fonts', ms([body(), body(), body(), odd]))).toHaveLength(1);
    expect(findings('fonts', ms([body(), body(), body(), odd], { reliable: { fontSize: false, spaceBefore: false } }))).toHaveLength(0);
  });

  it('ignores footnote marks', () => {
    expect(findings('fonts', ms([body(), body(), { runs: [run('Text'), run('1', { position: 'super', sizePt: 8 })] }]))).toEqual([]);
  });
});
