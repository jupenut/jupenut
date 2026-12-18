// British and American spelling: flags the other variety's spellings, never
// words that are right in both for some meaning, and never on its own.

import { describe, expect, it } from 'vitest';
import { scanManuscript } from '../../src/engine/scan';
import { matchCase, spellingSuggestions } from '../../src/engine/checks/spelling';
import { defaultPreferences, validatePreferences } from '../../src/engine/prefs';
import { ms, prefs } from './check-helpers';

const flagged = (texts: string[], spelling: 'british' | 'oxford' | 'american') => {
  const result = scanManuscript(ms(texts), prefs({ spelling }));
  return result.decisions.filter((d) => d.finding.check === 'spelling').map((d) => ({
    word: texts[d.finding.paragraph]!.slice(d.finding.start, d.finding.end),
    fix: d.finding.fix?.type === 'text' ? d.finding.fix.replacement : null,
    outcome: d.outcome,
    message: d.finding.message,
  }));
};

describe('the spelling setting', () => {
  it('is off by default, so nothing is flagged', () => {
    expect(defaultPreferences().spelling).toBe('off');
    const result = scanManuscript(ms(['The color of the donut was gray.']), defaultPreferences());
    expect(result.decisions.filter((d) => d.finding.check === 'spelling')).toEqual([]);
  });

  it('survives saving and loading, and rejects nonsense', () => {
    expect(validatePreferences({ ...defaultPreferences(), spelling: 'american' }).preferences.spelling).toBe('american');
    const bad = validatePreferences({ ...defaultPreferences(), spelling: 'klingon' });
    expect(bad.preferences.spelling).toBe('off');
    expect(bad.warnings.length).toBe(1);
  });

  it('can never be set to correct automatically', () => {
    const p = validatePreferences({ ...defaultPreferences(), checks: { spelling: 'auto' } }).preferences;
    expect(p.checks.spelling).toBe('review');
  });
});

describe('British English', () => {
  it('flags American spellings with the British one, for review only', () => {
    const found = flagged(['The color of the donut was gray, and she traveled to the theater to analyze it.'], 'british');
    expect(found.map((f) => [f.word, f.fix])).toEqual([
      ['color', 'colour'], ['donut', 'doughnut'], ['gray', 'grey'], ['traveled', 'travelled'], ['theater', 'theatre'], ['analyze', 'analyse'],
    ]);
    expect(found.every((f) => f.outcome === 'review')).toBe(true);
    expect(found[0]!.message).toBe('“color” is an American spelling. British English uses “colour”.');
  });

  it('flags -ize spellings too', () => {
    expect(flagged(['I realize it now.'], 'british').map((f) => f.fix)).toEqual(['realise']);
  });

  it('leaves words British English uses for one of their meanings', () => {
    const text = [
      'He was tired of checking the program on the meter, so he told a story about the curb and his license, and practice made it better.',
      'He spelled it out, spilled the tea, focused on the toast amid the noise, and walked toward the door, then towards the window, then backward.',
      'The doughnut was grey and the colour was nice.',
    ];
    expect(flagged(text, 'british')).toEqual([]);
  });

  it('skips names in the middle of a sentence but not capitals that start one', () => {
    const found = flagged(['They met at Rockefeller Center by the Gray Line bus.', 'Color drained from her face. “Gray,” she said.'], 'british');
    expect(found.map((f) => [f.word, f.fix])).toEqual([['Color', 'Colour'], ['Gray', 'Grey']]);
  });

  it('keeps capitals, plurals, possessives and curly apostrophes', () => {
    const found = flagged(['COLORS. The donut’s glaze and the donuts.'], 'british');
    expect(found.map((f) => [f.word, f.fix])).toEqual([['COLORS', 'COLOURS'], ['donut’s', 'doughnut’s'], ['donuts', 'doughnuts']]);
  });

  it('checks each part of a hyphenated word but not web addresses', () => {
    const found = flagged(['A gray-haired man visited www.color.com today.'], 'british');
    expect(found.map((f) => f.word)).toEqual(['gray']);
  });
});

describe('Oxford spelling', () => {
  it('flags -ise spellings and American ones, but not -ize', () => {
    const found = flagged(['I realise the color, but I realize the colour.'], 'oxford');
    expect(found.map((f) => [f.word, f.fix])).toEqual([['realise', 'realize'], ['color', 'colour']]);
    expect(found[0]!.message).toBe('“realise” is the -ise spelling. Oxford spelling uses “realize”.');
  });
});

describe('American English', () => {
  it('flags British spellings', () => {
    const found = flagged(['The colour of the tyre was grey, and she travelled to the theatre to analyse the cheque.'], 'american');
    expect(found.map((f) => [f.word, f.fix])).toEqual([
      ['colour', 'color'], ['tyre', 'tire'], ['travelled', 'traveled'], ['theatre', 'theater'], ['analyse', 'analyze'], ['cheque', 'check'],
    ]);
    expect(found[0]!.message).toBe('“colour” is a British spelling. American English uses “color”.');
  });

  it('leaves spellings American English also accepts', () => {
    expect(flagged(['The doughnut was grey, and she focused on the program.'], 'american')).toEqual([]);
  });
});

describe('helpers', () => {
  it('matches capitals and apostrophes', () => {
    expect(matchCase('Color', 'colour')).toBe('Colour');
    expect(matchCase('COLOR', 'colour')).toBe('COLOUR');
    expect(matchCase('donut’s', "doughnut's")).toBe('doughnut’s');
  });

  it('looks words up regardless of case', () => {
    expect(spellingSuggestions('Color', 'british')).toEqual(['colour']);
    expect(spellingSuggestions('colour', 'british')).toBeNull();
  });
});
