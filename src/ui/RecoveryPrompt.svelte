<script lang="ts">
  import type { RecoveryMeta } from '../lib/recovery';

  let { meta, onresume, ondiscard, busy = false }: { meta: RecoveryMeta; onresume: () => void; ondiscard: () => void; busy?: boolean } = $props();

  function ago(savedAt: number): string {
    const minutes = Math.max(1, Math.round((Date.now() - savedAt) / 60000));
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  }
  const fmt = (n: number) => n.toLocaleString('en-GB');
</script>

<aside class="card resume" aria-labelledby="resume-heading">
  <h2 id="resume-heading">Pick up where you left off?</h2>
  <p>
    <strong>{meta.title}</strong>, {fmt(meta.words)} words, last worked on {ago(meta.savedAt)}.
    {#if meta.checked}
      {fmt(meta.corrections)} {meta.corrections === 1 ? 'correction' : 'corrections'} made, {fmt(meta.toReview)} still to review.
    {:else}
      Not checked yet.
    {/if}
  </p>
  <div class="row">
    <button type="button" onclick={onresume} disabled={busy}>{busy ? 'Opening…' : 'Carry on'}</button>
    <button type="button" class="secondary" onclick={ondiscard} disabled={busy}>Start fresh</button>
  </div>
  <p class="note">Saved on this device only, and deleted automatically 7 days after you last worked on it.</p>
</aside>

<style>
  .resume { border-color: var(--accent); }
</style>
