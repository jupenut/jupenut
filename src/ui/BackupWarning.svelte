<script lang="ts">
  // The reminder to keep a backup. On the About page it opens to show how;
  // on the start screen it's one line, and beside the copy and save buttons
  // it's a short note.
  let { size = 'short' }: { size?: 'full' | 'short' | 'compact' } = $props();
</script>

{#if size === 'compact'}
  <p class="backup compact" role="note"><strong>Keep a backup.</strong> Before pasting corrected text over your manuscript, make sure you have a copy of the original.</p>
{:else if size === 'short'}
  <div class="backup" role="note">
    <p><strong>Always back up your manuscript first.</strong></p>
  </div>
{:else}
  <details class="backup">
    <summary><strong>Always back up your manuscript first.</strong> <span class="hint">Tap to see how</span></summary>
    <p>Before you check anything, save a copy of your manuscript somewhere safe: in Google Docs, File &gt; Make a copy; in Word or Pages, Save As or Duplicate. Then if anything goes wrong while copying text back and forth, your original is still there.</p>
    <p>A Word file is never changed: you get a separate corrected copy. Pasted text is copied back out, so pasting it over your original replaces it. Check the result before you do.</p>
  </details>
{/if}

<style>
  .backup {
    color: var(--bad);
    border: 2px solid var(--bad);
    border-radius: 10px;
    padding: 12px 14px;
    margin: 0 0 16px;
    background: var(--card);
  }
  .backup p { margin: 0 0 8px; }
  .backup p:last-child { margin-bottom: 0; }
  .compact { padding: 8px 12px; font-size: 0.95em; }
  summary { cursor: pointer; }
  details[open] summary { margin-bottom: 8px; }
  details[open] .hint { display: none; }
  .hint { font-size: 0.9em; text-decoration: underline; white-space: nowrap; }
</style>
