// The Contractions check: where dialogue is, and what is suggested.

import { describe, expect, it } from 'vitest';
import { findings, ms } from './check-helpers';
import { dialogueRanges } from '../../src/engine/checks/contractions';
import { defaultPreferences, validatePreferences, type ContractionPrefs, type DialogueStyle } from '../../src/engine/prefs';

function suggest(text: string, contractions: Partial<ContractionPrefs>, dialogueStyle: DialogueStyle = 'double') {
  const prefs = defaultPreferences();
  prefs.dialogueStyle = dialogueStyle;
  prefs.contractions = { narration: 'off', dialogue: 'off', formal: [], ...contractions };
  return findings('contractions', ms([text]), prefs).map((f) => {
    const fix = f.fix as { replacement?: string } | null;
    return `${text.slice(f.start, f.end)} → ${fix?.replacement}`;
  });
}

const dialogueText = (text: string, style: DialogueStyle) => dialogueRanges(text, style).map(([a, b]) => text.slice(a, b));

describe('finding the dialogue', () => {
  it('double quotes', () => {
    expect(dialogueText('He said, “I am going,” and left. “Now.”', 'double')).toEqual(['“I am going,”', '“Now.”']);
    expect(dialogueText('“This speech runs on', 'double')).toEqual(['“This speech runs on']);
  });

  it('single quotes, telling closing quotes from apostrophes', () => {
    expect(dialogueText('‘I don’t know,’ she said. ‘The boys’ bikes are here.’', 'single'))
      .toEqual(['‘I don’t know,’', '‘The boys’ bikes are here.’']);
    expect(dialogueText('‘Go home’. He went.', 'single')).toEqual(['‘Go home’']);
    expect(dialogueText('James didn’t care. It wasn’t his.', 'single')).toEqual([]);
  });
});

describe('prefer contractions', () => {
  const narration = (t: string) => suggest(t, { narration: 'prefer' });
  it('suggests the usual contractions', () => {
    expect(narration('He is late and they are cross.')).toEqual(['He is → He’s', 'they are → they’re']);
    expect(narration('I do not know. It was not mine. I cannot stay.')).toEqual(['do not → don’t', 'was not → wasn’t', 'cannot → can’t']);
    expect(narration('He will not go. I am tired.')).toEqual(['will not → won’t', 'I am → I’m']);
    expect(narration('He is not here.')).toEqual(['is not → isn’t']);
  });

  it('never suggests one where it can’t go', () => {
    expect(narration('I know who he is.')).toEqual([]);
    expect(narration('Yes, they are, and I am.')).toEqual([]);
    expect(narration('They had dinner. I have a dog.')).toEqual([]);
    expect(narration('He has red hair.')).toEqual([]);
  });

  it('suggests ’d, ’ve and ’s only before a past participle', () => {
    expect(narration('They had gone. I have never been there. She has finished.')).toEqual(['They had → They’d', 'I have → I’ve', 'She has → She’s']);
    expect(narration('I would rather stay.')).toEqual(['I would → I’d']);
    expect(narration('How could they have gone? It would rain.')).toEqual([]);
  });

  it('only where chosen', () => {
    expect(suggest('He is late. “It is fine,” he said.', { narration: 'prefer' })).toEqual(['He is → He’s']);
    expect(suggest('He is late. “It is fine,” he said.', { dialogue: 'prefer' })).toEqual(['It is → It’s']);
    expect(suggest('He is late.', {})).toEqual([]);
  });
});

describe('avoid contractions', () => {
  const narration = (t: string) => suggest(t, { narration: 'avoid' });
  it('suggests the full forms', () => {
    expect(narration('He’s late and they’re cross.')).toEqual(['He’s → He is', 'they’re → they are']);
    expect(narration('I don’t know. I can’t stay. He won’t go.')).toEqual(['don’t → do not', 'can’t → cannot', 'won’t → will not']);
    expect(narration('She’d gone. She’d go. It’s been long. It’s late.')).toEqual(['She’d → She had', 'She’d → She would', 'It’s → It has', 'It’s → It is']);
  });

  it('leaves possessives and other apostrophes alone', () => {
    expect(narration('James’s bag. Its handle. The boys’ bikes. Five o’clock.')).toEqual([]);
  });
});

describe('characters who never use contractions', () => {
  it('checks their tagged dialogue as Avoid, even when dialogue prefers contractions', () => {
    const settings = { dialogue: 'prefer' as const, formal: ['Rumbold'] };
    expect(suggest('“I don’t think so,” said Rumbold.', settings)).toEqual(['don’t → do not']);
    expect(suggest('“I do not think so,” said Rumbold.', settings)).toEqual([]);
    expect(suggest('“I do not think so,” said James.', settings)).toEqual(['do not → don’t']);
    expect(suggest('“I do not think so,” he said.', settings)).toEqual(['do not → don’t']);
  });

  it('names a speaker by the narration, not by the dialogue', () => {
    expect(suggest('“I do not like Rumbold,” said James.', { dialogue: 'prefer', formal: ['Rumbold'] })).toEqual(['do not → don’t']);
  });
});

describe('saving the settings', () => {
  it('keeps them, and tidies the list of names', () => {
    const raw = { version: 1, contractions: { narration: 'prefer', dialogue: 'avoid', formal: [' Sir  Horace ', 'sir horace', 42, ''] } };
    expect(validatePreferences(raw).preferences.contractions).toEqual({ narration: 'prefer', dialogue: 'avoid', formal: ['Sir Horace'] });
    expect(validatePreferences({ version: 1 }).preferences.contractions).toEqual({ narration: 'off', dialogue: 'off', formal: [] });
  });
});
