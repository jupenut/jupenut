// Applies corrections to the untouched original, producing the corrected
// version. The original is never changed: undoing a correction just means
// leaving it out of the list.
//
// Text changes keep formatting:
// - a swap of the same length (straight to curly quote) changes each
//   character inside its own run, so formatting can't change;
// - deletions remove characters from whichever runs hold them;
// - anything else (... to …) goes into the run holding the first character.

import { mergeRuns, type Manuscript, type Paragraph, type Run } from './model';
import type { Finding, Fix } from './checks/types';

interface Located {
  run: number;
  offset: number;
}

function locate(runs: Run[], index: number): Located | null {
  let pos = 0;
  for (let i = 0; i < runs.length; i++) {
    const len = runs[i]!.text.length;
    if (index < pos + len) return { run: i, offset: index - pos };
    pos += len;
  }
  return null;
}

/** Splits runs into one-character pieces over a range, for exact edits. */
function explode(runs: Run[]): Run[] {
  const out: Run[] = [];
  for (const run of runs) for (const ch of run.text.split('')) out.push({ ...run, text: ch });
  return out;
}

export function applyTextFix(paragraph: Paragraph, start: number, end: number, replacement: string): Paragraph {
  const chars = explode(paragraph.runs);
  if (end > chars.length || start > end) return paragraph;
  const removed = chars.slice(start, end);
  let inserted: Run[];
  if (removed.length === replacement.length && replacement.length > 0) {
    inserted = removed.map((run, i) => ({ ...run, text: replacement[i]! }));
  } else if (!replacement) {
    inserted = [];
  } else {
    const template = removed[0] ?? chars[start - 1] ?? chars[start] ?? null;
    inserted = template ? [{ ...template, text: replacement }] : [];
  }
  const runs = [...chars.slice(0, start), ...inserted, ...chars.slice(end)];
  return { ...paragraph, runs: mergeRuns(runs) };
}

function applyFormatFix(paragraph: Paragraph, start: number, end: number, font?: string, sizePt?: number): Paragraph {
  const chars = explode(paragraph.runs);
  for (let i = start; i < end && i < chars.length; i++) {
    const c = chars[i]!;
    chars[i] = { ...c, font: font ?? c.font, sizePt: sizePt ?? c.sizePt };
  }
  return { ...paragraph, runs: mergeRuns(chars) };
}

function textRange(fix: Fix): [number, number] | null {
  return fix.type === 'text' || fix.type === 'format' ? [fix.start, fix.end] : null;
}

/** True when two fixes on the same paragraph would touch the same characters. */
export function fixesOverlap(a: Finding, b: Finding): boolean {
  if (a.paragraph !== b.paragraph || !a.fix || !b.fix) return false;
  if (a.fix.type === 'delete-paragraph' || b.fix.type === 'delete-paragraph') return true;
  const propsOf = (f: Fix) => (f.type === 'paragraph' ? f.props : f.type === 'text' ? f.paragraph : undefined);
  const pa = propsOf(a.fix);
  const pb = propsOf(b.fix);
  if (pa && pb && Object.keys(pa).some((k) => k in pb)) return true;
  if (a.fix.type === 'paragraph' || b.fix.type === 'paragraph') return false;
  const ra = textRange(a.fix);
  const rb = textRange(b.fix);
  if (!ra || !rb || a.fix.type !== b.fix.type) return false;
  // Touching insertions at the same point also clash.
  if (ra[0] === ra[1] || rb[0] === rb[1]) return ra[0] >= rb[0] && ra[0] <= rb[1] || rb[0] >= ra[0] && rb[0] <= ra[1];
  return ra[0] < rb[1] && rb[0] < ra[1];
}

/** Applies one paragraph's corrections. Text fixes go from the end backwards, so positions stay valid. */
export function applyToParagraph(p: Paragraph, list: Finding[]): { paragraph: Paragraph; deleted: boolean } {
  let out = p;
  let deleted = false;
  for (const c of list) {
    const fix = c.fix;
    if (!fix) continue;
    if (fix.type === 'delete-paragraph') deleted = true;
    if (fix.type === 'paragraph') out = { ...out, ...fix.props };
    if (fix.type === 'text' && fix.paragraph) out = { ...out, ...fix.paragraph };
  }
  const ranged = list
    .filter((c) => c.fix?.type === 'text' || c.fix?.type === 'format')
    .sort((a, b) => (textRange(b.fix!)![0] - textRange(a.fix!)![0]) || (textRange(b.fix!)![1] - textRange(a.fix!)![1]));
  for (const c of ranged) {
    const fix = c.fix!;
    if (fix.type === 'text') out = applyTextFix(out, fix.start, fix.end, fix.replacement);
    else if (fix.type === 'format') out = applyFormatFix(out, fix.start, fix.end, fix.font, fix.sizePt);
  }
  return { paragraph: out, deleted };
}

/** Applies corrections that don't overlap, leaving the original untouched. */
export function applyCorrections(manuscript: Manuscript, corrections: Finding[]): Manuscript {
  const byParagraph = new Map<number, Finding[]>();
  for (const c of corrections) {
    if (!c.fix) continue;
    const list = byParagraph.get(c.paragraph) ?? [];
    list.push(c);
    byParagraph.set(c.paragraph, list);
  }
  if (!byParagraph.size) return manuscript;

  const deleted = new Set<number>();
  const paragraphs = manuscript.paragraphs.map((p, index) => {
    const list = byParagraph.get(index);
    if (!list) return p;
    const result = applyToParagraph(p, list);
    if (result.deleted) deleted.add(index);
    return result.paragraph;
  });
  const kept = paragraphs.filter((_, i) => !deleted.has(i));
  return { ...manuscript, paragraphs: deleted.size ? kept.map((p, id) => ({ ...p, id })) : kept };
}

/**
 * True when the characters a text fix touches carry different formatting,
 * such as two italic full stops and one plain. Such fixes are never applied
 * automatically. For spaces only differences you can see on a space count
 * (underline, strike-through, links, font size).
 */
export function mixedFormatting(paragraph: Paragraph, start: number, end: number): boolean {
  if (end - start < 2) return false;
  const first = locate(paragraph.runs, start);
  if (!first) return false;
  let reference: Run | null = null;
  let pos = 0;
  let onlySpaces = true;
  const runsInRange: Run[] = [];
  for (const run of paragraph.runs) {
    const runStart = pos;
    pos += run.text.length;
    if (pos <= start || runStart >= end) continue;
    const slice = run.text.slice(Math.max(0, start - runStart), end - runStart);
    if (/\S/.test(slice.replace(/\u00a0/g, 'x'))) onlySpaces = false;
    runsInRange.push(run);
  }
  for (const run of runsInRange) {
    if (!reference) {
      reference = run;
      continue;
    }
    const visible =
      run.underline !== reference.underline || run.strike !== reference.strike || run.link !== reference.link || run.sizePt !== reference.sizePt;
    const differs = visible || (!onlySpaces && (run.italic !== reference.italic || run.bold !== reference.bold || run.font !== reference.font || run.position !== reference.position));
    if (differs) return true;
  }
  return false;
}
