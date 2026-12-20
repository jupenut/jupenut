// Reports of a check: a CSV file (opens in Excel, Numbers and Google Sheets)
// and a readable web page. Each row has a short excerpt for context, never
// the whole manuscript.

import type { Label } from './checks/types';
import { paragraphText, type Manuscript } from './model';
import { CHECKS } from './prefs';
import { describeLocation, locate, snippet, visible } from './present';
import { replacementOf, type Entry, type Session, type Status } from './session';

const STATUS_NAMES: Record<Status, string> = {
  pending: 'Not reviewed',
  auto: 'Corrected automatically',
  accepted: 'Accepted',
  ignored: 'Ignored',
  undone: 'Undone',
  covered: 'Covered by another correction',
};

interface Row {
  check: string;
  location: string;
  status: string;
  original: string;
  correction: string;
  excerpt: string;
  reason: string;
}

function rows(original: Manuscript, labels: Label[], session: Session): Row[] {
  const texts = original.paragraphs.map(paragraphText);
  const locations = locate(labels, texts, original.paragraphs);
  return session.entries.map((e: Entry) => {
    const s = snippet(texts[e.finding.paragraph] ?? '', e.finding, 30);
    return {
      check: CHECKS.find((c) => c.id === e.finding.check)?.name ?? e.finding.check,
      location: describeLocation(locations[e.finding.paragraph]),
      status: STATUS_NAMES[e.status],
      original: visible(e.original),
      correction: e.finding.fix ? visible(replacementOf(e)) : '',
      excerpt: `${s.before}${s.original}${s.after}`.replace(/\s+/g, ' ').trim(),
      reason: e.finding.message,
    };
  });
}

/** One CSV field: quoted, with quotes doubled, and guarded against spreadsheet formulas. */
function field(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function reportCsv(original: Manuscript, labels: Label[], session: Session): string {
  const header = ['Check', 'Where', 'What happened', 'Original', 'Correction', 'Excerpt', 'Why'];
  const lines = [header.map(field).join(',')];
  for (const r of rows(original, labels, session)) {
    lines.push([r.check, r.location, r.status, r.original, r.correction, r.excerpt, r.reason].map(field).join(','));
  }
  // A byte-order mark so Excel reads curly quotes and dashes correctly.
  return `\ufeff${lines.join('\r\n')}\r\n`;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function reportPage(original: Manuscript, labels: Label[], session: Session, title: string, when = new Date()): string {
  const all = rows(original, labels, session);
  const tally = new Map<string, number>();
  for (const r of all) tally.set(r.status, (tally.get(r.status) ?? 0) + 1);
  const summary = [...tally].map(([s, n]) => `<li>${esc(s)}: ${n.toLocaleString('en-GB')}</li>`).join('');
  const body = all
    .map((r) => `<tr><td>${esc(r.check)}</td><td>${esc(r.location)}</td><td>${esc(r.status)}</td><td class="t">${esc(r.original)}</td><td class="t">${esc(r.correction)}</td><td class="t">${esc(r.excerpt)}</td><td>${esc(r.reason)}</td></tr>`)
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
body{font:15px/1.5 -apple-system,system-ui,sans-serif;margin:24px;color:#1d2321}
h1{font-size:22px} table{border-collapse:collapse;width:100%} th,td{border:1px solid #ddd;padding:6px 8px;vertical-align:top;text-align:left}
th{background:#f3f1ec} .t{font-family:'Times New Roman',Times,serif;font-size:16px} .note{color:#5d6662}
</style></head><body>
<h1>${esc(title)}</h1>
<p class="note">Made ${esc(when.toLocaleString('en-GB'))}. In the text columns, · is a space, ° a non-breaking space, → a tab and ↵ a line break.</p>
<ul>${summary}</ul>
<table><thead><tr><th>Check</th><th>Where</th><th>What happened</th><th>Original</th><th>Correction</th><th>Excerpt</th><th>Why</th></tr></thead>
<tbody>
${body}
</tbody></table>
</body></html>
`;
}

export function reportName(base: string, extension: 'csv' | 'html', when = new Date()): string {
  const stem = base.replace(/\.docx$/i, '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'Manuscript';
  // Hyphens rather than spaces, so every browser keeps the name as written.
  return `${stem.replace(/\s+/g, '-')}-changes-${when.toISOString().slice(0, 10)}.${extension}`;
}
