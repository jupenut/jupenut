// Reads a rendered page into the manuscript model.
//
// The cleaned paste is loaded into a sealed frame, and this asks the browser
// how each paragraph and word actually displays. That one step handles every
// app's quirks: Google Docs wraps everything in a bold tag that isn't bold,
// Word keeps styling in style sheets, LibreOffice writes it inline. The browser
// has already worked out the final result for all of them.

import { normaliseFont, firstFamily } from '../fonts';
import { mergeRuns, sameFormatting, type Alignment, type Paragraph, type Run } from '../model';

/** The computed-style lookup: getComputedStyle in a browser. */
export type StyleOf = (el: Element) => CSSStyleDeclaration;

export interface ReadResult {
  paragraphs: Paragraph[];
  sawPostScriptFonts: boolean;
}

export interface ReadProgress {
  done: number;
  total: number;
}

const PARAGRAPH_TAGS = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'PRE', 'DT', 'DD', 'CAPTION', 'FIGCAPTION']);
const BLOCK_SELECTOR = 'p,div,h1,h2,h3,h4,h5,h6,li,ul,ol,dl,blockquote,table,pre,section,article,header,footer,aside,nav,figure,hr,address,main';
const INLINE_DISPLAYS = new Set(['inline', 'inline-block', 'contents', 'ruby', 'inline-flex', 'inline-grid']);

const toPt = (px: string): number => {
  const value = parseFloat(px);
  return Number.isFinite(value) ? Math.round(value * 0.75 * 10) / 10 : 0;
};

export interface Piece {
  text: string;
  format: Run;
  collapsible: boolean;
  isBreak: boolean;
}

interface Group {
  block: Element;
  pieces: Piece[];
}

/**
 * Reads the body of `doc`, yielding progress now and then so the caller can
 * let the screen breathe between slices.
 */
