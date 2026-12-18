// Works out the real formatting of each paragraph and run in a Word file.
//
// Word combines, in order: document defaults, then the paragraph style (and the
// styles it's based on), then the character style, then formatting applied
// directly. Bold, italic and a few others are "toggles": in styles they switch
// on and off rather than add up, so a bold character style inside a bold
// heading style gives plain text. Direct formatting always wins outright.

import type { Alignment } from '../model';
import { attr, child, children, local, parseFragment, parseXml, type XmlElement } from './xml';

export interface ParagraphFormat {
  styleId: string | null;
  align: Alignment;
  indentFirstPt: number;
  indentLeftPt: number;
  spaceBeforePt: number;
  spaceAfterPt: number;
  /** Line spacing as a multiple of the font size, or null when unknown. */
  lineSpacing: number | null;
  pageBreakBefore: boolean;
  /** 1 to 9 for headings (from an outline level or a Heading style), else null. */
  headingLevel: number | null;
  listItem: boolean;
}

export interface RunFormat {
  font: string;
  sizePt: number;
  italic: boolean;
  bold: boolean;
  underline: boolean;
  strike: boolean;
  position: 'normal' | 'super' | 'sub';
}

interface Style {
  id: string;
  type: string;
  name: string;
  basedOn: string | null;
  pPr: XmlElement | undefined;
  rPr: XmlElement | undefined;
}

const TOGGLES = ['b', 'i', 'strike', 'dstrike', 'caps', 'smallCaps', 'vanish'] as const;
type Toggle = (typeof TOGGLES)[number];

const twipsToPt = (v: string | undefined) => (v === undefined ? undefined : Number(v) / 20);

/** An on/off value: <w:b/> and <w:b w:val="true"/> are on; w:val="0" or "false" is off. */
function onOff(el: XmlElement | undefined): boolean | undefined {
  if (!el) return undefined;
  const v = attr(el, 'val');
  return v === undefined || !/^(0|false|off)$/i.test(v);
}

export class StyleSheet {
  private styles = new Map<string, Style>();
  private defaultParagraphStyle: string | null = null;
  private defaultCharacterStyle: string | null = null;
  private docPPr: XmlElement | undefined;
  private docRPr: XmlElement | undefined;
  private themeFonts: Record<string, string> = {};
  private pPrCache = new Map<string, XmlElement | undefined>();
  private rPrCache = new Map<string, XmlElement | undefined>();
  private runCache = new Map<string, RunFormat>();

  constructor(stylesXml: string | null, themeXml: string | null) {
    if (themeXml) {
      try {
        const theme = parseXml(themeXml);
        const scheme = find(theme, 'fontScheme');
        const major = child(child(scheme, 'majorFont'), 'latin');
        const minor = child(child(scheme, 'minorFont'), 'latin');
        if (major) this.themeFonts.major = attr(major, 'typeface') ?? '';
        if (minor) this.themeFonts.minor = attr(minor, 'typeface') ?? '';
      } catch {
        // A damaged theme just means theme fonts are unknown.
      }
    }
    if (!stylesXml) return;
    const root = parseXml(stylesXml).children[0];
    const defaults = child(root, 'docDefaults');
    this.docPPr = child(child(defaults, 'pPrDefault'), 'pPr');
    this.docRPr = child(child(defaults, 'rPrDefault'), 'rPr');
    for (const el of children(root, 'style')) {
      const id = attr(el, 'styleId');
      if (!id) continue;
      const type = attr(el, 'type') ?? 'paragraph';
      const style: Style = {
        id,
        type,
        name: (attr(child(el, 'name'), 'val') ?? id).toLowerCase(),
        basedOn: attr(child(el, 'basedOn'), 'val') ?? null,
        pPr: child(el, 'pPr'),
        rPr: child(el, 'rPr'),
      };
      this.styles.set(id, style);
      if (/^(1|true|on)$/i.test(attr(el, 'default') ?? '')) {
        if (type === 'paragraph') this.defaultParagraphStyle = id;
        if (type === 'character') this.defaultCharacterStyle = id;
      }
    }
  }

