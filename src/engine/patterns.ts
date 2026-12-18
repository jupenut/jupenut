// Pass one: the manuscript's own habits, gathered from ordinary body text.
// Checks compare against these instead of against a fixed house rule.

import type { Alignment, Manuscript } from './model';
import { usesBlankLineSeparation } from './label';
import type { Label, Patterns } from './checks/types';

/** The most common value, or null when nothing reaches the share needed. */
export function mostCommon<T>(values: Iterable<[T, number]>, minShare = 0.5): T | null {
  const counts = new Map<T, number>();
  let total = 0;
  for (const [value, weight] of values) {
    counts.set(value, (counts.get(value) ?? 0) + weight);
    total += weight;
  }
  let best: T | null = null;
  let bestCount = 0;
  for (const [value, count] of counts) if (count > bestCount) [best, bestCount] = [value, count];
  return total > 0 && bestCount / total >= minShare ? best : null;
}

const round = (n: number) => Math.round(n * 2) / 2;

export function gatherPatterns(manuscript: Manuscript, labels: Label[], texts: string[]): Patterns {
  const body = manuscript.paragraphs.filter((_, i) => labels[i] === 'body');
  const one = <T>(v: T): [T, number] => [v, 1];

  const fonts: Array<[string, number]> = [];
  const sizes: Array<[number, number]> = [];
  for (const p of body) {
    for (const r of p.runs) {
      if (r.position !== 'normal' || !r.text.trim()) continue;
      if (r.font) fonts.push([r.font, r.text.length]);
      if (r.sizePt) sizes.push([r.sizePt, r.text.length]);
    }
  }

  const markers: Array<[string, number]> = [];
  manuscript.paragraphs.forEach((p, i) => {
    if (labels[i] !== 'scene-break') return;
    const text = texts[i]!.trim();
    markers.push([p.kind === 'rule' ? '(line)' : text || '(blank line)', 1]);
  });

  return {
    bodyIndentPt: mostCommon(body.map((p) => one(round(p.indentFirstPt)))),
    bodySpaceAfterPt: mostCommon(body.map((p) => one(round(p.spaceAfterPt)))),
    bodySpaceBeforePt: manuscript.reliable.spaceBefore ? mostCommon(body.map((p) => one(round(p.spaceBeforePt ?? 0)))) : null,
    bodyAlign: mostCommon<Alignment>(body.map((p) => one(p.align))),
    bodyFont: mostCommon(fonts),
    bodySizePt: manuscript.reliable.fontSize ? mostCommon(sizes) : null,
    blankLineSeparated: usesBlankLineSeparation(labels),
    sceneBreakMarker: mostCommon(markers, 0.01),
  };
}
