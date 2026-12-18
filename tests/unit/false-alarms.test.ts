// Must-not-flag: correct, carefully formatted text full of the things checks
// most often get wrong. A clean chapter should produce no findings at all.

import { describe, expect, it } from 'vitest';
import { scanManuscript } from '../../src/engine/scan';
import { ms, prefs } from './check-helpers';

const heading = (text: string) => ({ text, align: 'center' as const, indentFirstPt: 0 });
const opening = (text: string) => ({ text, indentFirstPt: 0 });

const CLEAN_DOUBLE = [
  heading('Chapter One'),
  opening('The rain hadn’t stopped for three days, and nobody in the village mentioned it.'),
  '“Come here,” she said. “I won’t ask twice.”',
  'He didn’t move. The girls’ coats hung by the door, still wet from the ’90s-era storm drain that flooded every spring.',
  '“Wait—” he began, but she’d already gone.',
  'It was 9 a.m. on the 4th of July, and the U.S. flag outside the post office (a gift from the Johnsons) hung limp.',
  '“Really?!” Tom said. “You’re telling me ’em lot did that?”',
  'She paused… then laughed. Rock ’n’ roll, she thought, was never meant for Sundays.',
  '“I heard him say ‘never’, plain as day.”',
  '“It started in the spring,',
  '“and by the summer, everyone knew. You couldn’t walk down the lane without hearing it.”',
  'Pages 4–7 of the ledger were missing; the rest — or most of it — survived.',
  'The address was www.example.com, and the file was called notes.docx.',
  'He was 1.85 m tall and weighed 80.5 kg — or so his passport claimed.',
  'At 10:30 the bell rang. J.R.R. Tolkien’s books lined the shelf, e.g. The Hobbit.',
  { text: '* * *', align: 'center' as const, indentFirstPt: 0 },
  opening('Morning came grey and slow.'),
  '’Tis the season, she supposed, for goin’ nowhere fast.',
  heading('Chapter Two'),
  opening('The second chapter began much like the first.'),
  'Nothing else happened, and that was fine.',
];

describe('a clean chapter raises nothing', () => {
  it('in double-quote style', () => {
    const p = prefs({ dialogueStyle: 'double', dashStyle: 'em-spaced' });
    const result = scanManuscript(ms(CLEAN_DOUBLE), p);
    expect(result.decisions.map((d) => `${d.finding.check} @${d.finding.paragraph}: ${d.finding.message}`)).toEqual([]);
  });
});

describe('Brandon-style text: blank lines between paragraphs, no indents', () => {
  it('raises only the one note about blank-line separation', () => {
    const plain = (text: string) => ({ text, indentFirstPt: 0 });
    const m = ms([
      plain('Chapter Five: The Ghost of the Permafrost'), '',
      plain('The light filtering through the narrow slits of the cabin was flat and sallow. He couldn’t remember where he was.'), '',
      plain('Too warm. Fever. The body’s first line of defence.'), '',
      plain('Or rabies.'), '',
      { runs: [{ text: 'No.', italic: true, bold: false, underline: false, strike: false, position: 'normal', font: 'Times New Roman', sizePt: 12, link: null }, { text: ' The virus didn’t incubate this quickly. Not rabies.', italic: false, bold: false, underline: false, strike: false, position: 'normal', font: 'Times New Roman', sizePt: 12, link: null }], indentFirstPt: 0 },
    ]);
    const result = scanManuscript(m, prefs({ dialogueStyle: 'double' }));
    expect(result.decisions.map((d) => d.finding.check)).toEqual(['blank-paragraphs']);
    expect(result.decisions[0]!.outcome).toBe('review');
  });
});