  /** The style and every style it's based on, from the root down. */
  private chain(id: string | null): Style[] {
    const out: Style[] = [];
    const seen = new Set<string>();
    for (let s = id ? this.styles.get(id) : undefined; s && !seen.has(s.id); s = s.basedOn ? this.styles.get(s.basedOn) : undefined) {
      seen.add(s.id);
      out.unshift(s);
    }
    return out;
  }

  private parse(cache: Map<string, XmlElement | undefined>, xml: string): XmlElement | undefined {
    if (!xml) return undefined;
    let el = cache.get(xml);
    if (el === undefined && !cache.has(xml)) {
      try {
        el = parseFragment(xml);
      } catch {
        el = undefined;
      }
      cache.set(xml, el);
    }
    return el;
  }

  /** The paragraph style a paragraph uses, from its <w:pPr> XML. */
  paragraphStyleOf(pPrXml: string): string | null {
    const pPr = this.parse(this.pPrCache, pPrXml);
    return attr(child(pPr, 'pStyle'), 'val') ?? this.defaultParagraphStyle;
  }

  paragraphFormat(pPrXml: string): ParagraphFormat {
    const pPr = this.parse(this.pPrCache, pPrXml);
    const styleId = attr(child(pPr, 'pStyle'), 'val') ?? this.defaultParagraphStyle;
    const chain = this.chain(styleId);
    const layers = [this.docPPr, ...chain.map((s) => s.pPr), pPr];

    const f = {
      align: 'left' as Alignment,
      firstLine: 0,
      left: 0,
      before: 0,
      after: 0,
      line: null as number | null,
      lineRule: 'auto',
      pageBreakBefore: false,
      outline: null as number | null,
      list: false,
    };
    for (const layer of layers) {
      if (!layer) continue;
      const jc = attr(child(layer, 'jc'), 'val');
      if (jc) f.align = jc === 'both' || jc === 'distribute' || jc === 'thaiDistribute' ? 'justify' : jc === 'center' ? 'center' : jc === 'right' || jc === 'end' ? 'right' : 'left';
      const ind = child(layer, 'ind');
      if (ind) {
        const firstLine = twipsToPt(attr(ind, 'firstLine'));
        const hanging = twipsToPt(attr(ind, 'hanging'));
        if (hanging !== undefined) f.firstLine = -hanging;
        else if (firstLine !== undefined) f.firstLine = firstLine;
        const left = twipsToPt(attr(ind, 'start') ?? attr(ind, 'left'));
        if (left !== undefined) f.left = left;
      }
      const spacing = child(layer, 'spacing');
      if (spacing) {
        const before = twipsToPt(attr(spacing, 'before'));
        const after = twipsToPt(attr(spacing, 'after'));
        if (before !== undefined) f.before = before;
        if (after !== undefined) f.after = after;
        if (onOff(attrAsFlag(spacing, 'beforeAutospacing'))) f.before = 14;
        if (onOff(attrAsFlag(spacing, 'afterAutospacing'))) f.after = 14;
        const line = attr(spacing, 'line');
        if (line !== undefined) {
          f.line = Number(line);
          f.lineRule = attr(spacing, 'lineRule') ?? 'auto';
        }
      }
      const pb = onOff(child(layer, 'pageBreakBefore'));
      if (pb !== undefined) f.pageBreakBefore = pb;
      const outline = attr(child(layer, 'outlineLvl'), 'val');
      if (outline !== undefined) f.outline = Number(outline);
      if (child(layer, 'numPr')) f.list = true;
    }

    // Headings: an outline level, or a style named "Heading 1" to "Heading 9" or "Title".
    let headingLevel: number | null = f.outline !== null && f.outline < 9 ? f.outline + 1 : null;
    if (headingLevel === null) {
      for (const s of chain) {
        const m = /^heading\s*([1-9])$/.exec(s.name) ?? /^heading([1-9])$/i.exec(s.id);
        if (m) headingLevel = Number(m[1]);
        else if (s.name === 'title') headingLevel = 1;
      }
    }

    const run = this.runFormat('', pPrXml);
    let lineSpacing: number | null = null;
    if (f.line !== null) {
      lineSpacing = f.lineRule === 'auto' ? f.line / 240 : run.sizePt > 0 ? f.line / 20 / run.sizePt : null;
      if (lineSpacing !== null) lineSpacing = Math.round(lineSpacing * 100) / 100;
    }

    return {
      styleId,
      align: f.align,
      indentFirstPt: f.firstLine,
      indentLeftPt: f.left,
      spaceBeforePt: f.before,
      spaceAfterPt: f.after,
      lineSpacing,
      pageBreakBefore: f.pageBreakBefore,
      headingLevel,
      listItem: f.list,
    };
  }

