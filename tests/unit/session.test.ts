import { describe, expect, it } from 'vitest';
import { scanManuscript } from '../../src/engine/scan';
import { paragraphText, plainRun } from '../../src/engine/model';
import {
  updateCorrected, seedCorrected, restoreSession, sessionStatuses,
  accept, activeCorrections, alike, cannotAccept, corrected, counts, createSession, ignore, ignoreAlike, queue, redo, replacementOf, undo, undoAll,
} from '../../src/engine/session';
import { reportCsv, reportName, reportPage } from '../../src/engine/report';
import { ms, prefs } from './check-helpers';

const text = (m: ReturnType<typeof ms>) => m.paragraphs.map(paragraphText);

function setup(texts: Parameters<typeof ms>[0], extra = {}) {
  const original = ms(texts, extra);
  const result = scanManuscript(original, prefs({ dialogueStyle: 'double' }));
  return { original, result, session: createSession(original, result) };
}

describe('the review session', () => {
  it('starts with automatic corrections active and the rest waiting', () => {
    const { original, session } = setup(['"Hi,"  she said.', 'What??']);
    expect(counts(session)).toMatchObject({ auto: 3, pending: 1 });
    expect(text(corrected(original, session))).toEqual(['“Hi,” she said.', 'What??']);
    expect(queue(session).map((e) => e.finding.check)).toEqual(['repeated-punctuation']);
  });

  it('accepting applies the suggestion; ignoring leaves the text alone', () => {
    const { original, session } = setup(['What??', 'Why!!']);
    const [first, second] = queue(session);
    const s1 = accept(session, original, first!.finding.id);
    const s2 = ignore(s1, second!.finding.id);
    expect(text(corrected(original, s2))).toEqual(['What?', 'Why!!']);
    expect(counts(s2)).toMatchObject({ accepted: 1, ignored: 1, pending: 0 });
    expect(s2.entries.find((e) => e.status === 'accepted')!.how).toBe('approved');
  });

  it('undoes any correction in any order, and redoes it', () => {
    const { original, session } = setup(['"One"  and "two".']);
    const ids = activeCorrections(session).map((f) => f.id);
    expect(ids.length).toBe(5);
    const s1 = undo(session, ids[2]!);
    const s2 = undo(s1, ids[0]!);
    // ids[2] is the double space and ids[0] the first opening quote.
    expect(text(corrected(original, s2))).toEqual(['"One”  and “two”.']);
    const s3 = redo(s2, original, ids[0]!);
    expect(text(corrected(original, s3))[0]!.startsWith('“One”')).toBe(true);
    expect(s3.entries.find((e) => e.finding.id === ids[0])!.status).toBe('auto');
  });

  it('undoes all corrections, or all from one check', () => {
    const { original, session } = setup(['"Hi,"  she said.']);
    expect(text(corrected(original, undoAll(session, 'double-spaces')))).toEqual(['“Hi,” she said.'.replace(' she', '  she')]);
    expect(text(corrected(original, undoAll(session)))).toEqual(['"Hi,"  she said.']);
  });

  it('brings a covered finding back when the correction covering it is undone', () => {
    const { session } = setup(['Word  , word.']);
    const cover = session.entries.find((e) => e.finding.check === 'space-before-punctuation')!;
    expect(session.entries.find((e) => e.finding.check === 'double-spaces')!.status).toBe('covered');
    const after = undo(session, cover.finding.id);
    expect(after.entries.find((e) => e.finding.check === 'double-spaces')!.status).toBe('pending');
  });

  it('refuses to accept something that clashes with an active correction, and says why', () => {
    const { original, session } = setup(['Word  , word.']);
    const covered = session.entries.find((e) => e.status === 'covered')!;
    expect(cannotAccept(session, original, covered.finding.id)).toMatch(/Undo that one first/);
    expect(accept(session, original, covered.finding.id)).toBe(session);
  });

  it('explains findings with nothing to accept', () => {
    const { original, session } = setup(['“Never closed.']);
    const [entry] = queue(session);
    expect(cannotAccept(session, original, entry!.finding.id)).toMatch(/no suggestion/);
  });

  it('won’t accept changes inside tracked changes', () => {
    const original = ms([{ runs: [plainRun('Kept '), { ...plainRun('What??'), locked: true }] }]);
    const session = createSession(original, scanManuscript(original, prefs()));
    const [entry] = queue(session);
    expect(cannotAccept(session, original, entry!.finding.id)).toMatch(/tracked change/);
  });

  it('won’t accept font or blank-line changes in Word files yet', () => {
    const body = 'A paragraph of ordinary story text, long enough to count as body text for the checks.';
    const original = ms(['', body, body, body], { source: 'docx' });
    const session = createSession(original, scanManuscript(original, prefs()));
    const blank = session.entries.find((e) => e.finding.check === 'blank-paragraphs')!;
    expect(cannotAccept(session, original, blank.finding.id)).toMatch(/Word file yet/);
  });

  it('ignores all like this: same check, same text, still waiting', () => {
    const { session } = setup(['What??', 'Really??', 'No!!']);
    const [first] = queue(session);
    expect(alike(session, first!.finding.id)).toHaveLength(2);
    expect(counts(ignoreAlike(session, first!.finding.id))).toMatchObject({ ignored: 2, pending: 1 });
  });

  it('never changes the original', () => {
    const { original, session } = setup(['"Hi,"  she said.']);
    const before = JSON.stringify(original);
    corrected(original, undoAll(accept(session, original, 'x')));
    expect(JSON.stringify(original)).toBe(before);
  });

  it('describes what each correction does', () => {
    const { session } = setup(['"Hi"']);
    expect(replacementOf(session.entries[0]!)).toBe('“');
  });
});

