import { describe, expect, it } from 'vitest';
import { confidences, correct, findings, ms } from './check-helpers';

type Case = [string, string, string];

/** [input, result with every suggestion, result with only automatic fixes] */
function table(name: string, checks: string[], cases: Case[], prefs = {}) {
  describe(name, () => {
    it.each(cases)('%s', (input, all, certain) => {
      expect(correct(input, checks, { prefs })).toBe(all);
      expect(correct(input, checks, { prefs, certainOnly: true })).toBe(certain);
    });
  });
}

table('three full stops (ellipsis character)', ['three-full-stops'], [
  ['And then...', 'And then…', 'And then…'],
  ['Wait... what?', 'Wait… what?', 'Wait… what?'],
  ['...and so', '…and so', '…and so'],
  ['And then. . . nothing', 'And then… nothing', 'And then… nothing'],
  ['And then….', 'And then….', 'And then….'],
  ['The end....', 'The end….', 'The end....'],
  ['Hmm.....', 'Hmm.....', 'Hmm.....'],
  ['A full stop. Another.', 'A full stop. Another.', 'A full stop. Another.'],
  ['Two dots..', 'Two dots..', 'Two dots..'],
  ['1.5 and 2.25', '1.5 and 2.25', '1.5 and 2.25'],
  ['Already right…', 'Already right…', 'Already right…'],
]);

table('three full stops (spaced)', ['three-full-stops'], [
  ['And then...', 'And then. . .', 'And then. . .'],
  ['And then…', 'And then. . .', 'And then. . .'],
  ['And then. . .', 'And then. . .', 'And then. . .'],
], { ellipsisStyle: 'spaced' });

table('dash spacing (em dash, no spaces)', ['dash-spacing'], [
  ['word — word', 'word—word', 'word—word'],
  ['word —word', 'word—word', 'word—word'],
  ['word – word', 'word—word', 'word—word'],
  ['word—word', 'word—word', 'word—word'],
  ['“Wait —”', '“Wait —”', '“Wait —”'],
  ['“But—', '“But—', '“But—'],
  ['— Dialogue in the French style', '— Dialogue in the French style', '— Dialogue in the French style'],
  ['pages 4–7', 'pages 4–7', 'pages 4–7'],
  ['1990 – 2000', '1990 – 2000', '1990 – 2000'],
  ['She said — “Run.”', 'She said—“Run.”', 'She said—“Run.”'],
  ['the end —.', 'the end —.', 'the end —.'],
]);

table('dash spacing (em dash with spaces)', ['dash-spacing'], [
  ['word—word', 'word — word', 'word — word'],
  ['word — word', 'word — word', 'word — word'],
  ['word  —  word', 'word — word', 'word — word'],
], { dashStyle: 'em-spaced' });

table('dash spacing (spaced en dash)', ['dash-spacing'], [
  ['word—word', 'word – word', 'word – word'],
  ['word — word', 'word – word', 'word – word'],
  ['word – word', 'word – word', 'word – word'],
  ['1990–2000', '1990–2000', '1990–2000'],
], { dashStyle: 'en-spaced' });

table('mixed dashes', ['mixed-dashes'], [
  ['word - word', 'word—word', 'word - word'],
  ['word--word', 'word—word', 'word--word'],
  ['word -- word', 'word—word', 'word -- word'],
  ['“Wait-”', '“Wait—”', '“Wait-”'],
  ['word–word', 'word—word', 'word–word'],
  ['well-known', 'well-known', 'well-known'],
  ['5 - 3 = 2', '5 - 3 = 2', '5 - 3 = 2'],
  ['- a list item', '- a list item', '- a list item'],
  ['1990-2000', '1990-2000', '1990-2000'],
  ['twenty-one', 'twenty-one', 'twenty-one'],
]);

table('mixed dashes, spaced en dash style', ['mixed-dashes'], [
  ['word - word', 'word – word', 'word - word'],
  ['word–word', 'word–word', 'word–word'],
], { dashStyle: 'en-spaced' });

