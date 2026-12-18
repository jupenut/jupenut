<script lang="ts">
  import { tick } from 'svelte';
  import { paragraphText, wordCount, type Manuscript } from '../engine/model';
  import { editParagraphText } from '../engine/edit';
  import { toHtml, toPlainText, toWebPage } from '../engine/copy';
  import { sourceName } from '../engine/paste/detect';
  import { copyFormatted, type PreparedCopy } from '../lib/copy-out';
  import { saveFile } from '../lib/save-file';
  import { runScan, saveCorrectedWordFile, ScanCancelled, type WordFile } from '../lib/scan-runner';
  import type { SavedWordFile } from '../engine/docx';
  import { prefsState } from '../lib/prefs-state.svelte';
  import type { ScanResult } from '../engine/scan';
  import type { Preferences } from '../engine/prefs';
  import ParagraphView from './ParagraphView.svelte';
  import Results from './Results.svelte';

  let { manuscript = $bindable(), wordFile = null, onclear }: { manuscript: Manuscript; wordFile?: WordFile | null; onclear: () => void } = $props();

  const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  const PAGE_SIZE = 200;
  let page = $state(0);
  let editing: number | null = $state(null);
  let draft = $state('');
  let copyMessage = $state('');
  let copyKind: '' | 'good' | 'bad' = $state('');
  let copyFailed = $state(false);

  // Checking. The original is never changed: the results hold a corrected copy.
  let scan = $state<ScanResult | null>(null);
  let checking = $state(false);
  let checkProgress = $state(0);
  let checkMessage = $state('');
  let controller: AbortController | null = null;

  /** What's shown and copied: the corrected text once checked, otherwise the original. */
  const shown = $derived(scan ? scan.corrected : manuscript);
  const total = $derived(manuscript.paragraphs.length);
  const pages = $derived(Math.max(1, Math.ceil(shown.paragraphs.length / PAGE_SIZE)));
  const visible = $derived(shown.paragraphs.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
  const words = $derived(wordCount(manuscript));

  async function check(): Promise<void> {
    editing = null;
    checking = true;
    checkProgress = 0;
    checkMessage = '';
    controller = new AbortController();
    try {
      const prefs = $state.snapshot(prefsState.prefs) as Preferences;
      scan = await runScan($state.snapshot(manuscript) as Manuscript, prefs, (f) => (checkProgress = f), controller.signal);
      page = 0;
      copyMessage = '';
    } catch (error) {
      checkMessage = error instanceof ScanCancelled ? 'Checking stopped. Nothing was changed.' : `The check couldn’t finish: ${error instanceof Error ? error.message : String(error)}`;
    } finally {
      checking = false;
      controller = null;
    }
  }

  // For Word files, the corrected copy is prepared as soon as checking ends, so
  // tapping Save can hand it straight to the share sheet (Safari requires that).
  let saved = $state.raw<SavedWordFile | null>(null);
  let preparing = $state(false);
  let saveError = $state('');
  $effect(() => {
    const result = scan;
    const file = wordFile;
    saved = null;
    saveError = '';
    if (!result || !file) return;
    let current = true;
    preparing = true;
    const corrections = $state.snapshot(result.decisions.filter((d) => d.outcome === 'corrected').map((d) => d.finding)) as typeof result.decisions[number]['finding'][];
    saveCorrectedWordFile(file.bytes, file.name, corrections)
      .then((out) => { if (current) saved = out; })
      .catch((error) => { if (current) saveError = error instanceof Error ? error.message : String(error); })
      .finally(() => { if (current) preparing = false; });
    return () => { current = false; };
  });

  async function saveWord(): Promise<void> {
    if (!saved?.bytes) return;
    const outcome = await saveFile(saved.bytes as BlobPart, saved.name, DOCX_TYPE);
    if (outcome !== 'cancelled') {
      copyMessage = `Saved as ${saved.name}. Your original file hasn’t been touched.`;
      copyKind = 'good';
    }
  }

  function backToEditing(): void {
    if (!confirm(wordFile ? 'Set all the corrections aside? Checking again redoes them.' : 'Go back to editing? The automatic corrections are set aside; checking again redoes them.')) return;
    scan = null;
    page = 0;
    copyMessage = '';
  }

  // Safari only allows copying during the tap itself, so the clipboard
  // contents are prepared ahead, whenever the text changes.
  let prepared: PreparedCopy | null = $state(null);
  $effect(() => {
    const current = shown;
    prepared = null;
    const timer = setTimeout(() => {
      prepared = { html: toHtml(current), text: toPlainText(current) };
    }, 50);
    return () => clearTimeout(timer);
  });

  async function copy(): Promise<void> {
    if (!prepared) {
      copyMessage = 'Still getting the text ready. Try again in a moment.';
      copyKind = '';
      return;
    }
    const outcome = await copyFormatted(prepared);
    if (outcome === 'failed') {
      copyMessage = 'This browser wouldn’t copy formatted text. Save it as a web page instead, then open that in your writing app.';
      copyKind = 'bad';
      copyFailed = true;
    } else {
      copyMessage = 'Copied with formatting. Paste it into your writing app.';
      copyKind = 'good';
    }
  }

  async function saveWebPage(): Promise<void> {
    const outcome = await saveFile(toWebPage(shown, 'Checked text'), 'Checked text.html', 'text/html');
    if (outcome !== 'cancelled') {
      copyMessage = 'Saved. Google Docs and Word can both open it with the formatting.';
      copyKind = 'good';
    }
  }

  async function startEdit(id: number): Promise<void> {
    const paragraph = manuscript.paragraphs[id];
    if (!paragraph || paragraph.kind === 'rule') return;
    editing = id;
    draft = paragraphText(paragraph);
    await tick();
    document.getElementById(`edit-${id}`)?.focus();
  }

  function saveEdit(): void {
    if (editing === null) return;
    const id = editing;
    const paragraph = manuscript.paragraphs[id];
    if (paragraph) {
      const updated = editParagraphText(paragraph, draft.replace(/\r\n?/g, '\n'));
      if (updated !== paragraph) {
        const paragraphs = manuscript.paragraphs.slice();
        paragraphs[id] = updated;
        manuscript = { ...manuscript, paragraphs };
      }
    }
    editing = null;
  }

  function goTo(p: number): void {
    page = Math.min(pages - 1, Math.max(0, p));
    editing = null;
    document.getElementById('manuscript-top')?.scrollIntoView();
  }

  function clear(): void {
    if (confirm('Start again? The pasted text will be cleared from this screen.')) onclear();
  }

  const fmt = (n: number) => n.toLocaleString('en-GB');
</script>

<section aria-labelledby="manuscript-heading">
  <h1 id="manuscript-heading">Your text</h1>
  <p class="lead">
    {manuscript.source === 'docx' ? `Opened ${manuscript.fileName ?? 'a Word file'}` : `Pasted from ${sourceName(manuscript.sourceApp)}`}: {fmt(words)} {words === 1 ? 'word' : 'words'}, {fmt(total)}
    {total === 1 ? 'paragraph' : 'paragraphs'}.
  </p>

  {#if manuscript.notes.length}
    <div class="warning" role="note">
      <strong>Worth knowing</strong>
      <ul>
        {#each manuscript.notes as note (note.code)}
          <li>{note.message}</li>
        {/each}
      </ul>
    </div>
  {/if}

  <div class="card actions">
    <div class="row">
      {#if !scan}
        <button type="button" onclick={check} disabled={checking}>Check this text</button>
      {/if}
      {#if scan && wordFile}
        <button type="button" onclick={saveWord} disabled={!saved?.bytes}>{preparing ? 'Preparing the Word file…' : 'Save corrected Word file'}</button>
      {/if}
      <button type="button" class={scan && !wordFile ? '' : 'secondary'} onclick={copy} disabled={checking}>Copy with formatting</button>
      <button type="button" class="secondary" onclick={saveWebPage} disabled={checking}>Save as a web page</button>
      {#if scan}
        <button type="button" class="secondary" onclick={backToEditing}>{wordFile ? 'Set corrections aside' : 'Back to editing'}</button>
      {/if}
      <button type="button" class="secondary" onclick={clear} disabled={checking}>Start again</button>
    </div>
    {#if checking}
      <div class="progress" role="progressbar" aria-label="Checking" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(checkProgress * 100)}>
        <i style={`width:${Math.round(checkProgress * 100)}%`}></i>
      </div>
      <div class="row"><button type="button" class="secondary" onclick={() => controller?.abort()}>Stop</button></div>
    {/if}
    <p class="status" aria-live="polite">{checkMessage}</p>
    <p class={`status ${copyKind}`} aria-live="polite">{copyMessage}</p>
    {#if scan && wordFile}
      {#if saved && saved.bytes}
        <p class="status good">Every integrity check passed: only the corrected characters changed, and everything else in the file is exactly as it was.</p>
        {#if saved.heldBack.length}
          <div class="warning" role="note">
            <strong>{fmt(saved.heldBack.length)} {saved.heldBack.length === 1 ? 'correction wasn’t' : 'corrections weren’t'} made in the file</strong>, because doing so wasn’t safe:
            <ul>{#each [...new Set(saved.heldBack.map((h) => h.reason))] as reason (reason)}<li>{reason}</li>{/each}</ul>
          </div>
        {/if}
      {:else if saved}
        <div class="warning" role="alert">
          <strong>The corrected file failed its integrity checks, so it can’t be saved.</strong> Your original is safe. Please report this:
          <ul>{#each saved.problems as problem (problem)}<li>{problem}</li>{/each}</ul>
        </div>
      {:else if saveError}
        <p class="status bad" role="alert">The corrected file couldn’t be prepared: {saveError}</p>
      {/if}
    {/if}
    {#if !copyFailed && !scan && wordFile}
      <p class="note">To change the words themselves, edit the file in Word or Google Docs and open it again.</p>
    {:else if !copyFailed && !scan}
      <p class="note">Before checking you can make light edits: tap a paragraph to change its words. Formatting on the words you don’t change stays exactly as it was.</p>
    {:else if scan}
      <p class="note">The text below and anything you copy include the automatic corrections. Going through the suggestions one by one, and undoing corrections, arrive in the next update.</p>
    {/if}
  </div>

  {#if scan}
    <Results result={scan} original={manuscript} />
  {/if}

  <div id="manuscript-top"></div>
  {#if pages > 1}
    <nav class="pager" aria-label="Pages of paragraphs">
      <button type="button" class="secondary" onclick={() => goTo(page - 1)} disabled={page === 0}>Previous</button>
      <span>Paragraphs {fmt(page * PAGE_SIZE + 1)}–{fmt(Math.min(shown.paragraphs.length, (page + 1) * PAGE_SIZE))} of {fmt(shown.paragraphs.length)}</span>
      <button type="button" class="secondary" onclick={() => goTo(page + 1)} disabled={page >= pages - 1}>Next</button>
    </nav>
  {/if}

  <div class="sheet" lang="en">
    {#each visible as paragraph (paragraph.id)}
      {#if editing === paragraph.id}
        <div class="editor">
          <label for={`edit-${paragraph.id}`} class="visually-hidden">Edit paragraph {paragraph.id + 1}</label>
          <textarea id={`edit-${paragraph.id}`} bind:value={draft} rows={Math.min(12, Math.max(3, Math.ceil(draft.length / 60)))}></textarea>
          <div class="row">
            <button type="button" onclick={saveEdit}>Save</button>
            <button type="button" class="secondary" onclick={() => (editing = null)}>Cancel</button>
          </div>
        </div>
      {:else if scan || wordFile}
        <ParagraphView {paragraph} showSizes={shown.reliable.fontSize} />
      {:else}
        <div
          class="tap"
          role="button"
          tabindex="0"
          aria-label={`Paragraph ${paragraph.id + 1}. Tap to edit.`}
          onclick={() => startEdit(paragraph.id)}
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), startEdit(paragraph.id))}
        >
          <ParagraphView {paragraph} showSizes={manuscript.reliable.fontSize} />
        </div>
      {/if}
    {/each}
  </div>

  {#if pages > 1}
    <nav class="pager" aria-label="Pages of paragraphs, bottom">
      <button type="button" class="secondary" onclick={() => goTo(page - 1)} disabled={page === 0}>Previous</button>
      <span>Page {page + 1} of {pages}</span>
      <button type="button" class="secondary" onclick={() => goTo(page + 1)} disabled={page >= pages - 1}>Next</button>
    </nav>
  {/if}
</section>

<style>
  .actions .row { margin-top: 0; }
  .sheet {
    background: var(--page);
    color: var(--page-ink);
    border: 1px solid var(--line);
    border-radius: 6px;
    padding: 24px clamp(14px, 6vw, 56px);
    font-family: 'Times New Roman', Times, serif;
    margin-top: 12px;
    color-scheme: light;
  }
  .tap { border-radius: 4px; cursor: text; display: flow-root; }
  .tap:hover { background: rgba(31, 111, 92, 0.06); }
  .editor { margin: 8px 0; }
  textarea {
    width: 100%;
    font: 12pt/1.5 'Times New Roman', Times, serif;
    padding: 10px;
    border: 2px solid var(--accent);
    border-radius: 8px;
    background: #fff;
    color: #111;
  }
  .pager { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 12px 0; font-size: 14px; color: var(--muted); }
</style>
