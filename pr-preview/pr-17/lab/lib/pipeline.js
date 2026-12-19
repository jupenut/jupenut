// The Stage 0 DOCX round trip: open, find, correct, save, then prove that
// nothing changed except the logged corrections. Every step is timed.

import { readZip, extract, writeZip, ZipError } from './zip.js';
import { scanDocument } from './ooxml-text.js';
import { findCertainApostrophes } from './apostrophes.js';
import { applyPatches, verifyXml } from './patch.js';

const MAIN_PART = 'word/document.xml';

function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export async function roundTrip(input, { name = 'document.docx' } = {}) {
  const inputBytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  const times = {};
  let started = performance.now();
  const lap = (label) => {
    const now = performance.now();
    times[label] = Math.round(now - started);
    started = now;
  };

  const zip = readZip(inputBytes);
  const mainEntry = zip.entries.find((entry) => entry.name === MAIN_PART);
  if (!mainEntry) throw new ZipError('This file has no main document part, so it may not be a Word document.');
  const xmlBytes = await extract(zip, mainEntry);
  lap('Unzip');

  const xml = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true }).decode(xmlBytes);
  lap('Decode XML');

  const doc = scanDocument(xml);
  lap('Read text');

  const found = findCertainApostrophes(doc);
  lap('Find corrections');

  const { xml: outputXml, applied, heldBack } = applyPatches(xml, doc, found.patches);
  lap('Apply corrections');

  const outputXmlBytes = new TextEncoder().encode(outputXml);
  const output = await writeZip(zip, new Map([[MAIN_PART, outputXmlBytes]]));
  lap('Rebuild file');

  const problems = [];
  const reopened = readZip(output);
  if (reopened.entries.length !== zip.entries.length) problems.push('The number of parts in the file changed.');
  for (const entry of reopened.entries) {
    const original = zip.entries.find((e) => e.name === entry.name);
    if (!original) {
      problems.push(`Unexpected part ${entry.name}.`);
      continue;
    }
    try {
      const data = await extract(reopened, entry);
      if (entry.name === MAIN_PART) {
        if (!sameBytes(data, outputXmlBytes)) problems.push('The saved document text does not match what was written.');
      } else if (!sameBytes(entry.local, original.local)) {
        problems.push(`Part ${entry.name} changed, but it should have been copied exactly.`);
      }
    } catch (error) {
      problems.push(error.message);
    }
  }
  problems.push(...verifyXml(xml, doc, outputXml, applied));
  lap('Integrity checks');

  const examples = applied.slice(0, 5).map((patch) => {
    const text = doc.paragraphs[patch.paragraph].text;
    const from = Math.max(0, patch.start - 12);
    return `…${text.slice(from, patch.start)}[' → ’]${text.slice(patch.end, patch.end + 12)}…`;
  });

  return {
    output,
    report: {
      name,
      sizes: { input: inputBytes.length, xml: xmlBytes.length, output: output.length },
      stats: doc.stats,
      corrected: applied.length,
      heldBack: heldBack.length,
      otherSingleMarks: found.otherSingleMarks,
      doubleMarks: found.doubleMarks,
      examples,
      times,
      problems,
    },
  };
}
