// Background worker for the DOCX round trip. Heavy work happens here so the
// page stays responsive.

import { roundTrip } from '../lib/pipeline.js';
import { generateManuscript } from '../lib/generate.js';
import { ZipError } from '../lib/zip.js';

// Privacy lock: this worker never needs the network, so its network tools are removed.
for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) {
  try {
    Object.defineProperty(self, name, { value: undefined, writable: false, configurable: false });
  } catch {
    // Already locked down by the browser.
  }
}

self.onmessage = async ({ data }) => {
  try {
    if (data.command === 'generate') {
      const started = performance.now();
      const { bytes, words, chapters } = await generateManuscript({ words: data.words, heavy: data.heavy });
      self.postMessage(
        { ok: true, command: 'generate', bytes, words, chapters, ms: Math.round(performance.now() - started) },
        [bytes.buffer],
      );
    } else if (data.command === 'run') {
      const started = performance.now();
      const { output, report } = await roundTrip(new Uint8Array(data.bytes), { name: data.name });
      report.totalMs = Math.round(performance.now() - started);
      self.postMessage({ ok: true, command: 'run', output, report }, [output.buffer]);
    }
  } catch (error) {
    const message = error instanceof ZipError ? error.message : `Something went wrong: ${error && error.message ? error.message : error}`;
    self.postMessage({ ok: false, command: data.command, error: message });
  }
};
