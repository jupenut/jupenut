// Dialogue punctuation: a full stop where a comma belongs before a speech tag
// (“I’m going.” she said), and a capital letter on a speech tag (“I’m going,”
// She said). Only fires when what follows the quote is clearly a tag: a speech
// verb (said, asked, whispered…), or a pronoun and a speech verb. “Help!” she
// cried is correct and left alone, and so is “Fine.” She laughed, because
// laughing isn't a way of speaking the words, so that is a new sentence.

import type { Check, Finding } from './types';
import { textFinding } from './util';

const VERBS = [
  'said', 'says', 'asked', 'asks', 'replied', 'replies', 'whispered', 'whispers', 'shouted', 'shouts', 'yelled', 'yells',
  'called', 'calls', 'cried', 'cries', 'muttered', 'mutters', 'murmured', 'murmurs', 'answered', 'answers', 'added', 'adds',
  'continued', 'continues', 'told', 'tells', 'insisted', 'insists', 'admitted', 'admits', 'agreed', 'agrees', 'snapped', 'snaps',
  'demanded', 'demands', 'repeated', 'repeats', 'suggested', 'suggests', 'warned', 'warns', 'screamed', 'screams', 'hissed', 'hisses',
  'mumbled', 'mumbles', 'grumbled', 'grumbles', 'offered', 'offers', 'protested', 'protests', 'retorted', 'retorts',
  'responded', 'responds', 'declared', 'declares', 'announced', 'announces', 'exclaimed', 'exclaims', 'pleaded', 'pleads',
  'begged', 'begs', 'joked', 'jokes', 'promised', 'promises', 'observed', 'observes', 'remarked', 'remarks', 'conceded', 'concedes',
  'croaked', 'croaks', 'growled', 'growls', 'stammered', 'stammers', 'stuttered', 'stutters', 'explained', 'explains',
  'whimpered', 'whimpers', 'sobbed', 'sobs', 'bellowed', 'bellows', 'barked', 'barks', 'drawled', 'drawls',
];
const PRONOUNS = ['he', 'she', 'they', 'we', 'you', 'it', 'i'];
const VERB = `(?:${VERBS.join('|')})`;
const PRONOUN = `(?:${PRONOUNS.join('|')})`;
const CLOSE = `[”’"']`;

// “I’m going.” she said  /  “I’m going.” said Tom
const STOP_BEFORE_TAG = new RegExp(`(?<=\\p{L}|\\p{N}|[)\\]])\\.(${CLOSE})([ \\u00a0]+)(${PRONOUN}[ \\u00a0]+${VERB}|${VERB})\\b`, 'gu');
// “I’m going,” She said  /  “Who’s there?” She asked
const CAPITAL_TAG = new RegExp(`[,?!…—](${CLOSE})([ \\u00a0]+)(?:(${PRONOUN})[ \\u00a0]+${VERB}|(${VERB}))\\b`, 'giu');

export const dialoguePunctuation: Check = {
  id: 'dialogue-punctuation',
  run(ctx) {
    const findings: Finding[] = [];
    ctx.texts.forEach((text, p) => {
      for (const m of text.matchAll(STOP_BEFORE_TAG)) {
        findings.push(textFinding('dialogue-punctuation', p, m.index, m.index + 1, 'probable',
          'A full stop before a speech tag. Speech that runs into ‘said’, ‘asked’ and the like usually ends with a comma.', ','));
      }
      for (const m of text.matchAll(CAPITAL_TAG)) {
        const word = (m[3] ?? m[4])!;
        if (word === 'I' || word[0] === word[0]!.toLowerCase()) continue;
        if (word !== word[0] + word.slice(1).toLowerCase()) continue; // SHOUTING, or a heading in capitals
        const start = m.index + 1 + m[1]!.length + m[2]!.length;
        findings.push(textFinding('dialogue-punctuation', p, start, start + 1, 'probable',
          `A capital letter on a speech tag. The tag continues the sentence, so ‘${word}’ is usually lower case.`, word[0]!.toLowerCase()));
      }
    });
    return findings;
  },
};
