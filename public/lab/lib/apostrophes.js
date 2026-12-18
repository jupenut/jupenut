// Stage 0's single correction rule: a straight apostrophe with a letter on
// both sides (don't, Sarah's) becomes a curly apostrophe. That case is
// certain. Every other straight mark is only counted, never changed; the
// full quote and apostrophe checks arrive in Stage 2.

const LETTER = /\p{L}/u;
const CURLY_APOSTROPHE = '\u2019';

export function findCertainApostrophes(doc) {
  const patches = [];
  let otherSingleMarks = 0;
  let doubleMarks = 0;

  for (const paragraph of doc.paragraphs) {
    const text = paragraph.text;
    for (let i = text.indexOf("'"); i >= 0; i = text.indexOf("'", i + 1)) {
      if (i > 0 && i < text.length - 1 && LETTER.test(text[i - 1]) && LETTER.test(text[i + 1])) {
        patches.push({
          paragraph: paragraph.index,
          start: i,
          end: i + 1,
          text: CURLY_APOSTROPHE,
          rule: 'apostrophe-between-letters',
        });
      } else {
        otherSingleMarks++;
      }
    }
    for (let i = text.indexOf('"'); i >= 0; i = text.indexOf('"', i + 1)) doubleMarks++;
  }

  return { patches, otherSingleMarks, doubleMarks };
}
