// Writes corrections into a copy of the Word file, changing only the exact
// characters being corrected, then proves that nothing else changed before the
// file is offered for download.

import type { Finding } from '../checks/types';
import { applyTextFix } from '../apply';
import type { Paragraph } from '../model';
import { paragraphText, plainRun } from '../model';
import { editPPr, type PPrChanges } from './ppr';
import type { OpenedDocx } from './read';
import { scanPart, type ScannedParagraph, type Segment } from './scan';
import { StyleSheet } from './styles';
import { encodeText, tagEnd } from './xml';
import { extract, readZip, writeZip } from './zip';

export interface HeldBack {
  finding: Finding;
  reason: string;
}

export interface WriteResult {
  bytes: Uint8Array | null;
  applied: Finding[];
  heldBack: HeldBack[];
  /** Integrity problems. Any problem blocks the download. */
  problems: string[];
}

interface LocalEdit {
  start: number;
  end: number;
  text: string;
}

interface PartPlan {
  segmentEdits: Map<Segment, LocalEdit[]>;
  removedTabs: Set<Segment>;
  pPr: Map<number, PPrChanges>;
}

const editable = (s: Segment) => s.kind === 'text' && !s.tracked && !s.field && s.elementEnd === -1;

/** Works out the per-segment edits for one text fix, or why it can't be done. */
function planText(
  sp: ScannedParagraph,
  start: number,
  end: number,
  replacement: string,
): { edits: Array<[Segment, LocalEdit]>; tabs: Segment[] } | string {
  const edits: Array<[Segment, LocalEdit]> = [];
  const tabs: Segment[] = [];
  if (start === end) {
    const before = sp.segments.find((s) => s.offset + s.text.length === start && s.text.length > 0 && editable(s));
    const at = before ?? sp.segments.find((s) => s.offset === start && editable(s));
    if (!at) return 'There’s no ordinary text here to add to.';
    const local = start - at.offset;
    edits.push([at, { start: local, end: local, text: replacement }]);
    return { edits, tabs };
  }

  const touched = sp.segments.filter((s) => s.offset < end && s.offset + s.text.length > start);
  for (const s of touched) {
    if (s.tracked) return 'It’s inside a tracked change, which is never changed automatically.';
    if (s.field) return 'It’s part of a field, such as a page number, which can’t be changed.';
    if (s.kind === 'tab') {
      if (replacement !== '' && replacement.length !== end - start) return 'It involves a tab, which can only be removed.';
      continue;
    }
    if (!editable(s)) return 'It involves something other than ordinary text.';
  }

  const portion = (s: Segment): LocalEdit => ({
    start: Math.max(0, start - s.offset),
    end: Math.min(s.text.length, end - s.offset),
    text: '',
  });

  if (replacement.length === end - start) {
    for (let i = start; i < end; i++) {
      const s = touched.find((seg) => i >= seg.offset && i < seg.offset + seg.text.length)!;
      if (s.kind === 'tab') return 'It involves a tab, which can only be removed.';
      const local = i - s.offset;
      if (s.text[local] === replacement[i - start]) continue;
      edits.push([s, { start: local, end: local + 1, text: replacement[i - start]! }]);
    }
  } else {
    touched.forEach((s, n) => {
      if (s.kind === 'tab') tabs.push(s);
      else edits.push([s, { ...portion(s), text: n === 0 ? replacement : '' }]);
    });
    if (replacement && touched[0]?.kind === 'tab') return 'It would put new characters where a tab is.';
  }
  return { edits, tabs };
}

const overlaps = (a: LocalEdit, b: LocalEdit) =>
  a.start === a.end || b.start === b.end ? a.start <= b.end && b.start <= a.end : a.start < b.end && b.start < a.end;

function applyLocal(text: string, edits: LocalEdit[]): string {
  let out = text;
  for (const e of [...edits].sort((a, b) => b.start - a.start || b.end - a.end)) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  return out;
}

