// Check 10: unmatched quotes and brackets. Review only: it never changes text.
//
// Speech running over several paragraphs is recognised: each paragraph opens
// with a quote mark and only the last one closes. So a paragraph left open is
// fine when the next one starts with an opening mark.

import { readStraightMarks } from './quotes';
import type { Check, Finding } from './types';
import { isLetter, paragraphFinding } from './util';
import { isBlank } from '../label';

interface Mark {
  index: number;
  kind: 'open' | 'close';
  family: 'double' | 'single';
}

/** Quote marks in a paragraph, curly ones as written and straight ones as read. */
function quoteMarks(text: string, style: 'double' | 'single'): Mark[] {
  const marks: Mark[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '“') marks.push({ index: i, kind: 'open', family: 'double' });
    else if (c === '”') marks.push({ index: i, kind: 'close', family: 'double' });
    else if (c === '‘' && !(isLetter(text[i - 1]) && isLetter(text[i + 1]))) marks.push({ index: i, kind: 'open', family: 'single' });
    else if (c === '’' && !isLetter(text[i - 1]) && !isLetter(text[i + 1])) marks.push({ index: i, kind: 'close', family: 'single' });
  }
  for (const r of readStraightMarks(text, style)) {
    if (r.role === 'open' || r.role === 'close') marks.push({ index: r.index, kind: r.role, family: r.mark === '"' ? 'double' : 'single' });
  }
  return marks.sort((a, b) => a.index - b.index);
}

function startsWithOpening(text: string, family: 'double' | 'single'): boolean {
  const t = text.trimStart();
  return family === 'double' ? /^[“"]/.test(t) : /^[‘']/.test(t);
}

export const unmatchedPairs: Check = {
  id: 'unmatched-pairs',
  run(ctx) {
    const findings: Finding[] = [];
    const style = ctx.prefs.dialogueStyle;
    const nextContent = (p: number): string => {
      for (let i = p + 1; i < ctx.texts.length; i++) {
        if (isBlank(ctx.texts[i]!)) continue;
        return ctx.texts[i]!;
      }
      return '';
    };

    ctx.texts.forEach((text, p) => {
      if (isBlank(text)) return;
      const marks = quoteMarks(text, style);

      for (const family of ['double', 'single'] as const) {
        const ofFamily = marks.filter((m) => m.family === family);
        if (!ofFamily.length) continue;
        let open: Mark | null = null;
        for (const m of ofFamily) {
          if (m.kind === 'open') {
            if (open && family === 'double') {
              findings.push(paragraphFinding('unmatched-pairs', p, 'uncertain', 'A new quotation opens before the last one closed. A closing quote mark may be missing.', null, open.index, open.index + 1));
            }
            open = m;
          } else if (open) {
            open = null;
          } else if (family === 'double' || style === 'single') {
            // A closing single mark with nothing open is usually an apostrophe (goin’), so only
            // double marks, and single marks when they are the dialogue marks, are reported.
            if (family === 'single') continue;
            findings.push(paragraphFinding('unmatched-pairs', p, 'uncertain', 'A closing quote mark with no opening one before it in this paragraph.', null, m.index, m.index + 1));
          }
        }
        if (open) {
          const primary = (style === 'double') === (family === 'double');
          if (primary && startsWithOpening(nextContent(p), family)) continue; // Speech continues into the next paragraph.
          if (family === 'single' && style === 'double') {
            // A nested quotation left open: only report when no ’ follows at all.
            if (/’/.test(text.slice(open.index + 1))) continue;
          }
          findings.push(paragraphFinding('unmatched-pairs', p, 'uncertain', 'This quotation never closes, and the next paragraph doesn’t continue it. A closing quote mark may be missing.', null, open.index, open.index + 1));
        }
      }

      // Brackets.
      const stack: Array<{ index: number; ch: string }> = [];
      const pairs: Record<string, string> = { ')': '(', ']': '[' };
      for (let i = 0; i < text.length; i++) {
        const c = text[i]!;
        if (c === '(' || c === '[') stack.push({ index: i, ch: c });
        else if (c === ')' || c === ']') {
          if (/[:;=8]/.test(text[i - 1] ?? '') && c === ')') continue; // a smiley :)
          if (stack.length && stack[stack.length - 1]!.ch === pairs[c]) stack.pop();
          else if (i <= 4 && /^\s*\w{1,3}[)\]]/.test(text)) continue; // a list label like a) or 1)
          else findings.push(paragraphFinding('unmatched-pairs', p, 'uncertain', `A closing bracket “${c}” with no opening one.`, null, i, i + 1));
        }
      }
      for (const open of stack) {
        findings.push(paragraphFinding('unmatched-pairs', p, 'uncertain', `An opening bracket “${open.ch}” that never closes in this paragraph.`, null, open.index, open.index + 1));
      }
    });
    return findings;
  },
};
