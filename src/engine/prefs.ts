// Preferences: the author's house style and how each check behaves.
// Kept permanently on the device, separately from manuscripts, and exportable
// as a small file so they survive Safari clearing its storage.

export type CheckMode = 'auto' | 'review' | 'ignore';

export interface CheckInfo {
  id: string;
  name: string;
  /** What it guards against false alarms with, from the plan. */
  safeguard: string;
  defaultMode: CheckMode;
  /** Some checks can only ever ask: they never correct on their own. */
  allowAuto: boolean;
}

export const CHECKS: readonly CheckInfo[] = [
  { id: 'straight-quotes', name: 'Straight quotes', defaultMode: 'auto', allowAuto: true, safeguard: 'Only certain cases are corrected automatically; anything ambiguous goes to review.' },
  { id: 'straight-apostrophes', name: 'Straight apostrophes', defaultMode: 'auto', allowAuto: true, safeguard: 'Known elisions are recognised; possessives in single-quote dialogue go to review.' },
  { id: 'wrong-way-apostrophes', name: 'Wrong-way apostrophes', defaultMode: 'auto', allowAuto: true, safeguard: 'Only known elisions such as ’tis and ’em are corrected automatically.' },
  { id: 'invisible-characters', name: 'Invisible characters', defaultMode: 'auto', allowAuto: true, safeguard: 'Only characters that never show on the page, such as zero-width spaces. Optional hyphens in Word files, and direction marks in right-to-left text, are left alone.' },
  { id: 'three-full-stops', name: 'Three full stops', defaultMode: 'auto', allowAuto: true, safeguard: 'Follows your ellipsis setting; four dots go to review.' },
  { id: 'dash-spacing', name: 'Dash spacing', defaultMode: 'auto', allowAuto: true, safeguard: 'Follows your dash setting; dashes ending interrupted speech are left alone.' },
  { id: 'mixed-dashes', name: 'Mixed dashes', defaultMode: 'review', allowAuto: true, safeguard: 'Number ranges and hyphenated words are excluded.' },
  { id: 'repeated-punctuation', name: 'Repeated punctuation', defaultMode: 'review', allowAuto: true, safeguard: '?!, !? and punctuation before closing quotes are allowed.' },
  { id: 'missing-space', name: 'Missing space after punctuation', defaultMode: 'review', allowAuto: true, safeguard: 'Decimals, times, initials, abbreviations and web addresses are excluded.' },
  { id: 'space-before-punctuation', name: 'Space before punctuation', defaultMode: 'auto', allowAuto: true, safeguard: 'Automatic for commas and full stops only; spaces before opening quotes, dashes and ellipses are excluded.' },
  { id: 'semicolons', name: 'Semicolons', defaultMode: 'review', allowAuto: false, safeguard: 'Only a semicolon before which, who, whom, whose, because, although or whereas. ; and and ; but are left alone, and so are questions.' },
  { id: 'quote-spaces', name: 'Spaces inside quotes', defaultMode: 'review', allowAuto: true, safeguard: 'Curly quotes only. Apostrophes such as ’em and ’n’ are recognised.' },
  { id: 'dialogue-punctuation', name: 'Dialogue punctuation', defaultMode: 'review', allowAuto: false, safeguard: 'Only before a clear speech tag, such as she said or asked Tom. Question and exclamation marks are left alone, and so is “Fine.” She laughed.' },
  { id: 'repeated-words', name: 'Repeated words', defaultMode: 'review', allowAuto: false, safeguard: 'Doubles that are often deliberate (had had, that that, no no, very very) and names such as Bora Bora are left alone.' },
  { id: 'unmatched-pairs', name: 'Unmatched quotes and brackets', defaultMode: 'review', allowAuto: false, safeguard: 'Speech running over several paragraphs is recognised.' },
  { id: 'trailing-spaces', name: 'Trailing spaces', defaultMode: 'auto', allowAuto: true, safeguard: 'Only plain spaces at the end of a paragraph.' },
  { id: 'double-spaces', name: 'Double spaces', defaultMode: 'auto', allowAuto: true, safeguard: 'Spaces at the start of a paragraph are left to the indent check.' },
  { id: 'blank-paragraphs', name: 'Blank paragraphs', defaultMode: 'review', allowAuto: false, safeguard: 'Blank lines used as scene breaks are recognised.' },
  { id: 'paragraph-spacing', name: 'Paragraph spacing', defaultMode: 'review', allowAuto: true, safeguard: 'Compared with your manuscript’s own body text.' },
  { id: 'first-line-indent', name: 'First-line indent', defaultMode: 'review', allowAuto: true, safeguard: 'Chapter and scene openings, headings and front matter are excluded.' },
  { id: 'tab-indents', name: 'Tabs or spaces as indents', defaultMode: 'review', allowAuto: true, safeguard: 'Converted only when the result looks identical.' },
  { id: 'alignment', name: 'Alignment', defaultMode: 'review', allowAuto: true, safeguard: 'Headings, scene breaks and front matter are excluded.' },
  { id: 'fonts', name: 'Fonts', defaultMode: 'review', allowAuto: true, safeguard: 'Italic and bold emphasis is never flagged.' },
  { id: 'chapter-headings', name: 'Chapter headings', defaultMode: 'review', allowAuto: true, safeguard: 'Learns your manuscript’s own heading pattern.' },
  { id: 'scene-breaks', name: 'Scene breaks', defaultMode: 'review', allowAuto: true, safeguard: 'Changed to your marker only when you switch that on under House style.' },
  { id: 'chapter-numbering', name: 'Chapter numbering', defaultMode: 'review', allowAuto: true, safeguard: 'Reads 12, Twelve and XII.' },
  { id: 'spelling', name: 'British and American spelling', defaultMode: 'review', allowAuto: false, safeguard: 'Off until you choose a spelling under House style. Only flags words the other variety spells differently for every meaning, so tire, check and program aren’t flagged. Names are skipped.' },
  { id: 'contractions', name: 'Contractions', defaultMode: 'review', allowAuto: false, safeguard: 'Off until you choose under Contractions above. Never suggests a contraction where one can’t go, such as at the end of a sentence (“I know who he is.”) or for had and have meaning owning something.' },
  { id: 'two-ways', name: 'Words written two ways', defaultMode: 'review', allowAuto: false, safeguard: 'Only a word hyphenated in one place and joined up in another (e-mail and email), or OK and okay. Pairs that mean different things, such as re-cover and recover, are left alone.' },
  { id: 'page-breaks', name: 'Page breaks', defaultMode: 'review', allowAuto: false, safeguard: 'Section breaks are never removed.' },
  { id: 'leftover-markup', name: 'Tracked changes and comments', defaultMode: 'review', allowAuto: false, safeguard: 'Word files only. Never removes anything: it tells you where they are, so you can deal with them in Word.' },
  { id: 'submission-layout', name: 'Submission layout', defaultMode: 'ignore', allowAuto: false, safeguard: 'Off until you switch it on. Word files only. Compares with the usual standard (Times New Roman, 12 pt, double spacing, 2.5 cm margins, page numbers), or a layout you choose. It only ever asks.' },
];

