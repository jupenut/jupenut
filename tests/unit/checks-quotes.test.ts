import { describe, expect, it } from 'vitest';
import { confidences, correct, findings, ms } from './check-helpers';

const QUOTES = ['straight-quotes', 'straight-apostrophes', 'wrong-way-apostrophes'];

/**
 * [input, result with every suggestion accepted, result with only automatic (certain) fixes].
 * Double-quote dialogue unless stated.
 */
const DOUBLE_STYLE: Array<[string, string, string]> = [
  // Plain dialogue
  ['"Come here," she said.', '“Come here,” she said.', '“Come here,” she said.'],
  ['She said, "Come here."', 'She said, “Come here.”', 'She said, “Come here.”'],
  ['"Yes!" "No?" "Maybe..."', '“Yes!” “No?” “Maybe...”', '“Yes!” “No?” “Maybe...”'],
  ['"Wait—" he began.', '“Wait—” he began.', '“Wait—” he began.'],
  ['He paused—"Run!"', 'He paused—“Run!”', 'He paused—"Run!”'],
  ['("Quietly," she said.)', '(“Quietly,” she said.)', '(“Quietly,” she said.)'],
  ['"1984 was a long year," he said.', '“1984 was a long year,” he said.', '“1984 was a long year,” he said.'],
  ['"Fine".', '“Fine”.', '“Fine”.'],
  ['"Hello…"', '“Hello…”', '“Hello…”'],
  ['"Hello"', '“Hello”', '“Hello”'],
  // Apostrophes inside words
  ["don't", 'don’t', 'don’t'],
  ["Sarah's coat", 'Sarah’s coat', 'Sarah’s coat'],
  ["I'll, we'd, they're, it's, o'clock", 'I’ll, we’d, they’re, it’s, o’clock', 'I’ll, we’d, they’re, it’s, o’clock'],
  ["O'Brien and D'Arcy", 'O’Brien and D’Arcy', 'O’Brien and D’Arcy'],
  ["rock'n'roll", 'rock’n’roll', 'rock’n’roll'],
  ["café's terrace", 'café’s terrace', 'café’s terrace'],
  // Apostrophes at the end of words: the character is the same as a closing quote
  ["the girls' coats", 'the girls’ coats', 'the girls’ coats'],
  ["James' book", 'James’ book', 'James’ book'],
  ["We were goin' home.", 'We were goin’ home.', 'We were goin’ home.'],
  ["somethin'.", 'somethin’.', 'somethin’.'],
  // Shortened words that start with an apostrophe
  ["Give 'em hell.", 'Give ’em hell.', 'Give ’em hell.'],
  ["'Tis the season.", '’Tis the season.', '’Tis the season.'],
  ["'Twas brillig.", '’Twas brillig.', '’Twas brillig.'],
  ["Wait 'til tomorrow.", 'Wait ’til tomorrow.', 'Wait ’til tomorrow.'],
  ["'Cause I said so.", '’Cause I said so.', '’Cause I said so.'],
  ["rock 'n' roll", 'rock ’n’ roll', 'rock ’n’ roll'],
  ["back in the '90s", 'back in the ’90s', 'back in the ’90s'],
  ["the summer of '69", 'the summer of ’69', 'the summer of ’69'],
  ["'ere, give us that", '’ere, give us that', '’ere, give us that'],
  ["'ow are you?", '’ow are you?', '’ow are you?'],
  ['"\'Tis true," he said.', '“’Tis true,” he said.', '“’Tis true,” he said.'],
  ["the 1990's", 'the 1990’s', 'the 1990’s'],
  // Nested quotations in double style
  ['"He said \'no\' to me."', '“He said ‘no’ to me.”', '“He said \'no’ to me.”'],
  ['"She told me, \'Run.\'"', '“She told me, ‘Run.’”', '“She told me, \'Run.’”'],
  ['"\'No,\' she said."', '“‘No,’ she said.”', '“\'No,’ she said.”'],
  ["'\"Run,\" he said.'", '‘“Run,” he said.’', '\'“Run,” he said.’'],
  // Measurements and other unclear marks stay for review
  ['He was 6\'2" tall.', 'He was 6\'2" tall.', 'He was 6\'2" tall.'],
  ['a 12" ruler', 'a 12" ruler', 'a 12" ruler'],
  ['" on its own', '" on its own', '" on its own'],
  ["word ' word", "word ' word", "word ' word"],
  ['said"hello', 'said"hello', 'said"hello'],
  // Already curly: left alone
  ['“Already right,” she said. It’s fine.', '“Already right,” she said. It’s fine.', '“Already right,” she said. It’s fine.'],
  // Wrong-way apostrophes
  ['Give ‘em hell.', 'Give ’em hell.', 'Give ’em hell.'],
  ['‘Tis the season.', '’Tis the season.', '’Tis the season.'],
  ['back in the ‘90s', 'back in the ’90s', 'back in the ’90s'],
  ['rock ‘n’ roll', 'rock ’n’ roll', 'rock ’n’ roll'],
  ['don‘t', 'don’t', 'don’t'],
  ['“He said ‘no’ to me.”', '“He said ‘no’ to me.”', '“He said ‘no’ to me.”'],
  ['‘Hello,’ she said.', '‘Hello,’ she said.', '‘Hello,’ she said.'],
];

