// Makes a brand-new Word file from the manuscript: used to save pasted text,
// after checking, as a .docx. (Word files that were opened are saved by
// patching the original instead; see write.ts.)
//
// Everything the model knows is written out: fonts, sizes, bold, italic,
// underline, strikethrough, raised and lowered text, links, alignment,
// indents, spacing, line spacing, page breaks, headings and horizontal lines.
// Lists keep their indent, but not their bullets or numbers, which the model
// doesn't record.

import type { Manuscript, Paragraph, Run } from '../model';
import { createZip } from './zip';
import { encodeText } from './xml';

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const HYPERLINK = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink';

const twips = (pt: number) => Math.round(pt * 20);
const attr = (value: string) => encodeText(value).replace(/"/g, '&quot;');

/** The font most of the text is in, for the document's default. */
function mainFont(m: Manuscript): string {
  const count = new Map<string, number>();
  for (const p of m.paragraphs) for (const r of p.runs) if (r.font) count.set(r.font, (count.get(r.font) ?? 0) + r.text.length);
  let best = 'Times New Roman';
  let most = 0;
  for (const [font, n] of count) if (n > most) [best, most] = [font, n];
  return best;
}

function runXml(run: Run, sizes: boolean): string {
  const props: string[] = [];
  if (run.font) props.push(`<w:rFonts w:ascii="${attr(run.font)}" w:hAnsi="${attr(run.font)}" w:cs="${attr(run.font)}" w:eastAsia="${attr(run.font)}"/>`);
  if (run.bold) props.push('<w:b/>');
  if (run.italic) props.push('<w:i/>');
  if (run.strike) props.push('<w:strike/>');
  if (run.sizePt && sizes) props.push(`<w:sz w:val="${Math.round(run.sizePt * 2)}"/>`);
  if (run.underline) props.push('<w:u w:val="single"/>');
  if (run.position !== 'normal') props.push(`<w:vertAlign w:val="${run.position === 'super' ? 'superscript' : 'subscript'}"/>`);
  const rPr = props.length ? `<w:rPr>${props.join('')}</w:rPr>` : '';
  // Tabs and line breaks are their own elements in Word; the rest is text.
  const parts = run.text.split(/(\t|\n)/).filter((s) => s !== '');
  const content = parts
    .map((s) => (s === '\t' ? '<w:tab/>' : s === '\n' ? '<w:br/>' : `<w:t xml:space="preserve">${encodeText(s)}</w:t>`))
    .join('');
  return `<w:r>${rPr}${content}</w:r>`;
}

function paragraphXml(p: Paragraph, sizes: boolean, link: (url: string) => string): string {
  const props: string[] = [];
  if (p.kind === 'heading' && p.headingLevel) props.push(`<w:pStyle w:val="Heading${Math.min(6, Math.max(1, p.headingLevel))}"/>`);
  if (p.pageBreakBefore) props.push('<w:pageBreakBefore/>');
  if (p.kind === 'rule') props.push('<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="auto"/></w:pBdr>');
  const spacing = [
    p.spaceBeforePt !== null ? `w:before="${twips(p.spaceBeforePt)}"` : '',
    `w:after="${twips(p.spaceAfterPt)}"`,
    p.lineSpacing ? `w:line="${Math.round(p.lineSpacing * 240)}" w:lineRule="auto"` : '',
  ].filter(Boolean).join(' ');
  props.push(`<w:spacing ${spacing}/>`);
  const ind: string[] = [];
  if (p.indentLeftPt) ind.push(`w:left="${twips(p.indentLeftPt)}"`);
  if (p.indentFirstPt > 0) ind.push(`w:firstLine="${twips(p.indentFirstPt)}"`);
  if (p.indentFirstPt < 0) ind.push(`w:hanging="${twips(-p.indentFirstPt)}"`);
  if (ind.length) props.push(`<w:ind ${ind.join(' ')}/>`);
  if (p.align !== 'left') props.push(`<w:jc w:val="${p.align === 'justify' ? 'both' : p.align}"/>`);

  let body = '';
  for (const run of p.runs) {
    const r = runXml(run, sizes);
    body += run.link ? `<w:hyperlink r:id="${link(run.link)}">${r}</w:hyperlink>` : r;
  }
  return `<w:p><w:pPr>${props.join('')}</w:pPr>${body}</w:p>`;
}

function stylesXml(font: string, sizePt: number): string {
  const headings = [1, 2, 3, 4, 5, 6]
    .map((n) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:b/></w:rPr></w:style>`)
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${attr(font)}" w:hAnsi="${attr(font)}" w:cs="${attr(font)}" w:eastAsia="${attr(font)}"/><w:sz w:val="${sizePt * 2}"/><w:szCs w:val="${sizePt * 2}"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${headings}</w:styles>`;
}

/** The manuscript as a new .docx file. */
export async function createDocx(m: Manuscript, title = 'Checked text'): Promise<Uint8Array> {
  const sizes = m.reliable.fontSize;
  const links: string[] = [];
  const link = (url: string) => {
    let i = links.indexOf(url);
    if (i < 0) i = links.push(url) - 1;
    return `rIdLink${i + 1}`;
  };
  const body = m.paragraphs.map((p) => paragraphXml(p, sizes, link)).join('');
  // A4 with one-inch margins.
  const section = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>';
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="${W}" xmlns:r="${R}"><w:body>${body}${section}</w:body></w:document>`;

  const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const files = [
    {
      name: '[Content_Types].xml',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    },
    {
      name: '_rels/.rels',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    },
    {
      name: 'docProps/core.xml',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${encodeText(title)}</dc:title><dc:creator>Curly Quotes</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`,
    },
    {
      name: 'word/_rels/document.xml.rels',
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${links
        .map((url, i) => `<Relationship Id="rIdLink${i + 1}" Type="${HYPERLINK}" Target="${attr(url)}" TargetMode="External"/>`)
        .join('')}</Relationships>`,
    },
    { name: 'word/styles.xml', data: stylesXml(mainFont(m), 12) },
    { name: 'word/document.xml', data: document },
  ];
  return createZip(files);
}

/** A file name such as "Checked-text-2026-12-20.docx". */
export function newDocxName(when = new Date()): string {
  return `Checked-text-${when.toISOString().slice(0, 10)}.docx`;
}
