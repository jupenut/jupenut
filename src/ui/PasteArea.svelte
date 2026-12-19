<script lang="ts">
  import BackupWarning from './BackupWarning.svelte';
  import type { Manuscript } from '../engine/model';
  import { fromClipboardButton, fromPasteEvent, importClipboard, ImportCancelled, type ClipboardContent } from '../lib/paste-import';
  import { openWordFile, type WordFile } from '../lib/scan-runner';

  let { onimported }: { onimported: (m: Manuscript, file?: WordFile) => void } = $props();
  let fileInput: HTMLInputElement | undefined = $state();

  let busy = $state(false);
  let progress = $state(0);
  let message = $state('');
  let messageKind: '' | 'good' | 'bad' = $state('');
  let controller: AbortController | null = null;
  const canUseButton = typeof navigator !== 'undefined' && Boolean(navigator.clipboard?.read);

  async function run(content: ClipboardContent | null): Promise<void> {
    if (!content || (!content.html.trim() && !content.text.trim())) {
      message = 'Nothing came through. Copy some text in another app first, then paste it here.';
      messageKind = 'bad';
      return;
    }
    busy = true;
    progress = 0;
    message = 'Reading the pasted text…';
    messageKind = '';
    controller = new AbortController();
    try {
      const manuscript = await importClipboard(content, (f) => (progress = f), controller.signal);
      onimported(manuscript);
    } catch (error) {
      if (error instanceof ImportCancelled) {
        message = 'Stopped. Nothing was kept.';
        messageKind = '';
      } else {
        message = `The pasted text couldn’t be read: ${error instanceof Error ? error.message : String(error)}`;
        messageKind = 'bad';
      }
    } finally {
      busy = false;
      controller = null;
    }
  }

  function onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    if (busy) return;
    run(fromPasteEvent(event));
  }

  async function onPasteButton(): Promise<void> {
    try {
      await run(await fromClipboardButton());
    } catch (error) {
      const refused = error instanceof DOMException && error.name === 'NotAllowedError';
      message = refused
        ? 'Pasting wasn’t allowed. Tap Paste again, then tap Paste in the small bubble that appears. Or press and hold the box below and choose Paste.'
        : 'This browser couldn’t paste from the button. Press and hold the box below, then choose Paste.';
      messageKind = 'bad';
    }
  }

  const MAX_BYTES = 100 * 1024 * 1024;

  async function onFile(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > MAX_BYTES) {
      message = 'That file is over 100 MB, which is far larger than a manuscript. Check it’s the right file.';
      messageKind = 'bad';
      return;
    }
    busy = true;
    progress = 0;
    message = `Opening ${file.name}…`;
    messageKind = '';
    try {
      const bytes = await file.arrayBuffer();
      const manuscript = await openWordFile(bytes, file.name);
      onimported(manuscript, { bytes, name: file.name });
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
      messageKind = 'bad';
    } finally {
      busy = false;
    }
  }

  // The box only receives pastes: typing in it would add text the app never sees.
  function onBeforeInput(event: InputEvent): void {
    if (event.inputType !== 'insertFromPaste') event.preventDefault();
  }
</script>

<section aria-labelledby="paste-heading">
  <p class="tagline">Manuscript formatting checker</p>
  <h1 id="paste-heading">Check your writing</h1>
  <p class="lead">Open a Word file, or paste text copied from Google Docs, Word or Pages. It stays on this device: nothing is uploaded, and no AI reads it.</p>
  <p class="try-link">No manuscript to hand? <a href="#try">Try it with a sample</a>.</p>
  <BackupWarning />

  <div class="card">
    <h2>Open a Word file</h2>
    <p class="note">Best for a whole manuscript. You get back a corrected copy with everything else exactly as it was. From Google Docs, use File &gt; Download &gt; Microsoft Word (.docx).</p>
    <div class="row">
      <button type="button" onclick={() => fileInput?.click()} disabled={busy}>Open a Word file</button>
      <input bind:this={fileInput} type="file" accept=".docx,.doc,.odt,.pages,application/vnd.openxmlformats-officedocument.wordprocessingml.document" class="visually-hidden" tabindex="-1" aria-label="Word file" onchange={onFile} />
    </div>
  </div>

  <h2 class="or">Or paste text</h2>

  <div class="card">
    {#if canUseButton}
      <div class="row">
        <button type="button" onclick={onPasteButton} disabled={busy}>Paste</button>
        <span class="note">or press and hold the box, then choose Paste</span>
      </div>
    {/if}

    <div
      class="paste"
      class:busy
      contenteditable="true"
      role="textbox"
      tabindex="0"
      aria-multiline="true"
      aria-label="Paste your text here"
      aria-describedby="paste-hint"
      spellcheck="false"
      autocapitalize="off"
      onpaste={onPaste}
      onbeforeinput={onBeforeInput}
      ondrop={(e) => e.preventDefault()}
    ></div>
    <p id="paste-hint" class="note">Formatting comes with it: italics, indents, spacing, alignment and fonts. Pasting suits a chapter or two.</p>

    {#if busy}
      <div class="progress" role="progressbar" aria-label="Reading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <i style={`width:${Math.round(progress * 100)}%`}></i>
      </div>
      <div class="row"><button type="button" class="secondary" onclick={() => controller?.abort()}>Stop</button></div>
    {/if}
    <p class={`status ${messageKind}`} aria-live="polite">{message}</p>
  </div>
</section>

<style>
  .paste {
    min-height: 160px;
    border: 2px dashed var(--line);
    border-radius: 12px;
    padding: 14px;
    background: var(--bg);
    color: var(--muted);
    margin-bottom: 10px;
    -webkit-user-select: text;
    user-select: text;
    caret-color: transparent;
  }
  .paste:empty::before { content: 'Paste here'; color: var(--muted); }
  .paste:focus { border-color: var(--accent); }
  .paste.busy { opacity: 0.6; }
  .or { margin-top: 20px; }
  .tagline { margin: 0 0 2px; color: var(--muted); font-size: 0.85rem; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
  .try-link { margin: -4px 0 14px; font-weight: 600; }
</style>
