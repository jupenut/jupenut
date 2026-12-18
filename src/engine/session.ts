// The review session: what happened to every finding, and what the corrected
// version is. The original never changes. The corrected version is always the
// original plus the active corrections, so undoing one just switches it off,
// in any order.
//
// Every function returns a new session and leaves the old one untouched.

import type { Finding } from './checks/types';
import type { Manuscript } from './model';
import { paragraphText } from './model';
import { applyCorrections, applyToParagraph, fixesOverlap } from './apply';
import type { Paragraph } from './model';
import type { ScanResult } from './scan';

export type Status =
  /** Waiting for the author. */
  | 'pending'
  /** Corrected automatically, and still active. */
  | 'auto'
  /** Accepted by the author, and active. */
  | 'accepted'
  /** Left as it is. */
  | 'ignored'
  /** A correction that was switched off. */
  | 'undone'
  /** Another correction already covers the same characters. */
  | 'covered';

export interface Entry {
  finding: Finding;
  status: Status;
  /** How it was applied, kept after an undo so it can be redone the same way. */
  how: 'automatic' | 'approved' | null;
  /** The text the correction replaces, from the original, for history and reports. */
  original: string;
}

export interface Session {
  entries: Entry[];
  /** True for Word files: some kinds of change can't be made there yet. */
  docx: boolean;
}

const ACTIVE = new Set<Status>(['auto', 'accepted']);
export const isActive = (e: Entry) => ACTIVE.has(e.status);

function originalOf(m: Manuscript, f: Finding): string {
  const paragraph = m.paragraphs[f.paragraph];
  const text = paragraph ? paragraphText(paragraph) : '';
  const fix = f.fix;
  if (fix && (fix.type === 'text' || fix.type === 'format')) return text.slice(fix.start, fix.end);
  return text.slice(f.start, f.end);
}

export function createSession(original: Manuscript, scan: ScanResult): Session {
  return {
    docx: original.source === 'docx',
    entries: scan.decisions.map((d) => ({
      finding: d.finding,
      status: d.outcome === 'corrected' ? 'auto' : d.outcome === 'covered' ? 'covered' : 'pending',
      how: d.outcome === 'corrected' ? 'automatic' : null,
      original: originalOf(original, d.finding),
    })),
  };
}

/** Why a finding can't be accepted, or null when it can. */
export function cannotAccept(session: Session, original: Manuscript, id: string): string | null {
  const entry = session.entries.find((e) => e.finding.id === id);
  if (!entry) return 'That finding isn’t in this check.';
  const fix = entry.finding.fix;
  if (!fix) return 'There’s no suggestion to accept: decide what it should be, then change it in your own copy.';
  if (session.docx && (fix.type === 'format' || fix.type === 'delete-paragraph')) {
    return 'This kind of change can’t be made in a Word file yet. Make it in Word or Google Docs.';
  }
  const paragraph = original.paragraphs[entry.finding.paragraph];
  if (paragraph && (fix.type === 'text' || fix.type === 'format')) {
    let pos = 0;
    for (const run of paragraph.runs) {
      const start = pos;
      pos += run.text.length;
      const touches = fix.start === fix.end ? fix.start > start && fix.start < pos : start < fix.end && fix.start < pos;
      if (run.locked && touches) return 'It’s inside a tracked change or a field, so it can’t be changed here. Change it in Word.';
    }
  }
  const clash = session.entries.find((e) => e !== entry && isActive(e) && fixesOverlap(e.finding, entry.finding));
  if (clash) return 'Another correction already changes these characters. Undo that one first.';
  return null;
}

function setStatus(session: Session, ids: Set<string>, status: Status, how?: Entry['how']): Session {
  return {
    ...session,
    entries: session.entries.map((e) => (ids.has(e.finding.id) ? { ...e, status, how: how === undefined ? e.how : how } : e)),
  };
}

