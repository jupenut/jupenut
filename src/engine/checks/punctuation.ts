// Checks 4 to 9: ellipses, dashes, repeated punctuation and spacing around
// punctuation.

import type { DashStyle } from '../prefs';
import type { Check, Finding } from './types';
import { CLOSING_QUOTES, OPENING_QUOTES, isDigit, isLetter, isSpaceOrEdge, isWordChar, matches, textFinding } from './util';

// ---------- Check 4: three full stops ----------

export const threeFullStops: Check = {
  id: 'three-full-stops',
  run(ctx) {
    const findings: Finding[] = [];
    const wantCharacter = ctx.prefs.ellipsisStyle === 'character';
    const target = wantCharacter ? '…' : '. . .';
    ctx.texts.forEach((text, p) => {
      if (!text.includes('.') && !text.includes('…')) return;
      // Runs of dots, with or without single spaces between them, and ellipsis characters.
      for (const m of matches(text, /\.(?:[ \u00a0]?\.)+|…/)) {
        const run = m[0];
        const start = m.index;
        const end = start + run.length;
        if (run === '…') {
          if (wantCharacter) continue;
          findings.push(textFinding('three-full-stops', p, start, end, 'certain', 'Your ellipsis setting uses spaced full stops (. . .).', target));
          continue;
        }
        const dots = (run.match(/\./g) ?? []).length;
        if (dots < 3) continue; // Two dots belong to the repeated-punctuation check.
        if (dots === 3) {
          if (run === target) continue;
          findings.push(textFinding('three-full-stops', p, start, end, 'certain', wantCharacter ? 'Three full stops: use the ellipsis character (…).' : 'Ellipsis: your setting uses spaced full stops (. . .).', target));
        } else {
          const suggestion = dots === 4 ? `${target}.` : null;
          findings.push(textFinding('three-full-stops', p, start, end, dots === 4 ? 'probable' : 'uncertain',
            dots === 4 ? 'Four full stops: usually an ellipsis followed by a full stop. Check it’s meant.' : `${dots} full stops in a row. Check what’s meant.`, suggestion));
        }
      }
    });
    return findings;
  },
};

// ---------- Check 5: dash spacing ----------

const DASH_FORMS: Record<DashStyle, string> = { 'em-closed': '—', 'em-spaced': ' — ', 'en-spaced': ' – ' };
const DASH_NAMES: Record<DashStyle, string> = {
  'em-closed': 'an em dash with no spaces (word—word)',
  'em-spaced': 'an em dash with spaces (word — word)',
  'en-spaced': 'an en dash with spaces (word – word)',
};

export const dashSpacing: Check = {
  id: 'dash-spacing',
  run(ctx) {
    const findings: Finding[] = [];
    const target = DASH_FORMS[ctx.prefs.dashStyle];
    ctx.texts.forEach((text, p) => {
      if (!text.includes('—') && !text.includes('–')) return;
      for (const m of matches(text, /([ \u00a0]*)([—–])([ \u00a0]*)/)) {
        const [whole, left, dash, right] = m as unknown as [string, string, string, string];
        const start = m.index;
        const end = start + whole.length;
        const before = text[start - 1];
        const after = text[end];
        // Dialogue dashes at the start, and dashes ending interrupted speech, are left alone.
        if (before === undefined || before === '\n' || OPENING_QUOTES.has(before)) continue;
        if (after === undefined || after === '\n' || CLOSING_QUOTES.has(after) || /[.,;:!?)]/.test(after)) continue;
        if (dash === '–') {
          // An en dash without spaces, or between numbers, is a range (1990–2000, pages 4–7).
          if (!left && !right) continue;
          if (isDigit(before) && isDigit(after)) continue;
        }
        if (whole === target) continue;
        // Only between words (or a word and an opening quote), where the meaning is clear.
        const clearBefore = isWordChar(before) || CLOSING_QUOTES.has(before) || /[)\]]/.test(before);
        const clearAfter = isWordChar(after) || OPENING_QUOTES.has(after) || /[([]/.test(after);
        if (!clearBefore || !clearAfter) continue;
        findings.push(textFinding('dash-spacing', p, start, end, 'certain', `Your dash setting uses ${DASH_NAMES[ctx.prefs.dashStyle]}.`, target));
      }
    });
    return findings;
  },
};

