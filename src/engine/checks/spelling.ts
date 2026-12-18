// Check 23: British and American spelling. Off until the author chooses a
// spelling under House style. Only ever asks: a deliberate spelling (a
// character's "donut", say) is the author's call.
//
// The word list comes from the English Speller Database (see spelling-data.ts).
// A word is in it for a variety only when that variety doesn't use it for any
// everyday meaning, so tire, check, program and meter are never flagged.

import type { Check, Finding } from './types';
import { matches, textFinding } from './util';
import { isBlank } from '../label';
import type { SpellingStyle } from '../prefs';
import { SPELLING_ROWS } from '../spelling-data';

type Variety = Exclude<SpellingStyle, 'off'>;
const COLUMN: Record<Variety, number> = { british: 1, oxford: 2, american: 3 };

interface Row {
  /** Suggestions for british, oxford and american; empty when that variety accepts the word. */
  fields: string[];
}

let table: Map<string, Row> | null = null;

function lookup(word: string): Row | undefined {
  if (!table) {
    table = new Map();
    for (const line of SPELLING_ROWS.split('\n')) {
      const fields = line.split('\t');
      table.set(fields[0]!, { fields });
    }
  }
  return table.get(word);
}

/** The suggestions for a word in a variety, or null when the variety accepts it. */
export function spellingSuggestions(word: string, variety: Variety): string[] | null {
  const row = lookup(word.toLowerCase().replace(/’/g, "'"));
  const field = row?.fields[COLUMN[variety]];
  return field ? field.split('/') : null;
}

/** Matches the suggestion to how the original was written: capitals and apostrophe. */
export function matchCase(original: string, suggestion: string): string {
  let out = original.includes('’') ? suggestion.replace(/'/g, '’') : suggestion;
  const letters = original.replace(/[^\p{L}]/gu, '');
  if (letters.length > 1 && letters === letters.toUpperCase()) out = out.toUpperCase();
  else if (/^\p{Lu}/u.test(original)) out = out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

/** True when a capitalised word starts a sentence, so it isn't a name. */
function startsSentence(text: string, index: number): boolean {
  const before = text.slice(0, index).replace(/[\s\u00a0“‘"'(\[—–-]+$/u, '');
  return before === '' || /[.!?…:]$/.test(before);
}

function describe(word: string, suggestions: string[], variety: Variety): string {
  const options = suggestions.map((s) => `“${s}”`).join(' or ');
  if (variety === 'american') return `“${word}” is a British spelling. American English uses ${options}.`;
  // In Oxford spelling, a word British English accepts is an -ise spelling.
  if (variety === 'oxford' && spellingSuggestions(word, 'british') === null) return `“${word}” is the -ise spelling. Oxford spelling uses ${options}.`;
  return `“${word}” is an American spelling. British English uses ${options}.`;
}

export const spelling: Check = {
  id: 'spelling',
  run(ctx) {
    const variety = ctx.prefs.spelling;
    if (!variety || variety === 'off') return [];
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      if (isBlank(text)) return;
      for (const m of matches(text, /\p{L}+(?:['’]\p{L}+)*/u)) {
        const word = m[0];
        // Parts of hyphenated or joined-up words, and web addresses, are left alone.
        const before = text[m.index - 1];
        const after = text[m.index + word.length];
        if (before && /[\p{L}\p{N}_@/.]/u.test(before) && !(before === '.' && /\s/.test(text[m.index - 2] ?? ' '))) continue;
        if (after && /[\p{N}_@/]/u.test(after)) continue;
        const suggestions = spellingSuggestions(word, variety);
        if (!suggestions) continue;
        // A capital in the middle of a sentence is probably a name, such as Rockefeller Center.
        const isAllCaps = word.length > 1 && word === word.toUpperCase();
        if (/^\p{Lu}/u.test(word) && !isAllCaps && !startsSentence(text, m.index)) continue;
        const fitted = suggestions.map((s) => matchCase(word, s));
        const one = fitted.length === 1;
        findings.push(textFinding('spelling', p, m.index, m.index + word.length, one ? 'probable' : 'uncertain', describe(word, fitted, variety), one ? fitted[0]! : null));
      }
    });
    return findings;
  },
};
