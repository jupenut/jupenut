<script lang="ts">
  import type { Manuscript } from '../engine/model';
  import { fromClipboardButton, fromPasteEvent, importClipboard, ImportCancelled, type ClipboardContent } from '../lib/paste-import';

  let { onimported }: { onimported: (m: Manuscript) => void } = $props();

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

  // The box only receives pastes: typing in it would add text the app never sees.
  function onBeforeInput(event: InputEvent): void {
    if (event.inputType !== 'insertFromPaste') event.preventDefault();
  }
</script>

<section aria-labelledby="paste-heading">
  <h1 id="paste-heading">Check a chapter</h1>
  <p class="lead">Copy text from Google Docs, Word or Pages, then paste it here. It stays on this device: nothing is uploaded.</p>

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
    <p id="paste-hint" class="note">Formatting comes with it: italics, indents, spacing, alignment and fonts. Pasting suits a chapter or two; opening whole Word files is coming in a later update.</p>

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
</style>