describe('reports', () => {
  it('writes a CSV with a row per finding, safe for spreadsheets', () => {
    const { original, result, session } = setup(['"Hi,"  she said.', '=SUM(A1) What??']);
    const csv = reportCsv(original, result.labels, session);
    const lines = csv.replace(/\r\n$/, '').split('\r\n');
    expect(lines[0]).toBe('\ufeff"Check","Where","What happened","Original","Correction","Excerpt","Why"');
    expect(lines).toHaveLength(1 + session.entries.length);
    expect(csv).toContain('"Straight quotes","Paragraph 1","Corrected automatically","""","“"');
    expect(csv).toContain('"Double spaces","Paragraph 1","Corrected automatically","··","·"');
    expect(csv).toContain(`"'=SUM(A1) What??"`);
  });

  it('writes a readable web page with the text escaped', () => {
    const { original, result, session } = setup(['<b>bold</b> "Hi"']);
    const page = reportPage(original, result.labels, session, 'Chapter 5 report', new Date('2026-12-18T12:00:00Z'));
    expect(page).toContain('<title>Chapter 5 report</title>');
    expect(page).toContain('&lt;b&gt;bold&lt;/b&gt;');
    expect(page).toContain('Corrected automatically: 2');
  });

  it('names report files after the manuscript', () => {
    expect(reportName('Chapter 5.docx', 'csv', new Date('2026-12-18'))).toBe('Chapter-5-changes-2026-12-18.csv');
    expect(reportName('', 'html', new Date('2026-12-18'))).toBe('Manuscript-changes-2026-12-18.html');
  });
});

describe('keeping the corrected version up to date cheaply', () => {
  it('always matches a full rebuild, and reuses untouched paragraphs', () => {
    const { original, result, session } = setup(['"One"  here.', 'What??', 'Why!!', '"Two" there.']);
    let state = updateCorrected(original, session);
    expect(text(state.manuscript)).toEqual(text(corrected(original, session)));
    const [first] = queue(session);
    const next = accept(session, original, first!.finding.id);
    const updated = updateCorrected(original, next, state);
    expect(text(updated.manuscript)).toEqual(text(corrected(original, next)));
    expect(updated.paragraphs[0]).toBe(state.paragraphs[0]);
    expect(updated.paragraphs[1]).not.toBe(state.paragraphs[1]);
    state = updateCorrected(original, undoAll(next), updated);
    expect(text(state.manuscript)).toEqual(text(original));
    expect(seedCorrected(original, session, result.corrected)!.manuscript).toBe(result.corrected);
  });

  it('handles removed blank lines', () => {
    const body = 'A paragraph of ordinary story text, long enough to count as body text for the checks.';
    const { original, session } = setup(['', body, body, body]);
    const blank = queue(session).find((e) => e.finding.check === 'blank-paragraphs')!;
    const next = accept(session, original, blank.finding.id);
    expect(updateCorrected(original, next).manuscript.paragraphs.map((p) => p.id)).toEqual([0, 1, 2]);
  });

  it('restores decisions after a restart', () => {
    const { original, result, session } = setup(['What??', 'Why!!']);
    const [first, second] = queue(session);
    const decided = ignore(accept(session, original, first!.finding.id), second!.finding.id);
    const saved = JSON.parse(JSON.stringify(sessionStatuses(decided)));
    const restored = restoreSession(original, result, saved);
    expect(counts(restored)).toEqual(counts(decided));
    expect(text(corrected(original, restored))).toEqual(['What?', 'Why!!']);
  });
});
