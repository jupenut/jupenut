<script lang="ts">
  import BackupWarning from './BackupWarning.svelte';
  import { tick } from 'svelte';
  import { paragraphText, wordCount, type Manuscript } from '../engine/model';
  import { editParagraphText } from '../engine/edit';
  import { toHtml, toPlainText } from '../engine/copy';
  import { createDocx, newDocxName } from '../engine/docx/create';
  import { sourceName } from '../engine/paste/detect';
  import { copyFormatted, type PreparedCopy } from '../lib/copy-out';
  import { saveFile } from '../lib/save-file';
  import { prepareCopy, runScan, saveCorrectedWordFile, ScanCancelled, type WordFile } from '../lib/scan-runner';
  import type { SavedWordFile } from '../engine/docx';
  import { prefsState } from '../lib/prefs-state.svelte';
  import type { ScanResult } from '../engine/scan';
  import type { Preferences } from '../engine/prefs';
  import ParagraphView from './ParagraphView.svelte';
  import Review from './Review.svelte';
  import { spotFor, type Phase, type Spot } from '../engine/spot';
  import type { Place } from '../engine/repetition';
  import { CHECKS } from '../engine/prefs';
  import { activeCorrections, createSession, restoreSession, seedCorrected, updateCorrected, type CorrectedState, type Entry, type Session, type Status } from '../engine/session';
  import { forgetScan, saveDecisions, saveManuscript } from '../lib/recovery';

  const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
  import { onMount } from 'svelte';
  import { reportCsv, reportName, reportPage } from '../engine/report';

  let {
    manuscript = $bindable(),
    wordFile = null,
    restored = null,
    onclear,
  }: {
    manuscript: Manuscript;
    wordFile?: WordFile | null;
    /** A check and decisions saved last time, when carrying on. */
    restored?: { scan: ScanResult; statuses: Record<string, [Status, Entry['how']]> | null } | null;
    onclear: () => void;
  } = $props();

  const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  // A page of paragraphs at a time keeps drawing quick on long books.
  const PAGE_SIZE = 100;
  let page = $state(0);
  let editing: number | null = $state(null);
  let draft = $state('');
  let copyMessage = $state('');
  let copyKind: '' | 'good' | 'bad' = $state('');
  let copyFailed = $state(false);

  // Checking. The original is never changed: the results hold a corrected copy.
  let scan = $state.raw<ScanResult | null>(null);
  let checking = $state(false);
  let checkProgress = $state(0);
  let checkMessage = $state('');
  let controller: AbortController | null = null;

  /** What's shown and copied: the corrected text once checked, otherwise the original. */
  // The review session: what happened to each finding. The corrected text is
  // always the original plus the active corrections.
  let session = $state.raw<Session | null>(null);
  // Only paragraphs a decision touches are rebuilt, so taps stay instant on long books.
  let correctedState: CorrectedState | null = null;
  const shown = $derived.by(() => {
    if (!session) {
      correctedState = null;
      return manuscript;
    }
    correctedState = updateCorrected(manuscript, session, correctedState);
    return correctedState.manuscript;
  });
  const total = $derived(manuscript.paragraphs.length);
  const pages = $derived(Math.max(1, Math.ceil(shown.paragraphs.length / PAGE_SIZE)));
  const visible = $derived(shown.paragraphs.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
  // Counted just after the first draw, so opening a long book shows text straight away.
  let words = $state(0);
  $effect(() => {
    const m = manuscript;
    const timer = setTimeout(() => (words = wordCount(m)), 0);
    return () => clearTimeout(timer);
  });

  // The settings a check was made with, so a change made since (in Settings) can be pointed out.
  const settingsKey = () => {
    const { ui: _ui, ...rest } = $state.snapshot(prefsState.prefs) as Preferences;
    return JSON.stringify(rest);
  };
  let checkedWith = $state('');
  const settingsChanged = $derived(Boolean(scan) && checkedWith !== '' && checkedWith !== settingsKey());

  async function checkAgain(): Promise<void> {
    const decided = session?.entries.some((e) => e.status === 'accepted' || e.status === 'ignored' || e.status === 'undone');
    if (decided && !confirm('Check again with your new settings? Your choices on this check will be replaced by a fresh check.')) return;
    await check();
  }

  async function check(): Promise<void> {
    editing = null;
    closeSpot(false);
    checking = true;
    checkProgress = 0;
    checkMessage = '';
    controller = new AbortController();
    try {
      const prefs = $state.snapshot(prefsState.prefs) as Preferences;
      const result = await runScan(manuscript, prefs, (f) => (checkProgress = f), controller.signal);
      // Short steps with a breath between, so the screen never stalls on a long book.
      await nextFrame();
      const fresh = createSession(manuscript, result);
      correctedState = seedCorrected(manuscript, fresh, result.corrected);
      await nextFrame();
      session = fresh;
      scan = result;
      checkedWith = settingsKey();
      page = 0;
      copyMessage = '';
    } catch (error) {
      checkMessage = error instanceof ScanCancelled ? 'Checking stopped. Nothing was changed.' : `The check couldn’t finish: ${error instanceof Error ? error.message : String(error)}`;
    } finally {
      checking = false;
      controller = null;
    }
  }

  // For Word files, the corrected copy is prepared as soon as checking ends, so
  // tapping Save can hand it straight to the share sheet (Safari requires that).
  let saved = $state.raw<SavedWordFile | null>(null);
  let preparing = $state(false);
  let saveError = $state('');
  // Re-prepared after each review decision, a moment after the last one.
  $effect(() => {
    const current_session = session;
    const file = wordFile;
    saved = null;
    saveError = '';
    if (!current_session || !file) return;
    let current = true;
    preparing = true;
    const corrections = activeCorrections(current_session);
    const timer = setTimeout(() => {
      saveCorrectedWordFile(file.bytes, file.name, corrections)
        .then((out) => { if (current) saved = out; })
        .catch((error) => { if (current) saveError = error instanceof Error ? error.message : String(error); })
        .finally(() => { if (current) preparing = false; });
    }, 400);
    return () => { current = false; clearTimeout(timer); };
  });

  // Saving progress as you go, so closing the app loses nothing.
  onMount(() => {
    if (restored) {
      const back = restoreSession(manuscript, restored.scan, restored.statuses ?? {});
      correctedState = seedCorrected(manuscript, back, restored.scan.corrected);
      session = back;
      scan = restored.scan;
      checkedWith = settingsKey();
    } else if (manuscript.source !== 'docx') {
      // Word files are saved by the worker that opened them.
      void saveManuscript(manuscript, wordFile, wordCount(manuscript));
    }
  });
  let lastSavedManuscript: Manuscript | null = null;
  $effect(() => {
    const m = manuscript;
    if (scan) return;
    if (lastSavedManuscript === null) {
      lastSavedManuscript = m;
      return;
    }
    if (m === lastSavedManuscript) return;
    lastSavedManuscript = m;
    const timer = setTimeout(() => void saveManuscript(m, wordFile, words), 500);
    return () => clearTimeout(timer);
  });
  let lastSavedSession: Session | null = null;
  $effect(() => {
    const s = session;
    if (!s || s === lastSavedSession) return;
    if (lastSavedSession === null) {
      lastSavedSession = s;
      return;
    }
    lastSavedSession = s;
    const timer = setTimeout(() => void saveDecisions(s), 400);
    return () => clearTimeout(timer);
  });

  const reportBase = $derived(manuscript.fileName ?? 'Pasted text');
  /** Saves the list of changes; true when it was saved (not cancelled). */
  async function saveReport(kind: 'csv' | 'html'): Promise<boolean> {
    if (!session || !scan) return false;
    const outcome = kind === 'csv'
      ? await saveFile(reportCsv(manuscript, scan.labels, session), reportName(reportBase, 'csv'), 'text/csv')
      : await saveFile(reportPage(manuscript, scan.labels, session, `Changes: ${reportBase}`), reportName(reportBase, 'html'), 'text/html');
    return outcome !== 'cancelled';
  }

  function finish(): void {
    const kept = wordFile ? 'Save the corrected Word file first if you haven’t.' : 'Copy the text first if you haven’t.';
    if (confirm(`Finish and clear? ${kept} The text and its check are removed from this device.`)) onclear();
  }

  async function saveWord(): Promise<void> {
    if (!saved?.bytes) return;
    const outcome = await saveFile(saved.bytes as BlobPart, saved.name, DOCX_TYPE);
    if (outcome !== 'cancelled') {
      copyMessage = `Saved as ${saved.name}. Your original file hasn’t been touched.`;
      copyKind = 'good';
    }
  }

  function backToEditing(): void {
    if (!confirm(wordFile ? 'Discard this check and start again? The corrections and your decisions are cleared; checking again redoes the automatic corrections.' : 'Discard this check and go back to editing? The corrections and your decisions are cleared; checking again redoes the automatic ones.')) return;
    scan = null;
    session = null;
    page = 0;
    void forgetScan(manuscript, wordFile, words);
    copyMessage = '';
  }

  // Safari only allows copying during the tap itself, so the clipboard
  // contents are prepared ahead, whenever the text changes.
  let prepared: PreparedCopy | null = $state(null);
  $effect(() => {
    const current = shown;
    prepared = null;
    let live = true;
    const timer = setTimeout(() => {
      prepareCopy(current)
        .then((ready) => { if (live) prepared = ready; })
        .catch(() => { if (live) prepared = { html: toHtml(current), text: toPlainText(current) }; });
    }, 150);
    return () => { live = false; clearTimeout(timer); };
  });

  async function copy(): Promise<void> {
    if (!prepared) {
      copyMessage = 'Still getting the text ready. Try again in a moment.';
      copyKind = '';
      return;
    }
    const outcome = await copyFormatted(prepared);
    if (outcome === 'failed') {
      copyMessage = wordFile
        ? 'This browser wouldn’t copy formatted text. Save the corrected Word file instead.'
        : 'This browser wouldn’t copy formatted text. Save it as a Word file instead, then open that in your writing app.';
      copyKind = 'bad';
      copyFailed = true;
    } else {
      copyMessage = 'Copied with formatting. Paste it into your writing app.';
      copyKind = 'good';
    }
  }

  // Pasted text can be saved as a new Word file. Like copying, it's prepared
  // ahead, because Safari only allows saving during the tap itself.
  let newDocx: { bytes: Uint8Array; name: string } | null = $state.raw(null);
  $effect(() => {
    const current = shown;
    newDocx = null;
    if (wordFile) return;
    let live = true;
    const timer = setTimeout(() => {
      createDocx(current)
        .then((bytes) => { if (live) newDocx = { bytes, name: newDocxName() }; })
        .catch(() => {});
    }, 400);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  });

  async function saveNewWord(): Promise<void> {
    if (!newDocx) return;
    const outcome = await saveFile(newDocx.bytes as BlobPart, newDocx.name, DOCX_TYPE);
    if (outcome !== 'cancelled') {
      copyMessage = `Saved as ${newDocx.name}. Word, Google Docs and Pages can all open it.`;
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

  // Show in text: jump to a finding in the text below and flash the change.
  // One or more changes in the same paragraph; spot.spot is the first, for scrolling.
  let spot = $state.raw<{ spot: Spot; spots: Spot[]; check: string; message: string; still?: boolean } | null>(null);
  let phase = $state<Phase>('settled');
  let flashTimer: ReturnType<typeof setTimeout> | null = null;
  let reviewScroll = 0;
  const FLASHES = 6; // three times each way, about a second apiece
  const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function flash(): void {
    if (flashTimer) clearTimeout(flashTimer);
    if (!spot || !spot.spots.some((s) => s.kind === 'text')) return;
    if (reduceMotion()) {
      phase = 'both';
      return;
    }
    let step = 0;
    const next = () => {
      if (step >= FLASHES) {
        phase = 'settled';
        flashTimer = null;
        return;
      }
      phase = step % 2 === 0 ? 'before' : 'after';
      step++;
      flashTimer = setTimeout(next, 950);
    };
    next();
  }

  /** One change, or several in the same paragraph, flashed together. */
  async function showInText(ids: string | string[]): Promise<void> {
    if (!session) return;
    const list = typeof ids === 'string' ? [ids] : ids;
    const text = (p: number) => paragraphText(manuscript.paragraphs[p]!);
    const spots = list.map((id) => spotFor(session!, text, id)).filter((s): s is Spot => s !== null);
    const entry = session.entries.find((e) => e.finding.id === list[0]);
    const found = spots[0];
    if (!found || !entry) return;
    reviewScroll = window.scrollY;
    editing = null;
    spot = spots.length > 1
      ? { spot: found, spots: spots.filter((s) => s.paragraph === found.paragraph), check: `${spots.length} corrections`, message: 'in this paragraph, shown together.' }
      : { spot: found, spots, check: CHECKS.find((c) => c.id === entry.finding.check)?.name ?? '', message: entry.finding.message };
    page = Math.min(pages - 1, Math.max(0, Math.floor(Math.min(found.paragraph, shown.paragraphs.length - 1) / PAGE_SIZE)));
    await tick();
    // Centre the flashing characters themselves, not the whole paragraph, which may be long.
    const target = found.kind === 'removed'
      ? document.getElementById('removed-mark')
      : document.querySelector(`#para-${found.paragraph} .flash`) ?? document.getElementById(`para-${found.paragraph}`);
    target?.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
    flash();
  }

  const correctedTexts = $derived(shown.paragraphs.map(paragraphText));

  /** Repetition: point to words in the text, without flashing, since nothing changes. */
  async function showWords(places: Place[], title: string, message: string): Promise<void> {
    const spots: Spot[] = places.map((p) => {
      const word = correctedTexts[p.paragraph]?.slice(p.start, p.end) ?? '';
      return { paragraph: p.paragraph, kind: 'text', start: p.start, end: p.end, before: word, after: word, applied: false };
    });
    const found = spots[0];
    if (!found) return;
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = null;
    reviewScroll = window.scrollY;
    editing = null;
    phase = 'settled';
    spot = { spot: found, spots, check: title, message, still: true };
    page = Math.min(pages - 1, Math.max(0, Math.floor(found.paragraph / PAGE_SIZE)));
    await tick();
    const target = document.querySelector(`#para-${found.paragraph} .flash`) ?? document.getElementById(`para-${found.paragraph}`);
    target?.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }

  function closeSpot(back: boolean): void {
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = null;
    spot = null;
    if (back) window.scrollTo({ top: reviewScroll, behavior: reduceMotion() ? 'auto' : 'smooth' });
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
    {manuscript.source === 'docx' ? `Opened ${manuscript.fileName ?? 'a Word file'}` : `Pasted from ${sourceName(manuscript.sourceApp)}`}: {fmt(words)} {words === 1 ? 'word' : 'words'}, {fmt(total)}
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

  {#if settingsChanged}
    <div class="changed" role="status">
      <p>Your settings have changed since this check. Check again to use them.</p>
      <button type="button" onclick={checkAgain} disabled={checking}>Check again</button>
    </div>
  {/if}

  {#if scan && session}
    <Review original={manuscript} result={scan} {session} onchange={(s) => { closeSpot(false); session = s; }} onshow={showInText} onsavelist={saveReport} corrected={correctedTexts} onshowwords={showWords} />
  {/if}

  <!-- Before a check: the Check button. After it: what to do once reviewed, below the review. -->
  <div class="card actions" aria-labelledby={scan ? 'done-heading' : undefined}>
    {#if scan}<h2 id="done-heading">When you’re done</h2>{/if}
    {#if scan}<BackupWarning size="compact" />{/if}
    <div class="row">
      {#if !scan}
        <button type="button" onclick={check} disabled={checking}>Check this text</button>
      {/if}
      {#if scan && wordFile}
        <button type="button" onclick={saveWord} disabled={!saved?.bytes}>{preparing ? 'Preparing the Word file…' : 'Save corrected Word file'}</button>
      {/if}
      <button type="button" class={scan && !wordFile ? '' : 'secondary'} onclick={copy} disabled={checking}>Copy with formatting</button>
      {#if !wordFile}
        <button type="button" class="secondary" onclick={saveNewWord} disabled={checking || !newDocx}>{newDocx ? 'Save as Word file' : 'Preparing the Word file…'}</button>
      {/if}
      {#if !scan}
        <button type="button" class="secondary" onclick={clear} disabled={checking}>Start again</button>
      {/if}
    </div>
    {#if scan}
      <p class="note under">The text below, and anything you copy or save, includes every correction that’s switched on. Undo any of them under Corrections.{#if !wordFile}{' '}The Word file opens in Word, Google Docs and Pages.{/if}</p>
    {/if}
    {#if scan}
      <!-- What each of these does is spelt out underneath, so nobody has to guess. -->
      <div class="endings">
        <div class="ending">
          <button type="button" class="secondary" onclick={backToEditing}>{wordFile ? 'Discard check and start again' : 'Discard check and edit'}</button>
          <p class="hint">{wordFile ? 'Clears the corrections and your decisions, so you can check the file again from the start.' : 'Clears the corrections and your decisions, and takes you back to your text as you pasted it, to edit and check again.'}</p>
        </div>
        <div class="ending">
          <button type="button" class="secondary" onclick={finish}>Finish and clear</button>
          <p class="hint">{wordFile ? 'Removes this file and its check from this device. Save the corrected Word file first.' : 'Removes this text and its check from this device. Copy the corrected text first.'}</p>
        </div>
      </div>
    {/if}
    {#if checking}
      <div class="progress" role="progressbar" aria-label="Checking" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(checkProgress * 100)}>
        <i style={`width:${Math.round(checkProgress * 100)}%`}></i>
      </div>
      <div class="row"><button type="button" class="secondary" onclick={() => controller?.abort()}>Stop</button></div>
    {/if}
    <p class="status" aria-live="polite">{checkMessage}</p>
    <p class={`status ${copyKind}`} aria-live="polite">{copyMessage}</p>
    {#if scan && wordFile}
      {#if saved && saved.bytes}
        <p class="status good">Every integrity check passed: only the corrected characters changed, and everything else in the file is exactly as it was.</p>
        {#if saved.heldBack.length}
          <div class="warning" role="note">
            <strong>{fmt(saved.heldBack.length)} {saved.heldBack.length === 1 ? 'correction wasn’t' : 'corrections weren’t'} made in the file</strong>, because doing so wasn’t safe:
            <ul>{#each [...new Set(saved.heldBack.map((h) => h.reason))] as reason (reason)}<li>{reason}</li>{/each}</ul>
          </div>
        {/if}
      {:else if saved}
        <div class="warning" role="alert">
          <strong>The corrected file failed its integrity checks, so it can’t be saved.</strong> Your original is safe. Please report this:
          <ul>{#each saved.problems as problem (problem)}<li>{problem}</li>{/each}</ul>
        </div>
      {:else if saveError}
        <p class="status bad" role="alert">The corrected file couldn’t be prepared: {saveError}</p>
      {/if}
    {/if}
    {#if !copyFailed && !scan && wordFile}
      <p class="note">To change the words themselves, edit the file in Word or Google Docs and open it again.</p>
    {:else if !copyFailed && !scan}
      <p class="note">Before checking you can make light edits: tap a paragraph to change its words. Formatting on the words you don’t change stays exactly as it was.</p>
    {/if}
  </div>


  <div id="manuscript-top"></div>
  {#if pages > 1}
    <nav class="pager" aria-label="Pages of paragraphs">
      <button type="button" class="secondary" onclick={() => goTo(page - 1)} disabled={page === 0}>Previous</button>
      <span>Paragraphs {fmt(page * PAGE_SIZE + 1)}–{fmt(Math.min(shown.paragraphs.length, (page + 1) * PAGE_SIZE))} of {fmt(shown.paragraphs.length)}</span>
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
      {:else if scan || wordFile}
        {#if spot?.spot.kind === 'removed' && spot.spot.paragraph === paragraph.id}<p id="removed-mark" class="removed-mark">(blank line removed here)</p>{/if}
        <ParagraphView {paragraph} showSizes={shown.reliable.fontSize} anchor={`para-${paragraph.id}`} spots={spot && spot.spot.kind !== 'removed' ? spot.spots.filter((s) => s.kind !== 'removed' && s.paragraph === paragraph.id) : []} {phase} />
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
    {#if spot?.spot.kind === 'removed' && spot.spot.paragraph >= shown.paragraphs.length && page === pages - 1}<p id="removed-mark" class="removed-mark">(blank line removed here)</p>{/if}
  </div>

  {#if spot}
    <div class="spot-bar" role="status">
      <p>{#if spot.spots.length > 1}<strong>{spot.check}</strong> {spot.message}{:else}<strong>{spot.check}:</strong> {spot.message}{/if}</p>
      <div class="row">
        <button type="button" onclick={() => closeSpot(true)}>Back to review</button>
        {#if !spot.still && spot.spots.some((s) => s.kind === 'text') && phase !== 'both'}<button type="button" class="secondary" onclick={flash}>Replay</button>{/if}
        <button type="button" class="secondary" aria-label="Close" onclick={() => closeSpot(false)}>✕</button>
      </div>
    </div>
  {/if}

  {#if pages > 1}
    <nav class="pager" aria-label="Pages of paragraphs, bottom">
      <button type="button" class="secondary" onclick={() => goTo(page - 1)} disabled={page === 0}>Previous</button>
      <span>Page {page + 1} of {pages}</span>
      <button type="button" class="secondary" onclick={() => goTo(page + 1)} disabled={page >= pages - 1}>Next</button>
    </nav>
  {/if}
</section>

<style>
  .actions h2 { margin-top: 0; }
  .note.under { margin: 8px 0 0; }
  .endings { margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line); display: grid; gap: 12px; }
  .ending { display: grid; gap: 4px; justify-items: start; }
  .ending .hint { margin: 0; color: var(--muted); font-size: 14px; line-height: 1.4; }
  .changed { border: 2px solid var(--accent); border-radius: 10px; padding: 10px 12px; margin: 0 0 12px; background: var(--soft); }
  .changed p { margin: 0 0 8px; font-weight: 600; }
  .spot-bar {
    position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); z-index: 30;
    max-width: 640px; margin: 0 auto; padding: 10px 12px; border-radius: 14px;
    background: var(--card); border: 2px solid var(--accent); box-shadow: 0 6px 24px rgba(0, 0, 0, 0.18);
  }
  .spot-bar p { margin: 0 0 8px; font-size: 15px; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .spot-bar .row { margin: 0; }
  .removed-mark { margin: 6px 0; padding: 4px 8px; border: 2px dashed var(--accent); border-radius: 6px; color: var(--muted); font: italic 13px -apple-system, system-ui, sans-serif; text-align: center; }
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
  .tap:hover { background: rgba(67, 56, 202, 0.07); }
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
