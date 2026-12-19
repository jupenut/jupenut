// Checks 13, 14, 16, 17 and 18: blank paragraphs, paragraph spacing,
// first-line indents, alignment and fonts. Each one compares a paragraph with
// the manuscript's own body text, not with a fixed rule.

import type { Check, Finding, Label } from './types';
import { paragraphFinding } from './util';

const near = (a: number, b: number, tolerance = 0.75) => Math.abs(a - b) <= tolerance;
const pt = (n: number) => `${Math.round(n * 10) / 10} pt`;
/** Space around a paragraph in words: "12 pt of space", or "no space" when there's none. */
const gap = (n: number) => (Math.abs(n) < 0.05 ? 'no space' : `${pt(n)} of space`);
const gapAgain = (n: number) => (Math.abs(n) < 0.05 ? 'none' : pt(n));
const isBodyLike = (l: Label | undefined) => l === 'body' || l === 'chapter-opening' || l === 'scene-opening';

// ---------- Check 13: blank paragraphs ----------

export const blankParagraphs: Check = {
  id: 'blank-paragraphs',
  run(ctx) {
    const findings: Finding[] = [];
    const { labels } = ctx;
    const n = labels.length;
    const firstContent = labels.findIndex((l) => l !== 'blank');
    let lastContent = -1;
    for (let i = n - 1; i >= 0; i--) if (labels[i] !== 'blank') { lastContent = i; break; }

    if (ctx.patterns.blankLineSeparated) {
      const first = labels.indexOf('blank');
      if (first !== -1) {
        findings.push(paragraphFinding('blank-paragraphs', first, 'uncertain',
          'Blank lines separate your paragraphs. Novels usually use a first-line indent with no blank lines between paragraphs, and many publishers ask for that. Nothing will change unless you decide to.', null));
      }
    }

    for (let i = 0; i < n; ) {
      if (labels[i] !== 'blank') { i++; continue; }
      let j = i;
      while (j < n && labels[j] === 'blank') j++;
      const run = j - i;
      const before = i > 0 ? labels[i - 1] : undefined;
      const after = j < n ? labels[j] : undefined;
      if (i < firstContent || firstContent === -1) {
        for (let k = i; k < j; k++) findings.push(paragraphFinding('blank-paragraphs', k, 'probable', 'A blank line at the very start of the text.', { type: 'delete-paragraph' }));
      } else if (i > lastContent) {
        for (let k = i; k < j; k++) findings.push(paragraphFinding('blank-paragraphs', k, 'probable', 'A blank line at the very end of the text.', { type: 'delete-paragraph' }));
      } else if (isBodyLike(before) && isBodyLike(after)) {
        // One blank line is the separator (or a scene break); more are extra.
        const allowed = ctx.patterns.blankLineSeparated ? 2 : 1;
        for (let k = i + allowed; k < j; k++) {
          findings.push(paragraphFinding('blank-paragraphs', k, 'probable', run === 2 ? 'Two blank lines in a row. If this is a scene break, one blank line or a scene break marker is clearer.' : 'Several blank lines in a row.', { type: 'delete-paragraph' }));
        }
      }
      i = j;
    }
    return findings;
  },
};

// ---------- Check 14: paragraph spacing ----------

export const paragraphSpacing: Check = {
  id: 'paragraph-spacing',
  run(ctx) {
    const findings: Finding[] = [];
    const { bodySpaceAfterPt: after, bodySpaceBeforePt: before } = ctx.patterns;
    ctx.manuscript.paragraphs.forEach((p, i) => {
      if (ctx.labels[i] !== 'body') return;
      const props: { spaceAfterPt?: number; spaceBeforePt?: number } = {};
      const parts: string[] = [];
      if (after !== null && !near(p.spaceAfterPt, after)) {
        props.spaceAfterPt = after;
        parts.push(`${gap(p.spaceAfterPt)} after it, where most paragraphs have ${gapAgain(after)}`);
      }
      if (before !== null && p.spaceBeforePt !== null && !near(p.spaceBeforePt, before)) {
        props.spaceBeforePt = before;
        parts.push(`${gap(p.spaceBeforePt)} before it, where most have ${gapAgain(before)}`);
      }
      if (!parts.length) return;
      findings.push(paragraphFinding('paragraph-spacing', i, 'probable', `This paragraph has ${parts.join(', and ')}.`, { type: 'paragraph', props }));
    });
    return findings;
  },
};

