// Finds the text of every paragraph in one XML part of a Word file (the body,
// footnotes or endnotes) and remembers exactly where each piece sits, so
// corrections can change only those characters. Based on the Stage 0 scanner
// that passed on an iPhone. It reads; it never changes anything.

import { decodeEntities, tagEnd } from './xml';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const MC_NS = 'http://schemas.openxmlformats.org/markup-compatibility/2006';

export type SegmentKind = 'text' | 'tab' | 'break' | 'symbol' | 'hyphen';

export interface Segment {
  kind: SegmentKind;
  text: string;
  /** Position in the paragraph's text. */
  offset: number;
  /** Which run (w:r) it belongs to, counted through the part. */
  run: number;
  /** The run's formatting block, exactly as written ('' when none). */
  rPr: string;
  /** Inside a tracked insertion or deletion, or a field such as a page number. */
  tracked: boolean;
  field: boolean;
  /** The relationship id of a link around it, if any. */
  link: string | null;
  /** For text: the '<' and '>' of its opening tag, and where its content starts and ends. */
  tagStart: number;
  tagEnd: number;
  rawStart: number;
  rawEnd: number;
  preserve: boolean;
  /** For tabs and breaks: the whole element, for removing a tab used as an indent. */
  elementStart: number;
  elementEnd: number;
}

export interface ScannedParagraph {
  index: number;
  start: number;
  /** Where the opening <w:p …> tag ends (the '>' + 1). */
  openEnd: number;
  end: number;
  selfClosing: boolean;
  /** The paragraph's formatting block, or null when it has none. */
  pPr: { start: number; end: number } | null;
  /** Holds a section break: never removed. */
  sectionBreak: boolean;
  inTable: boolean;
  /** For footnotes and endnotes: the note's id. */
  noteId: string | null;
  segments: Segment[];
  text: string;
  /** Tracked changes and comments that start in this paragraph. */
  tracked: number;
  comments: number;
}

export interface ScannedPart {
  prefix: string;
  paragraphs: ScannedParagraph[];
  /** Counts of things worth warning about. */
  found: { tracked: number; textBoxes: number; fields: number; comments: number };
}

export function findPrefixes(xml: string): { w: string; mc: string } {
  let at = 0;
  for (;;) {
    at = xml.indexOf('<', at);
    if (at < 0) break;
    if (xml.startsWith('<?', at) || xml.startsWith('<!', at)) {
      at++;
      continue;
    }
    break;
  }
  const rootEnd = at < 0 ? -1 : tagEnd(xml, at);
  const rootTag = at < 0 || rootEnd < 0 ? '' : xml.slice(at, rootEnd);
  const prefixes = { w: 'w', mc: 'mc' };
  for (const m of rootTag.matchAll(/xmlns:([\w.-]+)\s*=\s*["']([^"']*)["']/g)) {
    if (m[2] === W_NS) prefixes.w = m[1]!;
    if (m[2] === MC_NS) prefixes.mc = m[1]!;
  }
  return prefixes;
}

function attribute(tagBody: string, name: string): string | null {
  const m = new RegExp(`\\s${name.replace(/[.:]/g, '\\$&')}\\s*=\\s*["']([^"']*)["']`).exec(tagBody);
  return m ? m[1]! : null;
}

const SKIPPED_NOTE_TYPES = new Set(['separator', 'continuationSeparator', 'continuationNotice']);