  runFormat(rPrXml: string, pPrXml: string): RunFormat {
    const key = `${pPrXml}\u0000${rPrXml}`;
    const cached = this.runCache.get(key);
    if (cached) return cached;

    const rPr = this.parse(this.rPrCache, rPrXml);
    const paragraphStyle = this.paragraphStyleOf(pPrXml);
    const characterStyle = attr(child(rPr, 'rStyle'), 'val') ?? this.defaultCharacterStyle;
    const pChain = this.chain(paragraphStyle);
    const cChain = this.chain(characterStyle);

    // Non-toggle properties: later layers override earlier ones.
    const layers = [this.docRPr, ...pChain.map((s) => s.rPr), ...cChain.map((s) => s.rPr), rPr];
    let font = '';
    let size = 20; // half-points: Word's default is 10 pt
    let underline = false;
    let position: RunFormat['position'] = 'normal';
    for (const layer of layers) {
      if (!layer) continue;
      const fonts = child(layer, 'rFonts');
      if (fonts) {
        const direct = attr(fonts, 'ascii') ?? attr(fonts, 'hAnsi');
        const theme = attr(fonts, 'asciiTheme') ?? attr(fonts, 'hAnsiTheme');
        if (theme) font = (theme.startsWith('major') ? this.themeFonts.major : this.themeFonts.minor) ?? font;
        else if (direct) font = direct;
      }
      const sz = attr(child(layer, 'sz'), 'val');
      if (sz) size = Number(sz);
      const u = child(layer, 'u');
      if (u) underline = (attr(u, 'val') ?? 'single') !== 'none';
      const va = attr(child(layer, 'vertAlign'), 'val');
      if (va) position = va === 'superscript' ? 'super' : va === 'subscript' ? 'sub' : 'normal';
    }

    // Toggle properties.
    const toggle = (name: Toggle): boolean => {
      const resolve = (chain: Style[]) => {
        let v: boolean | undefined;
        for (const s of chain) {
          const value = onOff(child(s.rPr, name));
          if (value !== undefined) v = value;
        }
        return v ?? false;
      };
      const direct = onOff(child(rPr, name));
      if (direct !== undefined) return direct;
      const base = onOff(child(this.docRPr, name)) ?? false;
      return base !== resolve(pChain) !== resolve(cChain);
    };

    const format: RunFormat = {
      font: font || this.themeFonts.minor || 'Times New Roman',
      sizePt: size / 2,
      italic: toggle('i'),
      bold: toggle('b'),
      underline,
      strike: toggle('strike') || toggle('dstrike'),
      position,
    };
    this.runCache.set(key, format);
    return format;
  }

  /** True when the run is hidden text (Word's "vanish"). */
  hidden(rPrXml: string): boolean {
    return onOff(child(this.parse(this.rPrCache, rPrXml), 'vanish')) ?? false;
  }
}

/** Turns an on/off attribute (w:afterAutospacing="1") into something onOff() reads. */
function attrAsFlag(el: XmlElement, name: string): XmlElement | undefined {
  const v = attr(el, name);
  return v === undefined ? undefined : { name, attrs: { 'w:val': v }, children: [] };
}

function find(el: XmlElement, localName: string): XmlElement | undefined {
  if (local(el.name) === localName) return el;
  for (const c of el.children) {
    const hit = find(c, localName);
    if (hit) return hit;
  }
  return undefined;
}
