// Finds the text of every paragraph in a Word document's main XML, and
// remembers exactly where each piece of text sits in the original file.
// Nothing here changes the document; it only reads it.

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const MC_NS = 'http://schemas.openxmlformats.org/markup-compatibility/2006';

const ENTITY = /&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g;
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export function decodeEntities(text) {
  if (!text.includes('&')) return text;
  return text.replace(ENTITY, (_, code) => {
    if (code[0] !== '#') return NAMED[code];
    const n = code[1] === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return String.fromCodePoint(n);
  });
}

export function encodeText(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Finds which prefixes the document uses for Word's and markup-compatibility namespaces.
export function findPrefixes(xml) {
  let at = 0;
  while (true) {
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
  for (const match of rootTag.matchAll(/xmlns:([\w.-]+)\s*=\s*["']([^"']*)["']/g)) {
    if (match[2] === W_NS) prefixes.w = match[1];
    if (match[2] === MC_NS) prefixes.mc = match[1];
  }
  return prefixes;
}

// Index of the '>' that ends the tag starting at `lt`, allowing for '>' inside quoted attribute values.
function tagEnd(xml, lt) {
  let gt = xml.indexOf('>', lt);
  if (gt < 0) return -1;
  const body = xml.slice(lt, gt);
  if (!body.includes('"') && !body.includes("'")) return gt;
  let quote = null;
  for (let i = lt + 1; i < xml.length; i++) {
    const ch = xml[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

function attribute(tagBody, name) {
  const match = tagBody.match(new RegExp(`\\s${name.replace(/[.:]/g, '\\$&')}\\s*=\\s*["']([^"']*)["']`));
  return match ? match[1] : null;
}

// Scans the XML once and returns every paragraph's text, split into segments
// that map back to exact positions in the original XML.
//
// Segment kinds:
//   text   – characters inside a text element; editable unless protected
//   tab, break, symbol, hyphen – single read-only characters
// Text inside tracked insertions, field results, text boxes and fallback copies
// is either marked read-only or skipped, so the checks never change it.
export function scanDocument(xml) {
  const { w, mc } = findPrefixes(xml);
  const names = {
    p: `${w}:p`,
    r: `${w}:r`,
    t: `${w}:t`,
    pPr: `${w}:pPr`,
    rPr: `${w}:rPr`,
    tab: `${w}:tab`,
    br: `${w}:br`,
    cr: `${w}:cr`,
    sym: `${w}:sym`,
    noBreakHyphen: `${w}:noBreakHyphen`,
    softHyphen: `${w}:softHyphen`,
    ins: `${w}:ins`,
    del: `${w}:del`,
    moveFrom: `${w}:moveFrom`,
    moveTo: `${w}:moveTo`,
    fldChar: `${w}:fldChar`,
    fldSimple: `${w}:fldSimple`,
    txbxContent: `${w}:txbxContent`,
    fallback: `${mc}:Fallback`,
  };

  const paragraphs = [];
  let paragraph = null;
  let skipName = null;
  let skipDepth = 0;
  let pPrDepth = 0;
  let trackedDepth = 0;
  let fldSimpleDepth = 0;
  const fields = [];
  let runIndex = -1;
  let runFormat = '';
  let rPrStart = -1;
  let rPrDepth = 0;
  let segmentCount = 0;

  const addSegment = (segment) => {
    if (!paragraph) return;
    paragraph.segments.push(segment);
    segmentCount++;
  };
  const protectedText = () => trackedDepth > 0 || fldSimpleDepth > 0 || fields.length > 0;

  let pos = 0;
  while (true) {
    const lt = xml.indexOf('<', pos);
    if (lt < 0) break;

    if (xml.startsWith('<?', lt)) {
      pos = xml.indexOf('?>', lt) + 2;
      continue;
    }
    if (xml.startsWith('<!--', lt)) {
      pos = xml.indexOf('-->', lt) + 3;
      continue;
    }
    if (xml.startsWith('<![CDATA[', lt)) {
      pos = xml.indexOf(']]>', lt) + 3;
      continue;
    }

    const gt = tagEnd(xml, lt);
    if (gt < 0) throw new Error('The document XML ends in the middle of a tag.');
    const body = xml.slice(lt + 1, gt);
    const closing = body[0] === '/';
    const selfClosing = !closing && body.endsWith('/');
    const name = closing ? body.slice(1).trim() : body.match(/^[^\s/>]+/)[0];
    pos = gt + 1;

    // Skip text-box content and fallback copies entirely.
    if (skipName) {
      if (name === skipName && !selfClosing) skipDepth += closing ? -1 : 1;
      if (skipDepth === 0) skipName = null;
      continue;
    }
    if (!closing && !selfClosing && (name === names.fallback || name === names.txbxContent)) {
      skipName = name;
      skipDepth = 1;
      continue;
    }

    switch (name) {
      case names.p:
        if (closing) {
          if (paragraph) {
            let offset = 0;
            for (const segment of paragraph.segments) {
              segment.offset = offset;
              offset += segment.text.length;
            }
            paragraph.text = paragraph.segments.map((segment) => segment.text).join('');
            paragraph.end = gt + 1;
            paragraphs.push(paragraph);
          }
          paragraph = null;
        } else {
          paragraph = { index: paragraphs.length, start: lt, end: gt + 1, segments: [], text: '' };
          if (selfClosing) {
            paragraphs.push(paragraph);
            paragraph = null;
          }
        }
        break;

      case names.pPr:
        if (!selfClosing) pPrDepth += closing ? -1 : 1;
        break;

      case names.r:
        if (!closing) {
          runIndex++;
          runFormat = '';
        }
        break;

      case names.rPr:
        // Run formatting, including any nested record of earlier formatting.
        if (pPrDepth > 0) break;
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
        if (closing || selfClosing) break;
        const contentEnd = xml.indexOf('<', gt + 1);
        if (contentEnd < 0) throw new Error('The document XML ends inside a text element.');
        addSegment({
          kind: 'text',
          text: decodeEntities(xml.slice(gt + 1, contentEnd)),
          tagStart: lt,
          tagEnd: gt,
          rawStart: gt + 1,
          rawEnd: contentEnd,
          preserve: attribute(body, 'xml:space') === 'preserve',
          run: runIndex,
          format: runFormat,
          editable: !protectedText(),
        });
        pos = contentEnd;
        break;
      }

      case names.tab:
        if (pPrDepth === 0 && !closing) addSegment({ kind: 'tab', text: '\t', editable: false, run: runIndex });
        break;

      case names.br:
        if (!closing) {
          const type = attribute(body, `${w}:type`);
          addSegment({ kind: 'break', text: type === 'page' ? '\f' : '\n', editable: false, run: runIndex });
        }
        break;

      case names.cr:
        if (!closing) addSegment({ kind: 'break', text: '\n', editable: false, run: runIndex });
        break;

      case names.sym:
        if (!closing) addSegment({ kind: 'symbol', text: '\uFFFC', editable: false, run: runIndex });
        break;

      case names.noBreakHyphen:
        if (!closing) addSegment({ kind: 'hyphen', text: '\u2011', editable: false, run: runIndex });
        break;

      case names.softHyphen:
        if (!closing) addSegment({ kind: 'hyphen', text: '\u00AD', editable: false, run: runIndex });
        break;

      case names.ins:
      case names.del:
      case names.moveFrom:
      case names.moveTo:
        if (!selfClosing) trackedDepth += closing ? -1 : 1;
        break;

      case names.fldSimple:
        if (!selfClosing) fldSimpleDepth += closing ? -1 : 1;
        break;

      case names.fldChar: {
        if (closing) break;
        const type = attribute(body, `${w}:fldCharType`);
        if (type === 'begin') fields.push('code');
        else if (type === 'separate' && fields.length) fields[fields.length - 1] = 'result';
        else if (type === 'end') fields.pop();
        break;
      }

      default:
        break;
    }
  }

  let words = 0;
  let characters = 0;
  for (const p of paragraphs) {
    characters += p.text.length;
    const matches = p.text.match(/\S+/g);
    if (matches) words += matches.length;
  }

  return {
    prefix: w,
    paragraphs,
    stats: { paragraphs: paragraphs.length, segments: segmentCount, runs: runIndex + 1, words, characters },
  };
}
