# Manuscript tool (working name)

A free, private formatting and quality-control tool for authors. It finds and fixes formatting and typographical problems in a manuscript, such as straight quotes, stray spaces and inconsistent indents, without disturbing the author's own formatting.

Everything runs on the author's own device. Manuscripts are never uploaded anywhere.

## Status: Stage 0 experiments

Two test pages answer the biggest technical questions before the real app is built. They are published at <https://jupenut.github.io/jupenut/>.

- **Clipboard probe** (`site/probe/`): shows what Pages, Google Docs, Word and other apps put on the clipboard, and what survives when formatted text is copied back out.
- **DOCX round trip** (`site/spike/`): opens a Word file, turns straight apostrophes inside words into curly ones, saves a new copy, and proves that nothing else changed. It includes a generated 200,000-word manuscript for timing tests.

## How it works

The original file is never changed. A corrected document is always the original plus a list of small, reversible corrections. For Word files, only the characters being corrected are replaced inside the document's XML. Every other part of the file is copied byte for byte.

## Repository layout

| Path | What it holds |
| --- | --- |
| `site/` | The pages that get published. There's no build step yet. |
| `site/lib/` | The engine: ZIP reading and writing, reading Word's XML, corrections, integrity checks and the test-file generator. |
| `tests/` | Automated tests, using Node's built-in test runner. |
| `tools/validate_docx.py` | An independent check using Python's own ZIP and XML readers. |
| `.github/workflows/` | Runs the tests on every change, publishes the site, and creates a preview link for each pull request. |

## Running the tests

You need Node 22 and Python 3. There are no dependencies to install.

```sh
npm test
npm run check-files
```

## Privacy

There is no server, no analytics and no external script or font. Each page carries a security policy that blocks outgoing connections, and the background worker removes its own network functions.

## Licence

Not chosen yet. It will be decided before the first public release.
