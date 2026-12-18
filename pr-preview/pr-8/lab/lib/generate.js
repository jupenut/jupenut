// Builds test DOCX files with no outside libraries:
//   generateManuscript – a long novel-like manuscript for timing tests
//   generateSampler    – a short file showing every formatting feature,
//                        used to test copy and paste between apps
// The text is invented filler; it only needs to look like fiction to the checks.

import { createZip } from './zip.js';
import { encodeText } from './ooxml-text.js';

const NS_W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const NS_MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006';
const NS_W14 = 'http://schemas.microsoft.com/office/word/2010/wordml';

const NAMES = ['Sarah', 'Tom', 'Eleanor', 'Marcus', 'Ivy', 'Callum', 'Ruth', 'Dev', 'Hannah', 'Owen'];
const NOUNS = ['door', 'window', 'letter', 'road', 'garden', 'kitchen', 'river', 'storm', 'train', 'field', 'coat', 'lamp',
  'table', 'stairs', 'harbour', 'station', 'bridge', 'orchard', 'corridor', 'photograph', 'kettle', 'hedge', 'radio', 'gate'];
const ADJECTIVES = ['cold', 'quiet', 'narrow', 'bright', 'old', 'heavy', 'pale', 'distant', 'familiar', 'broken', 'warm',
  'empty', 'wet', 'small', 'long', 'crooked', 'grey', 'careful'];
const VERBS = ['opened', 'closed', 'watched', 'crossed', 'followed', 'carried', 'found', 'lost', 'touched', 'remembered',
  'ignored', 'checked', 'folded', 'dropped', 'reached', 'mended', 'counted', 'avoided'];
const ADVERBS = ['slowly', 'quickly', 'carefully', 'again', 'suddenly', 'quietly', 'almost', 'finally', 'twice'];
const PREPOSITIONS = ['across', 'beside', 'under', 'behind', 'through', 'towards', 'near', 'past', 'above'];

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function writer(rand) {
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const chance = (p) => rand() < p;
  const name = () => pick(NAMES);
  const narration = [
    () => `${name()} ${pick(VERBS)} the ${pick(ADJECTIVES)} ${pick(NOUNS)} ${pick(PREPOSITIONS)} the ${pick(NOUNS)}.`,
    () => `The ${pick(NOUNS)} was ${pick(ADJECTIVES)}, and the ${pick(NOUNS)} ${pick(VERBS)} ${pick(ADVERBS)}.`,
    () => `It wasn't the ${pick(NOUNS)} that ${pick(VERBS)} her; it was the ${pick(ADJECTIVES)} ${pick(NOUNS)}.`,
    () => `${name()}'s ${pick(NOUNS)} lay ${pick(PREPOSITIONS)} the ${pick(NOUNS)}...`,
    () => `She ${pick(VERBS)} the ${pick(NOUNS)} \u2014 ${pick(ADJECTIVES)}, ${pick(ADJECTIVES)} \u2014 and ${pick(VERBS)} it ${pick(ADVERBS)}.`,
    () => `There were  two ${pick(NOUNS)}s ${pick(PREPOSITIONS)} the ${pick(NOUNS)}.`,
    () => `He'd ${pick(VERBS)} the girls' ${pick(NOUNS)}s before, ${pick(ADVERBS)}.`,
    () => `Nobody ${pick(VERBS)} the ${pick(NOUNS)} until ${name()} came back from the ${pick(NOUNS)}.`,
  ];
  const dialogue = [
    () => `"I don't know," ${name()} said.`,
    () => `"It's ${pick(ADJECTIVES)} out there," said ${name()}. "We can't stay."`,
    () => `"${name()}'s right," she said. "The ${pick(NOUNS)} is ${pick(ADJECTIVES)}."`,
    () => `"Where's the ${pick(NOUNS)}?"`,
    () => `"'Tis the ${pick(ADJECTIVES)} season," ${name()} said, "and you know it."`,
    () => `"We'll ${pick(VERBS).replace(/ed$/, '')} it tomorrow," ${name()} said ${pick(ADVERBS)}.`,
  ];
  const paragraph = () => {
    if (chance(0.35)) {
      const lines = [];
      const count = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < count; i++) lines.push(pick(dialogue)());
      return lines.join(' ');
    }
    const sentences = [];
    const count = 3 + Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) sentences.push(pick(narration)());
    return sentences.join(' ');
  };
  return { paragraph, chance, pick, rand };
}

const rsid = (rand) => Math.floor(rand() * 0xffffff).toString(16).toUpperCase().padStart(8, '0');

// `heavy` adds the extra markup Word writes into long-edited files: edit
// history on every run and repeated font and language settings.
function textRun(text, format, rand, heavy = false) {
  const space = /^\s|\s$/.test(text) ? ' xml:space="preserve"' : '';
  const settings = heavy ? `<w:rFonts w:cs="Times New Roman"/>${format}<w:lang w:val="en-GB"/>` : format;
  const rPr = settings ? `<w:rPr>${settings}</w:rPr>` : '';
  const history = heavy ? ` w:rsidRPr="${rsid(rand)}"` : '';
  return `<w:r w:rsidR="${rsid(rand)}"${history}>${rPr}<w:t${space}>${encodeText(text)}</w:t></w:r>`;
}

