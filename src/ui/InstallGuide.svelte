<script lang="ts">
  // Explains how to install the app on whatever device this is: iPhone and
  // iPad, Android, Mac Safari, or Chrome and Edge on any computer.
  import { onMount } from 'svelte';
  import { installKind, type InstallKind } from '../engine/install';
  import { prefsState } from '../lib/prefs-state.svelte';

  interface InstallPromptEvent extends Event {
    prompt(): Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  }

  const standalone =
    (typeof navigator !== 'undefined' && (navigator as Navigator & { standalone?: boolean }).standalone === true) ||
    (typeof matchMedia !== 'undefined' && matchMedia('(display-mode: standalone)').matches);

  let promptEvent = $state<InstallPromptEvent | null>(null);
  let installed = $state(false);

  const kind: InstallKind = $derived(
    typeof navigator === 'undefined' ? 'none' : installKind(navigator.userAgent, navigator.maxTouchPoints || 0, promptEvent !== null),
  );
  const mobile = $derived(kind === 'ios' || kind === 'android-menu' || (kind === 'prompt' && /Android/.test(navigator.userAgent)));
  const show = $derived(
    !standalone && !installed && kind !== 'none' &&
      !prefsState.prefs.ui.installGuideDismissed &&
      !location.pathname.includes('/pr-preview/'),
  );

  onMount(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault(); // show our own button instead of the browser's banner
      promptEvent = event as InstallPromptEvent;
    };
    const onInstalled = () => { installed = true; };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  });

  async function install(): Promise<void> {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    promptEvent = null;
    if (outcome === 'accepted') installed = true;
  }

  function dismiss(): void {
    prefsState.prefs.ui.installGuideDismissed = true;
  }
</script>

{#if show}
  <aside class="card install" aria-labelledby="install-heading">
    <h2 id="install-heading">{mobile ? 'Add it to your Home Screen' : 'Install it as an app'}</h2>
    <p>Installed, it opens like any other app, works offline, and your browser is much less likely to clear your settings.</p>
    {#if kind === 'ios'}
      <ol>
        <li>Tap the Share button <span aria-hidden="true">(the square with an arrow)</span>.</li>
        <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
        <li>Tap <strong>Add</strong>.</li>
      </ol>
    {:else if kind === 'prompt'}
      <div class="row"><button type="button" onclick={install}>Install</button></div>
    {:else if kind === 'android-menu'}
      <ol>
        <li>Open your browser’s menu <span aria-hidden="true">(usually ⋮ or ☰)</span>.</li>
        <li>Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.</li>
      </ol>
    {:else if kind === 'mac-safari'}
      <ol>
        <li>In the menu bar, choose <strong>File</strong>, then <strong>Add to Dock</strong>.</li>
        <li>Click <strong>Add</strong>.</li>
      </ol>
    {/if}
    <button type="button" class="secondary" onclick={dismiss}>{kind === 'prompt' ? 'Not now' : 'Got it'}</button>
  </aside>
{/if}

<style>
  .install { border-color: var(--accent); }
  ol { padding-left: 22px; margin: 0 0 12px; }
  li { margin-bottom: 4px; }
</style>
