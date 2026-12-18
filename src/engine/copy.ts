// Builds what goes on the clipboard when copying text back out: HTML with
// inline styles that Word, Google Docs and Pages all read, plus a plain-text
// copy for apps that don't take formatting.

import { paragraphText, type Manuscript, type Paragraph, type Run } from './model';

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pt = (value: number): string => `${Math.round(value * 10) / 10}pt`;

function cssFont(family: string): string {
  return `'${family.replace(/[\\']/g, '')}'`;
}

function paragraphStyle(p: Paragraph): string {
  const parts = [
    `margin-top:${pt(p.spaceBeforePt ?? 0)}`,
    `margin-bottom:${pt(p.spaceAfterPt)}`,
    `margin-left:${pt(p.indentLeftPt)}`,
    `margin-right:0pt`,
    `text-indent:${pt(p.indentFirstPt)}`,
    `text-align:${p.align}`,
    // Without this, a phone in dark mode can copy the text as white.
    'color:#000000',
  ];
  if (p.lineSpacing) parts.push(`line-height:${p.lineSpacing}`);
  return parts.join(';');
}

function runHtml(run: Run, includeSize: boolean): string {
  let html = escapeHtml(run.text).replace(/\n/g, '<br>');
  const styles: string[] = [];
  if (run.font) styles.push(`font-family:${cssFont(run.font)}`);
  if (includeSize && run.sizePt) styles.push(`font-size:${pt(run.sizePt)}`);
  if (run.italic) styles.push('font-style:italic');
  if (run.bold) styles.push('font-weight:700');
  const decorations = [run.underline && 'underline', run.strike && 'line-through'].filter(Boolean);
  if (decorations.length) styles.push(`text-decoration:${decorations.join(' ')}`);
  if (styles.length) html = `<span style="${styles.join(';')}">${html}</span>`;
  // Plain tags as well as styles, for apps that read one but not the other.
  if (run.italic) html = `<em>${html}</em>`;
  if (run.bold) html = `<strong>${html}</strong>`;
  if (run.underline) html = `<u>${html}</u>`;
  if (run.strike) html = `<s>${html}</s>`;
  if (run.position === 'super') html = `<sup>${html}</sup>`;
  if (run.position === 'sub') html = `<sub>${html}</sub>`;
  if (run.link) html = `<a href="${escapeHtml(run.link)}">${html}</a>`;
  return html;
}

export function paragraphHtml(p: Paragraph, includeSize: boolean): string {
  if (p.kind === 'rule') return '<hr>';
  // Paragraphs are written as <div> blocks: the Google Docs app on iPhone drops
  // blank lines written as <p><br></p>, but keeps <div><br></div> (tested on
  // an iPhone in December 2026). This adds no characters to the text.
  const tag = p.kind === 'heading' && p.headingLevel ? `h${p.headingLevel}` : 'div';
  const content = p.runs.length ? p.runs.map((run) => runHtml(run, includeSize)).join('') : '<br>';
  return `<${tag} style="${paragraphStyle(p)}">${content}</${tag}>`;
}

/**
 * HTML for the clipboard. Font sizes are left out when the source's sizes
 * can't be trusted, so the receiving app uses its own instead of a wrong one.
 */
export function toHtml(manuscript: Manuscript): string {
  const includeSize = manuscript.reliable.fontSize;
  // Bare paragraphs, with no wrapper around them.
  return manuscript.paragraphs.map((p) => paragraphHtml(p, includeSize)).join('');
}

export function toPlainText(manuscript: Manuscript): string {
  return manuscript.paragraphs.map((p) => (p.kind === 'rule' ? '' : paragraphText(p))).join('\n');
}

/** A complete web page, for saving when the clipboard refuses formatted text. */
export function toWebPage(manuscript: Manuscript, title: string): string {
  return (
    '<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8">' +
    `<title>${escapeHtml(title)}</title></head><body>${toHtml(manuscript)}</body></html>`
  );
}
