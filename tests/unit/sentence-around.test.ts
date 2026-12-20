import { describe, expect, it } from 'vitest';
import { sentenceAround } from '../../src/engine/present';

const show = (text: string, start: number, end: number, max?: number) => {
  const s = sentenceAround(text, start, end, max);
  return `${s.cutStart ? '…' : ''}${text.slice(s.from, s.to)}${s.cutEnd ? '…' : ''}`;
};

describe('the sentence around a change', () => {
  const text = 'He left early. "Don\'t go," she said. They never spoke again!';
  it('finds the middle sentence, including its quotes', () => {
    const at = text.indexOf("'");
    expect(show(text, at, at + 1)).toBe('"Don\'t go," she said.');
  });
  it('finds the first and last sentences', () => {
    expect(show(text, 0, 2)).toBe('He left early.');
    expect(show(text, text.length - 3, text.length - 1)).toBe('They never spoke again!');
  });
  it('treats a closing quote after the full stop as part of the sentence', () => {
    const t = '“It’s late.” He yawned.';
    expect(show(t, 3, 4)).toBe('“It’s late.”');
  });
  it('shortens a very long sentence around the change, at spaces', () => {
    const long = Array.from({ length: 80 }, (_, i) => `word${i}`).join(' ') + '.';
    const at = long.indexOf('word40');
    const out = show(long, at, at + 6, 60);
    expect(out.startsWith('…')).toBe(true);
    expect(out.endsWith('…')).toBe(true);
    expect(out).toContain('word40');
    expect(out.length).toBeLessThan(80);
    for (const w of out.replace(/…/g, '').split(' ')) expect(w).toMatch(/^word\d+\.?$/); // no half words
  });
  it('isn’t fooled by Mr., Mrs. or Dr.', () => {
    const t = '"My dear Mr. Bennet," said his lady, "have you heard? Dr. Jones is here." She smiled.';
    const at = t.indexOf('"have');
    expect(show(t, at, at + 1)).toBe('"My dear Mr. Bennet," said his lady, "have you heard?');
    const at2 = t.indexOf('Jones');
    expect(show(t, at2, at2 + 5)).toBe('Dr. Jones is here."');
  });
  it('copes with a paragraph with no sentence endings', () => {
    expect(show('just a fragment here', 5, 6)).toBe('just a fragment here');
  });
});
