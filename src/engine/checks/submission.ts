// Word files only: tracked changes and comments left in the file, and (off
// unless switched on) how the layout compares with the usual submission
// standard. Neither ever changes anything: they only tell the author.

import type { Check, Finding } from './types';
import { paragraphFinding } from './util';

const count = (n: number, one: string, many: string) => (n === 1 ? `a ${one}` : `${n} ${many}`);

export const leftoverMarkup: Check = {
  id: 'leftover-markup',
  run(ctx) {
    const findings: Finding[] = [];
    if (ctx.manuscript.source !== 'docx') return findings;
    ctx.manuscript.paragraphs.forEach((paragraph, p) => {
      const tracked = paragraph.tracked ?? 0;
      const comments = paragraph.comments ?? 0;
      if (!tracked && !comments) return;
      const what = [tracked ? count(tracked, 'tracked change', 'tracked changes') : '', comments ? count(comments, 'comment', 'comments') : '']
        .filter(Boolean).join(' and ');
      const todo = [tracked ? `accept or reject the ${tracked === 1 ? 'change' : 'changes'}` : '', comments ? `delete the ${comments === 1 ? 'comment' : 'comments'}` : '']
        .filter(Boolean).join(' and ');
      const message = `This paragraph still has ${what} in the Word file. Anyone you send it to can see ${tracked + comments === 1 ? 'it' : 'them'}. In Word, ${todo} before you send it.`;
      findings.push(paragraphFinding('leftover-markup', p, 'certain', message, null));
    });
    return findings;
  },
};

// The common standard for sending a manuscript to an agent or publisher:
// 12 pt text, double spacing, 2.5 cm (one inch) margins and page numbers.
// Requirements vary by publisher and country, so this is off until switched on.

const INCH = 72;

export const submissionLayout: Check = {
  id: 'submission-layout',
  run(ctx) {
    const { manuscript, labels, patterns } = ctx;
    if (manuscript.source !== 'docx') return [];
    const body = manuscript.paragraphs.filter((_, i) => labels[i] === 'body' || labels[i] === 'chapter-opening' || labels[i] === 'scene-opening');
    if (!body.length) return [];
    const problems: string[] = [];

    const size = patterns.bodySizePt;
    if (size !== null && Math.abs(size - 12) > 0.25) problems.push(`the text is ${trim(size)} pt (usually 12 pt)`);

    const spacings = new Map<number, number>();
    for (const p of body) {
      const s = Math.round((p.lineSpacing ?? 1) * 10) / 10;
      spacings.set(s, (spacings.get(s) ?? 0) + 1);
    }
    const spacing = [...spacings.entries()].sort((a, b) => b[1] - a[1])[0]![0];
    if (spacing < 1.9) problems.push(`the line spacing is ${spacing <= 1.05 ? 'single' : `${trim(spacing)} lines`} (usually double)`);

    const margins = manuscript.page?.margins;
    if (margins) {
      const sides = [margins.top, margins.bottom, margins.left, margins.right];
      if (sides.some((m) => Math.abs(m - INCH) > 4)) {
        const cm = (pt: number) => trim(Math.round((pt / INCH) * 2.54 * 10) / 10);
        const shown = new Set(sides.map(cm));
        problems.push(`the margins are ${shown.size === 1 ? `${[...shown][0]} cm` : `${cm(margins.top)} cm top, ${cm(margins.bottom)} cm bottom, ${cm(margins.left)} cm left and ${cm(margins.right)} cm right`} (usually 2.5 cm)`);
      }
    }

    if (manuscript.page && !manuscript.page.pageNumbers) problems.push('there are no page numbers (usually in the header or footer)');

    if (!problems.length) return [];
    const first = manuscript.paragraphs.indexOf(body[0]!);
    const list = problems.length === 1 ? problems[0]! : `${problems.slice(0, -1).join(', ')} and ${problems[problems.length - 1]}`;
    return [paragraphFinding('submission-layout', first, 'uncertain',
      `Compared with the usual submission layout, ${list}. Agents and publishers each have their own guidelines, so check theirs first.`, null)];
  },
};

const trim = (n: number): string => String(Math.round(n * 10) / 10);
