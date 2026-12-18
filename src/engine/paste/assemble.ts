// Puts an imported paste together: the paragraphs, what can be trusted, and
// notes on anything that didn't come through.

import { plainRun, type ImportNote, type Manuscript, type Paragraph, type SourceApp } from '../model';
import { reliabilityFor, type ReliabilityHints } from './detect';
import type { ReadResult } from './read';

export function fromPlainText(text: string): Manuscript {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
  const paragraphs: Paragraph[] = lines.map((line, id) => ({
    id,
    kind: 'paragraph',
    headingLevel: null,
    align: 'left',
    indentFirstPt: 0,
    indentLeftPt: 0,
    spaceBeforePt: null,
    spaceAfterPt: 0,
    lineSpacing: null,
    runs: line ? [plainRun(line)] : [],
  }));
  return {
    source: 'paste',
    sourceApp: 'plain-text',
    paragraphs,
    reliable: reliabilityFor('plain-text', { appleMobile: false, sawPostScriptFonts: false }),
    notes: [
      {
        code: 'plain-text',
        message: 'Only plain text arrived, with no formatting. Punctuation and spacing can still be checked, but indents, fonts and alignment can’t. Copying from the app again, or uploading the Word file, usually keeps the formatting.',
      },
    ],
  };
}

export function buildManuscript(
  sourceApp: SourceApp,
  read: ReadResult,
  cleanNotes: ImportNote[],
  hints: Omit<ReliabilityHints, 'sawPostScriptFonts'>,
): Manuscript {
  const reliable = reliabilityFor(sourceApp, { ...hints, sawPostScriptFonts: read.sawPostScriptFonts });
  const paragraphs = reliable.spaceBefore
    ? read.paragraphs
    : read.paragraphs.map((p) => ({ ...p, spaceBeforePt: null }));

  const notes = [...cleanNotes];
  if (!reliable.fontSize) {
    notes.push({
      code: 'font-size-unreliable',
      message: 'Font sizes can’t be trusted when pasting on an iPhone or iPad (12 point text arrives much larger), so the font size check will be switched off, and copying out leaves sizes for your writing app to decide. Word files keep the real sizes, once the app can open them.',
    });
  }
  if (!reliable.spaceBefore) {
    notes.push({
      code: 'space-before-lost',
      message: 'Space before paragraphs is lost when pasting on an iPhone or iPad. Only space after will be compared.',
    });
  }
  if (!paragraphs.some((p) => p.runs.length)) {
    notes.push({ code: 'empty', message: 'No text came through.' });
  }

  return { source: 'paste', sourceApp, paragraphs, reliable, notes };
}
