<script lang="ts">
  import { tick } from 'svelte';
  import { paragraphText, wordCount, type Manuscript } from '../engine/model';
  import { editParagraphText } from '../engine/edit';
  import { toHtml, toPlainText, toWebPage } from '../engine/copy';
  import { sourceName } from '../engine/paste/detect';
  import { copyFormatted, type PreparedCopy } from '../lib/copy-out';
  import { saveFile } from '../lib/save-file';
  import ParagraphView from './ParagraphView.svelte';

  let { manuscript = $bindable(), onclear }: { manuscript: Manuscript; onclear: () => void } = $props();

  const PAGE_SIZE = 200;
  let page = $state(0);
  let editing: number | null = $state(null);
  let draft = $state('');
  let copyMessage = $state('');
  let copyKind: '' | 'good' | 'bad' = $state('');
  let copyFailed = $state(false);

  const total = $derived(manuscript.paragraphs.length);
  const pages = $derived(Math.max(1, Math.ceil(total / PAGE_SIZE)));
  const visible = $derived(manuscript.paragraphs.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
  const words = $derived(wordCount(manuscript));

  // Safari only allows copying during the tap itself, so the clipboard
  // contents are prepared ahead, whenever the text changes.
  let prepared: PreparedCopy | null = $state(null);
  $effect(() => {
    const current = manuscript;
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
    const outcome = await saveFile(toWebPage(manuscript, 'Checked text'), 'Checked text.html', 'text/html');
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
    Pasted from {sourceName(manuscript.sourceApp)}: {fmt(words)} {words === 1 ? 'word' : 'words'}, {fmt(total)}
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
      <button type="button" onclick={copy}>Copy with formatting</button>
      <button type="button" class="secondary" onclick={saveWebPage}>Save as a web page</button>
      <button type="button" class="secondary" onclick={clear}>Start again</button>
    </div>
    <p class={`status ${copyKind}`} aria-live="polite">{copyMessage}</p>
    {#if !copyFailed}
      <p class="note">Checking arrives in the next update. For now you can make light edits: tap a paragraph to change its words. Formatting on the words you don’t change stays exactly as it was.</p>
    {/if}
  </div>

  <div id="manuscript-top"></div>
  {#if pages > 1}
    <nav class="pager" aria-label="Pages of paragraphs">
      <button type="button" class="secondary" onclick={() => goTo(page - 1)} disabled={page === 0}>Previous</button>
      <span>Paragraphs {fmt(page * PAGE_SIZE + 1)}–{fmt(Math.min(total, (page + 1) * PAGE_SIZE))} of {fmt(total)}</span>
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
