// A small, strict XML reader for the small parts of a Word file (styles,
// theme, settings) and for checking that every changed part is well formed.
// The big document part is never turned into a tree: it's scanned in place
// (see scan.ts), so memory stays low on long manuscripts.

export interface XmlElement {
  name: string;
  attrs: Record<string, string>;
  children: XmlElement[];
}

export class XmlError extends Error {}

const ENTITY = /&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g;
const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export function decodeEntities(text: string): string {
  if (!text.includes('&')) return text;
  return text.replace(ENTITY, (_m, code: string) => {
    if (code[0] !== '#') return NAMED[code]!;
    const n = code[1] === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return String.fromCodePoint(n);
  });
}

export function encodeText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Index of the '>' ending the tag that starts at `lt`, allowing for '>' inside quoted values. */
export function tagEnd(xml: string, lt: number): number {
  const gt = xml.indexOf('>', lt);
  if (gt < 0) return -1;
  const body = xml.slice(lt, gt);
  if (!body.includes('"') && !body.includes("'")) return gt;
  let quote: string | null = null;
  for (let i = lt + 1; i < xml.length; i++) {
    const ch = xml[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '>') return i;
  }
  return -1;
}

const ATTR = /([^\s=/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

export function parseAttributes(tagBody: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const m of tagBody.matchAll(ATTR)) attrs[m[1]!] = decodeEntities(m[2] ?? m[3] ?? '');
  return attrs;
}

/** Parses a whole XML document into a tree. Throws XmlError if it isn't well formed. */
export function parseXml(xml: string): XmlElement {
  const root: XmlElement = { name: '#document', attrs: {}, children: [] };
  const stack: XmlElement[] = [root];
  let pos = 0;
  let sawRoot = false;
  for (;;) {
    const lt = xml.indexOf('<', pos);
    if (lt < 0) break;
    if (xml.startsWith('<?', lt)) {
      const end = xml.indexOf('?>', lt);
      if (end < 0) throw new XmlError('An XML declaration never ends.');
      pos = end + 2;
      continue;
    }
    if (xml.startsWith('<!--', lt)) {
      const end = xml.indexOf('-->', lt);
      if (end < 0) throw new XmlError('A comment never ends.');
      pos = end + 3;
      continue;
    }
    if (xml.startsWith('<![CDATA[', lt)) {
      const end = xml.indexOf(']]>', lt);
      if (end < 0) throw new XmlError('A CDATA section never ends.');
      pos = end + 3;
      continue;
    }
    if (xml.startsWith('<!', lt)) {
      const end = xml.indexOf('>', lt);
      pos = end + 1;
      continue;
    }
    const gt = tagEnd(xml, lt);
    if (gt < 0) throw new XmlError('The XML ends in the middle of a tag.');
    const body = xml.slice(lt + 1, gt);
    pos = gt + 1;
    if (body[0] === '/') {
      const name = body.slice(1).trim();
      const open = stack.pop();
      if (!open || open.name !== name || stack.length === 0) throw new XmlError(`A closing tag </${name}> doesn’t match the open element.`);
      continue;
    }
    const selfClosing = body.endsWith('/');
    const nameMatch = /^[^\s/>]+/.exec(body);
    if (!nameMatch) throw new XmlError('A tag has no name.');
    if (stack.length === 1) {
      if (sawRoot) throw new XmlError('The XML has more than one root element.');
      sawRoot = true;
    }
    const element: XmlElement = { name: nameMatch[0], attrs: parseAttributes(body.slice(nameMatch[0].length)), children: [] };
    stack[stack.length - 1]!.children.push(element);
    if (!selfClosing) stack.push(element);
  }
  if (stack.length !== 1) throw new XmlError(`The XML ends with <${stack[stack.length - 1]!.name}> still open.`);
  if (!sawRoot) throw new XmlError('The XML has no root element.');
  return root;
}

/** Local name without its prefix: "w:ind" → "ind". */
export const local = (name: string) => name.slice(name.indexOf(':') + 1);

export function child(el: XmlElement | undefined, localName: string): XmlElement | undefined {
  return el?.children.find((c) => local(c.name) === localName);
}

export function children(el: XmlElement | undefined, localName: string): XmlElement[] {
  return el ? el.children.filter((c) => local(c.name) === localName) : [];
}

/** An attribute by local name, whatever its prefix. */
export function attr(el: XmlElement | undefined, localName: string): string | undefined {
  if (!el) return undefined;
  for (const [key, value] of Object.entries(el.attrs)) if (local(key) === localName) return value;
  return undefined;
}

/** Parses a fragment such as one paragraph's <w:pPr>…</w:pPr>. */
export function parseFragment(xml: string): XmlElement | undefined {
  return parseXml(xml).children[0];
}
