# Manuscript tool (working name)

A free, private formatting and quality-control tool for authors. It finds and fixes formatting and typographical problems in a manuscript, such as straight quotes, stray spaces and inconsistent indents, without disturbing the author's own formatting.

Everything runs on the author's own device. Manuscripts are never uploaded anywhere.

The app is published at <https://jupenut.github.io/jupenut/>.

## Status: Stage 4, review and history

- **Paste or open a Word file**, light edits, all 22 checks with automatic corrections only when certain, and saving a corrected Word file or copying the text out (Stages 1 to 3).
- **Review queue**: one finding at a time with Previous and Next. Accept, Ignore, Ignore all like this (same check, same text, this manuscript) or Always ignore (a permanent exception saved with the preferences).
- **History**: every correction, automatic or accepted, listed with Undo and Redo, plus Undo all. Undo is switching a correction off: the corrected version is always the original plus the active corrections, so any one can be undone in any order. Covered findings come back for review when the correction covering them is undone.
- **Before and after**: changed paragraphs side by side on larger screens, stacked on a phone, with changes marked.
- **Reports**: a CSV (opens in Excel, Numbers and Google Sheets) and a readable web page, with short excerpts for context.
- **Finish** clears the text and its history from the screen. (Saving progress across app restarts arrives in Stage 5.)
- Word files are saved with exactly the corrections that are switched on.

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