export function* readRendered(doc: Document, styleOf: StyleOf): Generator<ReadProgress, ReadResult> {
  const body = doc.body;
  const paragraphs: Paragraph[] = [];
  let sawPostScriptFonts = false;

  const styleCache = new WeakMap<Element, CSSStyleDeclaration>();
  const style = (el: Element): CSSStyleDeclaration => {
    let s = styleCache.get(el);
    if (!s) {
      s = styleOf(el);
      styleCache.set(el, s);
    }
    return s;
  };

  const blockCache = new WeakMap<Element, Element>();
  const blockOf = (el: Element): Element => {
    const cached = blockCache.get(el);
    if (cached) return cached;
    let found: Element = body;
    for (let node: Element | null = el; node && node !== body; node = node.parentElement) {
      if (!INLINE_DISPLAYS.has(style(node).display)) {
        found = node;
        break;
      }
    }
    blockCache.set(el, found);
    return found;
  };

  const leafCache = new WeakMap<Element, boolean>();
  const isLeafBlock = (block: Element): boolean => {
    if (block === body) return false;
    let leaf = leafCache.get(block);
    if (leaf === undefined) {
      leaf = PARAGRAPH_TAGS.has(block.tagName) || !block.querySelector(BLOCK_SELECTOR);
      leafCache.set(block, leaf);
    }
    return leaf;
  };

  // Formatting that isn't inherited in CSS (underline, raised text, links)
  // is gathered from every element between the text and its paragraph.
  const formatCache = new WeakMap<Element, Run>();
  const formatOf = (el: Element): Run => {
    const cached = formatCache.get(el);
    if (cached) return cached;
    const s = style(el);
    const block = blockOf(el);
    let underline = false;
    let strike = false;
    let position: Run['position'] = 'normal';
    let link: string | null = null;
    for (let node: Element | null = el; node; node = node.parentElement) {
      const ns = style(node);
      const decoration = ns.textDecorationLine || ns.textDecoration || '';
      if (decoration.includes('underline')) underline = true;
      if (decoration.includes('line-through')) strike = true;
      if (position === 'normal') {
        if (ns.verticalAlign === 'super' || node.tagName === 'SUP') position = 'super';
        else if (ns.verticalAlign === 'sub' || node.tagName === 'SUB') position = 'sub';
      }
      if (!link && node.tagName === 'A') link = node.getAttribute('href');
      if (node === block || node === body) break;
    }
    const rawFont = firstFamily(s.fontFamily);
    const font = normaliseFont(rawFont);
    if (font.family && font.family !== rawFont && /(?:PS|MT)(?:-|$)|-(?:Bold|Italic)/.test(rawFont)) sawPostScriptFonts = true;
    const italic = s.fontStyle === 'italic' || s.fontStyle.startsWith('oblique') || font.italic;
    const bold = (parseInt(s.fontWeight, 10) || 400) >= 600 || s.fontWeight === 'bold' || font.bold;
    const format: Run = {
      text: '',
      italic,
      bold,
      underline,
      strike,
      position,
      font: font.family,
      sizePt: toPt(s.fontSize) || null,
      link,
    };
    formatCache.set(el, format);
    return format;
  };

  const hiddenCache = new WeakMap<Element, boolean>();
  const isHidden = (el: Element): boolean => {
    const cached = hiddenCache.get(el);
    if (cached !== undefined) return cached;
    const s = style(el);
    const hidden = s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse';
    hiddenCache.set(el, hidden);
    return hidden;
  };

  let current = null as Group | null;
  let nextId = 0;

  const paragraphProps = (block: Element, leaf: boolean): Omit<Paragraph, 'id' | 'runs' | 'kind' | 'headingLevel'> => {
    const s = style(block);
    const align = ((): Alignment => {
      // Older align="..." attributes come back with browser prefixes.
      const a = s.textAlign.replace(/^-(?:webkit|moz)-/, '');
      if (a === 'center') return 'center';
      if (a === 'right') return 'right';
      if (a === 'end') return s.direction === 'rtl' ? 'left' : 'right';
      if (a === 'justify') return 'justify';
      return 'left';
    })();
    const fontPx = parseFloat(s.fontSize);
    const linePx = parseFloat(s.lineHeight);
    const lineSpacing = Number.isFinite(linePx) && fontPx > 0 ? Math.round((linePx / fontPx) * 100) / 100 : null;
    return {
      align,
      indentFirstPt: toPt(s.textIndent),
      indentLeftPt: leaf ? toPt(s.marginLeft) + toPt(s.paddingLeft) : 0,
      spaceBeforePt: leaf ? toPt(s.marginTop) : 0,
      spaceAfterPt: leaf ? toPt(s.marginBottom) : 0,
      lineSpacing,
      ...(leaf && (s.breakBefore === 'page' || s.pageBreakBefore === 'always') ? { pageBreakBefore: true } : {}),
    };
  };

  const flush = (): void => {
    if (!current) return;
    const group = current;
    current = null;
    const leaf = isLeafBlock(group.block);
    const runs = collapseWhitespace(group.pieces);
    const tag = group.block.tagName;
    const headingMatch = leaf ? /^H([1-6])$/.exec(tag) : null;
    const listItem = leaf && (tag === 'LI' || style(group.block).display === 'list-item' || group.block.parentElement?.closest('li') != null);
    paragraphs.push({
      id: nextId++,
      kind: headingMatch ? 'heading' : listItem ? 'list-item' : 'paragraph',
      headingLevel: headingMatch ? Number(headingMatch[1]) : null,
      ...paragraphProps(group.block, leaf),
      runs,
    });
  };

  const blankParagraph = (block: Element): void => {
    paragraphs.push({ id: nextId++, kind: 'paragraph', headingLevel: null, ...paragraphProps(block, false), runs: [] });
  };

  const addPiece = (block: Element, piece: Piece): void => {
    if (!current || current.block !== block) {
      flush();
      current = { block, pieces: [] };
    }
    current.pieces.push(piece);
  };

  const total = Math.max(1, body.getElementsByTagName('*').length);
  let done = 0;
  let sinceYield = 0;

  // Depth-first walk that can skip hidden branches.
  const stack: Node[] = [];
  for (let child = body.lastChild; child; child = child.previousSibling) stack.push(child);

  while (stack.length) {
    const node = stack.pop()!;
    if (node.nodeType === 3) {
      const parent = node.parentElement ?? body;
      const text = (node as Text).data;
      if (!text) continue;
      const block = blockOf(parent);
      const ws = style(parent).whiteSpace || 'normal';
      const format = formatOf(parent);
      if (ws === 'pre-line') {
        // Spaces collapse but line breaks stay.
        text.split('\n').forEach((part, i) => {
          if (i > 0) addPiece(block, { text: '\n', format, collapsible: false, isBreak: true });
          if (part) addPiece(block, { text: part, format, collapsible: true, isBreak: false });
        });
      } else {
        const collapsible = !(ws.startsWith('pre') || ws === 'break-spaces');
        if (collapsible && !/[^ \t\n\r\f]/.test(text) && (!current || current.block !== block)) continue;
        addPiece(block, { text, format, collapsible, isBreak: false });
      }
      continue;
    }
    if (node.nodeType !== 1) continue;
    const el = node as Element;
    done++;
    if (++sinceYield >= 250) {
      sinceYield = 0;
      yield { done, total };
    }
    if (isHidden(el)) continue;
    const tag = el.tagName;
    if (tag === 'BR') {
      // Safari adds this marker at the end of a copied selection. It isn't a blank line.
      if (el.classList.contains('Apple-interchange-newline')) continue;
      const block = blockOf(el.parentElement ?? body);
      if (isLeafBlock(block)) {
        addPiece(block, { text: '\n', format: formatOf(el.parentElement ?? body), collapsible: false, isBreak: true });
      } else if (current && current.block === block && current.pieces.length) {
        flush();
      } else {
        // A line break with nothing before it on its line is a blank line.
        flush();
        blankParagraph(block);
      }
      continue;
    }
    if (tag === 'HR') {
      flush();
      paragraphs.push({ id: nextId++, kind: 'rule', headingLevel: null, ...paragraphProps(el, true), runs: [] });
      continue;
    }
    for (let child = el.lastChild; child; child = child.previousSibling) stack.push(child);
  }
  flush();
  yield { done: total, total };

  return { paragraphs, sawPostScriptFonts };
}

