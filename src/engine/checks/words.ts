// Repeated words, invisible characters, stray spaces inside quotes, and words
// written two ways in one manuscript.

import type { Check, Finding } from './types';
import { textFinding } from './util';

// ---------- Repeated words ----------
// "the the". Doubles that are often deliberate are left alone ("had had",
// "that that", "no no", "very very"), and so are two capitalised words, which
// are usually a name (Bora Bora). Only plain spaces between them: a line break
// inside a paragraph is usually deliberate.

const DELIBERATE = new Set([
  'had', 'that', 'is', 'very', 'no', 'yes', 'so', 'now', 'there', 'well', 'oh', 'ah', 'ha', 'ho', 'he', 'hey', 'la',
  'bye', 'night', 'tut', 'tsk', 'knock', 'chop', 'really', 'more', 'come', 'go', 'run', 'please', 'never', 'far',
  'round', 'over', 'on', 'in', 'up', 'out', 'off', 'by', 'down', 'and', 'again', 'faster', 'higher', 'louder', 'closer', 'murmur', 'tick', 'pom', 'boo', 'aye', 'sh', 'shh',
]);

export const repeatedWords: Check = {
  id: 'repeated-words',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      for (const m of text.matchAll(/(?<![\p{L}\p{N}'’-])(\p{L}+)([ \u00a0]+)(\p{L}+)(?![\p{L}\p{N}'’-])/gu)) {
        const [, first, gap, second] = m as unknown as [string, string, string, string];
        if (first.toLowerCase() !== second.toLowerCase()) continue;
        if (DELIBERATE.has(first.toLowerCase())) continue;
        const capital = (w: string) => w[0] !== w[0]!.toLowerCase();
        if (capital(first) && capital(second)) continue;
        if (first.length === 1 && !/^[aI]$/i.test(first)) continue; // initials, letters spelt out
        const start = m.index + first.length;
        findings.push(textFinding('repeated-words', p, start, start + gap.length + second.length, 'probable',
          `‘${first} ${second}’: the same word twice in a row.`, ''));
      }
    });
    return findings;
  },
};

// ---------- Invisible characters ----------
// Characters you can't see that come from copying text out of web pages and
// PDFs. They can cause odd line breaks and spacing in ebooks and typesetting.
// Word's own optional hyphens are deliberate, so soft hyphens are only flagged
// in pasted text. Direction marks are left alone in text that uses a
// right-to-left script.

const INVISIBLE: Record<string, string> = {
  '\u200b': 'zero-width space',
  '\u2060': 'word joiner',
  '\ufeff': 'zero-width no-break space',
  '\u00ad': 'soft hyphen',
  '\u200e': 'left-to-right mark',
  '\u200f': 'right-to-left mark',
  '\u202a': 'direction mark', '\u202b': 'direction mark', '\u202c': 'direction mark', '\u202d': 'direction mark', '\u202e': 'direction mark',
  '\u2066': 'direction mark', '\u2067': 'direction mark', '\u2068': 'direction mark', '\u2069': 'direction mark',
};
const DIRECTION = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/u;

export const invisibleCharacters: Check = {
  id: 'invisible-characters',
  run(ctx) {
    const findings: Finding[] = [];
    const pasted = ctx.manuscript.source === 'paste';
    ctx.texts.forEach((text, p) => {
      const rtl = RTL.test(text.replace(/\ufeff/g, ''));
      for (const m of text.matchAll(/[\u200b\u2060\ufeff\u00ad\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu)) {
        const run = m[0];
        if (!pasted && /^\u00ad+$/.test(run)) continue;
        if (rtl && DIRECTION.test(run)) continue;
        const names = [...new Set([...run].map((c) => INVISIBLE[c]!))];
        const what = names.length === 1 ? `An invisible character (a ${names[0]})` : `Invisible characters (${names.join(', ')})`;
        findings.push(textFinding('invisible-characters', p, m.index, m.index + run.length, 'certain',
          `${what}, usually from copying text out of a web page or PDF. It can cause odd breaks and spacing when the book is typeset.`, ''));
      }
    });
    return findings;
  },
};

// ---------- Spaces inside quotes ----------
// “ Hello” and “Hello ”. Curly quotes only: a straight quote with a space
// beside it could be opening or closing. A single closing quote with a space
// before it is only flagged before punctuation, a space or the end, because
// ’em and ’n’ are apostrophes.

export const quoteSpaces: Check = {
  id: 'quote-spaces',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      const add = (start: number, end: number, where: string) =>
        findings.push(textFinding('quote-spaces', p, start, end, 'probable', `A space ${where}.`, ''));
      for (const m of text.matchAll(/[“‘]([ \u00a0]+)(?=[\p{L}\p{N}…—–])/gu)) {
        if (m.index > 0 && !/[\s([—–-]/u.test(text[m.index - 1]!)) continue; // not an opening quote
        add(m.index + 1, m.index + 1 + m[1]!.length, 'after an opening quote');
      }
      for (const m of text.matchAll(/(?<=[\p{L}\p{N}.,!?…—–])([ \u00a0]+)”/gu)) {
        add(m.index, m.index + m[1]!.length, 'before a closing quote');
      }
      for (const m of text.matchAll(/(?<=[\p{L}.,!?…—–])([ \u00a0]+)’(?=[\s.,;:!?—–]|$)/gu)) {
        // “It’s a sort of ’ thing” is very rare; a word ending in s’ is a possessive, not a quote.
        add(m.index, m.index + m[1]!.length, 'before a closing quote');
      }
    });
    return findings;
  },
};

