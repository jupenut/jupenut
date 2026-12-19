// Works out what each paragraph is: a chapter heading, a scene break, the
// first paragraph of a chapter or scene, front matter, ordinary body text or
// a blank line. Stage 0 found pasted headings arrive as ordinary paragraphs,
// so this goes by wording and styling, not heading tags alone.

import { paragraphText, type Manuscript, type Paragraph } from './model';
import type { Label } from './checks/types';

const NUMBER_WORDS = [
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
  'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred',
];
const NUMBER_WORD = `(?:${NUMBER_WORDS.join('|')})(?:[- ](?:${NUMBER_WORDS.join('|')}))*`;
const ROMAN = '[IVXLCDM]+';
const CHAPTER_NUMBER = `(?:\\d{1,4}|${ROMAN}|${NUMBER_WORD})`;

/** "Chapter 5", "CHAPTER FIVE: The Ghost", "Part Two", "Prologue". */
const HEADING_WORDING = new RegExp(
  `^(?:(?:chapter|part|book)\\s+${CHAPTER_NUMBER}\\b|(?:prologue|epilogue|interlude|afterword|foreword|preface|introduction|acknowledg(?:e)?ments|coda)\\b)`,
  'i',
);
/** A number on its own, such as "12", "XII" or "Twelve": a heading only when styled like one. */
const BARE_NUMBER = new RegExp(`^${CHAPTER_NUMBER}\\.?$`, 'i');

/** A paragraph made only of symbols, such as * * *, #, ~ or ⁂. */
const SCENE_BREAK_WORDING = /^[\s*#~•·⁂§◆◇❖✦✧†‡=_+°o0-]+$/u;

export function isBlank(text: string): boolean {
  return !/[^\s\u00a0\u200b]/.test(text);
}

export function isSceneBreakText(text: string): boolean {
  const t = text.trim();
  if (!t || t.length > 20) return false;
  // Exclude a lone number or a lone "o"/"0", which are more likely headings or typos.
  if (/^[0o]+$/i.test(t)) return false;
  if (/^[-–—_=]{1,2}$/.test(t)) return false;
  return SCENE_BREAK_WORDING.test(t);
}

const wordsIn = (text: string): number => (text.match(/[\p{L}\p{N}]+/gu) ?? []).length;

function looksLikeHeadingStyle(p: Paragraph, text: string, bodySize: number | null): boolean {
  const words = wordsIn(text);
  if (words === 0 || words > 10) return false;
  if (/[.!?,;]$/.test(text.trim()) && !/^\w+\.$/.test(text.trim())) return false;
  return (
    p.kind === 'heading' ||
    p.align === 'center' ||
    p.runs.every((r) => r.bold || !r.text.trim()) ||
    (bodySize !== null && p.runs.some((r) => r.sizePt !== null && r.sizePt > bodySize + 1))
  );
}

/** "12", "XII" or "Twelve" as a whole word: Roman numerals only in capitals, so "mild" and "vivid" don't count. */
function isNumberWord(token: string): boolean {
  if (/^\d{1,4}$/.test(token)) return true;
  if (/^[IVXLCDM]+$/.test(token)) {
    const n = romanToNumber(token);
    return n !== null && n > 0 && n <= 200;
  }
  return wordsToNumber(token) !== null;
}

/**
 * A titled or labelled heading, such as "1. The Arrival", "VII. The Return",
 * "Day 3" or "Adventure I. A Scandal in Bohemia". Only counted when styled like
 * a heading, so a numbered list in the middle of a chapter isn't mistaken for one.
 */
export function isNumberedHeadingText(text: string): boolean {
  const tokens = text.trim().split(/\s+/);
  if (tokens.length < 2) return false;
  // A number with its own punctuation, then a title: "1. The Arrival", "Two: Home".
  const lead = /^(.+?)[.:)]$/.exec(tokens[0]!);
  if (lead && isNumberWord(lead[1]!)) return true;
  // A word, then a number: "Day 3", "Letter Four", "ADVENTURE I."
  return /^\p{L}+$/u.test(tokens[0]!) && isNumberWord(tokens[1]!.replace(/[.:)]$/, ''));
}