table('repeated punctuation', ['repeated-punctuation'], [
  ['What??', 'What?', 'What??'],
  ['No!!!', 'No!', 'No!!!'],
  ['Really?!', 'Really?!', 'Really?!'],
  ['Really!?', 'Really!?', 'Really!?'],
  ['What?!?', 'What?!', 'What?!?'],
  ['Yes,, no', 'Yes, no', 'Yes,, no'],
  ['Note;; this', 'Note; this', 'Note;; this'],
  ['Two dots..', 'Two dots..', 'Two dots..'],
  ['Three dots...', 'Three dots...', 'Three dots...'],
  ['Said,.', 'Said,.', 'Said,.'],
  ['“Go!” she said.', '“Go!” she said.', '“Go!” she said.'],
  ['“Why?”', '“Why?”', '“Why?”'],
  ['Wait…, what', 'Wait…, what', 'Wait…, what'],
]);

table('missing space after punctuation', ['missing-space'], [
  ['end.Start', 'end. Start', 'end.Start'],
  ['yes,no', 'yes, no', 'yes,no'],
  ['Note:this', 'Note: this', 'Note:this'],
  ['Why?Because', 'Why? Because', 'Why?Because'],
  ['said,“Hello', 'said, “Hello', 'said,“Hello'],
  ['3.14 and 1,000', '3.14 and 1,000', '3.14 and 1,000'],
  ['at 10:30 sharp', 'at 10:30 sharp', 'at 10:30 sharp'],
  ['J.R.R. Tolkien', 'J.R.R. Tolkien', 'J.R.R. Tolkien'],
  ['the U.S.A. and e.g. this', 'the U.S.A. and e.g. this', 'the U.S.A. and e.g. this'],
  ['visit www.example.com today', 'visit www.example.com today', 'visit www.example.com today'],
  ['email me@example.org', 'email me@example.org', 'email me@example.org'],
  ['open chapter.docx now', 'open chapter.docx now', 'open chapter.docx now'],
  ['at 9 a.m.sharp', 'at 9 a.m.sharp', 'at 9 a.m.sharp'],
  ['“Hello,” he said.', '“Hello,” he said.', '“Hello,” he said.'],
  ['"Hello,"he said', '"Hello,"he said', '"Hello,"he said'],
  ['Mr.Smith', 'Mr. Smith', 'Mr.Smith'],
]);

table('space before punctuation', ['space-before-punctuation'], [
  ['word , word', 'word, word', 'word, word'],
  ['The end .', 'The end.', 'The end.'],
  ['Why ?', 'Why?', 'Why ?'],
  ['Non\u00a0!', 'Non!', 'Non\u00a0!'],
  ['Note : this', 'Note: this', 'Note : this'],
  ['And then ...', 'And then ...', 'And then ...'],
  ['costs .5 more', 'costs .5 more', 'costs .5 more'],
  ['the .net site', 'the .net site', 'the .net site'],
  ['“Hi” .', '“Hi”.', '“Hi”.'],
  [' . at the start', ' . at the start', ' . at the start'],
]);

describe('punctuation checks say why', () => {
  it('names the dash setting', () => {
    expect(findings('dash-spacing', ms(['word — word']))[0]!.message).toMatch(/no spaces/);
  });
  it('treats ellipsis fixes as certain and four dots as probable', () => {
    expect(confidences('So...', ['three-full-stops'])).toEqual(['certain']);
    expect(confidences('So....', ['three-full-stops'])).toEqual(['probable']);
  });
});

table('semicolons', ['semicolons'], [
  ['She left early; which annoyed him.', 'She left early, which annoyed him.', 'She left early; which annoyed him.'],
  ['He met the doctor; who said nothing.', 'He met the doctor, who said nothing.', 'He met the doctor; who said nothing.'],
  ['He stayed; because it was raining.', 'He stayed, because it was raining.', 'He stayed; because it was raining.'],
  ['I agreed; although I had doubts.', 'I agreed, although I had doubts.', 'I agreed; although I had doubts.'],
  ['It seldom was; but he was glad.', 'It seldom was; but he was glad.', 'It seldom was; but he was glad.'],
  ['She ran; and he followed.', 'She ran; and he followed.', 'She ran; and he followed.'],
  ['He hesitated; which way now?', 'He hesitated; which way now?', 'He hesitated; which way now?'],
  ['It might work; who knows.', 'It might work; who knows.', 'It might work; who knows.'],
  ['Paris; Rome; Berlin.', 'Paris; Rome; Berlin.', 'Paris; Rome; Berlin.'],
  ['The house; Which one?', 'The house; Which one?', 'The house; Which one?'],
]);
