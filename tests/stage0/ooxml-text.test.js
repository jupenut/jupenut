import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanDocument, decodeEntities, encodeText } from '../../public/lab/lib/ooxml-text.js';
import { findCertainApostrophes } from '../../public/lab/lib/apostrophes.js';
import { applyPatches, verifyXml } from '../../public/lab/lib/patch.js';

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006';

const SAMPLE =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
  `<w:document xmlns:w="${W}" xmlns:mc="${MC}"><w:body>` +
  // 0: text split across runs, an italic contraction split in two, entities, spelling marks, a tab stop and a real tab
  '<w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs></w:pPr>' +
  '<w:r><w:t xml:space="preserve">She said </w:t></w:r><w:proofErr w:type="spellStart"/>' +
  '<w:r><w:rPr><w:i/></w:rPr><w:t>don</w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>\'t &amp; won&apos;t</w:t></w:r>' +
  '<w:proofErr w:type="spellEnd"/><w:r><w:tab/><w:t>end</w:t></w:r></w:p>' +
  // 1: a page-number field: its result must be read-only
  '<w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>' +
  '<w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>4</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>' +
  // 2: tracked insertion (read-only) and deletion (not part of the text)
  '<w:p><w:ins w:id="1" w:author="A" w:date="2026-01-01T00:00:00Z"><w:r><w:t>it\'s new</w:t></w:r></w:ins>' +
  '<w:del w:id="2" w:author="A" w:date="2026-01-01T00:00:00Z"><w:r><w:delText>gone</w:delText></w:r></w:del></w:p>' +
  // 3: a fallback copy of a drawing, which must be skipped, then normal text with ">" in an attribute
  '<w:p><w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing/></mc:Choice>' +
  '<mc:Fallback><w:pict><w:p><w:r><w:t>fallback copy</w:t></w:r></w:p></w:pict></mc:Fallback></mc:AlternateContent></w:r>' +
  '<w:hyperlink w:tooltip="a > b"><w:r><w:t>after box</w:t></w:r></w:hyperlink></w:p>' +
  // 4: an empty paragraph
  '<w:p/>' +
  '<w:sectPr/></w:body></w:document>';

test('entities decode and encode correctly', () => {
  assert.equal(decodeEntities('a &amp; b &lt; c &#x2019; &#8217; &quot;q&quot; &apos;'), 'a & b < c \u2019 \u2019 "q" \'');
  assert.equal(encodeText('a & b < c > d'), 'a &amp; b &lt; c &gt; d');
});

test('paragraph text is joined across runs, with protected text marked', () => {
  const doc = scanDocument(SAMPLE);
  assert.equal(doc.paragraphs.length, 5);
  assert.deepEqual(doc.paragraphs.map((p) => p.text), ["She said don't & won't\tend", '4', "it's new", 'after box', '']);

  const first = doc.paragraphs[0].segments;
  assert.deepEqual(first.map((s) => s.kind), ['text', 'text', 'text', 'tab', 'text']);
  assert.equal(first[3].editable, false, 'a tab is never edited');
  assert.equal(first[1].format, '<w:rPr><w:i/></w:rPr>', 'italic formatting is recorded per run');

  assert.equal(doc.paragraphs[1].segments[0].editable, false, 'field results are read-only');
  assert.equal(doc.paragraphs[2].segments[0].editable, false, 'tracked insertions are read-only');
  assert.equal(doc.stats.words, 11);
});

test('an apostrophe split across runs is corrected inside its own run only', () => {
  const doc = scanDocument(SAMPLE);
  const found = findCertainApostrophes(doc);
  // don't and won't are certain; it's sits inside a tracked insertion
  assert.equal(found.patches.length, 3);

  const { xml, applied, heldBack } = applyPatches(SAMPLE, doc, found.patches);
  assert.equal(applied.length, 2);
  assert.equal(heldBack.length, 1);
  assert.ok(xml.includes('<w:t>\u2019t &amp; won\u2019t</w:t>'));
  assert.ok(xml.includes('<w:t>don</w:t>'), 'the neighbouring run is untouched');
  assert.ok(xml.includes("<w:t>it's new</w:t>"), 'tracked text is untouched');
  assert.deepEqual(verifyXml(SAMPLE, doc, xml, applied), []);
});

test('a space added at the edge of a run gets Word’s keep-spaces marker', () => {
  const doc = scanDocument(SAMPLE);
  const patch = { paragraph: 3, start: 9, end: 9, text: ' ', rule: 'test' };
  // Insertion at the very end of "after box" has no segment to land in, so it is held back.
  assert.equal(applyPatches(SAMPLE, doc, [patch]).heldBack.length, 1);

  const inside = { paragraph: 3, start: 5, end: 6, text: '  ', rule: 'test' };
  const { xml, applied } = applyPatches(SAMPLE, doc, [inside]);
  assert.ok(xml.includes('<w:t>after  box</w:t>'));
  assert.deepEqual(verifyXml(SAMPLE, doc, xml, applied), []);

  const edge = { paragraph: 3, start: 0, end: 1, text: ' a', rule: 'test' };
  const result = applyPatches(SAMPLE, doc, [edge]);
  assert.ok(result.xml.includes('<w:t xml:space="preserve"> after box</w:t>'));
  assert.deepEqual(verifyXml(SAMPLE, doc, result.xml, result.applied), []);
});

test('the integrity check catches changes outside the text', () => {
  const doc = scanDocument(SAMPLE);
  const tampered = SAMPLE.replace('<w:i/>', '<w:b/>');
  assert.notDeepEqual(verifyXml(SAMPLE, doc, tampered, []), []);

  const wrongText = SAMPLE.replace('after box', 'after bix');
  assert.notDeepEqual(verifyXml(SAMPLE, doc, wrongText, []), []);
});
