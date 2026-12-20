// Picking up where you left off. The text, any Word file, the check results
// and every review decision are saved on this device as you go, in pieces so
// each review decision saves only a few bytes per finding. Saved progress is
// deleted after 7 days, on Finish, or with Clear all temporary data.

import type { Manuscript } from '../engine/model';
import type { ScanResult } from '../engine/scan';
import type { Entry, Session, Status } from '../engine/session';
import { sessionStatuses } from '../engine/session';
import { openTemporaryStore } from './storage';
import type { WordFile } from './scan-runner';

export const RECOVERY_DAYS = 7;
const DAY = 24 * 60 * 60 * 1000;

export interface RecoveryMeta {
  version: 1;
  savedAt: number;
  title: string;
  words: number;
  checked: boolean;
  toReview: number;
  corrections: number;
}

export interface Recovered {
  meta: RecoveryMeta;
  manuscript: Manuscript;
  wordFile: WordFile | null;
  scan: ScanResult | null;
  statuses: Record<string, [Status, Entry['how']]> | null;
}

async function touch(update: Partial<RecoveryMeta>): Promise<void> {
  const store = await openTemporaryStore();
  if (!store) return;
  const meta = (await store.get<RecoveryMeta>('meta')) ?? { version: 1, savedAt: 0, title: '', words: 0, checked: false, toReview: 0, corrections: 0 };
  await store.put('meta', { ...meta, ...update, savedAt: Date.now() });
}

/** Saves the text (and the original Word file) before checking. Starts a fresh record. */
export async function saveManuscript(manuscript: Manuscript, wordFile: WordFile | null, words: number): Promise<void> {
  const store = await openTemporaryStore();
  if (!store) return;
  await store.clear();
  await store.put('manuscript', manuscript);
  if (wordFile) await store.put('wordFile', wordFile);
  await touch({ title: manuscript.fileName ?? 'Pasted text', words, checked: false, toReview: 0, corrections: 0 });
}

export async function saveScan(scan: ScanResult, session: Session): Promise<void> {
  const store = await openTemporaryStore();
  if (!store) return;
  await store.put('scan', scan);
  await saveDecisions(session);
}

export async function saveDecisions(session: Session): Promise<void> {
  const store = await openTemporaryStore();
  if (!store) return;
  await store.put('statuses', sessionStatuses(session));
  let toReview = 0;
  let corrections = 0;
  for (const e of session.entries) {
    if (e.status === 'pending') toReview++;
    if (e.status === 'auto' || e.status === 'accepted') corrections++;
  }
  await touch({ checked: true, toReview, corrections });
}

/** Forgets the check (after "Discard check and edit"), keeping the text. */
export async function forgetScan(manuscript: Manuscript, wordFile: WordFile | null, words: number): Promise<void> {
  await saveManuscript(manuscript, wordFile, words);
}

export async function clearRecovery(): Promise<void> {
  const store = await openTemporaryStore();
  await store?.clear();
}

/** What's saved, if anything still in date. Expired progress is deleted here. */
export async function findRecovery(now = Date.now()): Promise<RecoveryMeta | null> {
  const store = await openTemporaryStore();
  if (!store) return null;
  const meta = await store.get<RecoveryMeta>('meta');
  if (!meta) return null;
  if (now - meta.savedAt > RECOVERY_DAYS * DAY || !(await store.get('manuscript'))) {
    await store.clear();
    return null;
  }
  return meta;
}

export async function loadRecovery(): Promise<Recovered | null> {
  const store = await openTemporaryStore();
  const meta = await findRecovery();
  if (!store || !meta) return null;
  const manuscript = await store.get<Manuscript>('manuscript');
  if (!manuscript) return null;
  const scan = meta.checked ? ((await store.get<ScanResult>('scan')) ?? null) : null;
  return {
    meta,
    manuscript,
    wordFile: (await store.get<WordFile>('wordFile')) ?? null,
    scan,
    statuses: scan ? ((await store.get<Record<string, [Status, Entry['how']]>>('statuses')) ?? null) : null,
  };
}
