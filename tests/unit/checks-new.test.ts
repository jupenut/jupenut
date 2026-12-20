// The checks added in 1.7.0: invisible characters, spaces inside quotes,
// dialogue punctuation, repeated words, words written two ways, tracked
// changes and comments, and submission layout.

import { describe, expect, it } from 'vitest';
import { correct, findings, ms } from './check-helpers';
import { visible } from '../../src/engine/present';

type Case = [string, string];
function table(name: string, checks: string[], cases: Case[]) {
  describe(name, () => {
    it.each(cases)('%s', (input, expected) => expect(correct(input, checks)).toBe(expected));
  });
}

table('repeated words', ['repeated-words'], [
  ['He opened the the door.', 'He opened the door.'],
  ['The the door was open.', 'The door was open.'],
  ['She said that that was fine.', 'She said that that was fine.'],
  ['He had had enough.', 'He had had enough.'],
  ['No no no, not again.', 'No no no, not again.'],
  ['I took the letters in in the morning.', 'I took the letters in in the morning.'],
  ['They flew to Bora Bora.', 'They flew to Bora Bora.'],
  ['A line\nline break stays.', 'A line\nline break stays.'],
  ['Not the theme.', 'Not the theme.'],
  ['It was a a mistake.', 'It was a mistake.'],
]);

table('invisible characters', ['invisible-characters'], [
  ['Zero\u200bwidth', 'Zerowidth'],
  ['\ufeffStarts with a mark', 'Starts with a mark'],
  ['soft\u00adhyphen', 'softhyphen'],
  ['Plain text', 'Plain text'],
  ['שלום\u200f world', 'שלום\u200f world'],
]);

table('spaces inside quotes', ['quote-spaces'], [
  ['“ Hello,” she said.', '“Hello,” she said.'],
  ['“Hello ,” she said.', '“Hello ,” she said.'],
  ['“Hello. ” She left.', '“Hello.” She left.'],
  ['He said ‘ go’ twice.', 'He said ‘go’ twice.'],
  ['Rock ’n’ roll and ’em.', 'Rock ’n’ roll and ’em.'],
  ['“Hello,” she said.', '“Hello,” she said.'],
]);

table('dialogue punctuation', ['dialogue-punctuation'], [
  ['“I’m going.” she said.', '“I’m going,” she said.'],
  ['“I’m going.” said Tom.', '“I’m going,” said Tom.'],
  ['“I’m going,” She said.', '“I’m going,” she said.'],
  ['“Who’s there?” He asked.', '“Who’s there?” he asked.'],
  ['“Help!” she cried.', '“Help!” she cried.'],
  ['“Fine.” She laughed.', '“Fine.” She laughed.'],
  ['“Fine.” She said nothing more.', '“Fine.” She said nothing more.'],
  ['“Wait,” I said.', '“Wait,” I said.'],
  ['‘Not now.’ he whispered.', '‘Not now,’ he whispered.'],
  ['“It’s over.” They said it together.', '“It’s over.” They said it together.'],
]);

describe('words written two ways', () => {
  it('suggests the form used most, matching capitals', () => {
    const m = ms(['I sent an email.', 'Another email today.', 'E-mail me later.']);
    const found = findings('two-ways', m);
    expect(found).toHaveLength(1);
    expect(found[0]!.paragraph).toBe(2);
    expect(found[0]!.fix).toMatchObject({ replacement: 'Email' });
    expect(found[0]!.message).toBe('‘E-mail’ is written ‘email’ twice elsewhere. Using one form throughout reads more consistently.');
  });

  it('on a tie, keeps the form used first', () => {
    const found = findings('two-ways', ms(['See you to-morrow.', 'Not tomorrow.']));
    expect(found.map((f) => f.paragraph)).toEqual([1]);
    expect(found[0]!.fix).toMatchObject({ replacement: 'to-morrow' });
  });

  it('matches OK and okay', () => {
    const found = findings('two-ways', ms(['Okay, fine.', 'It was okay.', 'OK.']));
    expect(found).toHaveLength(1);
    expect(found[0]!.fix).toMatchObject({ replacement: 'Okay' });
  });

  it('leaves alone pairs with different meanings, stammers and hyphenated phrases', () => {
    expect(findings('two-ways', ms(['Re-cover the chair.', 'She will recover.']))).toEqual([]);
    expect(findings('two-ways', ms(['W-what?', 'What?']))).toEqual([]);
    expect(findings('two-ways', ms(['A well-known man.', 'He is well known.']))).toEqual([]);
    expect(findings('two-ways', ms(['Just one email.']))).toEqual([]);
  });
});

describe('visible marks for invisible characters', () => {
  it('shows them as ◊', () => expect(visible('a\u200bb')).toBe('a◊b'));
});