// ---------- Check 16: first-line indent ----------

export const firstLineIndent: Check = {
  id: 'first-line-indent',
  run(ctx) {
    const findings: Finding[] = [];
    const target = ctx.patterns.bodyIndentPt;
    if (target === null) return findings;
    ctx.manuscript.paragraphs.forEach((p, i) => {
      // Chapter and scene openings, headings and front matter are often meant to differ.
      if (ctx.labels[i] !== 'body') return;
      if (/^[\t \u00a0]/.test(ctx.texts[i]!)) return; // the tab check handles these
      if (near(p.indentFirstPt, target, 1)) return;
      const message = target === 0
        ? `This paragraph has a ${pt(p.indentFirstPt)} first-line indent, where most have none.`
        : p.indentFirstPt === 0
          ? `This paragraph has no first-line indent, where most have ${pt(target)}.`
          : `This paragraph’s first-line indent is ${pt(p.indentFirstPt)}, where most have ${pt(target)}.`;
      findings.push(paragraphFinding('first-line-indent', i, 'probable', message, { type: 'paragraph', props: { indentFirstPt: target } }));
    });
    return findings;
  },
};

// ---------- Check 17: alignment ----------

const ALIGN_NAMES = { left: 'left-aligned', center: 'centred', right: 'right-aligned', justify: 'justified' } as const;

export const alignment: Check = {
  id: 'alignment',
  run(ctx) {
    const findings: Finding[] = [];
    const target = ctx.patterns.bodyAlign;
    if (target === null) return findings;
    ctx.manuscript.paragraphs.forEach((p, i) => {
      if (!isBodyLike(ctx.labels[i]) || p.align === target) return;
      findings.push(paragraphFinding('alignment', i, 'probable', `This paragraph is ${ALIGN_NAMES[p.align]}, where most are ${ALIGN_NAMES[target]}.`, { type: 'paragraph', props: { align: target } }));
    });
    return findings;
  },
};

// ---------- Check 18: fonts ----------

export const fonts: Check = {
  id: 'fonts',
  run(ctx) {
    const findings: Finding[] = [];
    const { bodyFont, bodySizePt } = ctx.patterns;
    if (bodyFont === null && bodySizePt === null) return findings;
    ctx.manuscript.paragraphs.forEach((p, i) => {
      if (!isBodyLike(ctx.labels[i])) return;
      let pos = 0;
      // Group neighbouring runs with the same odd font or size into one finding.
      let current: { start: number; end: number; font?: string; size?: number } | null = null;
      const flush = () => {
        if (!current) return;
        const parts: string[] = [];
        if (current.font) parts.push(`in ${current.font}, where the rest of the text is in ${bodyFont}`);
        if (current.size) parts.push(`${pt(current.size)}, where the rest is ${pt(bodySizePt!)}`);
        findings.push({
          ...paragraphFinding('fonts', i, 'probable', `This text is ${parts.join(' and ')}.`, {
            type: 'format', start: current.start, end: current.end,
            ...(current.font ? { font: bodyFont! } : {}),
            ...(current.size ? { sizePt: bodySizePt! } : {}),
          }, current.start, current.end),
        });
        current = null;
      };
      for (const run of p.runs) {
        const start = pos;
        pos += run.text.length;
        const odd = run.text.trim() && run.position === 'normal'
          ? {
              font: bodyFont && run.font && run.font !== bodyFont ? run.font : undefined,
              size: bodySizePt && run.sizePt && !near(run.sizePt, bodySizePt, 0.25) ? run.sizePt : undefined,
            }
          : null;
        if (odd && (odd.font || odd.size)) {
          if (current && current.end === start && current.font === odd.font && current.size === odd.size) current.end = pos;
          else {
            flush();
            current = { start, end: pos, ...odd };
          }
        } else if (!run.text.trim() && current && current.end === start) {
          // Let a group carry on across spaces.
          current.end = pos;
          continue;
        } else flush();
      }
      flush();
    });
    return findings;
  },
};
