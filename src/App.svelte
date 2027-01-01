<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { Manuscript } from './engine/model';
  import { initPreferences, prefsState } from './lib/prefs-state.svelte';
  import PasteArea from './ui/PasteArea.svelte';
  import type { WordFile } from './lib/scan-runner';
  import ManuscriptView from './ui/ManuscriptView.svelte';
  import Settings from './ui/Settings.svelte';
  import About from './ui/About.svelte';
  import InstallGuide from './ui/InstallGuide.svelte';
  import WhatsNew from './ui/WhatsNew.svelte';
  import Footer from './ui/Footer.svelte';
  import TryIt from './ui/TryIt.svelte';
  import UpdatePrompt from './ui/UpdatePrompt.svelte';
  import PreviewBanner from './ui/PreviewBanner.svelte';
  import RecoveryPrompt from './ui/RecoveryPrompt.svelte';
  import { clearRecovery, findRecovery, loadRecovery, type RecoveryMeta } from './lib/recovery';
  import type { ScanResult } from './engine/scan';
  import type { Entry, Status } from './engine/session';

  type Screen = 'check' | 'try' | 'settings' | 'about' | 'whats-new';
  // Parts of About that can be linked to directly (#contact, #poss-reader).
  const ABOUT_SECTIONS = ['contact', 'poss-reader'];
  const screenFromHash = (): Screen => {
    const hash = location.hash.replace('#', '');
    if (ABOUT_SECTIONS.includes(hash)) return 'about';
    return hash === 'try' || hash === 'settings' || hash === 'about' || hash === 'whats-new' ? hash : 'check';
  };

  let screen: Screen = $state(screenFromHash());
  // Raw state: a manuscript is replaced whole on each change, never edited in
  // place, so deep reactivity on thousands of paragraphs isn't needed.
  let manuscript = $state.raw<Manuscript | null>(null);
  /** The original Word file, kept unchanged, when one was opened. */
  let wordFile: WordFile | null = $state.raw(null);
  /** Saved progress from last time, offered on the first screen. */
  let recovery = $state.raw<RecoveryMeta | null>(null);
  let resuming = $state(false);
  let restored = $state.raw<{ scan: ScanResult; statuses: Record<string, [Status, Entry['how']]> | null } | null>(null);

  async function resume(): Promise<void> {
    resuming = true;
    try {
      const saved = await loadRecovery();
      if (saved) {
        restored = saved.scan ? { scan: saved.scan, statuses: saved.statuses } : null;
        wordFile = saved.wordFile;
        manuscript = saved.manuscript;
        opened++;
      }
    } finally {
      resuming = false;
      recovery = null;
    }
  }

  async function discard(): Promise<void> {
    if (!confirm('Start fresh? The saved text and its review progress are deleted from this device.')) return;
    await clearRecovery();
    recovery = null;
  }

  // Counts each new text opened, so Check text starts afresh for it.
  let opened = $state(0);
  function open(m: Manuscript, file: WordFile | null): void {
    restored = null;
    recovery = null;
    manuscript = m;
    wordFile = file;
    opened++;
  }

  function clearText(): void {
    manuscript = null;
    wordFile = null;
    restored = null;
    void clearRecovery();
  }

  onMount(() => {
    initPreferences();
    findRecovery().then((meta) => {
      if (!manuscript) recovery = meta;
    });
    // #contact and #poss-reader open About at that section.
    const aboutSection = () => location.hash.replace('#', '');
    const toSection = () => requestAnimationFrame(() => document.getElementById(aboutSection())?.scrollIntoView());
    // Returning to Check text puts you back where you were on it.
    let checkScroll = 0;
    const onHash = () => {
      const was = screen;
      if (was === 'check') checkScroll = window.scrollY;
      screen = screenFromHash();
      if (ABOUT_SECTIONS.includes(aboutSection())) toSection();
      else if (screen === 'check' && was !== 'check') tick().then(() => window.scrollTo(0, checkScroll));
      else window.scrollTo(0, 0);
    };
    if (ABOUT_SECTIONS.includes(aboutSection())) toSection();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  });

  const tabs: Array<{ id: Screen; label: string }> = [
    { id: 'check', label: 'Check text' },
    { id: 'try', label: 'Try it' },
    { id: 'settings', label: 'Settings' },
    { id: 'about', label: 'About' },
  ];
</script>

<PreviewBanner />
<header class="top">
  <div class="inner">
    <a class="brand" href="#check">Curly Quotes</a>
    <nav aria-label="Main">
      {#each tabs as tab (tab.id)}
        <a href={`#${tab.id}`} class:try={tab.id === 'try'} aria-current={screen === tab.id || (screen === 'whats-new' && tab.id === 'about') ? 'page' : undefined}>{tab.label}</a>
      {/each}
    </nav>
  </div>
</header>

<main>
  <UpdatePrompt />
  {#if prefsState.ready}
    <InstallGuide />
  {/if}

  <!-- Check text stays alive while another page is open, so its results and
       decisions are still there on returning. A new text starts it afresh. -->
  <div hidden={screen !== 'check'}>
    {#if manuscript}
      {#key opened}
        <ManuscriptView bind:manuscript {wordFile} {restored} onclear={clearText} />
      {/key}
    {:else}
      {#if recovery}
        <RecoveryPrompt meta={recovery} busy={resuming} onresume={resume} ondiscard={discard} />
      {/if}
      <PasteArea onimported={(m, file) => open(m, file ?? null)} />
    {/if}
  </div>
  {#if screen === 'settings'}
    <Settings />
  {:else if screen === 'try'}
    <TryIt onimported={(m) => open(m, null)} />
  {:else if screen === 'whats-new'}
    <WhatsNew />
  {:else if screen === 'about'}
    <About />
  {/if}
</main>

<Footer />

<style>
  .top {
    position: sticky;
    top: 0;
    z-index: 10;
    background: color-mix(in srgb, var(--bg) 92%, transparent);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--line);
    padding-top: env(safe-area-inset-top);
  }
  .inner {
    max-width: 880px;
    margin: 0 auto;
    padding: 8px max(16px, env(safe-area-inset-right)) 8px max(16px, env(safe-area-inset-left));
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .brand { font-weight: 700; color: var(--ink); text-decoration: none; font-size: 17px; }
  nav { display: flex; gap: 4px; }
  nav a {
    padding: 8px 12px;
    border-radius: 10px;
    text-decoration: none;
    color: var(--muted);
    font-weight: 600;
    font-size: 15px;
    min-height: 40px;
    display: inline-flex;
    align-items: center;
  }
  nav a[aria-current='page'] { background: var(--soft); color: var(--ink); }
  nav a { white-space: nowrap; }
  /* Four tabs on the smallest phones (about 320 pixels wide). */
  @media (max-width: 360px) {
    nav { gap: 2px; }
    nav a { padding: 8px 8px; font-size: 14px; }
  }
  /* Try it stands out with an outline; when it's the page you're on, it gets the same pale background as any other tab. */
  nav a.try { box-shadow: inset 0 0 0 2px var(--accent); color: var(--accent); font-weight: 600; }
  nav a.try[aria-current='page'] { background: var(--soft); color: var(--ink); }
  main {
    max-width: 880px;
    margin: 0 auto;
    padding: 12px max(16px, env(safe-area-inset-right)) calc(64px + env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  }
</style>
