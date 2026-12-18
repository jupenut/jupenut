// Light edits before scanning. Editing a paragraph's words keeps the
// formatting of every character that wasn't touched: only the changed stretch
// is replaced, and new text takes the formatting of the text just before it.

import { mergeRuns, paragraphText, type Paragraph, type Run } from './model';

/** Splits runs at a character position. */
function sliceRuns(runs: Run[], start: number, end: number): Run[] {
  const out: Run[] = [];
  let pos = 0;
  for (const run of runs) {
    const runStart = pos;
    const runEnd = pos + run.text.length;
    pos = runEnd;
    if (runEnd <= start || runStart >= end) continue;
    out.push({ ...run, text: run.text.slice(Math.max(0, start - runStart), Math.min(run.text.length, end - runStart)) });
  }
  return out;
}

function runAt(runs: Run[], index: number): Run | undefined {
  let pos = 0;
  for (const run of runs) {
    if (index < pos + run.text.length) return run;
    pos += run.text.length;
  }
  return runs[runs.length - 1];
}

export function editParagraphText(paragraph: Paragraph, newText: string): Paragraph {
  const oldText = paragraphText(paragraph);
  if (oldText === newText) return paragraph;

  let start = 0;
  const maxStart = Math.min(oldText.length, newText.length);
  while (start < maxStart && oldText[start] === newText[start]) start++;
  let oldEnd = oldText.length;
  let newEnd = newText.length;
  while (oldEnd > start && newEnd > start && oldText[oldEnd - 1] === newText[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }

  const inserted = newText.slice(start, newEnd);
  const before = sliceRuns(paragraph.runs, 0, start);
  const after = sliceRuns(paragraph.runs, oldEnd, oldText.length);
  const runs = [...before];
  if (inserted) {
    const template = runAt(paragraph.runs, start > 0 ? start - 1 : start);
    const base: Run = template
      ? { ...template, text: inserted }
      : { text: inserted, italic: false, bold: false, underline: false, strike: false, position: 'normal', font: '', sizePt: null, link: null };
    runs.push(base);
  }
  runs.push(...after);
  return { ...paragraph, runs: mergeRuns(runs) };
}
