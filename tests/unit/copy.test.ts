import { describe, expect, it } from 'vitest';
import { paragraphHtml, toHtml, toPlainText } from '../../src/engine/copy';
import { plainRun, type Manuscript, type Paragraph } from '../../src/engine/model';

const base: Paragraph = {
  id: 0, kind: 'paragraph', headingLevel: null, align: 'left', indentFirstPt: 36, indentLeftPt: 0,
  spaceBeforePt: 0, spaceAfterPt: 12, lineSpacing: 2, runs: [],
};

const manuscript = (paragraphs: Paragraph[], fontSize = true): Manuscript => ({
  source: 'paste', sourceApp: 'google-docs', paragraphs, reliable: { fontSize, spaceBefore: true }, notes: [],
});

describe('copying out', () => {
  const p: Paragraph = {
    ...base,
    runs: [
      plainRun('She said <no> & ', 'Times New Roman', 12),
      { ...plainRun('never', 'Times New Roman', 12), italic: true },
      { ...plainRun('.', 'Times New Roman', 12), link: 'https://example.com/?a=1&b="2"' },
    ],
  };

  it('writes paragraph formatting as inline styles', () => {
    const html = paragraphHtml(p, true);
    expect(html).toMatch(/^<div style="margin-top:0pt;margin-bottom:12pt;margin-left:0pt;margin-right:0pt;text-indent:36pt;text-align:left;color:#000000;line-height:2">/);
  });

  it('escapes text and link addresses', () => {
    const html = paragraphHtml(p, true);
    expect(html).toContain('She said &lt;no&gt; &amp; ');
    expect(html).toContain('href="https://example.com/?a=1&amp;b=&quot;2&quot;"');
  });

  it('marks italic with both a tag and a style', () => {
    expect(paragraphHtml(p, true)).toContain(`<em><span style="font-family:'Times New Roman';font-size:12pt;font-style:italic">never</span></em>`);
  });

  it('leaves out font sizes that can’t be trusted', () => {
    expect(toHtml(manuscript([p], false))).not.toContain('font-size');
    expect(toHtml(manuscript([p], true))).toContain('font-size:12pt');
  });

  it('writes blank lines the way the Google Docs app keeps them', () => {
    const html = toHtml(manuscript([{ ...base, runs: [] }]));
    expect(html).toMatch(/^<div style="[^"]*"><br><\/div>$/);
  });

  it('keeps blank paragraphs, line breaks, headings and rules', () => {
    const html = toHtml(
      manuscript([
        { ...base, kind: 'heading', headingLevel: 1, runs: [plainRun('Chapter One')] },
        { ...base, runs: [] },
        { ...base, runs: [plainRun('one\ntwo')] },
        { ...base, kind: 'rule' },
      ]),
    );
    expect(html).toContain('<h1 ');
    expect(html).toContain('><br></div>');
    expect(html).toContain('one<br>two');
    expect(html).toContain('<hr>');
  });

  it('writes bare paragraphs with no wrapper around them', () => {
    const html = toHtml(manuscript([{ ...base, runs: [plainRun('A')] }, { ...base, runs: [plainRun('B')] }]));
    expect(html).toMatch(/^<div style="[^"]*">A<\/div><div style="[^"]*">B<\/div>$/);
  });

  it('writes plain text one paragraph per line', () => {
    expect(toPlainText(manuscript([{ ...base, runs: [plainRun('A')] }, { ...base, runs: [] }, { ...base, runs: [plainRun('B')] }]))).toBe('A\n\nB');
  });
});
