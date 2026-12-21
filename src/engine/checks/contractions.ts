// Contractions. Off until the author chooses, under Settings > Contractions,
// whether narration and dialogue should prefer contractions (he's, don't) or
// avoid them (he is, do not). Only ever asks: a full form can be deliberate,
// for emphasis or a formal character.
//
// It only suggests a contraction where one can go. Not at the end of a clause
// ("I know who he is." can't become "who he's."), and 'd, 've and 's for had,
// have and has only before a past participle (they had gone → they'd gone, but
// never "they had dinner" → "they'd dinner").
//
// Characters listed as never using contractions are checked as Avoid in any
// paragraph whose narration names them ("said Rumbold").

import type { Check, Finding } from './types';
import { textFinding } from './util';
import type { ContractionStyle, DialogueStyle } from '../prefs';

// ---------- Where the dialogue is ----------

/**
 * The parts of a paragraph inside quotation marks, as [start, end) ranges
 * including the marks. Every paragraph starts as narration. A paragraph that
 * ends inside a quote (as in speech running on to the next paragraph) is
 * dialogue to the end.
 *
 * With single quotes, an opening ‘ is one at the start of a word, and a closing
 * ’ is one straight after punctuation (‘Stop!’), or after a letter at the end
 * of the paragraph or before punctuation (‘Go home’.). Anything else is an
 * apostrophe (don’t, the boys’ bikes).
 */
