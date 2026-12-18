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
  if (!reliable.fontSize || !reliable.spaceBefore) {
    notes.push({
      code: 'iphone-paste',
      message: 'Text pasted on an iPhone or iPad doesn’t bring its font sizes or the space above paragraphs accurately, so those two aren’t checked, and the text is shown at a standard size. To check them as well, open the Word file instead.',
    });
  }
  if (!paragraphs.some((p) => p.runs.length)) {
    notes.push({ code: 'empty', message: 'No text came through.' });
  }

  return { source: 'paste', sourceApp, paragraphs, reliable, notes };
}
