// The background worker that runs the checks, so the screen stays responsive.
// It never needs the network, so its network tools are removed first.

import { scanManuscript } from './scan';
import type { Manuscript } from './model';
import type { Preferences } from './prefs';

for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts']) {
  try {
    Object.defineProperty(self, name, { value: undefined, writable: false, configurable: false });
  } catch {
    // Already locked down by the browser.
  }
}

export interface ScanRequest {
  manuscript: Manuscript;
  prefs: Preferences;
}

export type ScanMessage =
  | { type: 'progress'; fraction: number }
  | { type: 'done'; result: ReturnType<typeof scanManuscript> }
  | { type: 'error'; message: string }
  | { type: 'network-check'; blocked: boolean };

const post = (message: ScanMessage) => (self as unknown as Worker).postMessage(message);

self.onmessage = ({ data }: MessageEvent<ScanRequest | { type: 'network-check' }>) => {
  if ('type' in data && data.type === 'network-check') {
    post({ type: 'network-check', blocked: typeof (self as { fetch?: unknown }).fetch !== 'function' });
    return;
  }
  try {
    const { manuscript, prefs } = data as ScanRequest;
    let last = 0;
    const result = scanManuscript(manuscript, prefs, (fraction) => {
      if (fraction - last >= 0.05 || fraction === 1) {
        last = fraction;
        post({ type: 'progress', fraction });
      }
    });
    post({ type: 'done', result });
  } catch (error) {
    post({ type: 'error', message: error instanceof Error ? error.message : String(error) });
  }
};