export function dialogueRanges(text: string, style: DialogueStyle): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  let open = -1;
  const close = (i: number) => {
    ranges.push([open, i + 1]);
    open = -1;
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const before = i > 0 ? text[i - 1]! : '';
    const after = text[i + 1] ?? '';
    if (style === 'double') {
      if (c === '“' && open < 0) open = i;
      else if (c === '”' && open >= 0) close(i);
      else if (c === '"') {
        if (open < 0) open = i;
        else close(i);
      }
    } else if (c === '‘' || c === "'" || c === '’') {
      const startOfWord = before === '' || /[\s([{—–“"-]/u.test(before);
      if (open < 0) {
        if ((c === '‘' || (c === "'" && /[\p{L}\p{N}…]/u.test(after))) && startOfWord) open = i;
      } else if (c !== '‘') {
        const afterPunctuation = /[,.!?…—–-]/u.test(before);
        const atEnd = /[\p{L}\p{N}]/u.test(before) && (after === '' || /[.,;:!?)]/u.test(after));
        if (afterPunctuation || atEnd) close(i);
      }
    }
  }
  if (open >= 0) ranges.push([open, text.length]);
  return ranges;
}

// ---------- The rules ----------

const W = `[ \\u00a0]+`; // a space between words
const NEXT_WORD = `(?=${W}\\p{L})`; // not at the end of a clause
const ADVERB = `(?:never|always|just|already|ever|only|also|still|all|both|really|finally|nearly|almost|probably|actually|certainly|definitely|clearly|long|since|once|recently|suddenly|quietly)`;
const IRREGULAR = [
  'been', 'gone', 'done', 'seen', 'had', 'got', 'gotten', 'made', 'taken', 'given', 'known', 'come', 'become', 'said', 'told',
  'thought', 'found', 'left', 'felt', 'heard', 'kept', 'lost', 'met', 'run', 'written', 'eaten', 'fallen', 'forgotten', 'broken',
  'chosen', 'spoken', 'stolen', 'driven', 'ridden', 'risen', 'flown', 'grown', 'thrown', 'drawn', 'worn', 'torn', 'sworn', 'shown',
  'sung', 'swum', 'begun', 'drunk', 'sunk', 'won', 'bought', 'brought', 'caught', 'taught', 'fought', 'sought', 'built', 'sent',
  'spent', 'meant', 'slept', 'stood', 'understood', 'held', 'read', 'put', 'cut', 'let', 'set', 'hit', 'hurt', 'shut', 'fed', 'led',
  'bled', 'fled', 'sat', 'won', 'woken', 'hidden', 'bitten', 'beaten', 'forgiven', 'frozen', 'shaken', 'struck', 'stuck', 'swung',
  'hung', 'dug', 'spun', 'lain', 'laid', 'paid', 'sold', 'lit', 'shot', 'slid', 'split', 'quit', 'spread', 'burst', 'cost', 'dealt',
  'dreamt', 'learnt', 'burnt', 'spelt', 'spilt', 'knelt', 'leapt', 'crept', 'swept', 'wept', 'bent', 'lent', 'better',
];
const NOT_PARTICIPLES = 'need|speed|seed|feed|breed|greed|deed|bleed|hundred|sacred|naked|wicked|red|bed|kindred|wretched|rugged|ragged|crooked|beloved';
const PARTICIPLE = `(?=${W}(?:${ADVERB}${W})?(?!(?:${NOT_PARTICIPLES})\\b)(?:${IRREGULAR.join('|')}|\\p{L}{2,}ed)(?![\\p{L}'’]))`;
const B = `(?<![\\p{L}\\p{N}'’])`; // start of a word
const E = `(?![\\p{L}\\p{N}'’])`; // end of a word
const NOT_NOT = `(?!${W}not\\b)`;
const MODAL_BEFORE = `(?<!\\b(?:could|would|should|might|must|will|may|can|shall)${W})`;

interface Rule {
  pattern: RegExp;
  /** The suggestion, given the match. */
  suggest: (m: RegExpMatchArray, text: string) => string;
}

const rx = (source: string) => new RegExp(source, 'giu');

/** Full forms → contractions. */
const PREFER: Rule[] = [
  { pattern: rx(`${B}(will)${W}not${E}`), suggest: (m) => cap(m[1]!, 'won’t') },
  { pattern: rx(`${B}(shall)${W}not${E}`), suggest: (m) => cap(m[1]!, 'shan’t') },
  { pattern: rx(`${B}(can(?:${W})?not)${E}`), suggest: (m) => cap(m[1]!, 'can’t') },
  { pattern: rx(`${B}(do|does|did|is|are|was|were|have|has|had|would|could|should|must|need)${W}not${E}`), suggest: (m) => `${m[1]}n’t` },
  { pattern: rx(`${B}(I)${W}am${NEXT_WORD}`), suggest: () => 'I’m' },
  { pattern: rx(`${B}(he|she|it|that|there|here|what|who|where|how|everyone|everything|nothing|something)${W}is${NOT_NOT}${NEXT_WORD}`), suggest: (m) => `${m[1]}’s` },
  { pattern: rx(`${B}(you|we|they)${W}are${NOT_NOT}${NEXT_WORD}`), suggest: (m) => `${m[1]}’re` },
  { pattern: rx(`${B}(I|you|he|she|it|we|they|that|there|who)${W}will${NOT_NOT}${NEXT_WORD}`), suggest: (m) => `${m[1]}’ll` },
  { pattern: rx(`${B}(I|you|he|she|we|they|who|that)${W}would${NOT_NOT}${NEXT_WORD}`), suggest: (m) => `${m[1]}’d` },
  // Not after could, would and the like: “could they have gone” can’t become “could they’ve gone”.
  { pattern: rx(`${MODAL_BEFORE}${B}(I|you|we|they|who)${W}have${NOT_NOT}${PARTICIPLE}`), suggest: (m) => `${m[1]}’ve` },
  { pattern: rx(`${B}(he|she|it|that|there|who|what)${W}has${NOT_NOT}${PARTICIPLE}`), suggest: (m) => `${m[1]}’s` },
  { pattern: rx(`${B}(I|you|he|she|it|we|they)${W}had${NOT_NOT}${PARTICIPLE}`), suggest: (m) => `${m[1]}’d` },
];

const NEGATIVE_STEMS: Record<string, string> = {
  do: 'do', does: 'does', did: 'did', is: 'is', are: 'are', was: 'was', were: 'were', have: 'have', has: 'has', had: 'had',
  would: 'would', could: 'could', should: 'should', must: 'must', need: 'need', might: 'might', wo: 'will', ca: 'can', sha: 'shall',
};
const followedByParticiple = (text: string, end: number) => new RegExp(`^${PARTICIPLE}`, 'iu').test(text.slice(end));

/** Contractions → full forms. */
const AVOID: Rule[] = [
  {
    pattern: rx(`${B}(do|does|did|is|are|was|were|have|has|had|would|could|should|must|need|might|wo|ca|sha)n[’']t${E}`),
    suggest: (m) => {
      const stem = NEGATIVE_STEMS[m[1]!.toLowerCase()]!;
      return stem === 'can' ? cap(m[1]!, 'cannot') : `${cap(m[1]!, stem)} not`;
    },
  },
  { pattern: rx(`${B}(I)[’']m${E}`), suggest: () => 'I am' },
  { pattern: rx(`${B}(you|we|they|who|what)[’']re${E}`), suggest: (m) => `${m[1]} are` },
  { pattern: rx(`${B}(I|you|he|she|it|we|they|that|there|who|what)[’']ll${E}`), suggest: (m) => `${m[1]} will` },
  { pattern: rx(`${B}(I|you|we|they|who|could|should|would|might|must)[’']ve${E}`), suggest: (m) => `${m[1]} have` },
  {
    pattern: rx(`${B}(I|you|he|she|it|we|they|who|that|there)[’']d${E}`),
    suggest: (m, text) => `${m[1]} ${followedByParticiple(text, m.index! + m[0].length) ? 'had' : 'would'}`,
  },
  { pattern: rx(`${B}(let)[’']s${E}`), suggest: (m) => `${m[1]} us` },
  {
    pattern: rx(`${B}(he|she|it|that|there|here|what|who|where|how|everyone|everything|nothing|something|somebody|nobody)[’']s${E}`),
    suggest: (m, text) => `${m[1]} ${followedByParticiple(text, m.index! + m[0].length) ? 'has' : 'is'}`,
  },
];

function cap(original: string, word: string): string {
  return original[0] !== original[0]!.toLowerCase() ? word[0]!.toUpperCase() + word.slice(1) : word;
}

// ---------- The check ----------

export const contractions: Check = {
  id: 'contractions',
  run(ctx) {
    const settings = ctx.prefs.contractions;
    if (settings.narration === 'off' && settings.dialogue === 'off' && !settings.formal.length) return [];
    const findings: Finding[] = [];
    const style = ctx.prefs.dialogueStyle;
    const formal = settings.formal.map((name) => ({ name, pattern: new RegExp(`(?<![\\p{L}])${escape(name)}(?![\\p{L}])`, 'iu') }));

    ctx.texts.forEach((text, p) => {
      const label = ctx.labels[p];
      if (label === 'chapter-heading' || label === 'front-matter' || label === 'scene-break' || label === 'blank') return;
      const dialogue = dialogueRanges(text, style);
      const inDialogue = (start: number, end: number) => dialogue.some(([a, b]) => start >= a && end <= b);
      const crosses = (start: number, end: number) => dialogue.some(([a, b]) => (start < a && end > a) || (start < b && end > b));
      let narration = '';
      let last = 0;
      for (const [a, b] of dialogue) {
        narration += `${text.slice(last, a)} `;
        last = b;
      }
      narration += text.slice(last);
      const speaker = dialogue.length ? formal.find((f) => f.pattern.test(narration)) : undefined;

      const modeFor = (where: 'narration' | 'dialogue'): ContractionStyle =>
        where === 'dialogue' && speaker ? 'avoid' : settings[where];

      for (const [mode, rules] of [['prefer', PREFER], ['avoid', AVOID]] as const) {
        for (const rule of rules) {
          rule.pattern.lastIndex = 0;
          for (const m of text.matchAll(rule.pattern)) {
            const start = m.index;
            const end = start + m[0].length;
            if (crosses(start, end)) continue;
            const where = inDialogue(start, end) ? 'dialogue' : 'narration';
            if (modeFor(where) !== mode) continue;
            const suggestion = rule.suggest(m, text);
            const found = m[0].replace(/\u00a0/g, ' ');
            let message: string;
            if (where === 'dialogue' && speaker) {
              message = `‘${found}’ in dialogue naming ${speaker.name}, who you’ve listed as never using contractions. ‘${suggestion}’ would keep ${speaker.name} consistent.`;
            } else if (mode === 'prefer') {
              message = `‘${found}’ in ${where}. You’ve chosen contractions for ${where}, so this could be ‘${suggestion}’.`;
            } else {
              message = `‘${found}’ is a contraction in ${where}. You’ve chosen full forms for ${where}, so this could be ‘${suggestion}’.`;
            }
            findings.push(textFinding('contractions', p, start, end, 'probable', message, suggestion));
          }
        }
      }
    });
    return findings.sort((a, b) => a.paragraph - b.paragraph || a.start - b.start);
  },
};

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+');
