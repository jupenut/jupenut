<script lang="ts">
  import { isAppleMobile } from '../engine/paste/detect';
  import { prefsState } from '../lib/prefs-state.svelte';

  const standalone =
    (typeof navigator !== 'undefined' && (navigator as Navigator & { standalone?: boolean }).standalone === true) ||
    (typeof matchMedia !== 'undefined' && matchMedia('(display-mode: standalone)').matches);
  const show = $derived(
    !standalone &&
      typeof navigator !== 'undefined' &&
      isAppleMobile(navigator.userAgent, navigator.maxTouchPoints || 0) &&
      !prefsState.prefs.ui.installGuideDismissed &&
      !location.pathname.includes('/pr-preview/'),
  );

  function dismiss(): void {
    prefsState.prefs.ui.installGuideDismissed = true;
  }
</script>

{#if show}
  <aside class="card install" aria-labelledby="install-heading">
    <h2 id="install-heading">Add it to your Home Screen</h2>
    <p>Installed, the app works offline and Safari is much less likely to clear your settings.</p>
    <ol>
      <li>Tap the Share button <span aria-hidden="true">(the square with an arrow)</span>.</li>
      <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
      <li>Tap <strong>Add</strong>.</li>
    </ol>
    <button type="button" class="secondary" onclick={dismiss}>Got it</button>
  </aside>
{/if}

<style>
  .install { border-color: var(--accent); }
  ol { padding-left: 22px; margin: 0 0 12px; }
  li { margin-bottom: 4px; }
</style>
