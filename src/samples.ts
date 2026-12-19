// The Try it samples: real passages from public domain books, with
// formatting mistakes added on purpose (see tools/make_samples.py). The
// tests check that Curly Quotes finds everything listed in `hidden`.

export interface SampleParagraph {
  /** h: heading, p: paragraph, s: scene break, b: blank line */
  k: 'h' | 'p' | 's' | 'b';
  /** The text, with _underscores_ around italics. */
  t: string;
}

export interface Sample {
  id: 'short' | 'medium' | 'whole-book';
  label: string;
  title: string;
  author: string;
  year: number;
  extract: string;
  words: number;
  /** The checks that find this sample's mistakes. */
  hidden: string[];
  spellingTip: boolean;
  gutenberg: string;
  wordFile?: string;
}

export const SAMPLES: Sample[] = [
  {
    id: 'short',
    label: 'Short',
    title: 'The Wind in the Willows',
    author: 'Kenneth Grahame',
    year: 1908,
    extract: 'The opening of chapter 1',
    words: 450,
    hidden: ['straight-quotes', 'straight-apostrophes', 'double-spaces', 'trailing-spaces', 'space-before-punctuation', 'missing-space', 'repeated-punctuation', 'tab-indents'],
    spellingTip: false,
    gutenberg: 'https://www.gutenberg.org/ebooks/289',
  },
  {
    id: 'medium',
    label: 'Medium',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    year: 1813,
    extract: 'Chapters 1 and 2',
    words: 1650,
    hidden: ['straight-quotes', 'straight-apostrophes', 'double-spaces', 'trailing-spaces', 'space-before-punctuation', 'missing-space', 'repeated-punctuation', 'tab-indents'],
    spellingTip: true,
    gutenberg: 'https://www.gutenberg.org/ebooks/1342',
  },
  {
    id: 'whole-book',
    label: 'Whole book',
    title: 'The Adventures of Sherlock Holmes',
    author: 'Arthur Conan Doyle',
    year: 1892,
    extract: 'All twelve stories',
    words: 105700,
    hidden: ['straight-quotes', 'straight-apostrophes', 'mixed-dashes', 'double-spaces', 'trailing-spaces', 'space-before-punctuation', 'missing-space', 'repeated-punctuation', 'tab-indents', 'scene-breaks'],
    spellingTip: true,
    gutenberg: 'https://www.gutenberg.org/ebooks/1661',
    wordFile: 'samples/The-Adventures-of-Sherlock-Holmes-sample.docx',
  },
];

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The sample as it would come from a word processor: indents, centred headings, italics. */
export function sampleHtml(paragraphs: SampleParagraph[]): string {
  const base = 'margin:0;white-space:pre-wrap;font-family:\'Times New Roman\',serif;font-size:12pt;line-height:1.5;';
  return paragraphs
    .map((p) => {
      const text = escape(p.t).replace(/_([^_]+)_/g, '<em>$1</em>');
      if (p.k === 'h') return `<p style="${base}text-align:center;font-weight:bold;margin-top:24pt;margin-bottom:12pt">${text}</p>`;
      if (p.k === 's') return `<p style="${base}text-align:center">${text}</p>`;
      if (p.k === 'b') return `<p style="${base}"><br></p>`;
      return `<p style="${base}text-indent:36pt">${text}</p>`;
    })
    .join('');
}

/** The sample as plain text, one paragraph per line. */
export function sampleText(paragraphs: SampleParagraph[]): string {
  return paragraphs.map((p) => p.t.replace(/_/g, '')).join('\n');
}