/** Covered findings whose cover was switched off become pending again; ones newly overlapped become covered. */
function refreshCovered(session: Session): Session {
  const active = session.entries.filter(isActive);
  let changed = false;
  const entries = session.entries.map((e) => {
    if (e.status === 'covered' && !active.some((a) => fixesOverlap(a.finding, e.finding))) {
      changed = true;
      return { ...e, status: 'pending' as const };
    }
    if (e.status === 'pending' && active.some((a) => fixesOverlap(a.finding, e.finding))) {
      changed = true;
      return { ...e, status: 'covered' as const };
    }
    return e;
  });
  return changed ? { ...session, entries } : session;
}

export function accept(session: Session, original: Manuscript, id: string): Session {
  if (cannotAccept(session, original, id)) return session;
  return refreshCovered(setStatus(session, new Set([id]), 'accepted', 'approved'));
}

export function ignore(session: Session, id: string): Session {
  return setStatus(session, new Set([id]), 'ignored');
}

/** Findings from the same check on the same text, still waiting: "ignore all like this". */
export function alike(session: Session, id: string): Entry[] {
  const entry = session.entries.find((e) => e.finding.id === id);
  if (!entry) return [];
  return session.entries.filter(
    (e) => e.status === 'pending' && e.finding.check === entry.finding.check && e.original === entry.original && (entry.original !== '' || e.finding.message === entry.finding.message),
  );
}

export function ignoreAlike(session: Session, id: string): Session {
  return setStatus(session, new Set(alike(session, id).map((e) => e.finding.id)), 'ignored');
}

/** Switches a correction off. */
export function undo(session: Session, id: string): Session {
  const entry = session.entries.find((e) => e.finding.id === id);
  if (!entry || !isActive(entry)) return session;
  return refreshCovered(setStatus(session, new Set([id]), 'undone'));
}

/** Switches an undone correction back on, if nothing else now changes those characters. */
export function redo(session: Session, original: Manuscript, id: string): Session {
  const entry = session.entries.find((e) => e.finding.id === id);
  if (!entry || entry.status !== 'undone') return session;
  const clash = session.entries.some((e) => e !== entry && isActive(e) && fixesOverlap(e.finding, entry.finding));
  if (clash || cannotAccept({ ...session, entries: session.entries.map((e) => (e === entry ? { ...e, status: 'pending' } : e)) }, original, id)) return session;
  return refreshCovered(setStatus(session, new Set([id]), entry.how === 'automatic' ? 'auto' : 'accepted'));
}

/** Switches off every active correction, optionally just for one check. */
export function undoAll(session: Session, check?: string): Session {
  const ids = new Set(session.entries.filter((e) => isActive(e) && (!check || e.finding.check === check)).map((e) => e.finding.id));
  return refreshCovered(setStatus(session, ids, 'undone'));
}

export function activeCorrections(session: Session): Finding[] {
  return session.entries.filter(isActive).map((e) => e.finding);
}

export function corrected(original: Manuscript, session: Session): Manuscript {
  return applyCorrections(original, activeCorrections(session));
}

export function counts(session: Session): Record<Status, number> {
  const out: Record<Status, number> = { pending: 0, auto: 0, accepted: 0, ignored: 0, undone: 0, covered: 0 };
  for (const e of session.entries) out[e.status]++;
  return out;
}

/** The findings still waiting, in reading order. */
export function queue(session: Session): Entry[] {
  return session.entries.filter((e) => e.status === 'pending');
}

/** What a correction puts in place of the original text, for history and reports. */
export function replacementOf(entry: Entry): string {
  const fix = entry.finding.fix;
  if (!fix) return '';
  if (fix.type === 'text') return fix.replacement;
  if (fix.type === 'delete-paragraph') return '(blank line removed)';
  if (fix.type === 'format') return [fix.font, fix.sizePt ? `${fix.sizePt} pt` : ''].filter(Boolean).join(', ');
  const p = fix.props;
  const parts: string[] = [];
  if (p.indentFirstPt !== undefined) parts.push(`first-line indent ${p.indentFirstPt} pt`);
  if (p.spaceAfterPt !== undefined) parts.push(`space after ${p.spaceAfterPt} pt`);
  if (p.spaceBeforePt !== undefined && p.spaceBeforePt !== null) parts.push(`space before ${p.spaceBeforePt} pt`);
  if (p.align !== undefined) parts.push(`${p.align === 'center' ? 'centred' : p.align === 'justify' ? 'justified' : `${p.align}-aligned`}`);
  return parts.join(', ');
}

