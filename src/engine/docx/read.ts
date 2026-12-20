// Opens a Word file into the same manuscript model pasted text uses, so every
// check works the same on both. The file's bytes are never changed here.

import type { ImportNote, Manuscript, PageLayout, Paragraph, Run, SourceApp } from '../model';
import { mergeRuns } from '../model';
import { extract, readZip, ZipError, type Zip } from './zip';
import { scanPart, type ScannedPart } from './scan';
import { StyleSheet } from './styles';

export class DocxError extends Error {}

/** The parts of a Word file whose text is checked, in reading order. */
export const TEXT_PARTS = [
  { path: 'word/document.xml', part: 'body' as const },
  { path: 'word/footnotes.xml', part: 'footnote' as const },
  { path: 'word/endnotes.xml', part: 'endnote' as const },
];

export interface OpenedPart {
  path: string;
  part: 'body' | 'footnote' | 'endnote';
  xml: string;
  scanned: ScannedPart;
}

export interface OpenedDocx {
  zip: Zip;
  parts: OpenedPart[];
  /** Model paragraph number → [part number, paragraph within that part]. */
  index: Array<[number, number]>;
  manuscript: Manuscript;
}

const decoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });

/** Explains files that aren't .docx, before trying to open them. */
export function identify(bytes: Uint8Array, name: string): void {
  const lower = name.toLowerCase();
  const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b;
  const isOle = bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0;
  if (isOle) {
    if (lower.endsWith('.doc')) {
      throw new DocxError('This is an older Word file (.doc). Open it in Word or Google Docs and save or download it as .docx, then open that here.');
    }
    throw new DocxError('This Word file is password-protected, so it can’t be opened. In Word, choose File > Info > Protect Document > Encrypt with Password, clear the password, save, and try again.');
  }
  if (lower.endsWith('.pages')) {
    throw new DocxError('Pages files can’t be opened directly. In Pages, choose Export To > Word, then open the .docx file here.');
  }
  if (lower.endsWith('.odt')) {
    throw new DocxError('OpenDocument files (.odt) can’t be opened yet. In LibreOffice, choose File > Save As and pick Word (.docx), then open that here.');
  }
  if (!isZip) {
    throw new DocxError('This doesn’t look like a Word file. Choose a .docx file, or copy and paste the text instead.');
  }
}

function sourceAppOf(appXml: string | null): SourceApp {
  if (!appXml) return 'unknown';
  const app = /<(?:\w+:)?Application>([^<]*)</.exec(appXml)?.[1] ?? '';
  if (/word/i.test(app)) return 'word';
  if (/libreoffice|openoffice/i.test(app)) return 'libreoffice';
  if (/google/i.test(app)) return 'google-docs';
  return 'unknown';
}

async function readText(zip: Zip, path: string): Promise<string | null> {
  const entry = zip.entries.find((e) => e.name === path);
  if (!entry) return null;
  return decoder.decode(await extract(zip, entry));
}

