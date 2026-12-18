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
