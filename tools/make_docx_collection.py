#!/usr/bin/env python3
"""Builds the Word test collection in tests/fixtures/docx.

Files come from two independent programs: python-docx (which writes XML the
way Word does) and LibreOffice (which re-saves them in its own style). Each
one carries the awkward things real manuscripts have: headings, split runs,
tables, headers and footers with page numbers, section breaks, hyperlinks,
footnotes and a tracked change.

Run once with `python3 tools/make_docx_collection.py`; the files are
committed, so the tests don't need python-docx or LibreOffice to read them.
"""

import copy
import pathlib
import shutil
import subprocess
import sys
import tempfile
import zipfile

import docx
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt

OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "tests/fixtures/docx")
W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"

STORY = [
    ('"Come here," she said.  He didn\'t move.', None),
    ("The rain hadn't stopped for three days... nobody mentioned it.", None),
    ("He waved - then left. The girls' coats hung by the door.", None),
    ("'Tis the season, she supposed, for goin' nowhere fast.", None),
    ("What?? Nobody ever listened , not once.", None),
]


def add_split_run_paragraph(document, pieces):
    """One paragraph made of several runs, as Word does after editing."""
    p = document.add_paragraph()
    for text, italic in pieces:
        run = p.add_run(text)
        run.italic = italic
    return p


def add_page_number_footer(section):
    p = section.footer.paragraphs[0]
    run = p.add_run()
    for kind, text in (("begin", None), (None, "PAGE"), ("separate", None), (None, None), ("end", None)):
        if kind:
            el = OxmlElement("w:fldChar")
            el.set(qn("w:fldCharType"), kind)
            run._r.append(el)
        elif text:
            instr = OxmlElement("w:instrText")
            instr.text = text
            run._r.append(instr)
        else:
            t = OxmlElement("w:t")
            t.text = "1"
            run._r.append(t)


def add_hyperlink(paragraph, url, text):
    part = paragraph.part
    r_id = part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    link = OxmlElement("w:hyperlink")
    link.set(qn("r:id"), r_id)
    run = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = text
    run.append(t)
    link.append(run)
    paragraph._p.append(link)


def add_tracked_insertion(paragraph, text):
    ins = OxmlElement("w:ins")
    ins.set(qn("w:id"), "901")
    ins.set(qn("w:author"), "Editor")
    ins.set(qn("w:date"), "2026-01-01T00:00:00Z")
    run = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
    t.text = text
    run.append(t)
    ins.append(run)
    paragraph._p.append(ins)


def build_novel(path):
    document = docx.Document()
    normal = document.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12)
    normal.paragraph_format.first_line_indent = Pt(36)
    normal.paragraph_format.space_after = Pt(0)
    normal.paragraph_format.line_spacing = 2

    document.add_paragraph("My Novel").alignment = WD_ALIGN_PARAGRAPH.CENTER
    document.add_paragraph("by A. Writer").alignment = WD_ALIGN_PARAGRAPH.CENTER

    for chapter in ("Chapter One", "Chapter Two"):
        heading = document.add_heading(chapter, level=1)
        heading.alignment = WD_ALIGN_PARAGRAPH.CENTER
        opening = document.add_paragraph("The first paragraph of the chapter sets the scene quietly.")
        opening.paragraph_format.first_line_indent = Pt(0)
        for text, _ in STORY:
            document.add_paragraph(text)
        add_split_run_paragraph(document, [("She whispered, '", False), ("Never", True), (".' Then", False), (" silence...", False)])
        p = document.add_paragraph("\tA tab used as an indent.")
        p.paragraph_format.first_line_indent = Pt(0)
        scene = document.add_paragraph("* * *")
        scene.alignment = WD_ALIGN_PARAGRAPH.CENTER
        document.add_paragraph("After the break, the story carried on.")
        link_paragraph = document.add_paragraph("See ")
        add_hyperlink(link_paragraph, "https://example.com/", "the website")
        link_paragraph.add_run(" for more.")
        tracked = document.add_paragraph("An editor added ")
        add_tracked_insertion(tracked, '"this bit"')
        tracked.add_run(" later.")
        if chapter == "Chapter One":
            table = document.add_table(rows=1, cols=2)
            table.cell(0, 0).text = '"In a table," it said.'
            table.cell(0, 1).text = "Second cell."
            section = document.add_section(WD_SECTION.NEW_PAGE)
            add_page_number_footer(section)

    section = document.sections[0]
    section.header.paragraphs[0].text = "MY NOVEL  -  A. Writer"
    add_page_number_footer(section)
    document.save(path)


def add_footnotes(path):
    """python-docx can't write footnotes, so they're added to the package directly."""
    footnotes = (
        f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<w:footnotes xmlns:w="{W}">'
        f'<w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>'
        f'<w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'
        f'<w:footnote w:id="1"><w:p><w:r><w:footnoteRef/></w:r><w:r><w:t xml:space="preserve"> A note with "straight quotes"  and two spaces.</w:t></w:r></w:p></w:footnote>'
        f"</w:footnotes>"
    )
    tmp = path.with_suffix(".tmp")
    with zipfile.ZipFile(path) as src, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as dst:
        for item in src.infolist():
            data = src.read(item.filename)
            if item.filename == "[Content_Types].xml":
                data = data.replace(
                    b"</Types>",
                    b'<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/></Types>',
                )
            elif item.filename == "word/_rels/document.xml.rels":
                data = data.replace(
                    b"</Relationships>",
                    b'<Relationship Id="rIdFootnotes" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/></Relationships>',
                )
            elif item.filename == "word/document.xml":
                data = data.replace(
                    b"<w:t>After the break, the story carried on.</w:t></w:r>",
                    b'<w:t>After the break, the story carried on.</w:t></w:r><w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteReference w:id="1"/></w:r>',
                    1,
                )
            dst.writestr(item, data)
        dst.writestr("word/footnotes.xml", footnotes)
    tmp.replace(path)


def libreoffice_copy(source, target):
    """Re-saves a file through LibreOffice, so its XML comes out in LibreOffice's style."""
    soffice = shutil.which("soffice")
    if not soffice:
        print("LibreOffice isn't installed; skipping", target.name)
        return
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            [soffice, "--headless", "--convert-to", "docx:MS Word 2007 XML", "--outdir", tmp, str(source)],
            check=True, capture_output=True, timeout=120,
        )
        produced = pathlib.Path(tmp) / (source.stem + ".docx")
        shutil.move(str(produced), target)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    novel = OUT / "python-docx-novel.docx"
    build_novel(novel)
    add_footnotes(novel)
    with tempfile.TemporaryDirectory() as tmp:
        staged = pathlib.Path(tmp) / "libreoffice-novel.docx"
        shutil.copy(novel, staged)
        libreoffice_copy(staged, OUT / "libreoffice-novel.docx")
    for f in sorted(OUT.glob("*.docx")):
        print(f.name, f.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