/** Wording that marks a chapter heading on its own, such as "Chapter Five" or "Prologue". */
export function isChapterHeadingText(text: string): boolean {
  const t = text.trim();
  if (!t || wordsIn(t) > 12 || /[.!?,;]$/.test(t)) return false;
  return HEADING_WORDING.test(t);
}

/** The most common font size of ordinary text, for spotting larger headings. */
function typicalSize(manuscript: Manuscript): number | null {
  if (!manuscript.reliable.fontSize) return null;
  const counts = new Map<number, number>();
  for (const p of manuscript.paragraphs) for (const r of p.runs) if (r.sizePt) counts.set(r.sizePt, (counts.get(r.sizePt) ?? 0) + r.text.length);
  let best: number | null = null;
  let bestCount = 0;
  for (const [size, count] of counts) if (count > bestCount) [best, bestCount] = [size, count];
  return best;
}

export function labelParagraphs(manuscript: Manuscript, texts = manuscript.paragraphs.map(paragraphText)): Label[] {
  const paragraphs = manuscript.paragraphs;
  const bodySize = typicalSize(manuscript);
  const labels: Label[] = paragraphs.map(() => 'body');

  // Blank lines, scene-break symbols and chapter headings.
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i]!;
    const text = texts[i]!;
    if (p.part && p.part !== 'body') labels[i] = 'note';
    else if (p.kind === 'rule') labels[i] = 'scene-break';
    else if (isBlank(text)) labels[i] = 'blank';
    else if (isSceneBreakText(text)) labels[i] = 'scene-break';
    else if ((p.kind === 'heading' && wordsIn(text) <= 15) || isChapterHeadingText(text)) labels[i] = 'chapter-heading';
    else if ((BARE_NUMBER.test(text.trim()) || isNumberedHeadingText(text)) && looksLikeHeadingStyle(p, text, bodySize)) labels[i] = 'chapter-heading';
  }

  // A short, styled line straight after a chapter heading is its subtitle.
  for (let i = 0; i < paragraphs.length; i++) {
    if (labels[i] !== 'chapter-heading') continue;
    let j = i + 1;
    while (j < paragraphs.length && labels[j] === 'blank') j++;
    if (j < paragraphs.length && labels[j] === 'body' && looksLikeHeadingStyle(paragraphs[j]!, texts[j]!, bodySize)) {
      // Only when the heading itself was styled the same way.
      const heading = paragraphs[i]!;
      if (heading.align === paragraphs[j]!.align) labels[j] = 'chapter-heading';
    }
  }

  // Lone blank lines are scene breaks, unless the manuscript separates every
  // paragraph with a blank line, in which case it takes two or more.
  const blankSeparated = usesBlankLineSeparation(labels);
  for (let i = 0; i < paragraphs.length; ) {
    if (labels[i] !== 'blank') {
      i++;
      continue;
    }
    let j = i;
    while (j < paragraphs.length && labels[j] === 'blank') j++;
    const run = j - i;
    const before = previousContent(labels, i - 1);
    const after = j < paragraphs.length ? labels[j] : undefined;
    const betweenBody = isBodyLike(before) && isBodyLike(after);
    if (betweenBody && ((!blankSeparated && run === 1) || (blankSeparated && run >= 2))) {
      for (let k = i; k < j; k++) labels[k] = 'scene-break';
    }
    i = j;
  }

  // Openings: the first body paragraph after a heading or scene break.
  let afterHeading = false;
  let afterBreak = false;
  for (let i = 0; i < paragraphs.length; i++) {
    const label = labels[i];
    if (label === 'chapter-heading') {
      afterHeading = true;
      afterBreak = false;
    } else if (label === 'scene-break') {
      if (!afterHeading) afterBreak = true;
    } else if (label === 'body') {
      if (afterHeading) labels[i] = 'chapter-opening';
      else if (afterBreak) labels[i] = 'scene-opening';
      afterHeading = false;
      afterBreak = false;
    }
  }

  // Front matter: short lines before the first chapter heading.
  const firstHeading = labels.indexOf('chapter-heading');
  if (firstHeading > 0) {
    const before = texts.slice(0, firstHeading).filter((t) => !isBlank(t));
    const averageWords = before.reduce((n, t) => n + wordsIn(t), 0) / Math.max(1, before.length);
    if (before.length <= 20 && averageWords <= 15) {
      for (let i = 0; i < firstHeading; i++) labels[i] = 'front-matter';
    }
  }

  return labels;
}