function plural(n: number, one: string, many: string): string {
  return `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
}

/** The main section's margins (the last section properties in the body) and whether any header or footer has a page number. */
async function pageLayout(zip: Zip, bodyXml: string): Promise<PageLayout> {
  const sections = [...bodyXml.matchAll(/<(?:\w+:)?pgMar\b[^>]*>/g)];
  const tag = sections.length ? sections[sections.length - 1]![0] : null;
  const twips = (name: string): number | null => {
    const m = tag && new RegExp(`(?:\\w+:)?${name}\\s*=\\s*["'](-?\\d+)["']`).exec(tag);
    return m ? Math.abs(Number(m[1])) / 20 : null;
  };
  const [top, bottom, left, right] = ['top', 'bottom', 'left', 'right'].map(twips);
  const margins = top != null && bottom != null && left != null && right != null ? { top, bottom, left, right } : null;
  let pageNumbers = false;
  for (const entry of zip.entries) {
    if (!/^word\/(header|footer)\d*\.xml$/.test(entry.name)) continue;
    const xml = await readText(zip, entry.name);
    if (xml && /(?:instrText[^>]*>[^<]*|instr\s*=\s*["'][^"']*)\bPAGE\b/.test(xml)) pageNumbers = true;
  }
  return { margins, pageNumbers };
}

export async function openDocx(input: Uint8Array | ArrayBuffer, fileName: string): Promise<OpenedDocx> {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  identify(bytes, fileName);
  let zip: Zip;
  try {
    zip = readZip(bytes);
  } catch (error) {
    throw new DocxError(error instanceof ZipError ? error.message : 'This file is damaged and can’t be opened.');
  }
  if (!zip.entries.some((e) => e.name === 'word/document.xml')) {
    if (zip.entries.some((e) => e.name === 'mimetype' || e.name === 'content.xml')) {
      throw new DocxError('This looks like an OpenDocument file. In LibreOffice, choose File > Save As and pick Word (.docx), then open that here.');
    }
    if (zip.entries.some((e) => e.name.startsWith('Index/') || e.name === 'index.xml')) {
      throw new DocxError('This looks like a Pages file. In Pages, choose Export To > Word, then open the .docx file here.');
    }
    throw new DocxError('This file has no Word document inside, so it can’t be opened.');
  }

  const styles = new StyleSheet(await readText(zip, 'word/styles.xml'), await readText(zip, 'word/theme/theme1.xml'));
  const appXml = await readText(zip, 'docProps/app.xml');

  const parts: OpenedPart[] = [];
  for (const { path, part } of TEXT_PARTS) {
    const xml = await readText(zip, path);
    if (xml === null) continue;
    let scanned: ScannedPart;
    try {
      scanned = scanPart(xml);
    } catch (error) {
      throw new DocxError(`Part of this file (${path}) is damaged: ${error instanceof Error ? error.message : String(error)}`);
    }
    parts.push({ path, part, xml, scanned });
  }

  const paragraphs: Paragraph[] = [];
  const index: Array<[number, number]> = [];
  const noteNumbers = new Map<string, number>();
  parts.forEach((opened, partNumber) => {
    opened.scanned.paragraphs.forEach((sp, local) => {
      const pPrXml = sp.pPr ? opened.xml.slice(sp.pPr.start, sp.pPr.end) : '';
      const format = styles.paragraphFormat(pPrXml);
      const runs: Run[] = [];
      for (const segment of sp.segments) {
        const f = styles.runFormat(segment.rPr, pPrXml);
        runs.push({
          text: segment.text,
          italic: f.italic,
          bold: f.bold,
          underline: f.underline,
          strike: f.strike,
          position: f.position,
          font: f.font,
          sizePt: f.sizePt,
          link: segment.link,
          ...(segment.tracked || segment.field || segment.kind === 'symbol' ? { locked: true } : {}),
          ...(segment.tracked ? { tracked: true } : {}),
        });
      }
      let noteNumber: number | undefined;
      if (opened.part !== 'body' && sp.noteId) {
        const key = `${opened.part}:${sp.noteId}`;
        if (!noteNumbers.has(key)) noteNumbers.set(key, [...noteNumbers.keys()].filter((k) => k.startsWith(opened.part)).length + 1);
        noteNumber = noteNumbers.get(key);
      }
      const part = opened.part === 'body' ? (sp.inTable ? 'table' : 'body') : opened.part;
      const heading = format.headingLevel !== null && format.headingLevel <= 6 && opened.part === 'body';
      paragraphs.push({
        id: paragraphs.length,
        kind: heading ? 'heading' : format.listItem ? 'list-item' : 'paragraph',
        headingLevel: heading ? format.headingLevel : null,
        align: format.align,
        indentFirstPt: format.indentFirstPt,
        indentLeftPt: format.indentLeftPt,
        spaceBeforePt: format.spaceBeforePt,
        spaceAfterPt: format.spaceAfterPt,
        lineSpacing: format.lineSpacing,
        ...(format.pageBreakBefore ? { pageBreakBefore: true } : {}),
        ...(part !== 'body' ? { part } : {}),
        ...(noteNumber !== undefined ? { noteNumber } : {}),
        ...(sp.sectionBreak ? { sectionBreak: true } : {}),
        ...(sp.tracked ? { tracked: sp.tracked } : {}),
        ...(sp.comments ? { comments: sp.comments } : {}),
        runs: mergeRuns(runs),
      });
      index.push([partNumber, local]);
    });
  });

  const notes: ImportNote[] = [];
  const found = parts.reduce(
    (sum, p) => ({
      tracked: sum.tracked + p.scanned.found.tracked,
      textBoxes: sum.textBoxes + p.scanned.found.textBoxes,
      comments: sum.comments + p.scanned.found.comments,
    }),
    { tracked: 0, textBoxes: 0, comments: 0 },
  );
  if (found.tracked) {
    notes.push({ code: 'tracked', message: `This file has ${plural(found.tracked, 'tracked change', 'tracked changes')}. Text inside them is checked but never changed automatically. Accepting or rejecting them in Word first gives the cleanest result.` });
  }
  if (found.textBoxes) {
    notes.push({ code: 'text-boxes', message: `${plural(found.textBoxes, 'text box isn’t', 'text boxes aren’t')} checked, and stay exactly as they are.` });
  }
  if (found.comments) {
    notes.push({ code: 'comments', message: `${plural(found.comments, 'comment stays', 'comments stay')} in the file untouched.` });
  }
  if (zip.entries.some((e) => /^word\/(header|footer)\d*\.xml$/.test(e.name))) {
    notes.push({ code: 'headers', message: 'Headers and footers aren’t checked, and stay exactly as they are.' });
  }

  const page = await pageLayout(zip, parts.find((p) => p.part === 'body')?.xml ?? '');

  const manuscript: Manuscript = {
    source: 'docx',
    fileName,
    sourceApp: sourceAppOf(appXml),
    paragraphs,
    reliable: { fontSize: true, spaceBefore: true },
    notes,
    page,
  };
  return { zip, parts, index, manuscript };
}
