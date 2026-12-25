// @vitest-environment node
// The Repetition tab's counting: word forms, glue words, names, echoes,
// words to watch, and words used more than in everyday English.

import { describe, expect, it } from 'vitest';
import { analyseRepetition, loadFrequencies, stem, MIN_WORDS_FOR_OVERUSE } from '../../src/engine/repetition';
import { validatePreferences } from '../../src/engine/prefs';

const roots = await loadFrequencies();
const run = (texts: string[], watch: string[] = [], echoDistance = 50) => analyseRepetition(texts, { watch, echoDistance }, roots);

describe('grouping word forms', () => {
  it.each([
    [['tightened', 'tightening', 'tightens', 'tighten']],
    [['eyes', 'eye']],
    [['gaze', 'gazed', 'gazing', 'gazes']],
    [['looked', 'looking', 'looks', 'look']],
    [['hurried', 'hurries', 'hurry']],
    [['stopped', 'stopping', 'stops', 'stop']],
  ])('%j share a root', (forms) => {
    expect(new Set(forms.map(stem)).size).toBe(1);
  });

  it('keeps different words apart', () => {
    expect(stem('sing')).not.toBe(stem('sang'));
    expect(stem('bed')).toBe('bed');
    expect(stem('glass')).toBe('glass');
  });
});

describe('echoes', () => {
  it('finds the same word close together, in any form', () => {
    const r = run(['Her gaze fell on the door. She gazed at it for a long moment.']);
    const gaze = r.echoes.find((e) => e.word === 'gaze' || e.word === 'gazed')!;
    expect(gaze.pairs).toHaveLength(1);
    expect(gaze.forms.length + 1).toBe(2);
  });

  it('respects the distance chosen', () => {
    const filler = Array.from({ length: 60 }, (_, i) => `word${'abcdefghij'[i % 10]}x`).join(' ');
    const texts = [`The lantern swung. ${filler} The lantern went out.`];
    expect(run(texts, [], 50).echoes.some((e) => e.word === 'lantern')).toBe(false);
    expect(run(texts, [], 100).echoes.some((e) => e.word === 'lantern')).toBe(true);
  });

  it('never counts glue words, contractions or names', () => {
    const r = run(['James said that he would go. James said he didn’t know. He looked and looked, and said nothing. James didn’t care.']);
    const words = r.echoes.map((e) => e.word);
    expect(words).not.toContain('said');
    expect(words).not.toContain('looked');
    expect(words).not.toContain('james');
    expect(words).not.toContain('didn’t');
  });
});

describe('words to watch', () => {
  it('counts every form, shown as the word typed', () => {
    const r = run(['Her gaze fell. He gazed back. Gazing, they waited.'], ['gaze', 'tightened']);
    expect(r.watched[0]).toMatchObject({ word: 'gaze', count: 3 });
    expect(r.watched[0]!.forms).toEqual(expect.arrayContaining(['gazed', 'gazing']));
    expect(r.watched[1]).toMatchObject({ word: 'tightened', count: 0, places: [] });
  });

  it('gives each place exactly', () => {
    const r = run(['First line.', 'Her gaze fell.'], ['gaze']);
    expect(r.watched[0]!.places).toEqual([{ paragraph: 1, start: 4, end: 8 }]);
  });
});

describe('used more than usual', () => {
  it('needs enough words to mean anything', () => {
    expect(run(['Her gaze fell. Her gaze lifted. Her gaze held. Her gaze dropped.']).longEnough).toBe(false);
  });

  it('finds a word leaned on far more than in everyday English', () => {
    const sentences = Array.from({ length: MIN_WORDS_FOR_OVERUSE / 8 }, (_, i) =>
      i % 8 === 0 ? 'Her gaze drifted slowly across the quiet room again.' : 'The weather in the town was mild for the season.');
    const r = run(sentences);
    expect(r.longEnough).toBe(true);
    const gaze = r.overused.find((w) => w.word === 'gaze')!;
    expect(gaze.count).toBe(sentences.filter((s) => s.includes('gaze')).length);
    expect(gaze.ratio!).toBeGreaterThan(10);
    expect(r.overused.some((w) => w.word === 'the')).toBe(false);
  });
});

describe('saving the settings', () => {
  it('keeps words to watch and the distance, and tidies them', () => {
    const raw = { version: 1, repetition: { watch: [' Gaze ', 'gaze', 'two words', 7, 'eyes'], echoDistance: 100 } };
    expect(validatePreferences(raw).preferences.repetition).toEqual({ watch: ['gaze', 'eyes'], echoDistance: 100 });
    expect(validatePreferences({ version: 1, repetition: { echoDistance: 77 } }).preferences.repetition.echoDistance).toBe(50);
  });
});
