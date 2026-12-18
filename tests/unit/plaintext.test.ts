import { describe, expect, it } from 'vitest';
import { fromPlainText } from '../../src/engine/paste/assemble';
import { paragraphText, wordCount } from '../../src/engine/model';

describe('plain-text paste', () => {
  it('makes one paragraph per line, keeping blank lines', () => {
    const m = fromPlainText('One line.\r\n\r\nAnother  line. \n');
    expect(m.paragraphs.map(paragraphText)).toEqual(['One line.', '', 'Another  line. ']);
    expect(m.sourceApp).toBe('plain-text');
    expect(m.notes[0]?.code).toBe('plain-text');
  });

  it('counts words, including contractions as one word', () => {
    expect(wordCount(fromPlainText('Don’t stop — it isn\'t over.\n12 more'))).toBe(7);
  });
});
