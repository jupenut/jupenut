#!/usr/bin/env python3
"""Builds the Try it samples from public domain books on Project Gutenberg.

Usage:
  python3 -I tools/make_samples.py WILLOWS.txt PRIDE.txt HOLMES.txt OUT_DIR

The inputs are the Project Gutenberg plain-text files of The Wind in the
Willows (#289), Pride and Prejudice (#1342) and The Adventures of Sherlock
Holmes (#1661, converted to UTF-8). Each output is JSON: a list of
paragraphs, each {"k": kind, "t": text} where kind is "h" (heading), "p"
(paragraph), "s" (scene break) or "b" (blank), and _underscores_ mark italics.

The authors' words are kept; formatting mistakes are added with a fixed
random seed, so running this again gives exactly the same samples. Holmes
already uses straight quotes and double hyphens throughout, so those are
left as Project Gutenberg has them.
"""

import json
import random
import re
import sys
from pathlib import Path


def body(path):
    text = Path(path).read_text(encoding='utf-8-sig').replace('\r\n', '\n')
    start = text.index('\n', text.index('*** START OF')) + 1
    end = text.index('*** END OF')
    return text[start:end]


def paragraphs(text):
    """Joins the hard-wrapped lines of each paragraph."""
    out = []
    for block in re.split(r'\n\s*\n', text):
        lines = [l.strip() for l in block.strip().split('\n')]
        joined = ' '.join(l for l in lines if l)
        joined = re.sub(r'\s+', ' ', joined).strip()
        if joined:
            out.append(joined)
    return out


SENTENCE_GAP = re.compile(r'(?<=[.!?][”"’\']) (?=[“"A-Z])|(?<=[.!?]) (?=[“"A-Z])')


class Breaker:
    """Adds formatting mistakes to a paragraph, as a careless paste might."""

    def __init__(self, seed, rates):
        self.rng = random.Random(seed)
        self.rates = rates

    def hit(self, name):
        return self.rng.random() < self.rates.get(name, 0)

    def text(self, t):
        r = self.rng
        if self.rates.get('straighten'):
            t = ''.join(
                ('"' if c in '“”' else "'") if c in '“”‘’' and r.random() < self.rates['straighten'] else c
                for c in t
            )
        if self.hit('dash'):
            if '—' in t:
                t = t.replace('—', r.choice([' - ', '--', ' — ']), 1)
            else:
                # Only a lone double hyphen: Grahame's long ---- dashes stay as they are.
                lone = list(re.finditer(r'(?<!-)--(?!-)', t))
                if lone:
                    m = r.choice(lone)
                    t = t[:m.start()] + r.choice([' - ', '—', ' -- ']) + t[m.end():]
        if self.hit('double_space'):
            gaps = list(SENTENCE_GAP.finditer(t))
            if gaps:
                g = r.choice(gaps)
                t = t[:g.start()] + '  ' + t[g.end():]
        if self.hit('space_before'):
            spots = [m.start() for m in re.finditer(r'(?<=[a-z])[,;]', t)]
            if spots:
                i = r.choice(spots)
                t = t[:i] + ' ' + t[i:]
        if self.hit('missing_space'):
            spots = [m.start() for m in re.finditer(r'(?<=[a-z]), (?=[a-z])', t)]
            if spots:
                i = r.choice(spots)
                t = t[:i + 1] + t[i + 2:]
        if self.hit('doubled'):
            spots = [m.start() for m in re.finditer(r'(?<=[a-z])[!?,](?=[ ”"])', t)]
            if spots:
                i = r.choice(spots)
                t = t[:i + 1] + t[i] + t[i + 1:]
        if self.hit('indent'):
            t = r.choice(['    ', '\t', '   ']) + t
        if self.hit('trailing'):
            t = t + r.choice([' ', '  '])
        return t

    def run(self, items):
        out = []
        for kind, t in items:
            if kind == 'p':
                out.append({'k': 'p', 't': self.text(t)})
                if self.hit('blank'):
                    out.append({'k': 'b', 't': ''})
            else:
                out.append({'k': kind, 't': t})
        return out


