// Checks 1 to 3: straight quotes, straight apostrophes and wrong-way
// apostrophes. The hardest checks, so they get the most care.
//
// Each straight mark is judged by the characters either side of it:
// - inside a word it's an apostrophe: don't, Sarah's;
// - after a word (or punctuation) it's ’ or ”, whether it closes a quotation
//   or ends a word like goin' or the girls' — the character is the same;
// - before a word it opens a quotation, unless the word is a known shortened
//   one such as ’em, ’tis or ’90s, which take an apostrophe;
// - anything else (a mark between spaces, after a number) goes to review.

import type { DialogueStyle } from '../prefs';
import { findingId, type Check, type Confidence, type Finding, type ScanContext } from './types';

export type MarkRole = 'open' | 'close' | 'apostrophe';

export interface MarkReading {
  index: number;
  mark: '"' | "'";
  role: MarkRole | null;
  replacement: string | null;
  confidence: Confidence;
  message: string;
}

/** Shortened words that start with an apostrophe. */
export const ELISIONS = new Set([
  'em', 'tis', 'twas', 'twere', 'twill', 'twould', 'cause', 'cos', 'coz', 'til', 'bout', 'cept', 'neath', 'nuff',
  'kay', 'scuse', 'im', 'ave', 'avin', 'ad', 'ello', 'ow', 'ouse', 'eck', 'appen', 'ere', 'nother', 'fraid', 'specially', 'spose',
]);

const isLetter = (c: string | undefined) => c !== undefined && /\p{L}/u.test(c);
const isDigit = (c: string | undefined) => c !== undefined && /\p{N}/u.test(c);
const isSpace = (c: string | undefined) => c === undefined || /[\s\u00a0\u2009\u200a\u202f]/.test(c);
const OPENERS = new Set(['(', '[', '{', '“', '‘', '"', "'", '/', '«', '¿', '¡']);
const DASHES = new Set(['—', '–', '-']);
const ENDING_PUNCT = new Set(['.', ',', '!', '?', ';', ':', '…', ')', ']', '}', '”', '’', '*', '»']);

/** The word that follows position i, lower-cased, without punctuation. */
function wordAfter(text: string, i: number): string {
  const m = /^[\p{L}]+/u.exec(text.slice(i));
  return m ? m[0].toLowerCase() : '';
}

function readDouble(text: string, i: number): MarkReading {
  const before = text[i - 1];
  const after = text[i + 1];
  const base = { index: i, mark: '"' as const };
  // Straight after another straight mark ('" or "'), what follows decides.
  if (before === "'") {
    if (isLetter(after) || isDigit(after)) return { ...base, role: 'open', replacement: '“', confidence: 'certain', message: 'Straight quote mark at the start of a quotation: it should be “.' };
    return { ...base, role: 'close', replacement: '”', confidence: 'certain', message: 'Straight quote mark at the end of a quotation: it should be ”.' };
  }
  const opensBefore = isSpace(before) || OPENERS.has(before!);
  if (opensBefore) {
    if (isSpace(after)) return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight quote mark on its own between spaces. Check whether it opens or closes a quotation.' };
    return { ...base, role: 'open', replacement: '“', confidence: 'certain', message: 'Straight quote mark at the start of a quotation: it should be “.' };
  }
  if (isDigit(before)) {
    return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight quote mark after a number could be inches (″) or the end of a quotation. Check which it is.' };
  }
  if (DASHES.has(before!)) {
    if (isLetter(after) || isDigit(after)) return { ...base, role: 'open', replacement: '“', confidence: 'probable', message: 'Straight quote mark after a dash and before a word: probably the start of a quotation (“).' };
    return { ...base, role: 'close', replacement: '”', confidence: 'certain', message: 'Straight quote mark ending interrupted speech: it should be ”.' };
  }
  if (isLetter(before) || ENDING_PUNCT.has(before!)) {
    if (isLetter(after) || isDigit(after)) {
      return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight quote mark with no space on either side. A space may be missing; check whether it opens or closes the quotation.' };
    }
    return { ...base, role: 'close', replacement: '”', confidence: 'certain', message: 'Straight quote mark at the end of a quotation: it should be ”.' };
  }
  return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight quote mark in an unusual place. Check what it should be.' };
}

