// The shapes shared by every check.

import type { Alignment, Manuscript, Paragraph } from '../model';
import type { Preferences } from '../prefs';

/** How sure a check is. Only 'certain' findings are ever corrected automatically. */
export type Confidence = 'certain' | 'probable' | 'uncertain';

/** What a paragraph is, worked out before the checks run. */
export type Label =
  | 'front-matter'
  | 'chapter-heading'
  | 'scene-break'
  | 'chapter-opening'
  | 'scene-opening'
  | 'body'
  | 'blank'
  /** Footnotes, endnotes and table cells: text is checked, layout isn't. */
  | 'note';

export type ParagraphProps = Partial<Pick<Paragraph, 'align' | 'indentFirstPt' | 'spaceAfterPt' | 'spaceBeforePt'>>;

/** A proposed change. Every change is recorded against the original text. */
export type Fix =
  /** Replace characters start..end of the paragraph's text, optionally changing paragraph formatting too. */
  | { type: 'text'; start: number; end: number; replacement: string; paragraph?: ParagraphProps }
  /** Change paragraph formatting. */
  | { type: 'paragraph'; props: ParagraphProps }
  /** Change the font or size of characters start..end. */
  | { type: 'format'; start: number; end: number; font?: string; sizePt?: number }
  /** Remove the whole paragraph (only ever for blank ones). */
  | { type: 'delete-paragraph' };

export interface Finding {
  /** Unique within a scan, such as "double-spaces:12:40". */
  id: string;
  check: string;
  paragraph: number;
  /** The stretch of text the finding is about (0..0 for whole-paragraph findings). */
  start: number;
  end: number;
  confidence: Confidence;
  /** Plain English, shown to the author. */
  message: string;
  /** The suggested correction, or null when the author must decide. */
  fix: Fix | null;
}

/** Manuscript-wide patterns, gathered cheaply before the checks run. */
export interface Patterns {
  bodyIndentPt: number | null;
  bodySpaceAfterPt: number | null;
  bodySpaceBeforePt: number | null;
  bodyAlign: Alignment | null;
  bodyFont: string | null;
  bodySizePt: number | null;
  /** True when most paragraphs are separated by blank lines rather than indents. */
  blankLineSeparated: boolean;
  /** The scene-break text most used in this manuscript, or null. */
  sceneBreakMarker: string | null;
}

export interface ScanContext {
  manuscript: Manuscript;
  prefs: Preferences;
  labels: Label[];
  texts: string[];
  patterns: Patterns;
}

export interface Check {
  id: string;
  /** Finds problems. Runs once over the whole manuscript. */
  run(ctx: ScanContext): Finding[];
}

export const findingId = (check: string, paragraph: number, start: number, end: number): string =>
  `${check}:${paragraph}:${start}:${end}`;
