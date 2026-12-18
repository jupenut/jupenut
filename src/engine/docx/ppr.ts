// Edits one paragraph's formatting block (<w:pPr>) without disturbing
// anything else in it. Word insists on a fixed order for the elements inside,
// and reports the file as damaged if they're out of order, so new elements are
// slotted into their proper place.

import type { Alignment } from '../model';
import { tagEnd } from './xml';

export interface PPrChanges {
  align?: Alignment;
  indentFirstPt?: number;
  spaceBeforePt?: number;
  spaceAfterPt?: number;
}

/** The order Word requires inside <w:pPr> (ECMA-376, CT_PPrBase then CT_PPr). */
const ORDER = [
  'pStyle', 'keepNext', 'keepLines', 'pageBreakBefore', 'framePr', 'widowControl', 'numPr', 'suppressLineNumbers',
  'pBdr', 'shd', 'tabs', 'suppressAutoHyphens', 'kinsoku', 'wordWrap', 'overflowPunct', 'topLinePunct', 'autoSpaceDE',
  'autoSpaceDN', 'bidi', 'adjustRightInd', 'snapToGrid', 'spacing', 'ind', 'contextualSpacing', 'mirrorIndents',
  'suppressOverlap', 'jc', 'textDirection', 'textAlignment', 'textboxTightWrap', 'outlineLvl', 'divId', 'cnfStyle',
  'rPr', 'sectPr', 'pPrChange',
];

interface Child {
  local: string;
  start: number;
  end: number;
  selfClosing: boolean;
}

/** The top-level elements inside a <w:pPr>…</w:pPr> string. */
function topChildren(xml: string): { children: Child[]; innerStart: number; innerEnd: number } {
  const openEnd = tagEnd(xml, 0) + 1;
  const innerEnd = xml.lastIndexOf('<');
  const out: Child[] = [];
  let depth = 0;
  let current: Child | null = null;
  let pos = openEnd;
  while (pos < innerEnd) {
    const lt = xml.indexOf('<', pos);
    if (lt < 0 || lt >= innerEnd) break;
    const gt = tagEnd(xml, lt);
    const body = xml.slice(lt + 1, gt);
    pos = gt + 1;
    if (body.startsWith('!') || body.startsWith('?')) continue;
    const closing = body[0] === '/';
    const selfClosing = !closing && body.endsWith('/');
    const name = closing ? body.slice(1).trim() : /^[^\s/>]+/.exec(body)![0];
    const localName = name.slice(name.indexOf(':') + 1);
    if (closing) {
      depth--;
      if (depth === 0 && current) {
        current.end = gt + 1;
        out.push(current);
        current = null;
      }
    } else if (depth === 0) {
      if (selfClosing) out.push({ local: localName, start: lt, end: gt + 1, selfClosing: true });
      else {
        current = { local: localName, start: lt, end: -1, selfClosing: false };
        depth = 1;
      }
    } else if (!selfClosing) depth++;
  }
  return { children: out, innerStart: openEnd, innerEnd };
}

const escapeAttr = (name: string) => name.replace(/[.:]/g, '\\$&');

export function setAttribute(tag: string, name: string, value: string): string {
  const re = new RegExp(`(\\s${escapeAttr(name)}\\s*=\\s*)(["'])[^"']*\\2`);
  if (re.test(tag)) return tag.replace(re, `$1$2${value}$2`);
  return tag.replace(/(\s*\/?>)$/, ` ${name}="${value}"$1`);
}

export function removeAttribute(tag: string, name: string): string {
  return tag.replace(new RegExp(`\\s${escapeAttr(name)}\\s*=\\s*(["'])[^"']*\\1`), '');
}

const twips = (pt: number) => String(Math.round(pt * 20));
const JC: Record<Alignment, string> = { left: 'left', center: 'center', right: 'right', justify: 'both' };

/**
 * Returns a new <w:pPr> with the changes made. `existing` is the current block
 * ('' when the paragraph has none); `w` is the document's prefix for Word's namespace.
 */
export function editPPr(existing: string, w: string, changes: PPrChanges): string {
  let xml = existing || `<${w}:pPr></${w}:pPr>`;
  if (/^<[^>]*\/>$/.test(xml)) xml = `${xml.slice(0, -2).trimEnd()}></${w}:pPr>`;

  const edits: Array<{ local: string; edit: (tag: string) => string }> = [];
  if (changes.spaceBeforePt !== undefined || changes.spaceAfterPt !== undefined) {
    edits.push({
      local: 'spacing',
      edit: (tag) => {
        let t = tag;
        if (changes.spaceBeforePt !== undefined) {
          t = setAttribute(t, `${w}:before`, twips(changes.spaceBeforePt));
          t = removeAttribute(removeAttribute(t, `${w}:beforeAutospacing`), `${w}:beforeLines`);
        }
        if (changes.spaceAfterPt !== undefined) {
          t = setAttribute(t, `${w}:after`, twips(changes.spaceAfterPt));
          t = removeAttribute(removeAttribute(t, `${w}:afterAutospacing`), `${w}:afterLines`);
        }
        return t;
      },
    });
  }
  if (changes.indentFirstPt !== undefined) {
    const value = changes.indentFirstPt;
    edits.push({
      local: 'ind',
      edit: (tag) => {
        let t = removeAttribute(removeAttribute(removeAttribute(removeAttribute(tag, `${w}:hanging`), `${w}:hangingChars`), `${w}:firstLineChars`), `${w}:firstLine`);
        t = value >= 0 ? setAttribute(t, `${w}:firstLine`, twips(value)) : setAttribute(t, `${w}:hanging`, twips(-value));
        return t;
      },
    });
  }
  if (changes.align !== undefined) {
    const value = JC[changes.align];
    edits.push({ local: 'jc', edit: (tag) => setAttribute(tag, `${w}:val`, value) });
  }

  for (const { local, edit } of edits) {
    const { children, innerEnd } = topChildren(xml);
    const found = children.find((c) => c.local === local);
    if (found && found.selfClosing) {
      xml = xml.slice(0, found.start) + edit(xml.slice(found.start, found.end)) + xml.slice(found.end);
    } else if (found) {
      // <w:ind ...></w:ind>: edit the opening tag.
      const openEnd = tagEnd(xml, found.start) + 1;
      xml = xml.slice(0, found.start) + edit(xml.slice(found.start, openEnd)) + xml.slice(openEnd);
    } else {
      const mine = ORDER.indexOf(local);
      const after = children.find((c) => ORDER.indexOf(c.local) > mine);
      const at = after ? after.start : innerEnd;
      xml = xml.slice(0, at) + edit(`<${w}:${local}/>`) + xml.slice(at);
    }
  }
  return xml;
}