// Splits a paragraph into runs the way Word does: at italics, at
// invisible edit-history boundaries, around spelling marks, and sometimes
// right through a contraction.
function runsFor(text, { rand, chance }, heavy) {
  const runs = [];
  let rest = text;
  let italicWord = null;
  if (chance(0.3)) {
    const words = text.split(' ').filter((w) => /^[a-z]{4,}$/.test(w));
    if (words.length) italicWord = words[Math.floor(rand() * words.length)];
  }

  const pushPlain = (chunk) => {
    if (!chunk) return;
    const pieces = [];
    let remaining = chunk;
    const splits = heavy ? 4 + Math.floor(rand() * 10) : Math.floor(rand() * 2);
    for (let i = 0; i < splits && remaining.length > 8; i++) {
      const at = 1 + Math.floor(rand() * (remaining.length - 2));
      pieces.push(remaining.slice(0, at));
      remaining = remaining.slice(at);
    }
    pieces.push(remaining);
    for (const piece of pieces) {
      const apostrophe = piece.indexOf("n't");
      if (apostrophe > 0 && chance(0.5)) {
        // Word often splits a contraction across two runs: "don" + "'t".
        runs.push(textRun(piece.slice(0, apostrophe + 1), '', rand, heavy));
        runs.push(textRun(piece.slice(apostrophe + 1), '', rand, heavy));
      } else if (chance(0.08)) {
        runs.push('<w:proofErr w:type="spellStart"/>', textRun(piece, '', rand, heavy), '<w:proofErr w:type="spellEnd"/>');
      } else {
        runs.push(textRun(piece, '', rand, heavy));
      }
    }
  };

  if (italicWord) {
    const at = rest.indexOf(` ${italicWord} `);
    if (at >= 0) {
      pushPlain(rest.slice(0, at + 1));
      runs.push(textRun(italicWord, '<w:i/><w:iCs/>', rand, heavy));
      rest = rest.slice(at + 1 + italicWord.length);
    }
  }
  pushPlain(rest);
  return runs.join('');
}

const paragraphXml = (pPr, inner, rand, heavy = false) => {
  const id = rsid(rand);
  const ids = heavy ? ` w14:paraId="${rsid(rand)}" w14:textId="${rsid(rand)}"` : '';
  return `<w:p${ids} w:rsidR="${id}" w:rsidRDefault="${id}">${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${inner}</w:p>`;
};

function packageParts({ body, title, extraRels = '' }) {
  const documentXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    `<w:document xmlns:mc="${NS_MC}" xmlns:r="${NS_R}" xmlns:w="${NS_W}" xmlns:w14="${NS_W14}" mc:Ignorable="w14"><w:body>${body}` +
    '<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/>' +
    '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>' +
    '</w:sectPr></w:body></w:document>';

  const stylesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    `<w:styles xmlns:w="${NS_W}">` +
    '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>' +
    '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault>' +
    '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="480" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:firstLine="720"/></w:pPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>' +
    '<w:pPr><w:spacing w:before="2400" w:after="480"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr><w:rPr><w:b/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>' +
    '<w:pPr><w:keepNext/><w:spacing w:before="480" w:after="480"/><w:ind w:firstLine="0"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/></w:pPr>' +
    '<w:rPr><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>' +
    '<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="0563C1"/><w:u w:val="single"/></w:rPr></w:style>' +
    '</w:styles>';

  const footerXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    `<w:ftr xmlns:w="${NS_W}" xmlns:r="${NS_R}"><w:p><w:pPr><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>` +
    '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>' +
    '<w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';

  const contentTypes =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
    '</Types>';

  const rootRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
    '</Relationships>';

  const documentRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
    extraRels +
    '</Relationships>';

  const core =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
    'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
    'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
    `<dc:title>${encodeText(title)}</dc:title><dc:creator>Stage 0 test generator</dc:creator>` +
    '<dcterms:created xsi:type="dcterms:W3CDTF">2026-01-01T00:00:00Z</dcterms:created></cp:coreProperties>';

  const app =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
    '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Stage 0 test generator</Application></Properties>';

  return [
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rootRels },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/_rels/document.xml.rels', data: documentRels },
    { name: 'word/styles.xml', data: stylesXml },
    { name: 'word/footer1.xml', data: footerXml },
    { name: 'docProps/core.xml', data: core },
    { name: 'docProps/app.xml', data: app },
  ];
}

