# Manuscript tool (working name)

A free, private formatting and quality-control tool for authors. It finds and fixes formatting and typographical problems in a manuscript, such as straight quotes, stray spaces and inconsistent indents, without disturbing the author's own formatting.

Everything runs on the author's own device. Manuscripts are never uploaded anywhere.

The app is published at <https://jupenut.github.io/jupenut/>.

## Status: Stage 1, foundation

- **Paste with formatting.** Text pasted from Google Docs, Word, Pages, LibreOffice or anything else is cleaned, then read through the browser's own style engine into one manuscript model: paragraphs with alignment, indents, spacing and line spacing, holding runs of text with italic, bold, underline, font, size and links. Anything that didn't come through is listed.
- **Light edits** before checking: tap a paragraph to change its words. Formatting on untouched words stays as it was.
- **Copy out** as HTML and plain text together, with a fallback copy method and a "save as a web page" option. It never silently copies plain text only.
- **Preferences** (house style, a mode for each of the 22 checks, permanent exceptions) saved on the device, with export and import.
- **Installable and offline**, with an "update ready" prompt and an install guide on iPhone.

The checks themselves arrive in Stage 2 and Word files in Stage 3.

The Stage 0 experiments are still available at `/lab/` for capturing new clipboard samples and timing Word files.

## How it works

The original is never changed. A corrected document is always the original plus a list of small, reversible corrections. For Word files, only the characters being corrected are replaced inside the document's XML. Every other part of the file is copied byte for byte.

## Repository layout

| Path | What it holds |
| --- | --- |
| `src/engine/` | The engine: the manuscript model, the paste importer, copy-out, light edits and preferences. Plain TypeScript, so it can be tested on its own and reused in a native app later. |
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
