// Checks 19 to 22: chapter headings, scene breaks, chapter numbering and page
// breaks. All of them learn the manuscript's own pattern first.

import { chapterNumber, isChapterHeadingText, numberInStyle, type NumberStyle } from '../label';
import { mostCommon } from '../patterns';
import type { Check, Finding } from './types';
import { paragraphFinding, textFinding } from './util';

const ALIGN_NAMES = { left: 'left-aligned', center: 'centred', right: 'right-aligned', justify: 'justified' } as const;

/** The main heading of each chapter, leaving out subtitles. */
function mainHeadings(ctx: Parameters<Check['run']>[0]): number[] {
  const out: number[] = [];
  ctx.labels.forEach((label, i) => {
    if (label !== 'chapter-heading') return;
    const text = ctx.texts[i]!;
    if (isChapterHeadingText(text) || chapterNumber(text) || ctx.manuscript.paragraphs[i]!.kind === 'heading') {
      const previous = out[out.length - 1];
      // A heading straight after another (with only blank lines between) is its subtitle.
      if (previous !== undefined && ctx.labels.slice(previous + 1, i).every((l) => l === 'blank')) return;
      out.push(i);
    }
  });
  return out;
}

// ---------- Check 19: chapter headings ----------

export const chapterHeadings: Check = {
  id: 'chapter-headings',
  run(ctx) {
    const findings: Finding[] = [];
    const headings = mainHeadings(ctx);
    if (headings.length < 3) return findings; // Too few to learn a pattern from.
    const paragraphs = ctx.manuscript.paragraphs;
    const allBold = (i: number) => paragraphs[i]!.runs.filter((r) => r.text.trim()).every((r) => r.bold);
    const upper = (i: number) => ctx.texts[i] === ctx.texts[i]!.toUpperCase();
    const align = mostCommon(headings.map((i) => [paragraphs[i]!.align, 1] as [string, number]), 0.6);
    const bold = mostCommon(headings.map((i) => [allBold(i), 1] as [boolean, number]), 0.6);
    const caps = mostCommon(headings.map((i) => [upper(i), 1] as [boolean, number]), 0.6);

    for (const i of headings) {
      const p = paragraphs[i]!;
      if (align && p.align !== align) {
        findings.push(paragraphFinding('chapter-headings', i, 'probable', `This chapter heading is ${ALIGN_NAMES[p.align]}, where your others are ${ALIGN_NAMES[align as keyof typeof ALIGN_NAMES]}.`, { type: 'paragraph', props: { align: align as typeof p.align } }));
      }
      if (bold !== null && allBold(i) !== bold) {
        findings.push(paragraphFinding('chapter-headings', i, 'uncertain', bold ? 'This chapter heading isn’t bold, where your others are.' : 'This chapter heading is bold, where your others aren’t.', null));
      }
      if (caps !== null && upper(i) !== caps) {
        findings.push(paragraphFinding('chapter-headings', i, 'uncertain', caps ? 'This chapter heading isn’t in capitals, where your others are.' : 'This chapter heading is in capitals, where your others aren’t.', null));
      }
    }
    return findings;
  },
};

// ---------- Check 20: scene breaks ----------

export const sceneBreaks: Check = {
  id: 'scene-breaks',
  run(ctx) {
    const findings: Finding[] = [];
    const { prefs } = ctx;
    const describe = (i: number) => (ctx.manuscript.paragraphs[i]!.kind === 'rule' ? '(line)' : ctx.texts[i]!.trim() || '(blank line)');
    const breaks = ctx.labels.map((l, i) => (l === 'scene-break' ? i : -1)).filter((i) => i >= 0);
    // A run of blank lines is one scene break.
    const firsts = breaks.filter((i) => !(describe(i) === '(blank line)' && ctx.labels[i - 1] === 'scene-break' && describe(i - 1) === '(blank line)'));

    if (prefs.standardiseSceneBreaks) {
      for (const i of firsts) {
        const current = describe(i);
        if (current === prefs.sceneBreakMarker) continue;
        if (current === '(line)') {
          findings.push(paragraphFinding('scene-breaks', i, 'uncertain', `This scene break is a drawn line. Your marker is ${prefs.sceneBreakMarker}; replace the line with it if you like.`, null));
          continue;
        }
        const text = ctx.texts[i]!;
        findings.push({
          ...textFinding('scene-breaks', i, 0, text.length, 'probable',
            current === '(blank line)'
              ? `A blank line used as a scene break. Your marker, ${prefs.sceneBreakMarker}, can’t vanish at the bottom of a page the way a blank line can.`
              : `This scene break is ${current}. Your marker is ${prefs.sceneBreakMarker}.`,
            prefs.sceneBreakMarker),
          fix: { type: 'text', start: 0, end: text.length, replacement: prefs.sceneBreakMarker, paragraph: { align: 'center' } },
        });
      }
      return findings;
    }

    // Without a preferred marker, report breaks that differ from the manuscript's usual one.
    const usual = ctx.patterns.sceneBreakMarker;
    if (!usual) return findings;
    const kinds = new Set(firsts.map(describe));
    if (kinds.size < 2) return findings;
    for (const i of firsts) {
      const current = describe(i);
      if (current === usual) continue;
      const canReplace = usual !== '(line)' && usual !== '(blank line)' && current !== '(line)';
      const text = ctx.texts[i]!;
      findings.push(canReplace
        ? { ...textFinding('scene-breaks', i, 0, text.length, 'probable', `This scene break is ${current}, where most of yours are ${usual}.`, usual), fix: { type: 'text', start: 0, end: text.length, replacement: usual, paragraph: { align: 'center' } } }
        : paragraphFinding('scene-breaks', i, 'uncertain', `This scene break is ${current}, where most of yours are ${usual}.`, null));
    }
    return findings;
  },
};

