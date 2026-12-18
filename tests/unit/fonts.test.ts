import { describe, expect, it } from 'vitest';
import { firstFamily, normaliseFont } from '../../src/engine/fonts';

describe('font names', () => {
  it('takes the first family from a CSS list', () => {
    expect(firstFamily(`"Times New Roman", Times, serif`)).toBe('Times New Roman');
    expect(firstFamily(`'Georgia'`)).toBe('Georgia');
    expect(firstFamily('')).toBe('');
  });

  it.each([
    ['TimesNewRomanPS-ItalicMT', 'Times New Roman', true, false],
    ['TimesNewRomanPS-BoldItalicMT', 'Times New Roman', true, true],
    ['TimesNewRomanPS-BoldMT', 'Times New Roman', false, true],
    ['TimesNewRomanPSMT', 'Times New Roman', false, false],
    ['ArialMT', 'Arial', false, false],
    ['Arial-BoldMT', 'Arial', false, true],
    ['Georgia-Italic', 'Georgia', true, false],
    ['Helvetica-Bold', 'Helvetica', false, true],
    ['HelveticaNeue', 'Helvetica Neue', false, false],
    ['Baskerville-SemiBoldItalic', 'Baskerville', true, true],
    ['CourierNewPSMT', 'Courier New', false, false],
    ['MinionPro-Regular', 'Minion Pro', false, false],
  ])('reads the PostScript name %s', (raw, family, italic, bold) => {
    expect(normaliseFont(raw)).toEqual({ family, italic, bold });
  });

  it('leaves ordinary family names alone', () => {
    expect(normaliseFont('Times New Roman')).toEqual({ family: 'Times New Roman', italic: false, bold: false });
    expect(normaliseFont('Georgia')).toEqual({ family: 'Georgia', italic: false, bold: false });
    expect(normaliseFont('Noto-Serif')).toEqual({ family: 'Noto-Serif', italic: false, bold: false });
  });

  it('ignores generic fallbacks', () => {
    expect(normaliseFont('serif').family).toBe('');
    expect(normaliseFont('-apple-system').family).toBe('');
  });
});
