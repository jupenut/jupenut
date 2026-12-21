// Every check, in the order they take priority: when two checks want the same
// characters, the earlier one wins and the later one is shown as covered.
// Adding a check means adding one file and one line here.

import type { Check } from './types';
import { straightApostrophes, straightQuotes, wrongWayApostrophes } from './quotes';
import { dashSpacing, missingSpace, mixedDashes, repeatedPunctuation, semicolons, spaceBeforePunctuation, threeFullStops } from './punctuation';
import { unmatchedPairs } from './pairs';
import { doubleSpaces, tabIndents, trailingSpaces } from './spaces';
import { alignment, blankParagraphs, firstLineIndent, fonts, paragraphSpacing } from './layout';
import { chapterHeadings, chapterNumbering, pageBreaks, sceneBreaks } from './structure';
import { spelling } from './spelling';
import { invisibleCharacters, quoteSpaces, repeatedWords, twoWays } from './words';
import { dialoguePunctuation } from './dialogue';
import { contractions } from './contractions';
import { leftoverMarkup, submissionLayout } from './submission';
import { CHECKS } from '../prefs';

export const ALL_CHECKS: readonly Check[] = [
  straightQuotes,
  straightApostrophes,
  wrongWayApostrophes,
  invisibleCharacters,
  threeFullStops,
  dashSpacing,
  mixedDashes,
  repeatedPunctuation,
  missingSpace,
  spaceBeforePunctuation,
  semicolons,
  quoteSpaces,
  dialoguePunctuation,
  repeatedWords,
  unmatchedPairs,
  trailingSpaces,
  doubleSpaces,
  blankParagraphs,
  paragraphSpacing,
  firstLineIndent,
  tabIndents,
  alignment,
  fonts,
  chapterHeadings,
  sceneBreaks,
  chapterNumbering,
  spelling,
  contractions,
  twoWays,
  pageBreaks,
  leftoverMarkup,
  submissionLayout,
];

// Every check in the settings has an implementation, and the other way round.
if (ALL_CHECKS.length !== CHECKS.length || ALL_CHECKS.some((c) => !CHECKS.some((info) => info.id === c.id))) {
  throw new Error('The checks and the settings list are out of step.');
}
