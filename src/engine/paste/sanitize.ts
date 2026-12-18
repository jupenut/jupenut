// Cleans pasted HTML before anything looks at it. Scripts, event handlers,
// images, remote fonts, forms and anything else that could run code or reach
// the internet are removed. Styling is kept, because the formatting is the
// point.

import DOMPurify from 'dompurify';
import type { ImportNote } from '../model';

const FORBID_TAGS = [
  'img', 'picture', 'source', 'svg', 'math', 'video', 'audio', 'track', 'canvas',
  'iframe', 'frame', 'frameset', 'object', 'embed', 'applet',
  'form', 'input', 'button', 'textarea', 'select', 'option',
  'link', 'meta', 'base', 'script', 'noscript', 'template', 'title',
];
const FORBID_ATTR = ['src', 'srcset', 'background', 'poster', 'action', 'formaction', 'ping', 'xlink:href', 'lowsrc', 'dynsrc'];

/** Strips anything in CSS that could load a file or run code. */
export function cleanCss(css: string): string {
  return css
    .replace(/@import[^;]*;?/gi, '')
    .replace(/@font-face\s*{[^}]*}/gi, '')
    .replace(/url\s*\([^)]*\)/gi, 'none')
    .replace(/expression\s*\(/gi, 'blocked(')
    .replace(/-moz-binding[^;]*;?/gi, '')
    .replace(/behavior\s*:[^;]*;?/gi, '');
}

const SAFE_LINK = /^(?:https?:|mailto:)/i;

export interface CleanResult {
  /** A complete, sealed page ready for a sandboxed frame. */
  page: string;
  notes: ImportNote[];
}

interface Counts {
  images: number;
  tables: number;
  lists: number;
  footnotes: number;
  objects: number;
}

function countDroppedContent(doc: Document): Counts {
  return {
    images: doc.querySelectorAll('img, picture, svg, canvas, v\\:imagedata, v\\:shape').length,
    tables: doc.querySelectorAll('table').length,
    lists: doc.querySelectorAll('li').length,
    footnotes: doc.querySelectorAll('a[href^="#ftnt"], a[href^="#_ftn"], a[href^="#_edn"], [style*="mso-footnote"], [style*="mso-endnote"]').length,
    objects: doc.querySelectorAll('object, embed, iframe, video, audio').length,
  };
}

function plural(n: number, one: string, many: string): string {
  return `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
}

function notesFor(counts: Counts): ImportNote[] {
  const notes: ImportNote[] = [];
  if (counts.images) {
    notes.push({ code: 'images', message: `${plural(counts.images, 'image was', 'images were')} left out. Pictures aren’t checked, and leaving them out keeps everything on this device.` });
  }
  if (counts.objects) {
    notes.push({ code: 'objects', message: `${plural(counts.objects, 'embedded item was', 'embedded items were')} left out.` });
  }
  if (counts.tables) {
    notes.push({ code: 'tables', message: `${plural(counts.tables, 'table was', 'tables were')} turned into ordinary paragraphs, one per cell.` });
  }
  if (counts.lists) {
    notes.push({ code: 'lists', message: `${plural(counts.lists, 'list item keeps', 'list items keep')} its text, but bullets and numbering didn’t come through.` });
  }
  if (counts.footnotes) {
    notes.push({ code: 'footnotes', message: 'Footnotes or endnotes came through as ordinary text. Upload the Word file instead to keep them as notes.' });
  }
  return notes;
}

/**
 * Cleans clipboard HTML and wraps it in a page with its own security policy,
 * so even if something slipped through it couldn't load anything.
 */
export function cleanPastedHtml(html: string, win: Window & typeof globalThis = window): CleanResult {
  const parsed = new win.DOMParser().parseFromString(html, 'text/html');
  const notes = notesFor(countDroppedContent(parsed));

  // Word and LibreOffice keep their paragraph styles in <style> blocks in the
  // page head. Those are needed to see the formatting, so keep them (cleaned).
  const css = [...parsed.querySelectorAll('style')].map((style) => cleanCss(style.textContent ?? '')).join('\n');
  parsed.querySelectorAll('style').forEach((style) => style.remove());

  const purifier = DOMPurify(win);
  purifier.addHook('uponSanitizeAttribute', (_node, data) => {
    if (data.attrName === 'style') data.attrValue = cleanCss(data.attrValue);
    if (data.attrName === 'href' && !SAFE_LINK.test(data.attrValue.trim())) data.keepAttr = false;
  });
  const body = purifier.sanitize(parsed.body?.innerHTML ?? '', {
    FORBID_TAGS,
    FORBID_ATTR,
    ALLOW_DATA_ATTR: false,
    KEEP_CONTENT: true,
    ALLOW_UNKNOWN_PROTOCOLS: false,
  });
  purifier.removeAllHooks();

  const page =
    '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'">' +
    `<style>${css.replace(/<\/style/gi, '')}</style>` +
    `</head><body>${body}</body></html>`;
  return { page, notes };
}
