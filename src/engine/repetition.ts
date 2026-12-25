// Repetition: words used much more than in everyday English, the same word
// close together (echoes), and the author's own words to watch. A report only:
// nothing here changes the text.
//
// Word forms are grouped (tightened, tightening and tightens count as one), the
// everyday glue words (the, and, said, looked…) are never counted, and words
// that are only ever written with a capital letter are skipped, because they
// are almost always names.

export interface Place {
  paragraph: number;
  start: number;
  end: number;
}

export interface WordReport {
  /** The form used most, in lower case. */
  word: string;
  /** Every other form used (tightening, tightens). */
  forms: string[];
  count: number;
  /** How many times more often than in everyday English, or null when that isn't known. */
  ratio: number | null;
  places: Place[];
}

export interface Echo {
  word: string;
  forms: string[];
  /** Each pair of uses close together. */
  pairs: Array<[Place, Place]>;
}

export interface RepetitionReport {
  words: number;
  /** False when the text is too short to say what's used more than usual. */
  longEnough: boolean;
  overused: WordReport[];
  echoes: Echo[];
  watched: WordReport[];
}

export const MIN_WORDS_FOR_OVERUSE = 2000;
const MIN_COUNT = 4;
const MIN_RATIO = 3;
const MAX_LISTED = 30;

/** Words that every manuscript is full of, never counted. */
const GLUE = new Set(`
a about above across after afterwards again against ago ah all almost alone along already also although always am among an and
another any anybody anyone anything anyway anywhere are around as aside at away back be became because become becomes been
before began begin behind being below beside besides between beyond both but by came can cannot could did do does doing done
down during each either else enough even ever every everybody everyone everything everywhere few first for from front further
gave get gets getting give given gives go goes going gone got had has have having he her here hers herself him himself his how
however i if in indeed inside instead into is it its itself just know knew known last least less let like likely little long
look looked looking looks made make makes making many may maybe me might mine more most mostly much must my myself near nearly
need never next no nobody none nor not nothing now nowhere of off often oh ok okay on once one only onto or other others
otherwise our ours ourselves out outside over own perhaps quite rather really right round said same saw say saying says see
seem seemed seeming seems seen several she should since so some somebody someone something sometime sometimes somewhere soon
still such take taken takes than that the their theirs them themselves then there therefore these they thing things think
thinking thought this those though through thus till to together too took toward towards two under until up upon us very
was way we well went were what whatever when whenever where wherever whether which while who whoever whole whom whose why will
with within without would yeah yes yet you your yours yourself yourselves mr mrs ms miss sir madam don didn doesn isn wasn
weren couldn wouldn shouldn hasn haven hadn won aren ll ve re im
come comes coming ask asked asking tell told telling turn turned turning want wanted put keep kept felt feel find found try
tried call called mean meant use used day days time times year years
`.trim().split(/\s+/));

/**
 * The root used to group a word's forms. Deliberately simple and predictable:
 * eyes/eye, tightened/tightening/tightens/tighten, looked/looking/looks/look.
 */
export function stem(word: string): string {
  let w = word.toLowerCase().replace(/[’']s$/u, '').replace(/[’']/gu, '');
  if (w.length <= 3) return w;
  if (w.endsWith('sses')) w = w.slice(0, -2);
  else if (/[^aeiou]ies$/u.test(w) && w.length > 4) w = `${w.slice(0, -3)}y`;
  else if (/[^aeiou]ied$/u.test(w) && w.length > 4) w = `${w.slice(0, -3)}y`;
  else if (w.endsWith('ing') && w.length - 3 >= 3) w = undouble(w.slice(0, -3));
  else if (w.endsWith('ed') && !w.endsWith('eed') && w.length - 2 >= 3) w = undouble(w.slice(0, -2));
  else if (w.endsWith('s') && !/(ss|us|is|ous)$/u.test(w)) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
}

function undouble(w: string): string {
  return /([^aeiouslz])\1$/u.test(w) ? w.slice(0, -1) : w;
}

/** Zipf frequency → share of all words (Zipf 3 is once in a million). */
const share = (zipf: number) => 10 ** zipf / 1e9;

let frequencies: Promise<Map<string, number>> | null = null;

