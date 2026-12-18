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
  .banner {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: center;
    background: var(--soft);
    border: 1px solid var(--accent);
    border-radius: 12px;
    padding: 8px 12px;
    margin: 8px 0;
    font-weight: 600;
  }
</style>