export type DialogueStyle = 'double' | 'single';
export type DashStyle = 'em-closed' | 'em-spaced' | 'en-spaced';
export type EllipsisStyle = 'character' | 'spaced';
export type SpellingStyle = 'off' | 'british' | 'oxford' | 'american';

export interface PermanentException {
  /** A check id, or 'any' for every check. */
  check: string;
  /** The exact text to leave alone, such as ’em or ?!. */
  text: string;
}

export interface Preferences {
  version: 1;
  dialogueStyle: DialogueStyle;
  dashStyle: DashStyle;
  ellipsisStyle: EllipsisStyle;
  sceneBreakMarker: string;
  standardiseSceneBreaks: boolean;
  spelling: SpellingStyle;
  checks: Record<string, CheckMode>;
  exceptions: PermanentException[];
  /** What the Submission layout check compares with. */
  submission: SubmissionLayout;
  /** Contractions: what to suggest in narration and in dialogue. */
  contractions: ContractionPrefs;
  /** The Repetition tab: the author's words to watch, and how close counts as an echo. */
  repetition: { watch: string[]; echoDistance: number };
  ui: {
    installGuideDismissed: boolean;
  };
}

export const DIALOGUE_OPTIONS: ReadonlyArray<{ value: DialogueStyle; label: string; example: string }> = [
  { value: 'double', label: 'Double quotes', example: '“Come here,” she said. “He said ‘no’.”' },
  { value: 'single', label: 'Single quotes', example: '‘Come here,’ she said. ‘He said “no”.’' },
];

