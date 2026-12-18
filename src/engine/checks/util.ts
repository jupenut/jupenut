import type { Confidence, Finding, Fix } from './types';
import { findingId } from './types';

export const isLetter = (c: string | undefined): boolean => c !== undefined && /\p{L}/u.test(c);
export const isDigit = (c: string | undefined): boolean => c !== undefined && /\p{N}/u.test(c);
export const isWordChar = (c: string | undefined): boolean => isLetter(c) || isDigit(c);
/** A space, a non-breaking space, a thin space, or the edge of the text. */
export const isSpaceOrEdge = (c: string | undefined): boolean => c === undefined || /[\s\u00a0\u2009\u200a\u202f]/.test(c);
export const SPACE_CHARS = '[ \\u00a0\\u2009\\u200a\\u202f]';

export const CLOSING_QUOTES = new Set(['”', '’', '"', "'", '»']);
export const OPENING_QUOTES = new Set(['“', '‘', '"', "'", '«']);

export function textFinding(
  check: string,
  paragraph: number,
  start: number,
  end: number,
  confidence: Confidence,
  message: string,
  replacement: string | null,
): Finding {
  const fix: Fix | null = replacement === null ? null : { type: 'text', start, end, replacement };
  return { id: findingId(check, paragraph, start, end), check, paragraph, start, end, confidence, message, fix };
}

export function paragraphFinding(check: string, paragraph: number, confidence: Confidence, message: string, fix: Fix | null, start = 0, end = 0): Finding {
  return { id: findingId(check, paragraph, start, end), check, paragraph, start, end, confidence, message, fix };
}

/** Every match of a global regular expression, with its position. */
export function* matches(text: string, pattern: RegExp): Generator<RegExpExecArray> {
  const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`);
  for (let m = re.exec(text); m; m = re.exec(text)) {
    yield m;
    if (m[0].length === 0) re.lastIndex++;
  }
}