def short_sample(willows):
    paras = paragraphs(body(willows))
    start = next(i for i, p in enumerate(paras) if p.startswith('The Mole had been working very hard'))
    items = [('p', p) for p in paras[start:start + 3]]
    rates = dict(straighten=0.5, dash=1, double_space=1, space_before=0.4, missing_space=0.4,
                 doubled=0.7, indent=0.4, trailing=0.5)
    return Breaker(289, rates).run(items)


def medium_sample(pride):
    paras = paragraphs(body(pride))
    start = paras.index('Chapter 1')
    end = paras.index('Chapter 3')
    items = []
    for p in paras[start:end]:
        if re.fullmatch(r'Chapter \d+', p):
            items.append(('h', p))
        else:
            items.append(('p', p))
    rates = dict(straighten=0.3, dash=0.5, double_space=0.15, space_before=0.06, missing_space=0.05,
                 doubled=0.04, indent=0.06, trailing=0.1, blank=0.03)
    return Breaker(1342, rates).run(items)


def whole_sample(holmes):
    paras = paragraphs(body(holmes))
    start = paras.index('ADVENTURE I. A SCANDAL IN BOHEMIA')
    items = []
    markers = ['* * *', '***', '* * *', '#', '* * *']
    count = 0
    for p in paras[start:]:
        if re.fullmatch(r'(ADVENTURE [IVX]+\.|[IVX]+\.) [A-Z].*', p) and p.upper() == p:
            items.append(('h', p))
        elif re.fullmatch(r'[IVX]+\.', p):
            # The parts of each story become scene breaks (the first follows the heading).
            if p != 'I.':
                items.append(('s', markers[count % len(markers)]))
                count += 1
        else:
            items.append(('p', p))
    rates = dict(dash=0.25, double_space=0.08, space_before=0.02, missing_space=0.02,
                 doubled=0.01, indent=0.02, trailing=0.05, blank=0.01)
    return Breaker(1661, rates).run(items)


def write_docx(items, path):
    """The whole book as a Word file, set out like a typical manuscript."""
    from docx import Document
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.shared import Pt, Inches

    doc = Document()
    normal = doc.styles['Normal']
    normal.font.name = 'Times New Roman'
    normal.font.size = Pt(12)
    normal.paragraph_format.space_after = Pt(0)
    normal.paragraph_format.line_spacing = 1.5
    core = doc.core_properties
    core.title = 'The Adventures of Sherlock Holmes (Curly Quotes sample)'
    core.author = 'Arthur Conan Doyle'
    core.comments = 'Public domain text from Project Gutenberg, with formatting mistakes added on purpose.'
    for item in items:
        para = doc.add_paragraph()
        if item['k'] == 'h':
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            para.paragraph_format.space_before = Pt(24)
            para.paragraph_format.space_after = Pt(12)
            para.paragraph_format.page_break_before = item is not items[0]
            para.add_run(item['t']).bold = True
        elif item['k'] == 's':
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            para.add_run(item['t'])
        elif item['k'] == 'p':
            para.paragraph_format.first_line_indent = Inches(0.5)
            for i, part in enumerate(item['t'].split('_')):
                if part:
                    para.add_run(part).italic = i % 2 == 1
    doc.save(path)


def words(items):
    return sum(len(re.findall(r"[A-Za-z’']+", i['t'])) for i in items)


def main(willows, pride, holmes, out_dir):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for name, items in [('short', short_sample(willows)), ('medium', medium_sample(pride)), ('whole-book', whole_sample(holmes))]:
        (out / f'{name}.json').write_text(json.dumps(items, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
        print(f'{name}: {len(items)} paragraphs, {words(items)} words', file=sys.stderr)
        if name == 'whole-book':
            write_docx(items, out / 'The-Adventures-of-Sherlock-Holmes-sample.docx')


if __name__ == '__main__':
    main(*sys.argv[1:5])
