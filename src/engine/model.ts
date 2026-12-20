// The manuscript model. Pasted text and (from Stage 3) Word files both become
// this, so every check works the same way on either.

export type Alignment = 'left' | 'center' | 'right' | 'justify';

/** A stretch of text with one set of formatting. */
export interface Run {
  /** The text. A line break inside a paragraph is a single '\n'. */
  text: string;
  italic: boolean;
  bold: boolean;
  underline: boolean;
  strike: boolean;
  /** 'super' or 'sub' for raised or lowered text, such as footnote marks. */
  position: 'normal' | 'super' | 'sub';
  /** Font family as an author would name it, such as "Times New Roman". */
  font: string;
  /** Size in points, or null when it isn't known. */
  sizePt: number | null;
  /** Link address, if the text is a link. */
  link: string | null;
  /** Can't be changed in the file: tracked changes, page-number fields and the like. */
  locked?: boolean;
  /** Inside a tracked insertion or deletion. */
  tracked?: boolean;
}

export type ParagraphKind =
  /** Ordinary paragraph (heading, body or scene break is decided in Stage 2). */
  | 'paragraph'
  /** Marked up as a heading by the source app. */
  | 'heading'
  /** A bulleted or numbered list item. */
  | 'list-item'
  /** A horizontal line, often used as a scene break. */
  | 'rule';

export interface Paragraph {
  id: number;
  kind: ParagraphKind;
  /** 1 to 6 for headings, otherwise null. */
  headingLevel: number | null;
  align: Alignment;
  /** First-line indent in points (negative for a hanging indent). */
  indentFirstPt: number;
  /** Indent of the whole paragraph from the left, in points. */
  indentLeftPt: number;
  /** Space before in points, or null when the source loses it. */
  spaceBeforePt: number | null;
  spaceAfterPt: number;
  /** Line spacing as a multiple of the font size (1 = single), or null. */
  lineSpacing: number | null;
  /** Starts on a new page. */
  pageBreakBefore?: boolean;
  /** Where it lives in a Word file. Missing means the main text. */
  part?: 'body' | 'table' | 'footnote' | 'endnote';
  /** For footnotes and endnotes, their number in reading order. */
  noteNumber?: number;
  /** Holds a Word section break, so it must never be removed. */
  sectionBreak?: boolean;
  /** Word files: tracked changes and comments still in this paragraph. */
  tracked?: number;
  comments?: number;
  runs: Run[];
}

export type SourceApp = 'google-docs' | 'word' | 'libreoffice' | 'apple-converted' | 'plain-text' | 'unknown';

/** Something that didn't come through, or that the author should know. */
export interface ImportNote {
  code: string;
  message: string;
}

export interface Manuscript {
  source: 'paste' | 'docx';
  /** For Word files, the name it was opened with. */
  fileName?: string;
  sourceApp: SourceApp;
  paragraphs: Paragraph[];
  /** Which measurements can be trusted for this source. */
  reliable: {
    fontSize: boolean;
    spaceBefore: boolean;
  };
  notes: ImportNote[];
  /** Word files: the page layout, for the submission layout check. */
  page?: PageLayout;
}

export interface PageLayout {
  /** Margins in points, or null when the file doesn't say. */
  margins: { top: number; bottom: number; left: number; right: number } | null;
  /** A page number field in a header or footer. */
  pageNumbers: boolean;
}

export function paragraphText(paragraph: Paragraph): string {
  let text = '';
  for (const run of paragraph.runs) text += run.text;
  return text;
}

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;

export function wordCount(manuscript: Manuscript): number {
  let count = 0;
  for (const paragraph of manuscript.paragraphs) {
    WORD.lastIndex = 0;
    const text = paragraphText(paragraph);
    while (WORD.exec(text)) count++;
  }
  return count;
}

export function sameFormatting(a: Run, b: Run): boolean {
  return (
    a.italic === b.italic &&
    a.bold === b.bold &&
    a.underline === b.underline &&
    a.strike === b.strike &&
    a.position === b.position &&
    a.font === b.font &&
    a.sizePt === b.sizePt &&
    a.link === b.link &&
    Boolean(a.locked) === Boolean(b.locked) &&
    Boolean(a.tracked) === Boolean(b.tracked)
  );
}

/** Joins neighbouring runs that share formatting and drops empty ones. */
export function mergeRuns(runs: Run[]): Run[] {
  const merged: Run[] = [];
  for (const run of runs) {
    if (!run.text) continue;
    const last = merged[merged.length - 1];
    if (last && sameFormatting(last, run)) last.text += run.text;
    else merged.push({ ...run });
  }
  return merged;
}

export function plainRun(text: string, font = '', sizePt: number | null = null): Run {
  return { text, italic: false, bold: false, underline: false, strike: false, position: 'normal', font, sizePt, link: null };
}