const SINGLE_STYLE: Array<[string, string, string]> = [
  ["'Come here,' she said.", '‘Come here,’ she said.', "'Come here,’ she said."],
  ["She said, 'Come here.'", 'She said, ‘Come here.’', "She said, 'Come here.’"],
  ["'He said \"no\" to me.'", '‘He said “no” to me.’', "'He said “no” to me.’"],
  ["don't", 'don’t', 'don’t'],
  ["the girls' coats", 'the girls’ coats', 'the girls’ coats'],
  // In single-quote dialogue, ’em could open a quotation, so it goes to review.
  ["'Em? Never,' she said.", '’Em? Never,’ she said.', "'Em? Never,’ she said."],
  ["back in the '90s", 'back in the ’90s', 'back in the ’90s'],
  ['‘Tis the season.', '’Tis the season.', '‘Tis the season.'],
];

describe('quotes and apostrophes, double-quote dialogue', () => {
  it.each(DOUBLE_STYLE)('%s', (input, all, certain) => {
    expect(correct(input, QUOTES, { prefs: { dialogueStyle: 'double' } })).toBe(all);
    expect(correct(input, QUOTES, { prefs: { dialogueStyle: 'double' }, certainOnly: true })).toBe(certain);
  });
});

describe('quotes and apostrophes, single-quote dialogue', () => {
  it.each(SINGLE_STYLE)('%s', (input, all, certain) => {
    expect(correct(input, QUOTES, { prefs: { dialogueStyle: 'single' } })).toBe(all);
    expect(correct(input, QUOTES, { prefs: { dialogueStyle: 'single' }, certainOnly: true })).toBe(certain);
  });
});

describe('what each mark is reported as', () => {
  it('reports apostrophes under the apostrophe check and quote marks under the quote check', () => {
    const m = ms(['"Don\'t," she said.']);
    expect(findings('straight-quotes', m).map((f) => f.start)).toEqual([0, 7]);
    expect(findings('straight-apostrophes', m).map((f) => f.start)).toEqual([4]);
  });

  it('gives no suggestion for marks after numbers', () => {
    const f = findings('straight-quotes', ms(['a 12" ruler']));
    expect(f).toHaveLength(1);
    expect(f[0]!.fix).toBeNull();
    expect(f[0]!.message).toMatch(/inches/);
  });

  it('explains why an opening single mark needs checking', () => {
    expect(confidences("It said 'ammer.", QUOTES)).toEqual(['probable']);
    expect(findings('straight-quotes', ms(["It said 'ammer."]))[0]!.message).toMatch(/’ouse/);
  });

  it('leaves paragraphs with no marks alone', () => {
    expect(findings('straight-quotes', ms(['Nothing to see here.']))).toEqual([]);
    expect(findings('straight-apostrophes', ms(['Nothing to see here.']))).toEqual([]);
    expect(findings('wrong-way-apostrophes', ms(['‘A quotation,’ she said.']))).toEqual([]);
  });
});
