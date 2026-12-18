// Works out which app the pasted text came from, and what that means for how
// far its measurements can be trusted.

import type { Manuscript, SourceApp } from '../model';

export function detectSource(html: string): SourceApp {
  if (!html.trim()) return 'plain-text';
  const head = html.slice(0, 20000);
  if (/id=["']?docs-internal-guid-/i.test(head)) return 'google-docs';
  // iPhone and iPad apps hand Safari rich text that the system converts to
  // HTML. The converter signs its work.
  if (/<meta[^>]+content=["']?Cocoa HTML Writer/i.test(head)) return 'apple-converted';
  if (/urn:schemas-microsoft-com:office|class=["']?Mso|mso-[a-z-]+:/i.test(head)) return 'word';
  if (/<meta[^>]+content=["']?(?:LibreOffice|OpenOffice)/i.test(head)) return 'libreoffice';
  return 'unknown';
}

export interface ReliabilityHints {
  /** The paste happened on an iPhone or iPad. */
  appleMobile: boolean;
  /** Some fonts arrived as PostScript names, a sign of the iPhone converter. */
  sawPostScriptFonts: boolean;
}

/**
 * Text pasted on an iPhone or iPad arrives with font sizes scaled up (Stage 0
 * read 12 pt as about 18.8 pt; copying it back gave 24 pt) and without space
 * before paragraphs. Safari converts the app's clipboard first and can strip
 * the markers that say which app it came from, so this applies to every
 * formatted paste on those devices, not just ones recognised as Google Docs.
 * The checks that depend on these measurements switch off and say why, and
 * copying out leaves font sizes out.
 */
export function reliabilityFor(source: SourceApp, hints: ReliabilityHints): Manuscript['reliable'] {
  if (source === 'plain-text') return { fontSize: false, spaceBefore: false };
  if (hints.appleMobile || source === 'apple-converted' || hints.sawPostScriptFonts) return { fontSize: false, spaceBefore: false };
  return { fontSize: true, spaceBefore: true };
}

export function isAppleMobile(userAgent: string, maxTouchPoints: number): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  // iPads ask for desktop pages and report themselves as a Mac with a touch screen.
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

const SOURCE_NAMES: Record<SourceApp, string> = {
  'google-docs': 'Google Docs',
  word: 'Microsoft Word',
  libreoffice: 'LibreOffice',
  'apple-converted': 'an iPhone or iPad app',
  'plain-text': 'plain text',
  unknown: 'another app',
};

export function sourceName(source: SourceApp): string {
  return SOURCE_NAMES[source];
}