// A long manuscript. `heavy` splits text into many more runs, as heavily
// edited Word files do, to stress-test speed and memory.
export async function generateManuscript({ words = 200000, heavy = false, seed = 2026 } = {}) {
  const rand = random(seed);
  const w = writer(rand);
  const body = [];
  let count = 0;
  let chapter = 0;
  let trackedDone = false;

  body.push(paragraphXml('<w:pStyle w:val="Title"/>', textRun('A Generated Test Manuscript', '', rand), rand));
  body.push(paragraphXml('<w:ind w:firstLine="0"/><w:jc w:val="center"/>', textRun('Stage 0 test file. All text is invented filler.', '', rand), rand));

  while (count < words) {
    chapter++;
    body.push(paragraphXml('<w:pStyle w:val="Heading1"/><w:pageBreakBefore/>', textRun(`Chapter ${chapter}`, '', rand, heavy), rand, heavy));
    const length = 25 + Math.floor(rand() * 30);
    let opening = true;
    for (let i = 0; i < length && count < words; i++) {
      if (i > 0 && i % 12 === 0) {
        body.push(paragraphXml('<w:ind w:firstLine="0"/><w:jc w:val="center"/>', textRun('* * *', '', rand, heavy), rand, heavy));
        opening = true;
        continue;
      }
      const text = w.paragraph();
      count += text.split(/\s+/).filter(Boolean).length;
      let inner = runsFor(text, w, heavy);
      let pPr = opening ? '<w:ind w:firstLine="0"/>' : '';
      if (!opening && w.chance(0.01)) {
        // Indentation typed with a tab instead of a proper indent.
        inner = '<w:r><w:tab/></w:r>' + inner;
        pPr = '<w:ind w:firstLine="0"/>';
      }
      if (chapter === 1 && i === 0) {
        inner = '<w:bookmarkStart w:id="0" w:name="_GoBack"/><w:bookmarkEnd w:id="0"/>' + inner;
      }
      if (!trackedDone && chapter === 2 && i === 3) {
        inner +=
          '<w:ins w:id="101" w:author="Stage 0 test" w:date="2026-01-01T00:00:00Z">' + textRun(" This tracked sentence wasn't accepted yet.", '', rand, heavy) + '</w:ins>' +
          '<w:del w:id="102" w:author="Stage 0 test" w:date="2026-01-01T00:00:00Z"><w:r><w:delText xml:space="preserve"> Deleted words don\'t count.</w:delText></w:r></w:del>';
        trackedDone = true;
      }
      body.push(paragraphXml(pPr, inner, rand, heavy));
      opening = false;
    }
  }

  const files = packageParts({ body: body.join(''), title: 'A Generated Test Manuscript' });
  return { bytes: await createZip(files), words: count, chapters: chapter };
}

// A short file containing one example of each formatting feature that
// copy and paste needs to carry between apps.
export async function generateSampler() {
  const rand = random(7);
  const plain = (text) => textRun(text, '', rand);
  const body = [
    paragraphXml('<w:pStyle w:val="Title"/>', plain('Formatting sampler'), rand),
    paragraphXml('<w:pStyle w:val="Heading1"/>', plain('Chapter One'), rand),
    paragraphXml(
      '<w:ind w:firstLine="0"/>',
      plain('This opening paragraph has no first-line indent. It contains ') +
        textRun('italic words', '<w:i/><w:iCs/>', rand) + plain(', ') +
        textRun('bold words', '<w:b/><w:bCs/>', rand) + plain(' and ') +
        textRun('underlined words', '<w:u w:val="single"/>', rand) + plain('.'),
      rand,
    ),
    paragraphXml('', plain('This paragraph has a normal first-line indent. \u2018Curly single quotes\u2019, \u201ccurly double quotes\u201d, an ellipsis\u2026 and an em dash\u2014all here.'), rand),
    paragraphXml('', plain('"Straight double quotes," she said. "Don\'t forget the straight apostrophes..." -- and a double hyphen.'), rand),
    paragraphXml('<w:ind w:firstLine="0"/><w:jc w:val="center"/>', plain('* * *'), rand),
    paragraphXml('<w:ind w:firstLine="0"/>', plain('After the scene break, no indent again. This sentence ends with  two spaces before this one.'), rand),
    paragraphXml(
      '<w:spacing w:before="240" w:after="480"/>',
      plain('This paragraph has extra space before and after it, and a ') +
        '<w:hyperlink r:id="rId3" w:history="1">' + textRun('link', '<w:rStyle w:val="Hyperlink"/>', rand) + '</w:hyperlink>' + plain('.'),
      rand,
    ),
    paragraphXml('<w:ind w:firstLine="0"/><w:jc w:val="right"/>', textRun('Right-aligned Arial at 14 point.', '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="28"/><w:szCs w:val="28"/>', rand), rand),
    paragraphXml('<w:ind w:firstLine="0"/><w:jc w:val="both"/>', plain('This last paragraph is justified, so both of its edges line up when it wraps across more than one line of the page, which it should do because it is deliberately quite long.'), rand),
  ];
  const extraRels = '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.com/" TargetMode="External"/>';
  return createZip(packageParts({ body: body.join(''), title: 'Formatting sampler', extraRels }));
}
