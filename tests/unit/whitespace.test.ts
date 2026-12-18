import { describe, expect, it } from 'vitest';
import { collapseWhitespace, type Piece } from '../../src/engine/paste/read';
import { plainRun, type Run } from '../../src/engine/model';

const plain = plainRun('');
const italic: Run = { ...plain, italic: true };
const p = (text: string, collapsible = true, format: Run = plain): Piece => ({ text, format, collapsible, isBreak: false });
const br = (): Piece => ({ text: '\n', format: plain, collapsible: false, isBreak: true });
const text = (runs: Run[]) => runs.map((r) => r.text).join('');

describe('whitespace, as the browser shows it', () => {
  it('collapses source line wraps and repeated spaces in ordinary HTML', () => {
    expect(text(collapseWhitespace([p('  The rain had\n  not   stopped. ')]))).toBe('The rain had not stopped.');
  });

  it('keeps double and trailing spaces in text styled to keep them (Google Docs)', () => {
    expect(text(collapseWhitespace([p('Two  spaces. ', false)]))).toBe('Two  spaces. ');
  });

  it('collapses across neighbouring pieces', () => {
    expect(text(collapseWhitespace([p('word '), p(' next', true, italic)]))).toBe('word next');
  });

  it('drops spaces around a line break and a final line break', () => {
    expect(text(collapseWhitespace([p('one '), br(), p(' two'), br()]))).toBe('one\ntwo');
  });

  it('turns a lone line break into an empty paragraph', () => {
    expect(collapseWhitespace([br()])).toEqual([]);
  });

  it('keeps formatting of each piece', () => {
    const runs = collapseWhitespace([p('a '), p('b', true, italic), p(' c')]);
    expect(runs.map((r) => [r.text, r.italic])).toEqual([
      ['a ', false],
      ['b', true],
      [' c', false],
    ]);
  });

  it('keeps non-breaking spaces', () => {
    expect(text(collapseWhitespace([p('said.\u00a0 He')]))).toBe('said.\u00a0 He');
  });
});
