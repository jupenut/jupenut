<script lang="ts">
  import { useRegisterSW } from 'virtual:pwa-register/svelte';

  // Checks for a new version when the app opens and every hour while it stays open.
  const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
    },
  });
</script>

{#if $needRefresh}
  <div class="banner" role="status">
    <span>A new version is ready.</span>
    <button type="button" onclick={() => updateServiceWorker(true)}>Tap to reload</button>
    <button type="button" class="link" onclick={() => needRefresh.set(false)}>Later</button>
  </div>
{:else if $offlineReady}
  <div class="banner" role="status">
    <span>Ready to work offline.</span>
    <button type="button" class="link" onclick={() => offlineReady.set(false)}>OK</button>
  </div>
{/if}

<style>
  /* Along the bottom, so it never shifts the page while someone is tapping. */
  .banner {
    position: fixed;
    left: max(12px, env(safe-area-inset-left));
    right: max(12px, env(safe-area-inset-right));
    bottom: calc(12px + env(safe-area-inset-bottom));
    z-index: 20;
    max-width: 640px;
    margin: 0 auto;
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.18);
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: center;
    background: var(--soft);
    border: 1px solid var(--accent);
    border-radius: 12px;
    padding: 8px 12px;
    font-weight: 600;
  }
</style>