/**
 * Applies the browser's whitespace rules: runs of ordinary spaces and line
 * feeds become one space, and spaces at the start and end of a line vanish.
 * Text styled to keep its spaces (Google Docs does this) keeps them, so double
 * spaces and trailing spaces stay visible to the checks.
 */
export function collapseWhitespace(pieces: Piece[]): Run[] {
  const out: Run[] = [];
  const emit = (ch: string, format: Run): void => {
    const last = out[out.length - 1];
    if (last && sameFormatting(last, format)) last.text += ch;
    else out.push({ ...format, text: ch });
  };

  let atLineStart = true;
  let pending: Run | null = null; // a collapsible space waiting to see what follows

  for (const piece of pieces) {
    if (piece.isBreak) {
      pending = null;
      emit('\n', piece.format);
      atLineStart = true;
      continue;
    }
    if (piece.collapsible) {
      const text = piece.text.replace(/[ \t\n\r\f]+/g, ' ');
      for (const ch of text) {
        if (ch === ' ') {
          if (!atLineStart && !pending) pending = piece.format;
          continue;
        }
        if (pending) {
          emit(' ', pending);
          pending = null;
        }
        emit(ch, piece.format);
        atLineStart = false;
      }
    } else {
      for (const ch of piece.text) {
        if (pending) {
          emit(' ', pending);
          pending = null;
        }
        emit(ch === '\r' ? '\n' : ch, piece.format);
        atLineStart = ch === '\n';
      }
    }
  }

  // A final line break shows nothing, so drop it.
  const last = out[out.length - 1];
  if (last && last.text.endsWith('\n')) {
    last.text = last.text.slice(0, -1);
  }
  return mergeRuns(out);
}
