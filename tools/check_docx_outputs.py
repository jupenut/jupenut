#!/usr/bin/env python3
"""Independent checks on the corrected Word files the tests produce.

Shares no code with the app:
1. Python's own ZIP reader verifies every checksum, and its XML parser checks
   every XML part is well formed (tools/validate_docx.py).
2. LibreOffice opens each corrected file and converts it to plain text, which
   must succeed and contain the corrected wording.

Run after the unit tests: python3 tools/check_docx_outputs.py tests/output/docx
"""

import pathlib
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from validate_docx import check  # noqa: E402

EXPECTED = ["“Come here,” she said. He didn’t move.", "The rain hadn’t stopped for three days… nobody mentioned it."]


def main(folder: str) -> int:
    files = sorted(pathlib.Path(folder).glob("*.docx"))
    if not files:
        print(f"No corrected files found in {folder}. Run the unit tests first.")
        return 1
    failures = 0
    soffice = shutil.which("soffice")
    for path in files:
        problems = check(path)
        if soffice:
            with tempfile.TemporaryDirectory() as tmp:
                result = subprocess.run(
                    [soffice, "--headless", "--convert-to", "txt:Text (encoded):UTF8", "--outdir", tmp, str(path)],
                    capture_output=True, timeout=180,
                )
                txt = pathlib.Path(tmp) / (path.stem + ".txt")
                if result.returncode != 0 or not txt.exists():
                    problems.append(f"LibreOffice couldn't open it: {result.stderr.decode(errors='replace')[:200]}")
                else:
                    text = txt.read_text(encoding="utf-8-sig")
                    for expected in EXPECTED:
                        if expected not in text:
                            problems.append(f"LibreOffice's copy is missing: {expected}")
        else:
            problems.append("LibreOffice isn't installed, so it couldn't check the file.")
        if problems:
            failures += 1
            print(f"FAIL {path.name}")
            for p in problems:
                print(f"     {p}")
        else:
            print(f"ok   {path.name} (Python and LibreOffice)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "tests/output/docx"))