export function scanPart(xml: string): ScannedPart {
  const { w, mc } = findPrefixes(xml);
  const n = (s: string) => `${w}:${s}`;
  const names = {
    p: n('p'), r: n('r'), t: n('t'), pPr: n('pPr'), rPr: n('rPr'), tab: n('tab'), br: n('br'), cr: n('cr'),
    sym: n('sym'), noBreakHyphen: n('noBreakHyphen'), softHyphen: n('softHyphen'), ins: n('ins'), del: n('del'),
    moveFrom: n('moveFrom'), moveTo: n('moveTo'), fldChar: n('fldChar'), fldSimple: n('fldSimple'),
    txbxContent: n('txbxContent'), sectPr: n('sectPr'), tbl: n('tbl'), hyperlink: n('hyperlink'),
    footnote: n('footnote'), endnote: n('endnote'), commentRangeStart: n('commentRangeStart'),
    fallback: `${mc}:Fallback`,
  };

  const paragraphs: ScannedParagraph[] = [];
  const found = { tracked: 0, textBoxes: 0, fields: 0, comments: 0 };
  let paragraph: ScannedParagraph | null = null;
  let skipName: string | null = null;
  let skipDepth = 0;
  let pPrDepth = 0;
  let trackedDepth = 0;
  let fldSimpleDepth = 0;
  let tableDepth = 0;
  const links: Array<string | null> = [];
  const fields: string[] = [];
  let runIndex = -1;
  let runFormat = '';
  let rPrStart = -1;
  let rPrDepth = 0;
  let noteId: string | null = null;

  const add = (segment: Omit<Segment, 'offset' | 'run' | 'rPr' | 'tracked' | 'field' | 'link'>) => {
    if (!paragraph) return;
    paragraph.segments.push({
      ...segment,
      offset: 0,
      run: runIndex,
      rPr: runFormat,
      tracked: trackedDepth > 0,
      field: fldSimpleDepth > 0 || fields.length > 0,
      link: links.length ? links[links.length - 1]! : null,
    });
  };
  const noText = { tagStart: -1, tagEnd: -1, rawStart: -1, rawEnd: -1, preserve: false };

  let pos = 0;
  for (;;) {
    const lt = xml.indexOf('<', pos);
    if (lt < 0) break;
    if (xml.startsWith('<?', lt)) { pos = xml.indexOf('?>', lt) + 2; continue; }
    if (xml.startsWith('<!--', lt)) { pos = xml.indexOf('-->', lt) + 3; continue; }
    if (xml.startsWith('<![CDATA[', lt)) { pos = xml.indexOf(']]>', lt) + 3; continue; }

    const gt = tagEnd(xml, lt);
    if (gt < 0) throw new Error('The document XML ends in the middle of a tag.');
    const body = xml.slice(lt + 1, gt);
    const closing = body[0] === '/';
    const selfClosing = !closing && body.endsWith('/');
    const name = closing ? body.slice(1).trim() : /^[^\s/>]+/.exec(body)![0];
    pos = gt + 1;

    // Text boxes and fallback copies are left alone entirely (Word stores text-box text twice).
    if (skipName) {
      if (name === skipName && !selfClosing) skipDepth += closing ? -1 : 1;
      if (skipDepth === 0) skipName = null;
      continue;
    }
    if (!closing && !selfClosing && (name === names.fallback || name === names.txbxContent)) {
      if (name === names.txbxContent) found.textBoxes++;
      skipName = name;
      skipDepth = 1;
      continue;
    }

    switch (name) {
      case names.footnote:
      case names.endnote:
        if (!closing && !selfClosing) {
          const type = attribute(body, `${w}:type`);
          if (type && SKIPPED_NOTE_TYPES.has(type)) {
            skipName = name;
            skipDepth = 1;
          } else noteId = attribute(body, `${w}:id`);
        } else if (closing) noteId = null;
        break;

      case names.tbl:
        if (!selfClosing) tableDepth += closing ? -1 : 1;
        break;

      case names.p:
        if (closing) {
          if (paragraph) {
            let offset = 0;
            for (const s of paragraph.segments) {
              s.offset = offset;
              offset += s.text.length;
            }
            paragraph.text = paragraph.segments.map((s) => s.text).join('');
            paragraph.end = gt + 1;
            paragraphs.push(paragraph);
          }
          paragraph = null;
          pPrDepth = 0;
        } else {
          paragraph = {
            index: paragraphs.length, start: lt, openEnd: gt + 1, end: gt + 1, selfClosing, pPr: null,
            sectionBreak: false, inTable: tableDepth > 0, noteId, segments: [], text: '', tracked: 0, comments: 0,
          };
          if (selfClosing) {
            paragraphs.push(paragraph);
            paragraph = null;
          }
        }
        break;

      case names.pPr:
        if (!paragraph) break;
        if (selfClosing) {
          if (pPrDepth === 0) paragraph.pPr = { start: lt, end: gt + 1 };
        } else if (!closing) {
          if (pPrDepth === 0) paragraph.pPr = { start: lt, end: -1 };
          pPrDepth++;
        } else {
          pPrDepth--;
          if (pPrDepth === 0 && paragraph.pPr) paragraph.pPr.end = gt + 1;
        }
        break;

      case names.sectPr:
        if (paragraph && pPrDepth > 0 && !closing) paragraph.sectionBreak = true;
        break;

      case names.r:
        if (!closing) {
          runIndex++;
          runFormat = '';
        }
        break;

      case names.rPr:
        if (pPrDepth > 0) break; // the paragraph mark's own formatting
        if (selfClosing) {
          if (rPrDepth === 0) runFormat = '';
        } else if (!closing) {
          if (rPrDepth === 0) rPrStart = lt;
          rPrDepth++;
        } else {
          rPrDepth--;
          if (rPrDepth === 0 && rPrStart >= 0) {
            runFormat = xml.slice(rPrStart, gt + 1);
            rPrStart = -1;
          }
        }
        break;

      case names.t: {
        if (closing) break;
        if (selfClosing) {
          add({ kind: 'text', text: '', tagStart: lt, tagEnd: gt, rawStart: gt, rawEnd: gt, preserve: false, elementStart: lt, elementEnd: gt + 1 });
          break;
        }
        const contentEnd = xml.indexOf('<', gt + 1);
        if (contentEnd < 0) throw new Error('The document XML ends inside a text element.');
        add({
          kind: 'text',
          text: decodeEntities(xml.slice(gt + 1, contentEnd)),
          tagStart: lt,
          tagEnd: gt,
          rawStart: gt + 1,
          rawEnd: contentEnd,
          preserve: attribute(body, 'xml:space') === 'preserve',
          elementStart: lt,
          elementEnd: -1,
        });
        pos = contentEnd;
        break;
      }

      case names.tab:
        if (pPrDepth === 0 && !closing) {
          const end = selfClosing ? gt + 1 : xml.indexOf('>', xml.indexOf(`</${names.tab}`, gt)) + 1;
          add({ kind: 'tab', text: '\t', ...noText, elementStart: lt, elementEnd: end });
          if (!selfClosing) pos = end;
        }
        break;

      case names.br:
        if (!closing) {
          const type = attribute(body, `${w}:type`);
          // A page break inside a paragraph reads as a line break to the checks.
          add({ kind: 'break', text: type === 'page' || type === 'column' ? '\f' : '\n', ...noText, elementStart: lt, elementEnd: gt + 1 });
        }
        break;

      case names.cr:
        if (!closing) add({ kind: 'break', text: '\n', ...noText, elementStart: lt, elementEnd: gt + 1 });
        break;

      case names.sym:
        if (!closing) add({ kind: 'symbol', text: '\uFFFC', ...noText, elementStart: lt, elementEnd: gt + 1 });
        break;

      case names.noBreakHyphen:
        if (!closing) add({ kind: 'hyphen', text: '\u2011', ...noText, elementStart: lt, elementEnd: gt + 1 });
        break;

      case names.softHyphen:
        if (!closing) add({ kind: 'hyphen', text: '\u00AD', ...noText, elementStart: lt, elementEnd: gt + 1 });
        break;

      case names.ins:
      case names.del:
      case names.moveFrom:
      case names.moveTo:
        if (!selfClosing) {
          trackedDepth += closing ? -1 : 1;
          if (!closing) {
            found.tracked++;
            if (paragraph) paragraph.tracked++;
          }
        }
        break;

      case names.fldSimple:
        if (!selfClosing) {
          fldSimpleDepth += closing ? -1 : 1;
          if (!closing) found.fields++;
        }
        break;

      case names.fldChar: {
        if (closing) break;
        const type = attribute(body, `${w}:fldCharType`);
        if (type === 'begin') {
          fields.push('code');
          found.fields++;
        } else if (type === 'separate' && fields.length) fields[fields.length - 1] = 'result';
        else if (type === 'end') fields.pop();
        break;
      }

      case names.hyperlink:
        if (!selfClosing) {
          if (closing) links.pop();
          else links.push(attribute(body, 'r:id') ?? attribute(body, `${w}:anchor`) ?? 'link');
        }
        break;

      case names.commentRangeStart:
        if (!closing) {
          found.comments++;
          if (paragraph) paragraph.comments++;
        }
        break;

      default:
        break;
    }
  }
  return { prefix: w, paragraphs, found };
}