function propsOf(f: Finding): PPrChanges | null {
  const fix = f.fix;
  if (!fix) return null;
  const props = fix.type === 'paragraph' ? fix.props : fix.type === 'text' ? fix.paragraph : undefined;
  if (!props) return null;
  const out: PPrChanges = {};
  if (props.align !== undefined) out.align = props.align;
  if (props.indentFirstPt !== undefined) out.indentFirstPt = props.indentFirstPt;
  if (props.spaceAfterPt !== undefined) out.spaceAfterPt = props.spaceAfterPt;
  if (props.spaceBeforePt !== undefined && props.spaceBeforePt !== null) out.spaceBeforePt = props.spaceBeforePt;
  return out;
}

/** Builds the corrected XML of one part. */
function renderPart(xml: string, prefix: string, paragraphs: ScannedParagraph[], plan: PartPlan): string {
  const cuts: Array<{ start: number; end: number; text: string }> = [];
  for (const [segment, edits] of plan.segmentEdits) {
    const newText = applyLocal(segment.text, edits);
    if (!segment.preserve && /^\s|\s$/.test(newText)) {
      // Word drops spaces at the edges of a text element unless told to keep them.
      cuts.push({ start: segment.tagEnd, end: segment.tagEnd, text: ' xml:space="preserve"' });
    }
    cuts.push({ start: segment.rawStart, end: segment.rawEnd, text: encodeText(newText) });
  }
  for (const tab of plan.removedTabs) cuts.push({ start: tab.elementStart, end: tab.elementEnd, text: '' });
  for (const [index, changes] of plan.pPr) {
    const sp = paragraphs[index]!;
    if (sp.pPr) cuts.push({ start: sp.pPr.start, end: sp.pPr.end, text: editPPr(xml.slice(sp.pPr.start, sp.pPr.end), prefix, changes) });
    else cuts.push({ start: sp.openEnd, end: sp.openEnd, text: editPPr('', prefix, changes) });
  }
  cuts.sort((a, b) => a.start - b.start || a.end - b.end);
  const out: string[] = [];
  let cursor = 0;
  for (const cut of cuts) {
    if (cut.start < cursor) throw new Error('Two corrections overlapped in the file.');
    out.push(xml.slice(cursor, cut.start), cut.text);
    cursor = cut.end;
  }
  out.push(xml.slice(cursor));
  return out.join('');
}

// ---------- Integrity checks ----------

/** Checks every tag is closed in the right order. */
export function wellFormed(xml: string): string | null {
  const stack: string[] = [];
  let pos = 0;
  for (;;) {
    const lt = xml.indexOf('<', pos);
    if (lt < 0) break;
    if (xml.startsWith('<?', lt)) { pos = xml.indexOf('?>', lt) + 2; continue; }
    if (xml.startsWith('<!--', lt)) { pos = xml.indexOf('-->', lt) + 3; continue; }
    if (xml.startsWith('<![CDATA[', lt)) { pos = xml.indexOf(']]>', lt) + 3; continue; }
    const gt = tagEnd(xml, lt);
    if (gt < 0) return 'The XML ends in the middle of a tag.';
    const body = xml.slice(lt + 1, gt);
    pos = gt + 1;
    if (body[0] === '/') {
      const name = body.slice(1).trim();
      if (stack.pop() !== name) return `A closing tag </${name}> doesn’t match.`;
    } else if (!body.endsWith('/')) stack.push(/^[^\s/>]+/.exec(body)![0]);
  }
  return stack.length ? `<${stack[stack.length - 1]}> is never closed.` : null;
}

