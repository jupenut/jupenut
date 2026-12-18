import { describe, expect, it } from 'vitest';
import { describeLocation, locate, snippet, visible } from '../../src/engine/present';
import type { Finding, Label } from '../../src/engine/checks/types';

const finding = (start: number, end: number, replacement: string | null): Finding => ({
  id: 'x', check: 'double-spaces', paragraph: 0, start, end, confidence: 'certain', message: '',
  fix: replacement === null ? null : { type: 'text', start, end, replacement },
});

describe('locations', () => {
  it('counts paragraphs within each chapter, joining subtitles', () => {
    const labels: Label[] = ['front-matter', 'chapter-heading', 'chapter-heading', 'chapter-opening', 'blank', 'body', 'scene-break', 'scene-opening'];
    const texts = ['My Novel', 'Chapter Five', 'The Ghost', 'First.', '', 'Second.', '* * *', 'Third.'];
    expect(locate(labels, texts).map(describeLocation)).toEqual([
      'Front matter, line 1',
      'Heading: Chapter Five',
      'Heading: Chapter Five: The Ghost',
      'Chapter Five: The Ghost, paragraph 1',
      'Chapter Five: The Ghost, blank line after paragraph 1',
      'Chapter Five: The Ghost, paragraph 2',
      'Chapter Five: The Ghost, scene break',
      'Chapter Five: The Ghost, paragraph 3',
    ]);
  });

  it('numbers paragraphs plainly when there are no chapters', () => {
    expect(locate(['body', 'body'], ['A.', 'B.']).map(describeLocation)).toEqual(['Paragraph 1', 'Paragraph 2']);
  });
});

describe('snippets', () => {
  it('shows the surrounding words, trimmed at word boundaries', () => {
    const text = 'The quick brown fox jumped over the lazy dog and then  ran far away into the dark green forest beyond.';
    const s = snippet(text, finding(53, 55, ' '), 20);
    expect(s.original).toBe('  ');
    expect(s.replacement).toBe(' ');
    expect(s.before.startsWith('…')).toBe(true);
    expect(s.before.endsWith('and then')).toBe(true);
    expect(s.after.startsWith('ran far')).toBe(true);
    expect(s.after.endsWith('…')).toBe(true);
  });

  it('shows the start of the paragraph for whole-paragraph findings', () => {
    expect(snippet('A short paragraph.', finding(0, 0, null))).toEqual({ before: '', original: 'A short paragraph.', after: '', replacement: null });
  });

  it('makes spaces visible', () => {
    expect(visible('a  b\tc\u00a0d')).toBe('a··b→c°d');
  });
});
