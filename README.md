# Manuscript tool (working name)

A free, private formatting and quality-control tool for authors. It finds and fixes formatting and typographical problems in a manuscript, such as straight quotes, stray spaces and inconsistent indents, without disturbing the author's own formatting.

Everything runs on the author's own device. Manuscripts are never uploaded anywhere.

The app is published at <https://curlyquotes.uk/> (the old address, <https://jupenut.github.io/jupenut/>, forwards there).

## Status: Stage 5, large manuscripts

- **Paste or open a Word file**, all 32 checks, the review queue with undo, Show in text, Before and after on each correction, lists of changes, and saving a corrected Word file, saving pasted text as a new Word file, or copying the text out (Stages 1 to 4, refined since).
- **Picking up where you left off**: the text, any Word file, the check results and every review decision are saved on the device as you go. Reopening the app offers to carry on. Saved progress is deleted on Finish and clear, with Clear all temporary data (Settings), or automatically 7 days after it was last worked on. Preferences live in a separate store and are never touched.
- **Long manuscripts stay responsive**: review decisions rebuild only the paragraphs they touch; copy text is prepared in the background worker; the worker saves Word files and check results itself; review lists only draw groups that are open; the text is shown 100 paragraphs at a time.
- **Measured on a 200,000-word Word file** in desktop browsers (one at a time): opening 0.6–1.2 s, checking 1.5–2.4 s, and the longest screen freeze 0.02–0.16 s. The plan's targets (a full check under 15 seconds on an older iPhone, no freeze over 0.1 s) still need confirming on real devices.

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
