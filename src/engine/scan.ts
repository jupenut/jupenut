// Runs every check and decides what happens to each finding, using the
// author's settings:
// - 'auto': certain findings are corrected; anything less certain goes to review;
// - 'review': everything goes to review;
// - 'ignore': nothing is reported.
// "Automatic" never means guessing.

import { paragraphText, type Manuscript } from './model';
import { CHECKS as CHECK_INFO, type Preferences } from './prefs';
import { labelParagraphs } from './label';
import { gatherPatterns } from './patterns';
import { applyCorrections, fixesOverlap, mixedFormatting } from './apply';
import { ALL_CHECKS } from './checks';
import type { Finding, Label, Patterns, ScanContext } from './checks/types';

export type Outcome = 'corrected' | 'review' | 'covered';

export interface Decision {
  finding: Finding;
  outcome: Outcome;
}

export interface ScanResult {
  decisions: Decision[];
  labels: Label[];
  patterns: Patterns;
  /** The original with every automatic correction applied. */
  corrected: Manuscript;
  /** Checks that couldn't run on this text, with the reason. */
  skipped: Array<{ check: string; reason: string }>;
}

/** Straight and curly quote marks compare as equal, so an exception for ’em also covers 'em. */
const normaliseQuotes = (s: string) => s.replace(/[‘’‛′]/g, "'").replace(/[“”‟″]/g, '"');

function isExcepted(finding: Finding, text: string, prefs: Preferences): boolean {
  if (!prefs.exceptions.length) return false;
  const normalised = normaliseQuotes(text);
  for (const exception of prefs.exceptions) {
    if (exception.check !== 'any' && exception.check !== finding.check) continue;
    const needle = normaliseQuotes(exception.text);
    if (!needle) continue;
    for (let at = normalised.indexOf(needle); at !== -1; at = normalised.indexOf(needle, at + 1)) {
      const end = at + needle.length;
      const findingEnd = Math.max(finding.end, finding.start + 1);
      if (finding.start < end && at < findingEnd) return true;
    }
  }
  return false;
}

/** True when any character in start..end (or next to an insertion point) is locked. */
function touchesLocked(paragraph: Manuscript['paragraphs'][number], start: number, end: number): boolean {
  let pos = 0;
  for (const run of paragraph.runs) {
    const runStart = pos;
    pos += run.text.length;
    if (!run.locked) continue;
    if (start === end ? start > runStart && start < pos : runStart < end && start < pos) return true;
  }
  return false;
}

export function scanManuscript(manuscript: Manuscript, prefs: Preferences, onProgress: (fraction: number) => void = () => {}): ScanResult {
  const texts = manuscript.paragraphs.map(paragraphText);
  const labels = labelParagraphs(manuscript, texts);
  const patterns = gatherPatterns(manuscript, labels, texts);
  const ctx: ScanContext = { manuscript, prefs, labels, texts, patterns };

  // Checks that can't run on this text, and why. The font check still compares
  // font names when sizes can't be trusted.
  const skipped: ScanResult['skipped'] = [];
  const cannotRun = new Set<string>();
  if (manuscript.sourceApp === 'plain-text') {
    for (const id of ['paragraph-spacing', 'first-line-indent', 'alignment', 'fonts']) {
      cannotRun.add(id);
      skipped.push({ check: id, reason: 'Only plain text arrived, so there’s no formatting to compare.' });
    }
  } else if (!manuscript.reliable.fontSize) {
    skipped.push({ check: 'fonts', reason: 'Pasted text doesn’t bring accurate font sizes on an iPhone or iPad, so only font names were compared.' });
  }

  const decisions: Decision[] = [];
  const accepted: Finding[] = [];
  // Accepted corrections by paragraph, so overlap checks stay quick on long manuscripts.
  const acceptedIn = new Map<number, Finding[]>();
  ALL_CHECKS.forEach((check, index) => {
    const mode = prefs.checks[check.id] ?? 'review';
    if (mode === 'ignore' || cannotRun.has(check.id)) {
      onProgress((index + 1) / ALL_CHECKS.length);
      return;
    }
    const allowAuto = CHECK_INFO.find((c) => c.id === check.id)?.allowAuto ?? false;
    for (const finding of check.run(ctx)) {
      const text = texts[finding.paragraph] ?? '';
      if (isExcepted(finding, text, prefs)) continue;

      let canAuto = mode === 'auto' && allowAuto && finding.confidence === 'certain' && finding.fix !== null;
      const lockedRange = finding.fix?.type === 'text' || finding.fix?.type === 'format' ? [finding.fix.start, finding.fix.end] : [finding.start, finding.end];
      if (touchesLocked(manuscript.paragraphs[finding.paragraph]!, lockedRange[0]!, lockedRange[1]!)) {
        if (canAuto || finding.fix) finding.message += ' It’s inside a tracked change or a field, so it can’t be changed automatically.';
        canAuto = false;
      }
      if (canAuto && finding.fix?.type === 'text' && mixedFormatting(manuscript.paragraphs[finding.paragraph]!, finding.fix.start, finding.fix.end)) {
        canAuto = false;
        finding.message += ' The characters involved have different formatting, so this needs your decision.';
      }

      const clash = acceptedIn.get(finding.paragraph)?.find((a) => fixesOverlap(a, finding));
      if (clash) {
        decisions.push({ finding, outcome: 'covered' });
        continue;
      }
      if (canAuto) {
        accepted.push(finding);
        const list = acceptedIn.get(finding.paragraph);
        if (list) list.push(finding);
        else acceptedIn.set(finding.paragraph, [finding]);
        decisions.push({ finding, outcome: 'corrected' });
      } else {
        decisions.push({ finding, outcome: 'review' });
      }
    }
    onProgress((index + 1) / ALL_CHECKS.length);
  });

  decisions.sort((a, b) => a.finding.paragraph - b.finding.paragraph || a.finding.start - b.finding.start);
  return { decisions, labels, patterns, corrected: applyCorrections(manuscript, accepted), skipped };
}
