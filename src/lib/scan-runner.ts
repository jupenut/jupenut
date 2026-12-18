// Talks to the background worker. Each job gets a fresh worker, so cancelling
// just stops it: nothing is lost, because the original is never changed.

import type { Manuscript } from '../engine/model';
import type { Preferences } from '../engine/prefs';
import type { ScanResult } from '../engine/scan';
import type { Finding } from '../engine/checks/types';
import type { ScanMessage, WorkerRequest } from '../engine/scan.worker';
import type { SavedWordFile } from '../engine/docx';

/** A Word file the author opened, kept exactly as it was. */
export interface WordFile {
  bytes: ArrayBuffer;
  name: string;
}

export class ScanCancelled extends Error {
  constructor() {
    super('The check was stopped.');
    this.name = 'ScanCancelled';
  }
}

function job<T>(request: WorkerRequest, pick: (m: ScanMessage) => T | undefined, onProgress?: (f: number) => void, signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../engine/scan.worker.ts', import.meta.url), { type: 'module' });
    const finish = () => {
      worker.terminate();
      signal?.removeEventListener('abort', onAbort);
    };
    const onAbort = () => {
      finish();
      reject(new ScanCancelled());
    };
    signal?.addEventListener('abort', onAbort);
    worker.onmessage = ({ data }: MessageEvent<ScanMessage>) => {
      if (data.type === 'progress') {
        onProgress?.(data.fraction);
        return;
      }
      if (data.type === 'error') {
        finish();
        reject(new Error(data.message));
        return;
      }
      const value = pick(data);
      if (value !== undefined) {
        finish();
        resolve(value);
      }
    };
    worker.onerror = (event) => {
      finish();
      reject(new Error(event.message || 'The background task couldn’t run.'));
    };
    worker.postMessage(request);
  });
}

/** Runs the checks. With `save`, the worker also saves the results for picking up later. */
export function runScan(manuscript: Manuscript, prefs: Preferences, onProgress: (fraction: number) => void, signal: AbortSignal, save = true): Promise<ScanResult> {
  return job({ type: 'scan', manuscript, prefs, save }, (m) => (m.type === 'done' ? m.result : undefined), onProgress, signal);
}

/** Opens a Word file in the background. The bytes are copied, so the caller keeps the original. */
export function openWordFile(bytes: ArrayBuffer, name: string, save = true): Promise<Manuscript> {
  return job({ type: 'open-docx', bytes: bytes.slice(0), name, save }, (m) => (m.type === 'opened' ? m.manuscript : undefined));
}

export function saveCorrectedWordFile(bytes: ArrayBuffer, name: string, corrections: Finding[]): Promise<SavedWordFile> {
  return job({ type: 'save-docx', bytes: bytes.slice(0), name, corrections }, (m) => (m.type === 'saved' ? m.result : undefined));
}

/** Builds the clipboard HTML and plain text in the background, so long texts never stall the screen. */
export function prepareCopy(manuscript: Manuscript): Promise<{ html: string; text: string }> {
  return job({ type: 'copy', manuscript }, (m) => (m.type === 'copied' ? { html: m.html, text: m.text } : undefined));
}
