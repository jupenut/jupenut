// The Word-file route as the worker uses it: open into the model, and save
// corrections into a copy. The original bytes are never changed.

import type { Finding } from '../checks/types';
import type { Manuscript } from '../model';
import { openDocx, type OpenedDocx } from './read';
import { correctedName, writeDocx, type WriteResult } from './write';
import { extract } from './zip';

export { DocxError } from './read';
export { correctedName } from './write';

async function part(opened: OpenedDocx, path: string): Promise<string | null> {
  const entry = opened.zip.entries.find((e) => e.name === path);
  return entry ? new TextDecoder().decode(await extract(opened.zip, entry)) : null;
}

export async function readWordFile(bytes: Uint8Array, name: string): Promise<Manuscript> {
  return (await openDocx(bytes, name)).manuscript;
}

export interface SavedWordFile extends WriteResult {
  name: string;
}

export async function saveWordFile(bytes: Uint8Array, name: string, corrections: Finding[]): Promise<SavedWordFile> {
  const opened = await openDocx(bytes, name);
  const result = await writeDocx(opened, corrections, await part(opened, 'word/styles.xml'), await part(opened, 'word/theme/theme1.xml'));
  return { ...result, name: correctedName(name) };
}
