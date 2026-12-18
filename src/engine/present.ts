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
  return text.replace(/ /g, '·').replace(/\t/g, '→').replace(/\u00a0/g, '°').replace(/\n/g, '↵');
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
