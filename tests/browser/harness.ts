// Exposes the real paste importer to the browser tests.
import { importClipboard } from '../../src/lib/paste-import';
import { toHtml } from '../../src/engine/copy';

declare global {
  interface Window {
    runImport: (html: string, text: string) => Promise<unknown>;
    runCopyHtml: (html: string, text: string) => Promise<string>;
    harnessReady: boolean;
  }
}

window.runImport = async (html, text) => JSON.parse(JSON.stringify(await importClipboard({ html, text })));
window.runCopyHtml = async (html, text) => toHtml(await importClipboard({ html, text }));
window.harnessReady = true;

// Asks a real scan worker whether its network tools are gone.
declare global {
  interface Window {
    workerNetworkBlocked: () => Promise<boolean>;
  }
}
window.workerNetworkBlocked = () =>
  new Promise((resolve) => {
    const worker = new Worker(new URL('../../src/engine/scan.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (data.type === 'network-check') {
        worker.terminate();
        resolve(data.blocked);
      }
    };
    worker.postMessage({ type: 'network-check' });
  });
