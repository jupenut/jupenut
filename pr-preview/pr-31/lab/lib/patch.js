// Applies corrections to the original XML by replacing only the characters
// being corrected, then proves that nothing else changed.
//
// A correction ("patch") is { paragraph, start, end, text, rule }, where start
// and end are positions in that paragraph's text (see ooxml-text.js).

import { encodeText, scanDocument } from './ooxml-text.js';

// Works out which text segment each patch falls in. Patches that touch
// read-only text, or that span more than one segment, are held back for
// review instead of being applied.
function placePatches(doc, patches) {
  const placed = new Map();
  const applied = [];
  const heldBack = [];

  for (const patch of patches) {
    const paragraph = doc.paragraphs[patch.paragraph];
    const touched = paragraph
      ? paragraph.segments.filter(
          (s) => s.offset < Math.max(patch.end, patch.start + 1) && s.offset + s.text.length > patch.start,
        )
      : [];
    const segment = touched[0];
    if (touched.length !== 1 || segment.kind !== 'text' || !segment.editable) {
      heldBack.push(patch);
      continue;
    }
    const local = { start: patch.start - segment.offset, end: patch.end - segment.offset, text: patch.text };
    const list = placed.get(segment);
    if (list && list.some((other) => local.start < other.end && other.start < local.end)) {
      heldBack.push(patch); // overlaps a correction already placed here
      continue;
    }
    if (list) list.push(local);
    else placed.set(segment, [local]);
    applied.push(patch);
  }
  return { placed, applied, heldBack };
}

function editText(text, edits) {
  const sorted = [...edits].sort((a, b) => a.start - b.start);
  let out = '';
  let cursor = 0;
  for (const edit of sorted) {
    out += text.slice(cursor, edit.start) + edit.text;
    cursor = edit.end;
  }
  return out + text.slice(cursor);
}

export function applyPatches(xml, doc, patches) {
  const { placed, applied, heldBack } = placePatches(doc, patches);
  const segments = [...placed.keys()].sort((a, b) => a.rawStart - b.rawStart);
  const parts = [];
  let cursor = 0;

  for (const segment of segments) {
    const newText = editText(segment.text, placed.get(segment));
    if (!segment.preserve && /^\s|\s$/.test(newText)) {
      // Word drops leading and trailing spaces unless the element says to keep them.
      parts.push(xml.slice(cursor, segment.tagEnd), ' xml:space="preserve"');
      cursor = segment.tagEnd;
    }
    parts.push(xml.slice(cursor, segment.rawStart), encodeText(newText));
    cursor = segment.rawEnd;
  }
  parts.push(xml.slice(cursor));
  return { xml: parts.join(''), applied, heldBack };
}

// What each paragraph's text should be once the applied patches are in.
export function expectedTexts(doc, applied) {
  const byParagraph = new Map();
  for (const patch of applied) {
    const list = byParagraph.get(patch.paragraph);
    if (list) list.push(patch);
    else byParagraph.set(patch.paragraph, [patch]);
  }
  return doc.paragraphs.map((p) => (byParagraph.has(p.index) ? editText(p.text, byParagraph.get(p.index)) : p.text));
}

const withoutPreserve = (tag) => tag.replace(/\s+xml:space\s*=\s*["']preserve["']/, '');

// Compares two documents with all text-element contents removed. They must
// match exactly: any difference means something other than text changed.
function compareSkeletons(originalXml, originalDoc, outputXml, outputDoc) {
  const textSegments = (doc) => doc.paragraphs.flatMap((p) => p.segments.filter((s) => s.kind === 'text'));
  const a = textSegments(originalDoc);
  const b = textSegments(outputDoc);
  if (a.length !== b.length) return `Text elements changed in number (${a.length} before, ${b.length} after).`;

  let cursorA = 0;
  let cursorB = 0;
  for (let i = 0; i < a.length; i++) {
    const gapA = originalXml.slice(cursorA, a[i].tagStart) + withoutPreserve(originalXml.slice(a[i].tagStart, a[i].tagEnd + 1));
    const gapB = outputXml.slice(cursorB, b[i].tagStart) + withoutPreserve(outputXml.slice(b[i].tagStart, b[i].tagEnd + 1));
    if (gapA !== gapB) return `Something other than text changed near text element ${i + 1}.`;
    cursorA = a[i].rawEnd;
    cursorB = b[i].rawEnd;
  }
  if (originalXml.slice(cursorA) !== outputXml.slice(cursorB)) return 'Something other than text changed at the end of the document.';
  return null;
}

// Re-reads the corrected XML and checks it against the original and the log.
export function verifyXml(originalXml, originalDoc, outputXml, applied) {
  const problems = [];
  let outputDoc;
  try {
    outputDoc = scanDocument(outputXml);
  } catch (error) {
    return [`The corrected XML could not be read back: ${error.message}`];
  }
  if (outputDoc.paragraphs.length !== originalDoc.paragraphs.length) {
    problems.push(`Paragraph count changed from ${originalDoc.paragraphs.length} to ${outputDoc.paragraphs.length}.`);
    return problems;
  }
  const expected = expectedTexts(originalDoc, applied);
  let mismatches = 0;
  outputDoc.paragraphs.forEach((p, i) => {
    if (p.text !== expected[i]) mismatches++;
  });
  if (mismatches) problems.push(`${mismatches} paragraph(s) differ from the original plus the logged corrections.`);
  const skeleton = compareSkeletons(originalXml, originalDoc, outputXml, outputDoc);
  if (skeleton) problems.push(skeleton);
  return problems;
}
