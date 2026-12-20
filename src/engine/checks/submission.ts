// Word files only: tracked changes and comments left in the file, and (off
// unless switched on) how the layout compares with the usual submission
// standard. Neither ever changes anything: they only tell the author.

import type { Check, Finding } from './types';
import { paragraphFinding } from './util';
import { activeLayout } from '../prefs';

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
// Times New Roman, 12 pt, double spacing, 2.5 cm (one inch) margins and page
// numbers. Or the author's own choice of each, under Settings. Requirements
// vary by publisher and country, so this is off until switched on, and it
// only ever asks.

const POINTS_PER_CM = 72 / 2.54;

export const submissionLayout: Check = {
  id: 'submission-layout',
  run(ctx) {
    const { manuscript, labels, patterns } = ctx;
    if (manuscript.source !== 'docx') return [];
    const body = manuscript.paragraphs.filter((_, i) => labels[i] === 'body' || labels[i] === 'chapter-opening' || labels[i] === 'scene-opening');
    if (!body.length) return [];
    const layout = activeLayout(ctx.prefs.submission);
    const standard = ctx.prefs.submission.preset === 'standard';
    const wanted = (what: string) => (standard ? `usually ${what}` : `your layout: ${what}`);
    const problems: string[] = [];

    const font = patterns.bodyFont;
    if (layout.font !== 'any' && font && !sameFont(font, layout.font)) problems.push(`the font is ${font} (${wanted(layout.font)})`);

    const size = patterns.bodySizePt;
    if (layout.size !== 'any' && size !== null && Math.abs(size - Number(layout.size)) > 0.25) {
      problems.push(`the text is ${trim(size)} pt (${wanted(`${layout.size} pt`)})`);
    }

    if (layout.spacing !== 'any') {
      const spacings = new Map<number, number>();
      for (const p of body) {
        const s = Math.round((p.lineSpacing ?? 1) * 10) / 10;
        spacings.set(s, (spacings.get(s) ?? 0) + 1);
      }
      const spacing = [...spacings.entries()].sort((a, b) => b[1] - a[1])[0]![0];
      const target = Number(layout.spacing);
      if (Math.abs(spacing - target) > 0.2) problems.push(`the line spacing is ${spacingName(spacing)} (${wanted(spacingName(target))})`);
    }

    const margins = manuscript.page?.margins;
    if (layout.margins !== 'any' && margins) {
      const target = Number(layout.margins) * POINTS_PER_CM;
      const sides = [margins.top, margins.bottom, margins.left, margins.right];
      if (sides.some((m) => Math.abs(m - target) > 0.12 * POINTS_PER_CM)) {
        const cm = (pt: number) => trim(Math.round((pt / POINTS_PER_CM) * 10) / 10);
        const shown = new Set(sides.map(cm));
        problems.push(`the margins are ${shown.size === 1 ? `${[...shown][0]} cm` : `${cm(margins.top)} cm top, ${cm(margins.bottom)} cm bottom, ${cm(margins.left)} cm left and ${cm(margins.right)} cm right`} (${wanted(`${trim(Number(layout.margins))} cm`)})`);
      }
    }

    if (layout.pageNumbers === 'required' && manuscript.page && !manuscript.page.pageNumbers) {
      problems.push(`there are no page numbers (${standard ? 'usually in the header or footer' : 'your layout asks for them'})`);
    }

    if (!problems.length) return [];
    const first = manuscript.paragraphs.indexOf(body[0]!);
    const list = problems.length === 1 ? problems[0]! : `${problems.slice(0, -1).join(', ')} and ${problems[problems.length - 1]}`;
    const message = standard
      ? `Compared with the usual submission layout, ${list}. Agents and publishers each have their own guidelines, so check theirs first.`
      : `Compared with your submission layout, ${list}.`;
    return [paragraphFinding('submission-layout', first, 'uncertain', message, null)];
  },
};

function sameFont(actual: string, wanted: string): boolean {
  const a = actual.toLowerCase();
  const w = wanted.toLowerCase();
  if (w === 'garamond') return a.includes('garamond');
  return a === w || a.startsWith(`${w} `) || (w === 'times new roman' && a === 'times new roman ps mt');
}

function spacingName(n: number): string {
  if (Math.abs(n - 1) <= 0.2) return 'single';
  if (Math.abs(n - 2) <= 0.2) return 'double';
  if (Math.abs(n - 1.5) <= 0.1) return '1.5 lines';
  return `${trim(n)} lines`;
}

const trim = (n: number): string => String(Math.round(n * 10) / 10);
