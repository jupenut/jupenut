// The Try it samples promise what's hidden in them; this checks Curly Quotes
// really finds each of those, and that the spelling tip is true.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { scanManuscript } from '../../src/engine/scan';
import { fromPlainText } from '../../src/engine/paste/assemble';
import { defaultPreferences } from '../../src/engine/prefs';
import { SAMPLES, sampleHtml, sampleText, type SampleParagraph } from '../../src/samples';

const load = (id: string) => JSON.parse(readFileSync(`public/samples/${id}.json`, 'utf8')) as SampleParagraph[];

describe('Try it samples', () => {
  for (const sample of SAMPLES) {
    it(`${sample.title}: everything listed as hidden is found`, () => {
      const paragraphs = load(sample.id);
      const found = new Set(scanManuscript(fromPlainText(sampleText(paragraphs)), defaultPreferences()).decisions.map((d) => d.finding.check));
      for (const id of sample.hidden) expect(found, id).toContain(id);
    });

    it(`${sample.title}: the word count shown is about right`, () => {
      const words = sampleText(load(sample.id)).match(/[A-Za-z’']+/g)!.length;
      expect(Math.abs(words - sample.words) / sample.words).toBeLessThan(0.02);
    });

    if (sample.spellingTip) {
      it(`${sample.title}: American English spelling finds British spellings`, () => {
        const prefs = { ...defaultPreferences(), spelling: 'american' as const };
        const found = scanManuscript(fromPlainText(sampleText(load(sample.id))), prefs).decisions.filter((d) => d.finding.check === 'spelling');
        expect(found.length).toBeGreaterThan(0);
      });
    }
  }

  it('turns italics and headings into formatting', () => {
    const html = sampleHtml([{ k: 'h', t: 'Chapter 1' }, { k: 'p', t: 'You _do_ <want> it' }, { k: 'b', t: '' }]);
    expect(html).toContain('font-weight:bold');
    expect(html).toContain('You <em>do</em> &lt;want&gt; it');
    expect(html).toContain('<br>');
    expect(sampleText([{ k: 'p', t: 'You _do_' }])).toBe('You do');
  });
});
