// The background worker: it opens Word files, runs the checks and saves
// corrected Word files, so the screen stays responsive. It never needs the
// network, so its network tools are removed first.

import { scanManuscript } from './scan';
import type { Manuscript } from './model';
import type { Preferences } from './prefs';
import type { Finding } from './checks/types';
import { readWordFile, saveWordFile, DocxError } from './docx';
import { toHtml, toPlainText } from './copy';
import { createSession } from './session';
import { wordCount } from './model';
import { saveManuscript, saveScan } from '../lib/recovery';

for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts']) {
  try {
    Object.defineProperty(self, name, { value: undefined, writable: false, configurable: false });
  } catch {
    // Already locked down by the browser.
  }
}

export type WorkerRequest =
  | { type: 'scan'; manuscript: Manuscript; prefs: Preferences; save?: boolean }
  | { type: 'open-docx'; bytes: ArrayBuffer; name: string; save?: boolean }
  | { type: 'save-docx'; bytes: ArrayBuffer; name: string; corrections: Finding[] }
  | { type: 'copy'; manuscript: Manuscript }
  | { type: 'network-check' };

export type ScanMessage =
  | { type: 'progress'; fraction: number }
  | { type: 'done'; result: ReturnType<typeof scanManuscript> }
  | { type: 'opened'; manuscript: Manuscript }
  | { type: 'saved'; result: Awaited<ReturnType<typeof saveWordFile>> }
  | { type: 'copied'; html: string; text: string }
  | { type: 'error'; message: string }
  | { type: 'network-check'; blocked: boolean };

const post = (message: ScanMessage, transfer: Transferable[] = []) => (self as unknown as Worker).postMessage(message, transfer);

self.onmessage = async ({ data }: MessageEvent<WorkerRequest | { manuscript: Manuscript; prefs: Preferences }>) => {
  const request: WorkerRequest = 'type' in data ? data : { type: 'scan', ...data };
  try {
    switch (request.type) {
      case 'network-check':
        post({ type: 'network-check', blocked: typeof (self as { fetch?: unknown }).fetch !== 'function' });
        return;
      case 'copy':
        post({ type: 'copied', html: toHtml(request.manuscript), text: toPlainText(request.manuscript) });
        return;
      case 'open-docx': {
        const manuscript = await readWordFile(new Uint8Array(request.bytes), request.name);
        // Saved for picking up later from here, so the screen never pays for copying it.
        if (request.save) await saveManuscript(manuscript, { bytes: request.bytes, name: request.name }, wordCount(manuscript)).catch(() => {});
        post({ type: 'opened', manuscript });
        return;
      }
      case 'save-docx': {
        const result = await saveWordFile(new Uint8Array(request.bytes), request.name, request.corrections);
        post({ type: 'saved', result }, result.bytes ? [result.bytes.buffer] : []);
        return;
      }
      case 'scan': {
        let last = 0;
        const result = scanManuscript(request.manuscript, request.prefs, (fraction) => {
          if (fraction - last >= 0.05 || fraction === 1) {
            last = fraction;
            post({ type: 'progress', fraction });
          }
        });
        if (request.save) await saveScan(result, createSession(request.manuscript, result)).catch(() => {});
        post({ type: 'done', result });
        return;
      }
    }
  } catch (error) {
    const message = error instanceof DocxError ? error.message : error instanceof Error ? error.message : String(error);
    post({ type: 'error', message });
  }
};
