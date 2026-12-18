import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const fixture = (name: string): string => readFileSync(resolve(process.cwd(), 'tests/fixtures/clipboard', name), 'utf8');
