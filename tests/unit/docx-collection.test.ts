// @vitest-environment node
// Runs every file in the Word test collection through open, check, correct and
// save, and keeps the corrected copies for the independent validators
// (tools/check_docx_outputs.py: Python's ZIP and XML readers, and LibreOffice).

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { openDocx } from '../../src/engine/docx/read';
import { correctedName, writeDocx } from '../../src/engine/docx/write';
import { extract } from '../../src/engine/docx/zip';
import { scanManuscript } from '../../src/engine/scan';
import { paragraphText } from '../../src/engine/model';
import { CHECKS, defaultPreferences } from '../../src/engine/prefs';

const DIR = resolve('tests/fixtures/docx');
const OUT = resolve('tests/output/docx');
const files = readdirSync(DIR).filter((f) => f.endsWith('.docx'));

async function partText(opened: Awaited<ReturnType<typeof openDocx>>, path: string) {
  const entry = opened.zip.entries.find((e) => e.name === path);
  return entry ? new TextDecoder().decode(await extract(opened.zip, entry)) : null;
}

describe.each(files)('%s', (file) => {
  it('opens, corrects and saves with every integrity check passing', async () => {
    const bytes = new Uint8Array(readFileSync(resolve(DIR, file)));
    const opened = await openDocx(bytes, file);
    const texts = opened.manuscript.paragraphs.map(paragraphText);
    expect(texts).toContain('"Come here," she said.  He didn\'t move.');
    expect(texts.some((t) => t.includes('A note with "straight quotes"'))).toBe(true);

    // Every check that can correct on its own is set to do so.
    const prefs = { ...defaultPreferences('en-GB'), dialogueStyle: 'double' as const };
    for (const c of CHECKS) if (c.allowAuto) prefs.checks[c.id] = 'auto';
    const result = scanManuscript(opened.manuscript, prefs);
    const auto = result.decisions.filter((d) => d.outcome === 'corrected').map((d) => d.finding);
    expect(auto.length).toBeGreaterThan(20);

    const written = await writeDocx(opened, auto, await partText(opened, 'word/styles.xml'), await partText(opened, 'word/theme/theme1.xml'));
    expect(written.problems).toEqual([]);
    expect(written.heldBack.map((h) => h.reason)).toEqual([]);

    const reopened = await openDocx(written.bytes!, correctedName(file));
    const after = reopened.manuscript.paragraphs.map(paragraphText);
    expect(after).toContain('“Come here,” she said. He didn’t move.');
    expect(after).toContain('The rain hadn’t stopped for three days… nobody mentioned it.');
    // The straight mark before "Never" is only probably an opening quote, so it waits for review.
    expect(after).toContain("She whispered, 'Never.’ Then silence…");
    expect(after.some((t) => t.includes('A note with “straight quotes” and two spaces.'))).toBe(true);
    // Tracked changes are never touched, and the header with its spaced hyphen isn't checked.
    expect(after.some((t) => t.includes('An editor added "this bit" later.'))).toBe(true);

    mkdirSync(OUT, { recursive: true });
    writeFileSync(resolve(OUT, correctedName(file)), written.bytes!);
  });
});
