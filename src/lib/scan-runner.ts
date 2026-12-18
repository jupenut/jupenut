// Runs a scan in the background worker. Cancelling stops the worker outright:
// nothing is lost, because the original text was never changed.

import type { Manuscript } from '../engine/model';
import type { Preferences } from '../engine/prefs';
import type { ScanResult } from '../engine/scan';
import type { ScanMessage } from '../engine/scan.worker';

export class ScanCancelled extends Error {
  constructor() {
    super('The check was stopped.');
    this.name = 'ScanCancelled';
  }
}

export function runScan(manuscript: Manuscript, prefs: Preferences, onProgress: (fraction: number) => void, signal: AbortSignal): Promise<ScanResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../engine/scan.worker.ts', import.meta.url), { type: 'module' });
    const finish = () => {
      worker.terminate();
      signal.removeEventListener('abort', onAbort);
    };
    const onAbort = () => {
      finish();
      reject(new ScanCancelled());
    };
    signal.addEventListener('abort', onAbort);
    worker.onmessage = ({ data }: MessageEvent<ScanMessage>) => {
      if (data.type === 'progress') onProgress(data.fraction);
      else if (data.type === 'done') {
        finish();
        resolve(data.result);
      } else if (data.type === 'error') {
        finish();
        reject(new Error(data.message));
      }
    };
    worker.onerror = (event) => {
      finish();
      reject(new Error(event.message || 'The check couldn’t run.'));
    };
    worker.postMessage({ manuscript, prefs });
  });
}