const withoutPreserve = (tag: string) => tag.replace(/\s+xml:space\s*=\s*["']preserve["']/, '');

/** The XML with every text element's content removed, and the listed regions cut out. */
function skeleton(xml: string, paragraphs: ScannedParagraph[], cutParagraphPPr: Set<number>, removeTabs: Set<string>): string {
  const cuts: Array<{ start: number; end: number; text: string }> = [];
  paragraphs.forEach((p, i) => {
    if (cutParagraphPPr.has(i) && p.pPr) cuts.push({ start: p.pPr.start, end: p.pPr.end, text: '' });
    for (const s of p.segments) {
      if (s.kind === 'text' && s.elementEnd === -1) {
        cuts.push({ start: s.tagStart, end: s.tagEnd + 1, text: withoutPreserve(xml.slice(s.tagStart, s.tagEnd + 1)) });
        cuts.push({ start: s.rawStart, end: s.rawEnd, text: '' });
      }
      if (s.kind === 'tab' && removeTabs.has(`${i}:${s.offset}`)) cuts.push({ start: s.elementStart, end: s.elementEnd, text: '' });
    }
  });
  cuts.sort((a, b) => a.start - b.start);
  const out: string[] = [];
  let cursor = 0;
  for (const c of cuts) {
    if (c.start < cursor) continue;
    out.push(xml.slice(cursor, c.start), c.text);
    cursor = c.end;
  }
  out.push(xml.slice(cursor));
  return out.join('');
}

function toParagraph(text: string): Paragraph {
  return {
    id: 0, kind: 'paragraph', headingLevel: null, align: 'left', indentFirstPt: 0, indentLeftPt: 0,
    spaceBeforePt: 0, spaceAfterPt: 0, lineSpacing: null, runs: text ? [plainRun(text)] : [],
  };
}

/** What a paragraph's text should become with the applied text fixes. */
function expectedText(original: string, fixes: Finding[]): string {
  let p = toParagraph(original);
  const ranged = fixes
    .map((f) => f.fix)
    .filter((fix): fix is Extract<NonNullable<Finding['fix']>, { type: 'text' }> => fix?.type === 'text')
    .sort((a, b) => b.start - a.start || b.end - a.end);
  for (const fix of ranged) p = applyTextFix(p, fix.start, fix.end, fix.replacement);
  return paragraphText(p);
}

/**
 * Writes the corrections and checks the result. Corrections that can't be made
 * safely in the file are held back with a reason, never forced.
 */
export async function writeDocx(opened: OpenedDocx, corrections: Finding[], stylesXml: string | null, themeXml: string | null): Promise<WriteResult> {
  const plans = opened.parts.map<PartPlan>(() => ({ segmentEdits: new Map(), removedTabs: new Set(), pPr: new Map() }));
  const applied: Finding[] = [];
  const heldBack: HeldBack[] = [];

  for (const finding of corrections) {
    const fix = finding.fix;
    const where = opened.index[finding.paragraph];
    if (!fix || !where) {
      heldBack.push({ finding, reason: 'There’s nothing to change.' });
      continue;
    }
    const [partNo, local] = where;
    const part = opened.parts[partNo]!;
    const sp = part.scanned.paragraphs[local]!;
    const plan = plans[partNo]!;

    if (fix.type === 'format' || fix.type === 'delete-paragraph') {
      heldBack.push({ finding, reason: 'This kind of change can’t be made in a Word file yet.' });
      continue;
    }

    // Plan the whole finding first, and only commit it if every part fits.
    let textPlan: ReturnType<typeof planText> | null = null;
    if (fix.type === 'text') {
      textPlan = planText(sp, fix.start, fix.end, fix.replacement);
      if (typeof textPlan === 'string') {
        heldBack.push({ finding, reason: textPlan });
        continue;
      }
      const clash = textPlan.edits.some(([seg, e]) => (plan.segmentEdits.get(seg) ?? []).some((other) => overlaps(e, other))) ||
        textPlan.tabs.some((t) => plan.removedTabs.has(t));
      if (clash) {
        heldBack.push({ finding, reason: 'It overlaps another correction.' });
        continue;
      }
    }
    const props = propsOf(finding);
    if (props) {
      if (sp.selfClosing) {
        heldBack.push({ finding, reason: 'This paragraph can’t take formatting changes.' });
        continue;
      }
      const existing = plan.pPr.get(local);
      if (existing && Object.keys(props).some((k) => k in existing)) {
        heldBack.push({ finding, reason: 'It overlaps another correction.' });
        continue;
      }
    }

    if (textPlan && typeof textPlan !== 'string') {
      for (const [seg, e] of textPlan.edits) {
        const list = plan.segmentEdits.get(seg);
        if (list) list.push(e);
        else plan.segmentEdits.set(seg, [e]);
      }
      for (const t of textPlan.tabs) plan.removedTabs.add(t);
    }
    if (props) plan.pPr.set(local, { ...(plan.pPr.get(local) ?? {}), ...props });
    applied.push(finding);
  }

  // Build and check each changed part.
  const problems: string[] = [];
  const replacements = new Map<string, Uint8Array>();
  const styles = new StyleSheet(stylesXml, themeXml);
  const encoder = new TextEncoder();
  opened.parts.forEach((part, partNo) => {
    const plan = plans[partNo]!;
    if (!plan.segmentEdits.size && !plan.removedTabs.size && !plan.pPr.size) return;
    const label = part.part === 'body' ? 'the main text' : part.part === 'footnote' ? 'the footnotes' : 'the endnotes';
    let output: string;
    try {
      output = renderPart(part.xml, part.scanned.prefix, part.scanned.paragraphs, plan);
    } catch (error) {
      problems.push(`Writing ${label} failed: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    const malformed = wellFormed(output);
    if (malformed) {
      problems.push(`The corrected ${label} isn’t valid XML: ${malformed}`);
      return;
    }
    const rescanned = scanPart(output);
    if (rescanned.paragraphs.length !== part.scanned.paragraphs.length) {
      problems.push(`The number of paragraphs in ${label} changed.`);
      return;
    }

    // Each paragraph's text is the original plus its logged corrections, and nothing else.
    const byLocal = new Map<number, Finding[]>();
    for (const f of applied) {
      const [p, l] = opened.index[f.paragraph]!;
      if (p !== partNo) continue;
      const list = byLocal.get(l);
      if (list) list.push(f);
      else byLocal.set(l, [f]);
    }
    let mismatches = 0;
    part.scanned.paragraphs.forEach((sp, l) => {
      const expected = byLocal.has(l) ? expectedText(sp.text, byLocal.get(l)!) : sp.text;
      if (rescanned.paragraphs[l]!.text !== expected) mismatches++;
    });
    if (mismatches) problems.push(`${mismatches} paragraph(s) in ${label} don’t match the original plus the logged corrections.`);

    // With all text blanked out, the files match apart from the logged paragraph changes.
    const changedPPr = new Set(plan.pPr.keys());
    const removed = new Set([...plan.removedTabs].map((t) => {
      const l = part.scanned.paragraphs.findIndex((p) => p.segments.includes(t));
      return `${l}:${t.offset}`;
    }));
    if (skeleton(part.xml, part.scanned.paragraphs, changedPPr, removed) !== skeleton(output, rescanned.paragraphs, changedPPr, new Set())) {
      problems.push(`Something other than the logged corrections changed in ${label}.`);
    }

    // Paragraph formatting came out exactly as intended.
    for (const [l, changes] of plan.pPr) {
      const sp = rescanned.paragraphs[l]!;
      const format = styles.paragraphFormat(sp.pPr ? output.slice(sp.pPr.start, sp.pPr.end) : '');
      const wrong =
        (changes.align !== undefined && format.align !== changes.align) ||
        (changes.indentFirstPt !== undefined && Math.abs(format.indentFirstPt - changes.indentFirstPt) > 0.05) ||
        (changes.spaceAfterPt !== undefined && Math.abs(format.spaceAfterPt - changes.spaceAfterPt) > 0.05) ||
        (changes.spaceBeforePt !== undefined && Math.abs(format.spaceBeforePt - changes.spaceBeforePt) > 0.05);
      if (wrong) problems.push(`A paragraph’s formatting in ${label} didn’t come out as intended.`);
    }
    replacements.set(part.path, encoder.encode(output));
  });

  if (problems.length) return { bytes: null, applied, heldBack, problems };

  const bytes = await writeZip(opened.zip, replacements);
  // The new file reopens, and every part passes its checksum.
  try {
    const reopened = readZip(bytes);
    if (reopened.entries.length !== opened.zip.entries.length) problems.push('The corrected file has a different number of parts.');
    for (const entry of reopened.entries) {
      const data = await extract(reopened, entry);
      const replaced = replacements.get(entry.name);
      if (replaced && (replaced.length !== data.length || replaced.some((b, i) => b !== data[i]))) {
        problems.push(`${entry.name} didn’t save correctly.`);
      }
    }
  } catch (error) {
    problems.push(`The corrected file couldn’t be reopened: ${error instanceof Error ? error.message : String(error)}`);
  }
  return problems.length ? { bytes: null, applied, heldBack, problems } : { bytes, applied, heldBack, problems };
}

/** "Chapter 5.docx" → "Chapter 5_Corrected.docx" */
export function correctedName(fileName: string): string {
  const base = fileName.replace(/\.docx$/i, '') || 'Manuscript';
  return `${base}_Corrected.docx`;
}
