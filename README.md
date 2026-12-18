# Manuscript tool (working name)

A free, private formatting and quality-control tool for authors. It finds and fixes formatting and typographical problems in a manuscript, such as straight quotes, stray spaces and inconsistent indents, without disturbing the author's own formatting.

Everything runs on the author's own device. Manuscripts are never uploaded anywhere.

The app is published at <https://jupenut.github.io/jupenut/>.

## Status: Stage 3, Word files

- **Paste with formatting**, light edits, **copy out**, **settings** with export and import, and **offline install** (Stage 1).
- **All 22 checks** with confidence levels, paragraph labelling and the manuscript's own patterns, run in a background worker (Stage 2).
- **Word files** (Stage 3): a .docx is opened in the background worker into the same model as pasted text, including footnotes and endnotes, with real formatting worked out from Word's defaults, styles (including bold and italic toggling), theme fonts and direct formatting. Saving writes only the corrected characters into a copy (`Name_Corrected.docx`); every other byte of every other part stays the same.
- **Integrity checks before saving**: the changed XML is well formed, every paragraph equals the original plus its logged corrections, the file with all text blanked out is unchanged apart from logged paragraph formatting, paragraph formatting resolves exactly as intended, and the new ZIP reopens with every checksum passing. Any failure blocks the download.
- **Never touched**: tracked changes, fields such as page numbers, text boxes, headers and footers, and section breaks. Corrections that can't be made safely are held back and listed.
- **Clear messages** for .doc, .pages, .odt and password-protected files.

Reviewing findings one by one and undo arrive in Stage 4.

The Stage 0 experiments are still available at `/lab/` for capturing new clipboard samples and timing Word files.

## How it works

The original is never changed. A corrected document is always the original plus a list of small, reversible corrections. For Word files, only the characters being corrected are replaced inside the document's XML. Every other part of the file is copied byte for byte.

## Repository layout

| Path | What it holds |
| --- | --- |
| `src/engine/` | The engine: the manuscript model, the paste importer, the Word-file reader and writer (`src/engine/docx/`), labelling, the checks (`src/engine/checks/`, one file per group), the scan, copy-out, light edits and preferences. Plain TypeScript, so it can be tested on its own and reused in a native app later. |
| `src/lib/` | Browser glue: the sealed frame the paste is read in, the clipboard, file saving and on-device storage. |
| `src/ui/`, `src/App.svelte` | The interface, in Svelte. |
| `public/lab/` | The Stage 0 test pages, published as they were. |
| `tests/unit/` | Engine tests (Vitest). |
| `tests/browser/` | Browser tests in Chromium, Firefox and WebKit (Playwright), including clipboard samples replayed through the importer. |
| `tests/fixtures/clipboard/` | Clipboard samples. See the README there. |
| `tests/fixtures/docx/` | The Word test collection, made by python-docx and LibreOffice (`npm run docx-collection` rebuilds it). |
| `tests/stage0/` | The Stage 0 DOCX round-trip tests. |
| `tools/` | The independent Word-file checks (Python and LibreOffice), the collection builder and the icon generator. |
| `.github/workflows/` | Runs every test on every change, publishes the app, and creates a preview link for each pull request. |

## Running it

You need Node 22 and Python 3.

```sh
npm ci
npm run dev            # the app at http://localhost:5173/
npm run check          # types and Svelte components
npm test               # engine tests
npm run test:stage0    # Stage 0 DOCX tests
npm run check-docx-out # corrected Word files, checked by Python and LibreOffice
npm run build
npx playwright install chromium firefox webkit
npm run test:browser   # browser tests in three engines
```

## Privacy

There is no server, no analytics and no external script or font. The page carries a security policy that blocks connections to anywhere but its own address, and a browser test proves it. Pasted HTML is cleaned of scripts, images and remote styles, then read inside a frame that can't run scripts or load anything.

## Licence

Not chosen yet. It will be decided before the first public release.
