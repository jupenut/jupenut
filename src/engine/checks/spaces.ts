// Checks 11, 12 and 15: trailing spaces, double spaces, and tabs or spaces
// used as indents.

import type { Check, Finding } from './types';
import { matches, textFinding } from './util';
import { isBlank } from '../label';

const isBodyText = (label: string | undefined) => label === 'body' || label === 'chapter-opening' || label === 'scene-opening';

export const trailingSpaces: Check = {
  id: 'trailing-spaces',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      if (isBlank(text)) return;
      const m = / +$/.exec(text);
      if (m) findings.push(textFinding('trailing-spaces', p, m.index, text.length, 'certain', m[0].length === 1 ? 'A space at the end of the paragraph.' : 'Spaces at the end of the paragraph.', ''));
    });
    return findings;
  },
};

export const doubleSpaces: Check = {
  id: 'double-spaces',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      // Only between words: spaces at the start belong to the indent check, at the end to trailing spaces.
      for (const m of matches(text, /(?<=[^\s\u00a0])[ \u00a0]{2,}(?=[^\s\u00a0])/)) {
        const plain = /^ +$/.test(m[0]);
        findings.push(textFinding('double-spaces', p, m.index, m.index + m[0].length, plain ? 'certain' : 'probable',
          plain ? (m[0].length === 2 ? 'Two spaces in a row.' : `${m[0].length} spaces in a row.`) : 'Several spaces in a row, including a non-breaking space.', ' '));
      }
    });
    return findings;
  },
};

/**
 * A tab or spaces at the start of a paragraph, used instead of a first-line
 * indent. A single tab becomes a half-inch indent only when the result looks
 * identical (a tab stop is half an inch by default).
 */
export const tabIndents: Check = {
  id: 'tab-indents',
  run(ctx) {
    const findings: Finding[] = [];
    const target = ctx.patterns.bodyIndentPt && ctx.patterns.bodyIndentPt > 0 ? ctx.patterns.bodyIndentPt : 36;
    ctx.manuscript.paragraphs.forEach((paragraph, p) => {
      if (!isBodyText(ctx.labels[p])) return;
      const text = ctx.texts[p]!;
      const m = /^[\t \u00a0]+/.exec(text);
      if (!m) return;
      const lead = m[0];
      const noIndent = Math.abs(paragraph.indentFirstPt) < 0.5;
      if (lead === '\t' && noIndent) {
        findings.push({
          ...textFinding('tab-indents', p, 0, 1, 'certain', 'A tab used as an indent. It becomes a real half-inch first-line indent, which looks the same and stays put when the text is reformatted.', ''),
          fix: { type: 'text', start: 0, end: 1, replacement: '', paragraph: { indentFirstPt: 36 } },
        });
      } else if (/^\t+$/.test(lead)) {
        findings.push(textFinding('tab-indents', p, 0, lead.length, 'probable', noIndent ? 'Tabs used as an indent.' : 'A tab at the start of a paragraph that already has an indent.', ''));
      } else if (lead === ' ') {
        findings.push(textFinding('tab-indents', p, 0, 1, 'probable', 'A space at the start of the paragraph.', ''));
      } else {
        const fix = noIndent
          ? { type: 'text' as const, start: 0, end: lead.length, replacement: '', paragraph: { indentFirstPt: target } }
          : { type: 'text' as const, start: 0, end: lead.length, replacement: '' };
        findings.push({
          ...textFinding('tab-indents', p, 0, lead.length, 'probable', 'Spaces used as an indent. A real first-line indent lines up exactly and survives reformatting.', ''),
          fix,
        });
      }
    });
    return findings;
  },
};