/** How often each word root is used in everyday English, loaded the first time it's needed. */
export function loadFrequencies(): Promise<Map<string, number>> {
  frequencies ??= import('./frequency-data').then(({ FREQUENCY_ROWS, MIN_ZIPF }) => {
    const roots = new Map<string, number>();
    for (const line of FREQUENCY_ROWS.split('\n')) {
      if (!line) continue;
      const [zipf, ...words] = line.split(' ');
      const s = share(Number(zipf) / 10);
      for (const word of words) {
        const root = stem(word);
        roots.set(root, (roots.get(root) ?? 0) + s);
      }
    }
    roots.set('', share(MIN_ZIPF - 0.3)); // anything rarer than the list
    return roots;
  });
  return frequencies;
}

interface Token {
  root: string;
  text: string;
  place: Place;
  index: number;
  capital: boolean;
}

const WORD = /\p{L}+(?:[’'-]\p{L}+)*/gu;

function tokenise(texts: readonly string[]): Token[] {
  const tokens: Token[] = [];
  texts.forEach((text, paragraph) => {
    for (const m of text.matchAll(WORD)) {
      const word = m[0];
      tokens.push({
        root: stem(word),
        text: word.toLowerCase().replace(/'/g, '’'),
        place: { paragraph, start: m.index, end: m.index + word.length },
        index: tokens.length,
        capital: word[0] !== word[0]!.toLowerCase(),
      });
    }
  });
  return tokens;
}

function describe(list: Token[]): { word: string; forms: string[] } {
  const counts = new Map<string, number>();
  for (const t of list) counts.set(t.text, (counts.get(t.text) ?? 0) + 1);
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([w]) => w);
  return { word: ranked[0]!, forms: ranked.slice(1) };
}

export function analyseRepetition(
  texts: readonly string[],
  options: { watch: readonly string[]; echoDistance: number },
  roots: Map<string, number>,
): RepetitionReport {
  const tokens = tokenise(texts);
  const words = tokens.length;
  const byRoot = new Map<string, Token[]>();
  for (const t of tokens) {
    if (t.root.length < 3 || GLUE.has(t.text) || GLUE.has(t.root)) continue;
    if (/[’'](?!s$)/u.test(t.text)) continue; // contractions (didn’t, I’ll)
    const list = byRoot.get(t.root) ?? [];
    list.push(t);
    byRoot.set(t.root, list);
  }
  // Only ever written with a capital: a name (or a word that only starts sentences).
  const counted = new Map([...byRoot].filter(([, list]) => list.some((t) => !t.capital)));

  const ratioFor = (root: string, count: number): number | null => {
    if (!words) return null;
    const expected = (roots.get(root) ?? roots.get('')!) * words;
    return count / expected;
  };

  const report = (root: string, list: Token[]): WordReport => ({
    ...describe(list),
    count: list.length,
    ratio: roots.has(root) ? ratioFor(root, list.length) : null,
    places: list.map((t) => t.place),
  });

  const longEnough = words >= MIN_WORDS_FOR_OVERUSE;
  const overused = longEnough
    ? [...counted]
        .map(([root, list]) => ({ root, list, ratio: ratioFor(root, list.length) ?? 0 }))
        .filter((r) => r.list.length >= MIN_COUNT && r.ratio >= MIN_RATIO && roots.has(r.root))
        .sort((a, b) => b.list.length * Math.log2(b.ratio) - a.list.length * Math.log2(a.ratio))
        .slice(0, MAX_LISTED)
        .map((r) => report(r.root, r.list))
    : [];

  const echoes: Echo[] = [];
  for (const [, list] of counted) {
    const pairs: Array<[Place, Place]> = [];
    for (let i = 1; i < list.length; i++) {
      if (list[i]!.index - list[i - 1]!.index <= options.echoDistance) pairs.push([list[i - 1]!.place, list[i]!.place]);
    }
    if (pairs.length) echoes.push({ ...describe(list), pairs });
  }
  echoes.sort((a, b) => b.pairs.length - a.pairs.length || a.word.localeCompare(b.word));

  const watched = options.watch.map((entry) => {
    const root = stem(entry.trim());
    const typed = entry.trim().toLowerCase();
    const list = byRoot.get(root) ?? tokens.filter((t) => t.root === root);
    if (!list.length) return { word: typed, forms: [], count: 0, ratio: null, places: [] };
    const found = report(root, list);
    // Shown as the word the author typed, with every form used.
    return { ...found, word: typed, forms: [found.word, ...found.forms].filter((f) => f !== typed) };
  });

  return { words, longEnough, overused, echoes: echoes.slice(0, MAX_LISTED), watched };
}
