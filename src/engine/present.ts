// Turns findings into things people understand: where they are, and a short
// before-and-after snippet with the surrounding sentence.

import type { Finding, Label } from './checks/types';

export interface Location {
  /** "Chapter Five: The Ghost of the Permafrost", or null before the first chapter. */
  chapter: string | null;
  /** Counted from 1, among paragraphs with text, within the chapter. */
  paragraph: number;
  label: Label;
  /** For footnotes, endnotes and tables: "Footnote 3", "In a table". */
  where?: string;
}

const shorten = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

export function locate(labels: Label[], texts: string[], parts?: Array<{ part?: string; noteNumber?: number }>): Location[] {
  const out: Location[] = [];
  let chapter: string | null = null;
  let count = 0;
  let lastWasHeading = false;
  labels.forEach((label, i) => {
    const text = texts[i]!.trim();
    if (label === 'chapter-heading') {
      // A subtitle straight after a heading joins it.
      chapter = lastWasHeading && chapter ? shorten(`${chapter}: ${text}`, 60) : shorten(text, 60);
      count = 0;
      lastWasHeading = true;
      out.push({ chapter, paragraph: 0, label });
      return;
    }
    if (label === 'note') {
      const info = parts?.[i];
      const where = info?.part === 'footnote' ? `Footnote ${info.noteNumber ?? ''}`.trim() : info?.part === 'endnote' ? `Endnote ${info.noteNumber ?? ''}`.trim() : chapter ? `${chapter}, in a table` : 'In a table';
      out.push({ chapter, paragraph: count, label, where });
      return;
    }
    if (label !== 'blank') lastWasHeading = false;
    if (label !== 'blank' && label !== 'scene-break') count++;
    out.push({ chapter, paragraph: count, label });
  });
  return out;
}

export function describeLocation(location: Location | undefined): string {
  if (!location) return '';
  if (location.label === 'chapter-heading') return location.chapter ? `Heading: ${location.chapter}` : 'Heading';
  if (location.label === 'scene-break') return location.chapter ? `${location.chapter}, scene break` : 'Scene break';
  if (location.label === 'blank') return location.chapter ? `${location.chapter}, blank line after paragraph ${location.paragraph}` : `Blank line after paragraph ${location.paragraph}`;
  if (location.label === 'front-matter') return `Front matter, line ${location.paragraph}`;
  if (location.label === 'note') return location.where ?? 'In a note';
  return location.chapter ? `${location.chapter}, paragraph ${location.paragraph}` : `Paragraph ${location.paragraph}`;
}

export interface Snippet {
  before: string;
  original: string;
  after: string;
  /** The suggested text in place of `original`, or null. */
  replacement: string | null;
}

/** Shows spaces, tabs and non-breaking spaces so a spacing fix can be seen. */
export function visible(text: string): string {
  return text
    .replace(/ /g, '·').replace(/\t/g, '→').replace(/\u00a0/g, '°').replace(/\n/g, '↵')
    .replace(/[\u200b\u2060\ufeff\u00ad\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '◊');
}

export function snippet(text: string, finding: Finding, room = 40): Snippet {
  let { start, end } = finding;
  const fix = finding.fix;
  if (fix && (fix.type === 'text' || fix.type === 'format')) [start, end] = [fix.start, fix.end];
  const whole = start === 0 && end === 0;
  if (whole) {
    return { before: '', original: shorten(text, room * 2), after: '', replacement: null };
  }
  let from = Math.max(0, start - room);
  let to = Math.min(text.length, end + room);
  // Cut at word boundaries.
  if (from > 0) {
    const space = text.indexOf(' ', from);
    if (space !== -1 && space < start) from = space + 1;
  }
  if (to < text.length) {
    const space = text.lastIndexOf(' ', to);
    if (space > end) to = space;
  }
  const replacement = fix?.type === 'text' ? fix.replacement : null;
  return {
    before: (from > 0 ? '…' : '') + text.slice(from, start),
    original: text.slice(start, end),
    after: text.slice(end, to) + (to < text.length ? '…' : ''),
    replacement,
  };
}

/**
 * The sentence around a change, for showing it before and after: from just
 * after the previous sentence's end to the end of this one. Very long
 * sentences are shortened around the change, with … marking the cut.
 */
export function sentenceAround(text: string, start: number, end: number, max = 240): { from: number; to: number; cutStart: boolean; cutEnd: boolean } {
  // A sentence ends at . ! ? or … followed by any closing quotes or brackets, then a space.
  const ender = /[.!?…]["”’')\]]*\s+/g;
  // The full stop in Mr. or e.g. doesn't end a sentence.
  const abbreviation = /(?:^|[\s(“"‘'])(?:Mr|Mrs|Ms|Mx|Dr|St|Prof|Rev|Sr|Jr|Capt|Col|Gen|Lt|Sgt|Mt|No|vs|etc|e\.g|i\.e)$/i;
  const ends = (m: RegExpExecArray) => !(text[m.index] === '.' && abbreviation.test(text.slice(0, m.index)));
  let from = 0;
  for (let m = ender.exec(text); m && m.index + m[0].length <= start; m = ender.exec(text)) if (ends(m)) from = m.index + m[0].length;
  ender.lastIndex = Math.max(end, from);
  let next = ender.exec(text);
  while (next && !ends(next)) next = ender.exec(text);
  let to = next ? next.index + next[0].length : text.length;
  while (to > from && /\s/.test(text[to - 1]!)) to--;
  let cutStart = false;
  let cutEnd = false;
  if (to - from > max) {
    const half = Math.floor((max - (end - start)) / 2);
    const a = Math.max(from, start - half);
    const b = Math.min(to, end + half);
    // Cut at spaces, so words aren't split.
    const a2 = a > from ? text.indexOf(' ', a) + 1 || a : a;
    const b2 = b < to ? text.lastIndexOf(' ', b) : b;
    cutStart = a2 > from;
    cutEnd = b2 < to;
    from = Math.min(a2, start);
    to = Math.max(b2, end);
  }
  return { from, to, cutStart, cutEnd };
}