export const DASH_OPTIONS: ReadonlyArray<{ value: DashStyle; label: string; example: string }> = [
  { value: 'em-closed', label: 'Em dash, no spaces', example: 'word—word' },
  { value: 'em-spaced', label: 'Em dash with spaces', example: 'word — word' },
  { value: 'en-spaced', label: 'En dash with spaces (common in UK books)', example: 'word – word' },
];

export const ELLIPSIS_OPTIONS: ReadonlyArray<{ value: EllipsisStyle; label: string; example: string }> = [
  { value: 'character', label: 'One ellipsis character', example: 'and then…' },
  { value: 'spaced', label: 'Spaced full stops', example: 'and then . . .' },
];

export const SPELLING_OPTIONS: ReadonlyArray<{ value: SpellingStyle; label: string; example: string }> = [
  { value: 'off', label: 'Don’t check', example: 'Mixed spellings are left alone' },
  { value: 'british', label: 'British English', example: 'colour, realise, travelled' },
  { value: 'oxford', label: 'British English, Oxford spelling', example: 'colour, realize, travelled' },
  { value: 'american', label: 'American English', example: 'color, realize, traveled' },
];

// ---------- Submission layout ----------
// Every choice is a fixed list (no typing), and 'any' means don't check it.

export interface SubmissionLayout {
  preset: 'standard' | 'custom';
  font: string;
  size: string;
  spacing: string;
  margins: string;
  pageNumbers: string;
}

export interface LayoutOption { value: string; label: string }

