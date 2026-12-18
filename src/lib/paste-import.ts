// The paste route in the browser: clean the HTML, load it into a sealed frame,
// let the browser work out the formatting, and read it into the model in short
// slices so the screen never freezes.

import type { Manuscript } from '../engine/model';
import { detectSource, isAppleMobile } from '../engine/paste/detect';
import { cleanPastedHtml } from '../engine/paste/sanitize';
import { readRendered, type ReadProgress, type ReadResult } from '../engine/paste/read';
import { buildManuscript, fromPlainText } from '../engine/paste/assemble';

export interface ClipboardContent {
  html: string;
  text: string;
}

export class ImportCancelled extends Error {
  constructor() {
    super('The import was cancelled.');
    this.name = 'ImportCancelled';
  }
}

const SLICE_MS = 12;

const nextTask = (): Promise<void> =>
  new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = () => resolve();
    channel.port2.postMessage(null);
  });

/** Loads a page into a hidden frame that can't run scripts. */
function loadSealedFrame(page: string): Promise<HTMLIFrameElement> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-same-origin');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.title = 'Pasted text, being read';
    frame.className = 'sealed-frame';
    frame.addEventListener('load', () => resolve(frame), { once: true });
    frame.addEventListener('error', () => reject(new Error('The pasted text could not be read.')), { once: true });
    frame.srcdoc = page;
    document.body.append(frame);
  });
}

export async function importClipboard(
  content: ClipboardContent,
  onProgress: (fraction: number) => void = () => {},
  signal?: AbortSignal,
): Promise<Manuscript> {
  if (!content.html.trim()) return fromPlainText(content.text);

  const sourceApp = detectSource(content.html);
  const { page, notes } = cleanPastedHtml(content.html);
  const frame = await loadSealedFrame(page);
  try {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win || !doc.body) throw new Error('The pasted text could not be read.');
    const reader = readRendered(doc, (el) => win.getComputedStyle(el));
    let result: IteratorResult<ReadProgress, ReadResult>;
    let sliceStart = performance.now();
    for (;;) {
      if (signal?.aborted) throw new ImportCancelled();
      result = reader.next();
      if (result.done) break;
      if (performance.now() - sliceStart > SLICE_MS) {
        onProgress(result.value.done / result.value.total);
        await nextTask();
        sliceStart = performance.now();
      }
    }
    onProgress(1);
    const manuscript = buildManuscript(sourceApp, result.value, notes, {
      appleMobile: isAppleMobile(navigator.userAgent, navigator.maxTouchPoints || 0),
    });
    // If nothing visible came through the HTML, fall back to the plain text.
    if (!manuscript.paragraphs.some((p) => p.runs.length) && content.text.trim()) return fromPlainText(content.text);
    return manuscript;
  } finally {
    frame.remove();
  }
}

/** Reads the clipboard from a paste event. HTML first, plain text otherwise. */
export function fromPasteEvent(event: ClipboardEvent): ClipboardContent | null {
  const data = event.clipboardData;
  if (!data) return null;
  let html = '';
  let text = '';
  try {
    html = data.getData('text/html') || '';
  } catch {
    html = '';
  }
  try {
    text = data.getData('text/plain') || '';
  } catch {
    text = '';
  }
  return { html, text };
}

/** Reads the clipboard from a button tap. On iPhone, Safari asks first with a small Paste bubble. */
export async function fromClipboardButton(): Promise<ClipboardContent> {
  const items = await navigator.clipboard.read();
  let html = '';
  let text = '';
  for (const item of items) {
    if (!html && item.types.includes('text/html')) html = await (await item.getType('text/html')).text();
    if (!text && item.types.includes('text/plain')) text = await (await item.getType('text/plain')).text();
  }
  return { html, text };
}