// ---------- Check 21: chapter numbering ----------

export const chapterNumbering: Check = {
  id: 'chapter-numbering',
  run(ctx) {
    const findings: Finding[] = [];
    const numbered = mainHeadings(ctx)
      .map((i) => ({ i, n: chapterNumber(ctx.texts[i]!) }))
      .filter((h): h is { i: number; n: NonNullable<ReturnType<typeof chapterNumber>> } => h.n !== null && h.n.word === 'chapter');
    if (numbered.length < 2) return findings;

    const style = mostCommon(numbered.map((h) => [h.n.style, 1] as [NumberStyle, number]), 0.6);
    const numberText = (text: string) => {
      const m = /^(\s*(?:chapter\s+)?)([\p{L}\p{N}]+(?:-[\p{L}]+)*)/iu.exec(text);
      return m ? { start: m[1]!.length, text: m[2]! } : null;
    };
    // Copy capitals from a heading already in the usual style: Five, FIVE or five.
    const sampleHeading = numbered.find((h) => h.n.style === style);
    const sample = (sampleHeading && numberText(ctx.texts[sampleHeading.i]!)?.text) || 'One';
    let previous: number | null = null;
    for (const { i, n } of numbered) {
      const label = (v: number) => `Chapter ${v}`;
      if (previous !== null && n.value !== previous + 1) {
        const message = n.value === previous
          ? `${label(n.value)} appears twice.`
          : n.value > previous + 1
            ? `${label(n.value)} follows ${label(previous)}. ${n.value - previous === 2 ? `Is ${label(previous + 1)} missing?` : 'Are chapters missing?'}`
            : `${label(n.value)} comes after ${label(previous)}, out of order.`;
        findings.push(paragraphFinding('chapter-numbering', i, 'uncertain', message, null));
      }
      if (style && n.style !== style) {
        const found = numberText(ctx.texts[i]!);
        // Only offer a rewrite when the number's exact position is clear.
        const reading = found ? chapterNumber(`Chapter ${found.text}`) : null;
        const fix = found && reading && reading.value === n.value
          ? { type: 'text' as const, start: found.start, end: found.start + found.text.length, replacement: numberInStyle(n.value, style, sample) }
          : null;
        const names = { digits: 'figures (12)', words: 'words (Twelve)', roman: 'Roman numerals (XII)' };
        findings.push({ ...paragraphFinding('chapter-numbering', i, 'probable', `This chapter is numbered in ${names[n.style]}, where your others use ${names[style]}.`, fix, fix?.start ?? 0, fix?.end ?? 0) });
      }
      previous = n.value;
    }
    return findings;
  },
};

// ---------- Check 22: page breaks ----------

export const pageBreaks: Check = {
  id: 'page-breaks',
  run(ctx) {
    const findings: Finding[] = [];
    const paragraphs = ctx.manuscript.paragraphs;
    if (!paragraphs.some((p) => p.pageBreakBefore)) return findings; // This text carries no page breaks at all.
    const headings = new Set(mainHeadings(ctx));
    const later = [...headings].slice(1);
    const breaking = later.filter((i) => paragraphs[i]!.pageBreakBefore).length;
    const chaptersBreak = later.length >= 2 && breaking / later.length >= 0.5;

    paragraphs.forEach((p, i) => {
      if (p.pageBreakBefore && !headings.has(i) && ctx.labels[i] !== 'front-matter' && ctx.labels[i] !== 'chapter-heading') {
        findings.push(paragraphFinding('page-breaks', i, 'uncertain', 'A page break in the middle of a chapter.', null));
      }
      if (chaptersBreak && later.includes(i) && !p.pageBreakBefore) {
        findings.push(paragraphFinding('page-breaks', i, 'uncertain', 'This chapter doesn’t start on a new page, where your others do.', null));
      }
    });
    return findings;
  },
};