// ---------- Check 6: mixed dashes ----------

export const mixedDashes: Check = {
  id: 'mixed-dashes',
  run(ctx) {
    const findings: Finding[] = [];
    const target = DASH_FORMS[ctx.prefs.dashStyle];
    const dash = target.trim();
    ctx.texts.forEach((text, p) => {
      if (!text.includes('-') && !text.includes('–')) return;
      // A hyphen with spaces round it, or two or three hyphens, used as a dash.
      for (const m of matches(text, /[ \u00a0]+-{1,3}[ \u00a0]+|[ \u00a0]*-{2,3}[ \u00a0]*/)) {
        const start = m.index;
        const end = start + m[0].length;
        const before = text[start - 1];
        const after = text[end];
        if (!before || !after) continue;
        if (isDigit(before) && isDigit(after)) continue; // 5 - 3, a sum or a range
        if (!(isWordChar(before) || CLOSING_QUOTES.has(before)) || !(isWordChar(after) || OPENING_QUOTES.has(after))) continue;
        findings.push(textFinding('mixed-dashes', p, start, end, 'probable', `Hyphens used as a dash. Your setting uses ${dash === '—' ? 'an em dash' : 'an en dash'} here.`, target));
      }
      // A hyphen ending interrupted speech: "Wait-"
      for (const m of matches(text, /(?<=\p{L})-(?=[”’"'])/u)) {
        findings.push(textFinding('mixed-dashes', p, m.index, m.index + 1, 'probable', 'A hyphen ending interrupted speech: usually a dash (—).', '—'));
      }
      // An en dash joining two words without spaces, where your style uses em dashes.
      if (ctx.prefs.dashStyle !== 'en-spaced') {
        for (const m of matches(text, /(?<=\p{L})–(?=\p{L})/u)) {
          findings.push(textFinding('mixed-dashes', p, m.index, m.index + 1, 'probable', 'An en dash between two words. Your setting uses em dashes for breaks in a sentence.', target));
        }
      }
    });
    return findings;
  },
};

// ---------- Check 7: repeated punctuation ----------

export const repeatedPunctuation: Check = {
  id: 'repeated-punctuation',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      for (const m of matches(text, /[!?]{2,}|([,;:])\1+|(?<![.…])\.\.(?!\.)|(?<![.…])[,;:][.,;:]|(?<![.…])\.[,;:]/)) {
        const run = m[0];
        const start = m.index;
        const end = start + run.length;
        if (run === '?!' || run === '!?') continue;
        if (/^[!?]+$/.test(run)) {
          const kinds = new Set(run);
          const suggestion = kinds.size === 1 ? run[0]! : run[0] === '?' ? '?!' : '!?';
          findings.push(textFinding('repeated-punctuation', p, start, end, 'probable', `Repeated punctuation (${run}). One mark is usually enough.`, suggestion));
        } else if (/^([,;:])\1+$/.test(run)) {
          findings.push(textFinding('repeated-punctuation', p, start, end, 'probable', `Repeated punctuation (${run}).`, run[0]!));
        } else if (run === '..') {
          findings.push(textFinding('repeated-punctuation', p, start, end, 'uncertain', 'Two full stops: a full stop or an ellipsis was probably meant.', null));
        } else {
          findings.push(textFinding('repeated-punctuation', p, start, end, 'uncertain', `Two different punctuation marks together (${run}). Check which one is meant.`, null));
        }
      }
    });
    return findings;
  },
};

// ---------- Semicolons ----------
// Only flags a semicolon before a word that starts a clause which can't stand
// as a sentence on its own (which, who, because…). ‘; and’ and ‘; but’ are
// left alone: they're correct, if old-fashioned, and classic novels are full
// of them. Questions (‘; which way now?’) and ‘who knows’ are skipped.