function readSingle(text: string, i: number, style: DialogueStyle): MarkReading {
  const before = text[i - 1];
  const after = text[i + 1];
  const base = { index: i, mark: "'" as const };
  if (before === '"' && !(isLetter(after) || isDigit(after))) {
    return { ...base, role: 'close', replacement: '’', confidence: 'certain', message: 'Straight quote mark at the end of a quotation: it should be ’.' };
  }

  // Inside a word: don't, Sarah's, rock'n'roll.
  if (isLetter(before) && isLetter(after)) {
    return { ...base, role: 'apostrophe', replacement: '’', confidence: 'certain', message: 'Straight apostrophe: it should be ’.' };
  }
  // After a number: the 1990's, or feet (5'), or minutes.
  if (isDigit(before)) {
    if (isLetter(after) && /^s\b/i.test(text.slice(i + 1))) {
      return { ...base, role: 'apostrophe', replacement: '’', confidence: 'certain', message: 'Straight apostrophe: it should be ’.' };
    }
    return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight mark after a number could be feet or minutes (′) or an apostrophe. Check which it is.' };
  }
  // After a word or punctuation: ’ whether it ends a quotation or a word (goin', the girls').
  if (isLetter(before) || ENDING_PUNCT.has(before!) || DASHES.has(before!)) {
    if (isLetter(after) || isDigit(after)) {
      if (DASHES.has(before!)) {
        return { ...base, role: 'open', replacement: '‘', confidence: 'probable', message: 'Straight mark after a dash and before a word: probably the start of a quotation (‘), but it could be an apostrophe for a shortened word.' };
      }
      return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight mark with no space on either side. A space may be missing; check what it should be.' };
    }
    if (!isLetter(before)) {
      return { ...base, role: 'close', replacement: '’', confidence: 'certain', message: 'Straight quote mark at the end of a quotation: it should be ’.' };
    }
    // After a letter it ends a quotation or a word (goin', the girls'): the character is ’ either way.
    const role: MarkRole = style === 'single' ? 'close' : 'apostrophe';
    return { ...base, role, replacement: '’', confidence: 'certain', message: 'Straight mark after a word: it should be ’, whether it ends a quotation or a word such as goin’.' };
  }
  // Before a word: an opening quote, unless it's a shortened word such as ’em.
  if (isSpace(before) || OPENERS.has(before!)) {
    if (isSpace(after)) {
      return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight mark on its own between spaces. Check what it should be.' };
    }
    const rest = text.slice(i + 1);
    if (/^\d\d(?:s\b|’s\b|'s\b|\b)/.test(rest) && !/^\d\d\d/.test(rest)) {
      return { ...base, role: 'apostrophe', replacement: '’', confidence: 'certain', message: 'Straight apostrophe in a shortened year such as ’90s: it should be ’, facing this way, not like an opening quote.' };
    }
    if (/^n['’](?=\s|$)/.test(rest)) {
      return { ...base, role: 'apostrophe', replacement: '’', confidence: 'certain', message: 'Straight apostrophe in ’n’: both marks should be ’.' };
    }
    const word = wordAfter(text, i + 1);
    if (ELISIONS.has(word)) {
      const certain = style === 'double';
      return {
        ...base,
        role: 'apostrophe',
        replacement: '’',
        confidence: certain ? 'certain' : 'probable',
        message: certain
          ? `Straight apostrophe in a shortened word (’${word}): it should be ’, facing this way, not like an opening quote.`
          : `Probably the apostrophe of a shortened word (’${word}), but with single-quote dialogue it could open a quotation (‘). Check which it is.`,
      };
    }
    return {
      ...base,
      role: 'open',
      replacement: '‘',
      confidence: 'probable',
      message: style === 'single'
        ? 'Straight mark before a word: probably the start of a quotation (‘), but it could be an apostrophe for a shortened word such as ’ouse.'
        : 'Straight mark before a word: probably the start of a quotation inside a quotation (‘), but it could be an apostrophe for a shortened word such as ’ouse.',
    };
  }
  return { ...base, role: null, replacement: null, confidence: 'uncertain', message: 'A straight mark in an unusual place. Check what it should be.' };
}

/** Reads every straight mark in a paragraph. */
export function readStraightMarks(text: string, style: DialogueStyle): MarkReading[] {
  const out: MarkReading[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') out.push(readDouble(text, i));
    else if (c === "'") {
      out.push(readSingle(text, i, style));
    }
  }
  return out;
}

/** Which check reports a mark: apostrophes go to check 2, quote marks to check 1. */
function belongsTo(reading: MarkReading): 'straight-quotes' | 'straight-apostrophes' {
  if (reading.mark === '"') return 'straight-quotes';
  if (reading.role === 'apostrophe') return 'straight-apostrophes';
  if (reading.role === 'open' || reading.role === 'close') return 'straight-quotes';
  // Unclear single marks are most often apostrophes.
  return 'straight-apostrophes';
}

function markFindings(ctx: ScanContext, check: 'straight-quotes' | 'straight-apostrophes'): Finding[] {
  const findings: Finding[] = [];
  ctx.texts.forEach((text, p) => {
    if (!text.includes('"') && !text.includes("'")) return;
    for (const r of readStraightMarks(text, ctx.prefs.dialogueStyle)) {
      if (belongsTo(r) !== check) continue;
      findings.push({
        id: findingId(check, p, r.index, r.index + 1),
        check,
        paragraph: p,
        start: r.index,
        end: r.index + 1,
        confidence: r.confidence,
        message: r.message,
        fix: r.replacement ? { type: 'text', start: r.index, end: r.index + 1, replacement: r.replacement } : null,
      });
    }
  });
  return findings;
}

export const straightQuotes: Check = { id: 'straight-quotes', run: (ctx) => markFindings(ctx, 'straight-quotes') };
export const straightApostrophes: Check = { id: 'straight-apostrophes', run: (ctx) => markFindings(ctx, 'straight-apostrophes') };

/**
 * Check 3: Word's autocorrect writes ‘tis (an opening quote) where ’tis (an
 * apostrophe) is right. Only known shortened words are corrected, and an
 * opening quote inside a word (don‘t) is always wrong.
 */
export const wrongWayApostrophes: Check = {
  id: 'wrong-way-apostrophes',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      for (let i = text.indexOf('‘'); i !== -1; i = text.indexOf('‘', i + 1)) {
        const before = text[i - 1];
        const after = text[i + 1];
        const rest = text.slice(i + 1);
        let message: string | null = null;
        let confidence: Confidence = 'certain';
        if (isLetter(before) && isLetter(after)) {
          message = 'An opening quote mark inside a word: it should be an apostrophe (’).';
        } else if (isSpace(before) || OPENERS.has(before!)) {
          const word = wordAfter(text, i + 1);
          if (/^\d\d(?:s\b|’s\b|\b)/.test(rest) && !/^\d\d\d/.test(rest)) {
            message = 'A shortened year such as ’90s takes an apostrophe (’), not an opening quote (‘).';
          } else if (/^n’(?=\s|$)/.test(rest)) {
            message = '’n’ takes two apostrophes (’), not an opening quote (‘).';
          } else if (ELISIONS.has(word)) {
            message = `The shortened word ’${word} takes an apostrophe (’), facing this way, not an opening quote (‘).`;
            // With single-quote dialogue, ‘Tis could open a quotation.
            if (ctx.prefs.dialogueStyle === 'single') confidence = 'probable';
          }
        }
        if (!message) continue;
        findings.push({
          id: findingId('wrong-way-apostrophes', p, i, i + 1),
          check: 'wrong-way-apostrophes',
          paragraph: p,
          start: i,
          end: i + 1,
          confidence,
          message,
          fix: { type: 'text', start: i, end: i + 1, replacement: '’' },
        });
      }
    });
    return findings;
  },
};

