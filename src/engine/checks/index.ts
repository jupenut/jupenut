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
import { CHECKS } from '../prefs';

export const ALL_CHECKS: readonly Check[] = [
  straightQuotes,
  straightApostrophes,
  wrongWayApostrophes,
  threeFullStops,
  dashSpacing,
  mixedDashes,
  repeatedPunctuation,
  missingSpace,
  spaceBeforePunctuation,
  semicolons,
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
  pageBreaks,
];

// Every check in the settings has an implementation, and the other way round.
if (ALL_CHECKS.length !== CHECKS.length || ALL_CHECKS.some((c) => !CHECKS.some((info) => info.id === c.id))) {
  throw new Error('The checks and the settings list are out of step.');
}
