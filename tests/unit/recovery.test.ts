import { beforeEach, describe, expect, it } from 'vitest';
import { clearRecovery, findRecovery, loadRecovery, saveDecisions, saveManuscript, saveScan, RECOVERY_DAYS } from '../../src/lib/recovery';
import { openPreferenceStore, openTemporaryStore, resetTemporaryStore } from '../../src/lib/storage';
import { scanManuscript } from '../../src/engine/scan';
import { accept, counts, createSession, queue } from '../../src/engine/session';
import { ms, prefs } from './check-helpers';

let n = 0;
beforeEach(() => {
  // A fresh database name for each test.
  resetTemporaryStore();
  window.history.replaceState(null, '', `/jupenut/pr-preview/pr-${900 + n++}/`);
});

describe('picking up where you left off', () => {
  it('saves the text, the check and the decisions, and loads them back', async () => {
    const original = ms(['What??', 'Why!!']);
    await saveManuscript(original, null, 2);
    const scan = scanManuscript(original, prefs());
    let session = createSession(original, scan);
    await saveScan(scan, session);
    session = accept(session, original, queue(session)[0]!.finding.id);
    await saveDecisions(session);

    const back = await loadRecovery();
    expect(back!.meta).toMatchObject({ title: 'Pasted text', words: 2, checked: true, toReview: 1, corrections: 1 });
    expect(back!.manuscript).toEqual(original);
    expect(back!.statuses![queue(createSession(original, scan))[0]!.finding.id]).toEqual(['accepted', 'approved']);
  });

  it('keeps a Word file’s original bytes', async () => {
    const bytes = new Uint8Array([80, 75, 3, 4, 1, 2, 3]).buffer;
    await saveManuscript(ms(['Text.'], { source: 'docx', fileName: 'Chapter 5.docx' }), { bytes, name: 'Chapter 5.docx' }, 1);
    const back = await loadRecovery();
    expect(back!.meta.title).toBe('Chapter 5.docx');
    expect(new Uint8Array(back!.wordFile!.bytes)).toEqual(new Uint8Array(bytes));
  });

  it('deletes saved progress after 7 days', async () => {
    await saveManuscript(ms(['Text.']), null, 1);
    expect(await findRecovery(Date.now() + (RECOVERY_DAYS - 1) * 86_400_000)).not.toBeNull();
    expect(await findRecovery(Date.now() + (RECOVERY_DAYS + 1) * 86_400_000)).toBeNull();
    expect(await findRecovery()).toBeNull();
  });

  it('clearing temporary data never touches preferences', async () => {
    const prefsStore = await openPreferenceStore(location.pathname, 'en-GB');
    const { preferences } = await prefsStore.load();
    preferences.dashStyle = 'en-spaced';
    await prefsStore.save(preferences);
    await saveManuscript(ms(['Text.']), null, 1);
    await clearRecovery();
    expect(await findRecovery()).toBeNull();
    expect((await prefsStore.load()).preferences.dashStyle).toBe('en-spaced');
  });

  it('starting a new text replaces the old record', async () => {
    const first = ms(['First.']);
    await saveManuscript(first, null, 1);
    const scan = scanManuscript(first, prefs());
    await saveScan(scan, createSession(first, scan));
    await saveManuscript(ms(['Second.']), null, 1);
    const back = await loadRecovery();
    expect(back!.scan).toBeNull();
    expect(counts(createSession(back!.manuscript, scanManuscript(back!.manuscript, prefs())))).toBeDefined();
    expect((await openTemporaryStore())).not.toBeNull();
  });
});