const DEPENDENT = /;(\s*)(which|who|whom|whose|because|although|whereas)\b/giu;

export const semicolons: Check = {
  id: 'semicolons',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      for (const m of text.matchAll(DEPENDENT)) {
        const start = m.index;
        const word = m[2]!;
        const rest = text.slice(start + 1);
        const clause = /^[^.!?…]*[.!?…]?/u.exec(rest)![0];
        if (clause.trimEnd().endsWith('?')) continue;
        if (/^\s*who\s+(knows|cares)\b/iu.test(rest)) continue;
        findings.push(textFinding('semicolons', p, start, start + 1, 'probable',
          `A semicolon before ‘${word.toLowerCase()}’. A comma is usually meant: what follows a semicolon should be able to stand as a sentence on its own.`, ','));
      }
    });
    return findings;
  },
};

// ---------- Check 8: missing space after punctuation ----------

const ABBREVIATIONS = new Set(['eg', 'ie', 'am', 'pm', 'vs', 'viz', 'cf', 'etc', 'al', 'ca', 'approx', 'nos', 'vol', 'fig', 'pp', 'ph']);
const WEBBY = /(?:https?:|www\.|@|\.(?:com|org|net|co|uk|io|gov|edu|info|ai|app|dev|me|ly|tv|fm|docx?|pdf|txt|jpe?g|png|gif|html?|mp3|mp4)\b)/i;

export const missingSpace: Check = {
  id: 'missing-space',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      for (const m of matches(text, /[.,;:!?](?=[\p{L}“])/u)) {
        const i = m.index;
        const mark = m[0];
        // The whole "word" the mark sits in, for spotting web addresses and initials.
        const tokenStart = text.slice(0, i).search(/\S+$/);
        const tokenEndMatch = /^\S*/.exec(text.slice(i + 1));
        const token = text.slice(tokenStart === -1 ? i : tokenStart, i + 1 + (tokenEndMatch?.[0].length ?? 0));
        if (WEBBY.test(token)) continue;
        if (mark === '.') {
          const wordBefore = (/[\p{L}]+$/u.exec(text.slice(0, i))?.[0] ?? '').toLowerCase();
          // Initials and abbreviations: J.R.R. Tolkien, U.S.A., e.g., a.m.
          if (wordBefore.length === 1) continue;
          if (ABBREVIATIONS.has(wordBefore.replace(/\./g, ''))) continue;
          if (/^\p{L}\./u.test(text.slice(i + 1, i + 3))) continue;
        }
        if (mark === '!' && /^!\p{L}/u.test(text.slice(i)) && isSpaceOrEdge(text[i - 1])) continue;
        findings.push(textFinding('missing-space', p, i + 1, i + 1, 'probable', `No space after “${mark}”.`, ' '));
      }
    });
    return findings;
  },
};

// ---------- Check 9: space before punctuation ----------

export const spaceBeforePunctuation: Check = {
  id: 'space-before-punctuation',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      for (const m of matches(text, /[ \u00a0\u202f]+(?=[,.;:!?])/)) {
        const start = m.index;
        const end = start + m[0].length;
        const before = text[start - 1];
        const mark = text[end]!;
        const after = text[end + 1];
        if (before === undefined || before === '\n') continue;
        if (!(isWordChar(before) || CLOSING_QUOTES.has(before) || /[)\]]/.test(before))) continue;
        if (mark === '.' && (after === '.' || isDigit(after))) continue; // an ellipsis, or a decimal like .5
        if (/[,.]/.test(mark) && isLetter(after)) continue; // ".net", ",and" — something else is going on
        const plain = /^ +$/.test(m[0]);
        const certain = plain && (mark === ',' || mark === '.');
        const message = certain
          ? `A space before “${mark}”.`
          : plain
            ? `A space before “${mark}”. English doesn’t usually put a space here.`
            : `A non-breaking space before “${mark}”, as in French typesetting. English doesn’t usually put a space here.`;
        findings.push(textFinding('space-before-punctuation', p, start, end, certain ? 'certain' : 'probable', message, ''));
      }
    });
    return findings;
  },
};