function isBodyLike(label: Label | undefined): boolean {
  return label === 'body' || label === 'chapter-opening' || label === 'scene-opening';
}

function previousContent(labels: Label[], from: number): Label | undefined {
  for (let i = from; i >= 0; i--) if (labels[i] !== 'blank') return labels[i];
  return undefined;
}

/** True when blank lines sit between most pairs of body paragraphs. */
export function usesBlankLineSeparation(labels: Label[]): boolean {
  let gaps = 0;
  let blankGaps = 0;
  let last: Label | null = null;
  let blanks = 0;
  for (const label of labels) {
    if (label === 'blank') {
      blanks++;
      continue;
    }
    if (isBodyLike(label) && isBodyLike(last ?? undefined)) {
      gaps++;
      if (blanks > 0) blankGaps++;
    }
    last = label;
    blanks = 0;
  }
  return gaps >= 2 && blankGaps / gaps >= 0.5;
}

// ---------- Chapter numbers ----------

const ROMAN_VALUES: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export function romanToNumber(roman: string): number | null {
  const s = roman.toUpperCase();
  if (!/^[IVXLCDM]+$/.test(s)) return null;
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const value = ROMAN_VALUES[s[i]!]!;
    const next = ROMAN_VALUES[s[i + 1] ?? ''] ?? 0;
    total += value < next ? -value : value;
  }
  return total > 0 && total < 4000 ? total : null;
}

const UNITS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

export function wordsToNumber(words: string): number | null {
  const parts = words.toLowerCase().split(/[- ]+/).filter(Boolean);
  if (!parts.length) return null;
  let total = 0;
  for (const part of parts) {
    if (part in UNITS) total += UNITS[part]!;
    else if (part in TENS) total += TENS[part]!;
    else if (part === 'hundred') total = (total || 1) * 100;
    else return null;
  }
  return total || null;
}

export type NumberStyle = 'digits' | 'words' | 'roman';

/** Reads the chapter number from a heading such as "Chapter Twelve" or "XII". */
export function chapterNumber(heading: string): { value: number; style: NumberStyle; word: string } | null {
  const t = heading.trim();
  const match = new RegExp(`^(?:(chapter|part|book)\\s+)?(${CHAPTER_NUMBER})\\b`, 'i').exec(t);
  if (!match) return null;
  const word = match[1]?.toLowerCase() ?? 'chapter';
  const raw = match[2]!;
  if (/^\d+$/.test(raw)) return { value: Number(raw), style: 'digits', word };
  const fromWords = wordsToNumber(raw);
  if (fromWords !== null) return { value: fromWords, style: 'words', word };
  // Roman numerals only when they stand alone or follow "Chapter", to avoid "I" as a word.
  const roman = romanToNumber(raw);
  if (roman !== null && (match[1] || /^[IVXLCDM]+\.?$/i.test(t))) return { value: roman, style: 'roman', word };
  return null;
}

export function numberInStyle(value: number, style: NumberStyle, sample: string): string {
  if (style === 'digits') return String(value);
  if (style === 'roman') {
    const table: Array<[number, string]> = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let n = value;
    let out = '';
    for (const [v, s] of table) while (n >= v) [n, out] = [n - v, out + s];
    return sample === sample.toLowerCase() ? out.toLowerCase() : out;
  }
  const units = Object.keys(UNITS);
  const tens = Object.keys(TENS);
  let word: string;
  if (value < 20) word = units[value - 1] ?? String(value);
  else if (value < 100) word = tens[Math.floor(value / 10) - 2]! + (value % 10 ? `-${units[(value % 10) - 1]}` : '');
  else return String(value);
  if (sample === sample.toUpperCase()) return word.toUpperCase();
  if (sample[0] === sample[0]?.toUpperCase()) return word.replace(/(^|-)([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()).replace(/-([A-Z])/g, (_m, b: string) => `-${b.toLowerCase()}`);
  return word;
}
