import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { generateManuscript, generateSampler } from '../../public/lab/lib/generate.js';
import { roundTrip } from '../../public/lab/lib/pipeline.js';
import { readZip, extract } from '../../public/lab/lib/zip.js';
import { scanDocument } from '../../public/lab/lib/ooxml-text.js';

// Files written here are checked afterwards by tools/validate_docx.py,
// which uses Python's own ZIP and XML readers as an independent second opinion.
const OUTPUT = new URL('./output/', import.meta.url);
mkdirSync(OUTPUT, { recursive: true });
const save = (name, bytes) => writeFileSync(new URL(name, OUTPUT), bytes);

async function mainText(bytes) {
  const zip = readZip(bytes);
  const xml = new TextDecoder().decode(await extract(zip, zip.entries.find((e) => e.name === 'word/document.xml')));
  return scanDocument(xml);
}

test('the formatting sampler is a readable document', async () => {
  const bytes = await generateSampler();
  save('sampler.docx', bytes);
  const doc = await mainText(bytes);
  assert.ok(doc.paragraphs.length >= 8);
  assert.ok(doc.paragraphs.some((p) => p.text.includes('italic words')));
});

test('a 20,000-word manuscript survives the round trip with only logged changes', async () => {
  const { bytes, words } = await generateManuscript({ words: 20000 });
  assert.ok(words >= 20000);
  save('manuscript-20k.docx', bytes);

  const { output, report } = await roundTrip(bytes, { name: 'manuscript-20k.docx' });
  save('manuscript-20k_Corrected.docx', output);

  assert.deepEqual(report.problems, []);
  assert.ok(report.corrected > 100, 'plenty of apostrophes inside words were corrected');
  assert.ok(report.heldBack >= 1, 'the apostrophe inside the tracked insertion was held back');
  assert.ok(report.otherSingleMarks > 0, "leading and trailing marks like 'Tis and girls' were left alone");

  const after = await mainText(output);
  const text = after.paragraphs.map((p) => p.text).join('\n');
  assert.ok(text.includes('don\u2019t'));
  assert.ok(!/\p{L}'\p{L}/u.test(text.replace("wasn't accepted", '')), 'no straight apostrophe is left between letters outside tracked text');
  assert.ok(text.includes("'Tis"), 'a leading apostrophe is not touched by Stage 0');
});

test('a heavily split 200,000-word manuscript round-trips correctly', async () => {
  const started = performance.now();
  const { bytes, words } = await generateManuscript({ words: 200000, heavy: true });
  const generated = performance.now();
  save('manuscript-200k-heavy.docx', bytes);

  const { output, report } = await roundTrip(bytes, { name: 'manuscript-200k-heavy.docx' });
  save('manuscript-200k-heavy_Corrected.docx', output);
  assert.deepEqual(report.problems, []);
  assert.ok(words >= 200000);

  console.log(
    `200k heavy: ${(report.sizes.input / 1e6).toFixed(1)} MB file, ${(report.sizes.xml / 1e6).toFixed(1)} MB XML, ` +
      `${report.stats.runs} runs, ${report.corrected} corrections; generate ${Math.round(generated - started)} ms; ` +
      Object.entries(report.times).map(([k, v]) => `${k} ${v} ms`).join(', '),
  );
});