export const LAYOUT_FONTS: readonly LayoutOption[] = [
  { value: 'Times New Roman', label: 'Times New Roman' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Garamond', label: 'Garamond (any version)' },
  { value: 'Courier New', label: 'Courier New' },
  { value: 'Arial', label: 'Arial' },
  { value: 'Calibri', label: 'Calibri' },
  { value: 'any', label: 'Don’t check' },
];
export const LAYOUT_SIZES: readonly LayoutOption[] = [
  ...['10', '11', '12', '13', '14'].map((v) => ({ value: v, label: `${v} pt` })),
  { value: 'any', label: 'Don’t check' },
];
export const LAYOUT_SPACINGS: readonly LayoutOption[] = [
  { value: '1', label: 'Single' },
  { value: '1.5', label: '1.5 lines' },
  { value: '2', label: 'Double' },
  { value: 'any', label: 'Don’t check' },
];
/** Margins: the value is in centimetres. */
export const LAYOUT_MARGINS: readonly LayoutOption[] = [
  { value: '2', label: '2 cm' },
  { value: '2.54', label: '2.5 cm (1 inch)' },
  { value: '3', label: '3 cm' },
  { value: '3.18', label: '3.2 cm (1¼ inches)' },
  { value: '3.81', label: '3.8 cm (1½ inches)' },
  { value: 'any', label: 'Don’t check' },
];
export const LAYOUT_PAGE_NUMBERS: readonly LayoutOption[] = [
  { value: 'required', label: 'Required' },
  { value: 'any', label: 'Don’t check' },
];

export const STANDARD_LAYOUT: SubmissionLayout = {
  preset: 'standard', font: 'Times New Roman', size: '12', spacing: '2', margins: '2.54', pageNumbers: 'required',
};

/** The layout the check actually compares with. */
export function activeLayout(layout: SubmissionLayout): SubmissionLayout {
  return layout.preset === 'standard' ? STANDARD_LAYOUT : layout;
}

// ---------- Contractions ----------

export type ContractionStyle = 'off' | 'prefer' | 'avoid';

export interface ContractionPrefs {
  narration: ContractionStyle;
  dialogue: ContractionStyle;
  /** Characters who never use contractions: their tagged dialogue is checked as Avoid. */
  formal: string[];
}

export const CONTRACTION_OPTIONS: ReadonlyArray<{ value: ContractionStyle; label: string }> = [
  { value: 'off', label: 'Don’t check' },
  { value: 'prefer', label: 'Prefer contractions (he’s, don’t)' },
  { value: 'avoid', label: 'Avoid contractions (he is, do not)' },
];

// ---------- Repetition ----------

export const ECHO_DISTANCES: readonly number[] = [25, 50, 100, 150, 200];

export const SCENE_BREAK_MARKERS = ['* * *', '***', '#', '⁂', '~'] as const;

export function defaultPreferences(_language = 'en-GB'): Preferences {
  const checks: Record<string, CheckMode> = {};
  for (const check of CHECKS) checks[check.id] = check.defaultMode;
  return {
    version: 1,
    dialogueStyle: 'double',
    dashStyle: 'em-closed',
    ellipsisStyle: 'character',
    sceneBreakMarker: '* * *',
    standardiseSceneBreaks: false,
    spelling: 'off',
    checks,
    exceptions: [],
    submission: { ...STANDARD_LAYOUT },
    contractions: { narration: 'off', dialogue: 'off', formal: [] },
    repetition: { watch: [], echoDistance: 50 },
    ui: { installGuideDismissed: false },
  };
}

function validContractions(input: unknown, warnings: string[]): ContractionPrefs {
  const result: ContractionPrefs = { narration: 'off', dialogue: 'off', formal: [] };
  if (!input || typeof input !== 'object') return result;
  const raw = input as Record<string, unknown>;
  const styles = ['off', 'prefer', 'avoid'] as const;
  for (const key of ['narration', 'dialogue'] as const) {
    result[key] = oneOf(raw[key], styles, 'off');
    if (raw[key] !== undefined && raw[key] !== result[key]) warnings.push('A contractions setting wasn’t recognised, so it’s set to Don’t check.');
  }
  if (Array.isArray(raw.formal)) {
    for (const name of raw.formal) {
      if (typeof name !== 'string') continue;
      const clean = name.trim().replace(/\s+/g, ' ');
      if (clean && clean.length <= 60 && result.formal.length < 50 && !result.formal.some((n) => n.toLowerCase() === clean.toLowerCase())) result.formal.push(clean);
    }
  }
  return result;
}

function validRepetition(input: unknown): Preferences['repetition'] {
  const result: Preferences['repetition'] = { watch: [], echoDistance: 50 };
  if (!input || typeof input !== 'object') return result;
  const raw = input as Record<string, unknown>;
  if (typeof raw.echoDistance === 'number' && ECHO_DISTANCES.includes(raw.echoDistance)) result.echoDistance = raw.echoDistance;
  if (Array.isArray(raw.watch)) {
    for (const word of raw.watch) {
      if (typeof word !== 'string') continue;
      const clean = word.trim().toLowerCase();
      if (/^\p{L}+(?:[’'-]\p{L}+)*$/u.test(clean) && clean.length <= 40 && result.watch.length < 100 && !result.watch.includes(clean)) result.watch.push(clean);
    }
  }
  return result;
}

function validLayout(input: unknown, warnings: string[]): SubmissionLayout {
  const layout = { ...STANDARD_LAYOUT };
  if (!input || typeof input !== 'object') return layout;
  const raw = input as Record<string, unknown>;
  const lists: Record<Exclude<keyof SubmissionLayout, 'preset'>, readonly LayoutOption[]> = {
    font: LAYOUT_FONTS, size: LAYOUT_SIZES, spacing: LAYOUT_SPACINGS, margins: LAYOUT_MARGINS, pageNumbers: LAYOUT_PAGE_NUMBERS,
  };
  let broken = false;
  layout.preset = oneOf(raw.preset, ['standard', 'custom'] as const, 'standard');
  if (raw.preset !== undefined && raw.preset !== layout.preset) broken = true;
  for (const [key, options] of Object.entries(lists) as Array<[keyof typeof lists, readonly LayoutOption[]]>) {
    const values = options.map((o) => o.value);
    const value = raw[key];
    layout[key] = oneOf(value, values, STANDARD_LAYOUT[key]);
    if (value !== undefined && layout[key] !== value) broken = true;
  }
  if (broken) warnings.push('Part of the submission layout wasn’t recognised, so the standard is used there.');
  return layout;
}

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  typeof value === 'string' && (options as readonly string[]).includes(value) ? (value as T) : fallback;

export interface ValidationResult {
  preferences: Preferences;
  /** Plain-English notes on anything that was ignored or reset. */
  warnings: string[];
}

/**
 * Accepts anything (stored data, an imported file) and returns valid
 * preferences. Unknown or broken values fall back to the defaults, with a
 * warning, so a damaged file can never break the app.
 */
export function validatePreferences(input: unknown, language = 'en-GB'): ValidationResult {
  const defaults = defaultPreferences(language);
  const warnings: string[] = [];
  if (!input || typeof input !== 'object') {
    return { preferences: defaults, warnings: ['No preferences were found, so the defaults are used.'] };
  }
  const raw = input as Record<string, unknown>;
  if (raw.version !== undefined && raw.version !== 1) {
    warnings.push('These preferences come from a newer version of the app. Settings it doesn’t recognise were skipped.');
  }

  const pick = <T extends string>(key: keyof Preferences, options: readonly T[], fallback: T, label: string): T => {
    const value = raw[key];
    const chosen = oneOf(value, options, fallback);
    if (value !== undefined && chosen !== value) warnings.push(`${label} wasn’t recognised, so the default is used.`);
    return chosen;
  };

  const checks: Record<string, CheckMode> = { ...defaults.checks };
  if (raw.checks && typeof raw.checks === 'object') {
    for (const [id, mode] of Object.entries(raw.checks as Record<string, unknown>)) {
      const info = CHECKS.find((c) => c.id === id);
      if (!info) continue;
      const valid = oneOf(mode, ['auto', 'review', 'ignore'] as const, info.defaultMode);
      if (valid === 'auto' && !info.allowAuto) {
        checks[id] = 'review';
        warnings.push(`“${info.name}” can’t correct automatically, so it’s set to review.`);
      } else {
        checks[id] = valid;
      }
    }
  }

  const exceptions: PermanentException[] = [];
  if (Array.isArray(raw.exceptions)) {
    for (const item of raw.exceptions) {
      if (!item || typeof item !== 'object') continue;
      const { check, text } = item as Record<string, unknown>;
      if (typeof text !== 'string' || !text.trim() || text.length > 200) continue;
      const checkId = typeof check === 'string' && (check === 'any' || CHECKS.some((c) => c.id === check)) ? check : 'any';
      if (!exceptions.some((e) => e.check === checkId && e.text === text)) exceptions.push({ check: checkId, text });
    }
  }

  const marker = typeof raw.sceneBreakMarker === 'string' && raw.sceneBreakMarker.trim() && raw.sceneBreakMarker.length <= 20
    ? raw.sceneBreakMarker.trim()
    : defaults.sceneBreakMarker;

  const ui = raw.ui && typeof raw.ui === 'object' ? (raw.ui as Record<string, unknown>) : {};

  return {
    preferences: {
      version: 1,
      dialogueStyle: pick('dialogueStyle', ['double', 'single'] as const, defaults.dialogueStyle, 'The dialogue style'),
      dashStyle: pick('dashStyle', ['em-closed', 'em-spaced', 'en-spaced'] as const, defaults.dashStyle, 'The dash style'),
      ellipsisStyle: pick('ellipsisStyle', ['character', 'spaced'] as const, defaults.ellipsisStyle, 'The ellipsis style'),
      sceneBreakMarker: marker,
      standardiseSceneBreaks: raw.standardiseSceneBreaks === true,
      spelling: pick('spelling', ['off', 'british', 'oxford', 'american'] as const, defaults.spelling, 'The spelling choice'),
      checks,
      exceptions,
      submission: validLayout(raw.submission, warnings),
      contractions: validContractions(raw.contractions, warnings),
      repetition: validRepetition(raw.repetition),
      ui: { installGuideDismissed: ui.installGuideDismissed === true },
    },
    warnings,
  };
}

// ---------- Export and import ----------

const FILE_KIND = 'manuscript-tool-preferences';

export function exportPreferences(preferences: Preferences, now = new Date()): string {
  return JSON.stringify({ kind: FILE_KIND, exportedAt: now.toISOString(), preferences }, null, 2);
}

export class ImportError extends Error {}

export function importPreferences(fileText: string, language = 'en-GB'): ValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(fileText);
  } catch {
    throw new ImportError('That file isn’t a preferences file from this app.');
  }
  if (!parsed || typeof parsed !== 'object' || (parsed as Record<string, unknown>).kind !== FILE_KIND) {
    throw new ImportError('That file isn’t a preferences file from this app.');
  }
  return validatePreferences((parsed as Record<string, unknown>).preferences, language);
}

export function preferencesFileName(now = new Date()): string {
  return `Manuscript-tool-preferences-${now.toISOString().slice(0, 10)}.json`;
}
