import { describe, expect, it } from 'vitest';
import { correct, findings, ms, prefs } from './check-helpers';

describe('trailing spaces', () => {
  it.each([
    ['The end. ', 'The end.'],
    ['The end.   ', 'The end.'],
    ['The end.', 'The end.'],
    ['The end.\u00a0', 'The end.\u00a0'],
  ])('%j', (input, output) => {
    expect(correct(input, ['trailing-spaces'], { certainOnly: true })).toBe(output);
  });
  it('leaves blank paragraphs to the blank-paragraph check', () => {
    expect(findings('trailing-spaces', ms(['Text.', '   ', 'More.']))).toEqual([]);
  });
});

describe('double spaces', () => {
  it.each([
    ['Two  spaces.', 'Two spaces.', 'Two spaces.'],
    ['Three   spaces.', 'Three spaces.', 'Three spaces.'],
    ['After a full stop.  Then more.', 'After a full stop. Then more.', 'After a full stop. Then more.'],
    ['Mixed\u00a0 spaces.', 'Mixed spaces.', 'Mixed\u00a0 spaces.'],
    ['One space only.', 'One space only.', 'One space only.'],
    ['  Leading spaces stay for the indent check.', '  Leading spaces stay for the indent check.', '  Leading spaces stay for the indent check.'],
    ['Trailing stay for their own check.  ', 'Trailing stay for their own check.  ', 'Trailing stay for their own check.  '],
    ['A line\n  break with spaces', 'A line\n  break with spaces', 'A line\n  break with spaces'],
  ])('%j', (input, all, certain) => {
    expect(correct(input, ['double-spaces'])).toBe(all);
    expect(correct(input, ['double-spaces'], { certainOnly: true })).toBe(certain);
  });
});

describe('tabs and spaces as indents', () => {
  it('turns a single tab into a real half-inch indent', () => {
    const m = ms([{ text: '\tShe walked in.', indentFirstPt: 0 }, { text: 'Body.', indentFirstPt: 0 }, { text: 'Body.', indentFirstPt: 0 }]);
    const [f] = findings('tab-indents', m);
    expect(f).toMatchObject({ confidence: 'certain', fix: { type: 'text', start: 0, end: 1, replacement: '', paragraph: { indentFirstPt: 36 } } });
  });
  it('asks about a tab when the paragraph already has an indent', () => {
    const [f] = findings('tab-indents', ms(['\tAlready indented.']));
    expect(f!.confidence).toBe('probable');
  });
  it('suggests replacing leading spaces with an indent', () => {
    const [f] = findings('tab-indents', ms([{ text: '    Spaced in.', indentFirstPt: 0 }]));
    expect(f).toMatchObject({ confidence: 'probable', fix: { start: 0, end: 4, paragraph: { indentFirstPt: 36 } } });
  });
  it('ignores headings and scene breaks', () => {
    expect(findings('tab-indents', ms(['\tChapter One', '\t* * *']))).toEqual([]);
  });
});

describe('unmatched quotes and brackets', () => {
  const run = (texts: string[], style: 'double' | 'single' = 'double') => findings('unmatched-pairs', ms(texts), prefs({ dialogueStyle: style })).map((f) => [f.paragraph, f.start]);

  it.each([
    [['“Balanced,” she said.'], []],
    [['“Never closed, she said.'], [[0, 0]]],
    [['She said, closed.”'], [[0, 17]]],
    [['“Open again “before closing.”'], [[0, 0]]],
    [['(an aside) and [a note]'], []],
    [['(never closed'], [[0, 0]]],
    [['closed twice)'], [[0, 12]]],
    [['a) first item'], []],
    [['Happy :)'], []],
    [['“Speech that runs on,', '“and continues here,', '“and ends here.”'], []],
    [['“Speech that runs on,', 'But nobody continues it.'], [[0, 0]]],
    [['“Speech then a blank,', '', '“continues after it.”'], []],
    [['"Straight, never closed'], [[0, 0]]],
    [['“He said ‘no’ to me.”'], []],
    [['“He said ‘no to me.”'], [[0, 9]]],
    [['the girls’ coats and goin’ home'], []],
  ] as Array<[string[], number[][]]>)('%j', (texts, expected) => {
    expect(run(texts)).toEqual(expected);
  });

  it('accepts multi-paragraph speech with single-quote dialogue', () => {
    expect(run(['‘Speech that runs on,', '‘and ends here.’'], 'single')).toEqual([]);
    expect(run(['‘Never closed at all'], 'single')).toEqual([[0, 0]]);
  });

  it('never suggests a change', () => {
    expect(findings('unmatched-pairs', ms(['“Never closed'])).every((f) => f.fix === null && f.confidence === 'uncertain')).toBe(true);
  });
});
