import { ALL_CHECKS } from '../../src/engine/checks';
import { applyCorrections } from '../../src/engine/apply';
import { labelParagraphs } from '../../src/engine/label';
import { gatherPatterns } from '../../src/engine/patterns';
import { paragraphText, plainRun, type Manuscript, type Paragraph, type Run } from '../../src/engine/model';
import { defaultPreferences, type Preferences } from '../../src/engine/prefs';
import type { Finding, ScanContext } from '../../src/engine/checks/types';

export type ParagraphSpec = string | (Partial<Omit<Paragraph, 'runs'>> & { text?: string; runs?: Run[] });

export function para(spec: ParagraphSpec, id = 0): Paragraph {
  const s = typeof spec === 'string' ? { text: spec } : spec;
  const { text, runs, ...props } = s;
  return {
    id,
    kind: 'paragraph',
    headingLevel: null,
    align: 'left',
    indentFirstPt: 36,
    indentLeftPt: 0,
    spaceBeforePt: 0,
    spaceAfterPt: 0,
    lineSpacing: 2,
    runs: runs ?? (text ? [plainRun(text, 'Times New Roman', 12)] : []),
    ...props,
  };
}

export function ms(specs: ParagraphSpec[], extra: Partial<Manuscript> = {}): Manuscript {
  return {
    source: 'paste',
    sourceApp: 'google-docs',
    paragraphs: specs.map((s, i) => para(s, i)),
    reliable: { fontSize: true, spaceBefore: true },
    notes: [],
    ...extra,
  };
}

export function prefs(overrides: Partial<Preferences> = {}): Preferences {
  return { ...defaultPreferences('en-GB'), ...overrides };
}

export function context(m: Manuscript, p: Preferences = prefs()): ScanContext {
  const texts = m.paragraphs.map(paragraphText);
  const labels = labelParagraphs(m, texts);
  return { manuscript: m, prefs: p, labels, texts, patterns: gatherPatterns(m, labels, texts) };
}

export function findings(checkId: string, m: Manuscript, p: Preferences = prefs()): Finding[] {
  const check = ALL_CHECKS.find((c) => c.id === checkId);
  if (!check) throw new Error(`No check ${checkId}`);
  return check.run(context(m, p));
}

/** Runs some checks on one paragraph and applies their fixes. */
export function correct(
  text: string,
  checks: string[],
  options: { prefs?: Partial<Preferences>; certainOnly?: boolean } = {},
): string {
  const m = ms([text]);
  const p = prefs(options.prefs);
  const all = checks.flatMap((c) => findings(c, m, p));
  const chosen = all.filter((f) => f.fix && (!options.certainOnly || f.confidence === 'certain'));
  return paragraphText(applyCorrections(m, chosen).paragraphs[0]!);
}

export function confidences(text: string, checks: string[], p: Partial<Preferences> = {}): string[] {
  const m = ms([text]);
  return checks.flatMap((c) => findings(c, m, prefs(p))).map((f) => f.confidence);
}
