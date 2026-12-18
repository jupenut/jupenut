# Manuscript tool (working name)

A free, private formatting and quality-control tool for authors. It finds and fixes formatting and typographical problems in a manuscript, such as straight quotes, stray spaces and inconsistent indents, without disturbing the author's own formatting.

Everything runs on the author's own device. Manuscripts are never uploaded anywhere.

The app is published at <https://jupenut.github.io/jupenut/>.

## Status: Stage 2, the correction engine

- **Paste with formatting**, light edits before checking, **copy out** with formatting, **settings** with export and import, and **offline install** (Stage 1).
- **All 22 checks**, from straight quotes to page breaks. Each finding has a confidence level: only certain ones are corrected automatically, and anything less goes to review. Characters with mixed formatting are never corrected automatically.
- **Paragraph labelling** first: chapter headings (by wording and styling), subtitles, scene breaks, chapter and scene openings and front matter, so layout checks compare like with like.
- **The manuscript's own patterns**: indent, spacing, alignment and font are compared with the author's usual body text, not a fixed rule.
- **Checks run in a background worker** with its network tools removed, with progress and a Stop button.
- **Results** grouped by check, with location, a before-and-after excerpt and a plain-English reason.

Reviewing findings one by one and undo arrive in Stage 4, and Word files in Stage 3.

The Stage 0 experiments are still available at `/lab/` for capturing new clipboard samples and timing Word files.

## How it works

The original is never changed. A corrected document is always the original plus a list of small, reversible corrections. For Word files, only the characters being corrected are replaced inside the document's XML. Every other part of the file is copied byte for byte.

## Repository layout

| Path | What it holds |
| --- | --- |
| `src/engine/` | The engine: the manuscript model, the paste importer, labelling, the checks (`src/engine/checks/`, one file per group), the scan, copy-out, light edits and preferences. Plain TypeScript, so it can be tested on its own and reused in a native app later. |
| `src/lib/` | Browser glue: the sealed frame the paste is read in, the clipboard, file saving and on-device storage. |
| `src/ui/`, `src/App.svelte` | The interface, in Svelte. |
| `public/lab/` | The Stage 0 test pages, published as they were. |
| `tests/unit/` | Engine tests (Vitest). |
| `tests/browser/` | Browser tests in Chromium, Firefox and WebKit (Playwright), including clipboard samples replayed through the importer. |
| `tests/fixtures/clipboard/` | Clipboard samples. See the README there. |
| `tests/stage0/` | The Stage 0 DOCX round-trip tests. |
| `tools/` | The independent DOCX validator and the icon generator. |
| `.github/workflows/` | Runs every test on every change, publishes the app, and creates a preview link for each pull request. |

## Running it

You need Node 22 and Python 3.

```sh
npm ci
npm run dev            # the app at http://localhost:5173/
npm run check          # types and Svelte components
npm test               # engine tests
npm run test:stage0    # Stage 0 DOCX tests
npm run build
npx playwright install chromium firefox webkit
npm run test:browser   # browser tests in three engines
```

## Privacy

There is no server, no analytics and no external script or font. The page carries a security policy that blocks connections to anywhere but its own address, and a browser test proves it. Pasted HTML is cleaned of scripts, images and remote styles, then read inside a frame that can't run scripts or load anything.

## Licence

Not chosen yet. It will be decided before the first public release.
