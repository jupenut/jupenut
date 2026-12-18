#!/usr/bin/env python3
"""Independent checks for DOCX files, using only Python's standard library.

This deliberately shares no code with the app: Python's own ZIP reader
checks every part's checksum, and its own XML parser checks that every
XML part is well formed. Run: python3 tools/validate_docx.py <folder>
"""

import pathlib
import sys
import zipfile
import xml.etree.ElementTree as ET

REQUIRED = ["[Content_Types].xml", "_rels/.rels", "word/document.xml"]


def check(path: pathlib.Path) -> list[str]:
    problems = []
    try:
        with zipfile.ZipFile(path) as archive:
            bad = archive.testzip()
            if bad:
                problems.append(f"checksum failure in {bad}")
            names = archive.namelist()
            for required in REQUIRED:
                if required not in names:
                    problems.append(f"missing {required}")
            for name in names:
                if name.endswith((".xml", ".rels")):
                    try:
                        ET.fromstring(archive.read(name))
                    except ET.ParseError as error:
                        problems.append(f"{name} is not well-formed XML ({error})")
    except zipfile.BadZipFile as error:
        problems.append(f"not a valid ZIP file ({error})")
    return problems


def main() -> int:
    folder = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "tests/output")
    files = sorted(folder.glob("*.docx"))
    if not files:
        print(f"No .docx files found in {folder}")
        return 1
    failed = 0
    for path in files:
        problems = check(path)
        if problems:
            failed += 1
            print(f"FAIL {path.name}")
            for problem in problems:
                print(f"     {problem}")
        else:
            print(f"ok   {path.name}")
    print(f"{len(files) - failed} of {len(files)} files passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
