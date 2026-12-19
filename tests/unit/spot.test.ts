// "Show in text" must land on exactly the right characters in the corrected
// text, whatever was corrected before them.

import { describe, expect, it } from 'vitest';
import { paragraphText } from '../../src/engine/model';
import { scanManuscript } from '../../src/engine/scan';
import { accept, corrected, createSession, undo, type Session } from '../../src/engine/session';
import { spotFor } from '../../src/engine/spot';
import { ms, prefs } from './check-helpers';

const original = ms([
  { text: 'He said "hello"  and  "goodbye" , then left.', indentFirstPt: 36 },
  { text: '', indentFirstPt: 36 },
  { text: '', indentFirstPt: 36 },
  { text: '', indentFirstPt: 36 },
  { text: 'It wasn\'t  over yet , she thought.', indentFirstPt: 36 },
  { text: 'A third paragraph, long enough to count as body text for the checks.', indentFirstPt: 36 },
]);
const text = (p: number) => paragraphText(original.paragraphs[p]!);

function everySpotLandsRight(session: Session): number {
  const shown = corrected(original, session);
  let checked = 0;
  for (const e of session.entries) {
    const spot = spotFor(session, text, e.finding.id)!;
    if (spot.kind !== 'text') continue;
    const here = paragraphText(shown.paragraphs[spot.paragraph]!).slice(spot.start, spot.end);
    expect(here, `${e.finding.check} (${e.status})`).toBe(spot.applied ? spot.after : spot.before);
    checked++;
  }
  return checked;
}

describe('Show in text', () => {
  const scan = scanManuscript(original, prefs());
  const session = createSession(original, scan);

  it('lands on the right characters after automatic corrections', () => {
    expect(everySpotLandsRight(session)).toBeGreaterThan(4);
  });

  it('accounts for removed blank lines above', () => {
    const later = session.entries.find((e) => e.finding.paragraph === 4 && e.finding.fix?.type === 'text')!;
    const removed = session.entries.filter((e) => e.finding.fix?.type === 'delete-paragraph' && e.status !== 'pending' && e.status !== 'ignored').length;
    expect(spotFor(session, text, later.finding.id)!.paragraph).toBe(4 - removed);
  });

  it('still lands right after accepting and undoing', () => {
    let s = session;
    for (const e of s.entries.filter((x) => x.status === 'pending')) s = accept(s, original, e.finding.id);
    everySpotLandsRight(s);
    const done = s.entries.filter((x) => x.status === 'auto').slice(0, 2);
    for (const e of done) s = undo(s, e.finding.id);
    expect(everySpotLandsRight(s)).toBeGreaterThan(4);
  });

  it('reports a removed blank line as removed', () => {
    const blank = session.entries.find((e) => e.finding.fix?.type === 'delete-paragraph');
    if (blank) {
      const spot = spotFor(session, text, blank.finding.id)!;
      expect(spot.kind).toBe(blank.status === 'auto' || blank.status === 'accepted' ? 'removed' : 'paragraph');
    }
  });
});