// ---------- Keeping the corrected version up to date cheaply ----------

/**
 * The corrected manuscript, plus what's needed to update it after a decision
 * without redoing the whole book: only paragraphs whose active corrections
 * changed are rebuilt. On a 200,000-word manuscript that keeps each tap instant.
 */
export interface CorrectedState {
  manuscript: Manuscript;
  signatures: string[];
  paragraphs: Paragraph[];
  deleted: boolean[];
}

export function updateCorrected(original: Manuscript, session: Session, previous?: CorrectedState | null): CorrectedState {
  const byParagraph = new Map<number, Finding[]>();
  for (const e of session.entries) {
    if (!isActive(e) || !e.finding.fix) continue;
    const list = byParagraph.get(e.finding.paragraph);
    if (list) list.push(e.finding);
    else byParagraph.set(e.finding.paragraph, [e.finding]);
  }
  const n = original.paragraphs.length;
  const signatures: string[] = new Array(n);
  const paragraphs: Paragraph[] = new Array(n);
  const deleted: boolean[] = new Array(n);
  let anyDeleted = false;
  let changed = !previous || previous.paragraphs.length !== n;
  for (let i = 0; i < n; i++) {
    const list = byParagraph.get(i);
    const signature = list ? list.map((f) => f.id).sort().join('|') : '';
    signatures[i] = signature;
    if (previous && previous.signatures[i] === signature && previous.paragraphs.length === n) {
      paragraphs[i] = previous.paragraphs[i]!;
      deleted[i] = previous.deleted[i]!;
    } else {
      changed = true;
      if (!list) {
        paragraphs[i] = original.paragraphs[i]!;
        deleted[i] = false;
      } else {
        const result = applyToParagraph(original.paragraphs[i]!, list);
        paragraphs[i] = result.paragraph;
        deleted[i] = result.deleted;
      }
    }
    if (deleted[i]) anyDeleted = true;
  }
  if (!changed && previous) return previous;
  const kept = anyDeleted ? paragraphs.filter((_, i) => !deleted[i]).map((p, id) => ({ ...p, id })) : paragraphs;
  return { manuscript: { ...original, paragraphs: kept }, signatures, paragraphs, deleted };
}

/** Starts the cache from a corrected copy made in the background worker (the automatic corrections). */
export function seedCorrected(original: Manuscript, session: Session, correctedCopy: Manuscript): CorrectedState | null {
  if (correctedCopy.paragraphs.length !== original.paragraphs.length) return null;
  const byParagraph = new Map<number, string[]>();
  for (const e of session.entries) {
    if (e.status !== 'auto' || !e.finding.fix) continue;
    const list = byParagraph.get(e.finding.paragraph);
    if (list) list.push(e.finding.id);
    else byParagraph.set(e.finding.paragraph, [e.finding.id]);
  }
  const signatures = original.paragraphs.map((_, i) => (byParagraph.get(i) ?? []).sort().join('|'));
  return { manuscript: correctedCopy, signatures, paragraphs: correctedCopy.paragraphs, deleted: original.paragraphs.map(() => false) };
}

/** Rebuilds a session after a restart: the scan's findings with the saved decisions. */
export function restoreSession(original: Manuscript, scan: ScanResult, statuses: Record<string, [Status, Entry['how']]>): Session {
  const fresh = createSession(original, scan);
  return {
    ...fresh,
    entries: fresh.entries.map((e) => {
      const saved = statuses[e.finding.id];
      return saved ? { ...e, status: saved[0], how: saved[1] } : e;
    }),
  };
}

/** Just the decisions, for saving: a few bytes per finding. */
export function sessionStatuses(session: Session): Record<string, [Status, Entry['how']]> {
  const out: Record<string, [Status, Entry['how']]> = {};
  for (const e of session.entries) out[e.finding.id] = [e.status, e.how];
  return out;
}
