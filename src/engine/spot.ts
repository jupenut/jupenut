// Where a finding sits in the corrected text shown below the review, so
// "Show in text" can jump there and flash the old and new characters.
//
// The preview is the original plus the active corrections, so positions move:
// earlier corrections in the same paragraph shift the characters along, and
// removed blank lines shift the paragraphs up.

import { isActive, type Session } from './session';

/** What a flashing spot shows: the old characters, the new, both side by side (when motion is reduced), or its final state. */
export type Phase = 'before' | 'after' | 'both' | 'settled';

export interface Spot {
  /** The paragraph's position in the corrected text shown. */
  paragraph: number;
  /** What kind of change: characters, a paragraph's layout, or a removed blank line. */
  kind: 'text' | 'paragraph' | 'removed';
  /** Where the characters are in that paragraph (text only). */
  start: number;
  end: number;
  /** The characters before and after the change (text only). */
  before: string;
  after: string;
  /** True when the change is in the text shown (corrected automatically or accepted). */
  applied: boolean;
}

export function spotFor(session: Session, originalText: (paragraph: number) => string, id: string): Spot | null {
  const entry = session.entries.find((e) => e.finding.id === id);
  if (!entry) return null;
  const { finding } = entry;
  const p = finding.paragraph;
  const applied = isActive(entry);

  let removedBefore = 0;
  let shift = 0;
  const fix = finding.fix;
  const start = fix?.type === 'text' || fix?.type === 'format' ? fix.start : finding.start;
  for (const other of session.entries) {
    if (other === entry || !isActive(other) || !other.finding.fix) continue;
    const f = other.finding.fix;
    if (f.type === 'delete-paragraph' && other.finding.paragraph < p) removedBefore++;
    if (f.type === 'text' && other.finding.paragraph === p && f.end <= start) shift += f.replacement.length - (f.end - f.start);
  }
  const paragraph = p - removedBefore;

  if (fix?.type === 'delete-paragraph') {
    return { paragraph, kind: applied ? 'removed' : 'paragraph', start: 0, end: 0, before: '', after: '', applied };
  }
  if (fix?.type === 'text') {
    const before = originalText(p).slice(fix.start, fix.end);
    const at = fix.start + shift;
    return { paragraph, kind: 'text', start: at, end: at + (applied ? fix.replacement.length : before.length), before, after: fix.replacement, applied };
  }
  // Layout changes, font changes, and questions with no suggested fix: the
  // characters it points at (if any) are shown as they are.
  const end = fix?.type === 'format' ? fix.end : finding.end;
  if (end > start) {
    const text = originalText(p).slice(start, end);
    return { paragraph, kind: fix?.type === 'format' ? 'paragraph' : 'text', start: start + shift, end: end + shift, before: text, after: text, applied };
  }
  return { paragraph, kind: 'paragraph', start: 0, end: 0, before: '', after: '', applied };
}