// ---------- Words written two ways ----------
// The same word hyphenated in one place and joined up in another (e-mail and
// email, co-operate and cooperate), or OK and okay. The form used more often is
// taken as the author's choice; on a tie, the first one used. Pairs that mean
// different things (re-cover and recover) are left alone, and so are stammers
// (w-what), which never join into a real word.

const DIFFERENT_MEANINGS = new Set([
  'recover', 'resign', 'recreation', 'reform', 'repress', 'recount', 'release', 'remark', 'recollect', 'resort', 'reserve',
  'react', 'retreat', 'restore', 'resolve', 'resent', 'respect', 'represent', 'reprint', 'repose', 'refund', 'refuse',
  'coop', 'unionized', 'unionised', 'redress', 'relay', 'replace', 'recede', 'research', 'recall', 'redraft',
]);

export const twoWays: Check = {
  id: 'two-ways',
  run(ctx) {
    const findings: Finding[] = [];
    type Use = { p: number; start: number; end: number; text: string };
    const uses = new Map<string, Map<string, Use[]>>(); // joined form → written form → uses
    const record = (key: string, form: string, use: Use) => {
      const forms = uses.get(key) ?? new Map<string, Use[]>();
      const list = forms.get(form) ?? [];
      list.push(use);
      forms.set(form, list);
      uses.set(key, forms);
    };
    ctx.texts.forEach((text, p) => {
      if (ctx.labels[p] === 'chapter-heading' || ctx.labels[p] === 'front-matter') return;
      for (const m of text.matchAll(/(?<![\p{L}\p{N}'’.-])(\p{L}+(?:[-‐]\p{L}+)*)(?![\p{L}\p{N}-]|[’'.]\p{L})/gu)) {
        const word = m[1]!;
        const use = { p, start: m.index, end: m.index + word.length, text: word };
        if (word === 'OK' || /^okay$/i.test(word)) {
          record('okay', word === 'OK' ? 'OK' : 'okay', use);
          continue;
        }
        const lower = word.toLowerCase();
        const joined = lower.replace(/[-‐]/g, '');
        if (joined.length < 4 || DIFFERENT_MEANINGS.has(joined)) continue;
        record(joined, lower === joined ? 'joined' : lower.replace(/‐/g, '-'), use);
      }
    });
    for (const [key, forms] of uses) {
      if (forms.size < 2) continue;
      if (key !== 'okay' && !forms.has('joined')) continue; // only hyphenated against joined up
      const ranked = [...forms.entries()].sort((a, b) => b[1].length - a[1].length || firstUse(a[1]) - firstUse(b[1]));
      const [keepForm, keepUses] = ranked[0]!;
      const shown = (form: string, list: Use[]) => (form === 'joined' ? list[0]!.text.toLowerCase() : form === 'OK' ? 'OK' : form);
      const target = shown(keepForm, keepUses);
      for (const [, list] of ranked.slice(1)) {
        for (const use of list) {
          const replacement = keepForm === 'OK' ? 'OK' : use.text === 'OK' ? (atSentenceStart(ctx.texts[use.p]!, use.start) ? 'Okay' : 'okay') : matchCase(use.text, target);
          const times = keepUses.length === 1 ? 'once' : keepUses.length === 2 ? 'twice' : `${keepUses.length} times`;
          findings.push(textFinding('two-ways', use.p, use.start, use.end, 'probable',
            `‘${use.text}’ is written ‘${target}’ ${times} elsewhere. Using one form throughout reads more consistently.`, replacement));
        }
      }
    }
    return findings;
  },
};

const firstUse = (list: Array<{ p: number; start: number }>): number => list[0]!.p * 1e6 + list[0]!.start;

function matchCase(original: string, target: string): string {
  if (original === original.toUpperCase() && original.length > 1) return target.toUpperCase();
  if (original[0] !== original[0]!.toLowerCase()) return target[0]!.toUpperCase() + target.slice(1);
  return target;
}

function atSentenceStart(text: string, at: number): boolean {
  const before = text.slice(0, at).replace(/[\s“‘"'(]+$/u, '');
  return before === '' || /[.!?…]$/u.test(before);
}
