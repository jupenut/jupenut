<script lang="ts">
  import {
    CHECKS, DASH_OPTIONS, DIALOGUE_OPTIONS, ELLIPSIS_OPTIONS, SCENE_BREAK_MARKERS, SPELLING_OPTIONS,
    CONTRACTION_OPTIONS, ECHO_DISTANCES, LAYOUT_FONTS, LAYOUT_MARGINS, LAYOUT_PAGE_NUMBERS, LAYOUT_SIZES, LAYOUT_SPACINGS, STANDARD_LAYOUT,
    defaultPreferences, exportPreferences, importPreferences, preferencesFileName, ImportError, type CheckMode,
  } from '../engine/prefs';
  import { prefsState, replacePreferences } from '../lib/prefs-state.svelte';
  import { saveFile } from '../lib/save-file';
  import { clearRecovery, findRecovery, type RecoveryMeta } from '../lib/recovery';
  import { onMount } from 'svelte';

  let saved = $state.raw<RecoveryMeta | null>(null);
  let tempMessage = $state('');
  onMount(() => {
    findRecovery().then((meta) => (saved = meta));
  });

  async function clearTemporary(): Promise<void> {
    if (!confirm('Clear all temporary data? Any saved text, Word file and review progress are deleted from this device. Your settings stay as they are.')) return;
    await clearRecovery();
    saved = null;
    tempMessage = 'Temporary data cleared. Your settings weren’t touched.';
  }

  const prefs = $derived(prefsState.prefs);

  let backupMessage = $state('');
  let backupKind: '' | 'good' | 'bad' = $state('');
  let importWarnings: string[] = $state([]);
  let newException = $state('');
  let newExceptionCheck = $state('any');
  let fileInput: HTMLInputElement | undefined = $state();

  const MODE_LABELS: Record<CheckMode, string> = {
    auto: 'Correct automatically',
    review: 'Ask me',
    ignore: 'Ignore',
  };

  function setCheck(id: string, mode: CheckMode): void {
    prefsState.prefs.checks[id] = mode;
  }

  function addException(event: SubmitEvent): void {
    event.preventDefault();
    const text = newException.trim();
    if (!text) return;
    if (!prefs.exceptions.some((e) => e.text === text && e.check === newExceptionCheck)) {
      prefsState.prefs.exceptions.push({ check: newExceptionCheck, text });
    }
    newException = '';
  }

  let newWatch = $state('');
  let watchProblem = $state('');
  function addWatch(event: SubmitEvent): void {
    event.preventDefault();
    const word = newWatch.trim().toLowerCase();
    watchProblem = '';
    if (!/^\p{L}+(?:[’'-]\p{L}+)*$/u.test(word)) {
      watchProblem = 'Enter one word at a time, such as gaze.';
      return;
    }
    if (!prefs.repetition.watch.includes(word)) prefsState.prefs.repetition.watch.push(word);
    newWatch = '';
  }

  let newFormal = $state('');
  function addFormal(event: SubmitEvent): void {
    event.preventDefault();
    const name = newFormal.trim().replace(/\s+/g, ' ');
    if (name && name.length <= 60 && !prefs.contractions.formal.some((n) => n.toLowerCase() === name.toLowerCase())) {
      prefsState.prefs.contractions.formal.push(name);
    }
    newFormal = '';
  }
  const contractionsOn = $derived(prefs.contractions.narration !== 'off' || prefs.contractions.dialogue !== 'off' || prefs.contractions.formal.length > 0);
  const quoteNote = $derived(prefs.dialogueStyle === 'single' && (prefs.contractions.narration !== prefs.contractions.dialogue || prefs.contractions.formal.length > 0));

  function removeException(index: number): void {
    prefsState.prefs.exceptions.splice(index, 1);
  }

  async function exportFile(): Promise<void> {
    const outcome = await saveFile(exportPreferences($state.snapshot(prefsState.prefs) as typeof prefs), preferencesFileName(), 'application/json');
    if (outcome !== 'cancelled') {
      backupMessage = 'Preferences saved as a file. Keep it somewhere safe, such as Files or iCloud Drive.';
      backupKind = 'good';
    }
  }

  async function importFile(event: Event): Promise<void> {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > 1_000_000) {
      backupMessage = 'That file is too large to be a preferences file.';
      backupKind = 'bad';
      return;
    }
    try {
      const { preferences, warnings } = importPreferences(await file.text(), navigator.language);
      await replacePreferences(preferences);
      importWarnings = warnings;
      backupMessage = 'Preferences imported.';
      backupKind = 'good';
    } catch (error) {
      importWarnings = [];
      backupMessage = error instanceof ImportError ? error.message : 'That file couldn’t be read.';
      backupKind = 'bad';
    }
  }

  async function reset(): Promise<void> {
    if (!confirm('Reset every setting to its default? Your exceptions will be removed too.')) return;
    const fresh = defaultPreferences(navigator.language);
    fresh.ui = { ...prefs.ui };
    await replacePreferences(fresh);
    importWarnings = [];
    backupMessage = 'Settings reset to the defaults.';
    backupKind = 'good';
  }

  const LAYOUT_FIELDS = [
    { key: 'font', label: 'Font', options: LAYOUT_FONTS },
    { key: 'size', label: 'Text size', options: LAYOUT_SIZES },
    { key: 'spacing', label: 'Line spacing', options: LAYOUT_SPACINGS },
    { key: 'margins', label: 'Margins', options: LAYOUT_MARGINS },
    { key: 'pageNumbers', label: 'Page numbers', options: LAYOUT_PAGE_NUMBERS },
  ] as const;

  const checkName = (id: string) => (id === 'any' ? 'Every check' : (CHECKS.find((c) => c.id === id)?.name ?? id));

  const storageText = $derived(
    prefsState.storeKind === 'memory'
      ? 'This browser isn’t letting the app save anything, so settings last only until you close it. Export them to keep a copy.'
      : 'Settings are saved on this device only. Nothing syncs between devices; use Export to move them.',
  );
</script>

<h1>Settings</h1>
<p class="lead">Your house style, and what each check does. Changes save straight away.</p>

{#if prefsState.loadWarnings.length}
  <div class="warning" role="note"><ul>{#each prefsState.loadWarnings as w (w)}<li>{w}</li>{/each}</ul></div>
{/if}
{#if prefsState.saveError}
  <p class="status bad" role="alert">{prefsState.saveError}</p>
{/if}

<section class="card" aria-labelledby="style-heading">
  <h2 id="style-heading">House style</h2>

  <fieldset>
    <legend>Dialogue</legend>
    {#each DIALOGUE_OPTIONS as option (option.value)}
      <label class="choice">
        <input type="radio" name="dialogue" value={option.value} bind:group={prefsState.prefs.dialogueStyle} />
        <span><strong>{option.label}</strong><span class="example">{option.example}</span></span>
      </label>
    {/each}
  </fieldset>

  <fieldset>
    <legend>Dashes</legend>
    {#each DASH_OPTIONS as option (option.value)}
      <label class="choice">
        <input type="radio" name="dash" value={option.value} bind:group={prefsState.prefs.dashStyle} />
        <span><strong>{option.label}</strong><span class="example">{option.example}</span></span>
      </label>
    {/each}
  </fieldset>

  <fieldset>
    <legend>Ellipses</legend>
    {#each ELLIPSIS_OPTIONS as option (option.value)}
      <label class="choice">
        <input type="radio" name="ellipsis" value={option.value} bind:group={prefsState.prefs.ellipsisStyle} />
        <span><strong>{option.label}</strong><span class="example">{option.example}</span></span>
      </label>
    {/each}
  </fieldset>

  <fieldset>
    <legend>Spelling</legend>
    {#each SPELLING_OPTIONS as option (option.value)}
      <label class="choice">
        <input type="radio" name="spelling" value={option.value} bind:group={prefsState.prefs.spelling} />
        <span><strong>{option.label}</strong><span class="example">{option.example}</span></span>
      </label>
    {/each}
    <p class="note">Spellings from the other variety come to you for review; nothing is changed on its own. If you use one on purpose, tap Ignore for that place, or Always ignore for the word everywhere.</p>
  </fieldset>

  <fieldset>
    <legend>Contractions</legend>
    <div class="pair">
      <label class="stack">
        <span>In narration</span>
        <select bind:value={prefsState.prefs.contractions.narration}>
          {#each CONTRACTION_OPTIONS as option (option.value)}<option value={option.value}>{option.label}</option>{/each}
        </select>
      </label>
      <label class="stack">
        <span>In dialogue</span>
        <select bind:value={prefsState.prefs.contractions.dialogue}>
          {#each CONTRACTION_OPTIONS as option (option.value)}<option value={option.value}>{option.label}</option>{/each}
        </select>
      </label>
    </div>
    {#if contractionsOn}
      <p class="note">Anything you choose here only ever asks. A full form can be deliberate, for emphasis or a formal character, so tap Ignore where it is.</p>
    {/if}
    {#if quoteNote}
      <p class="note caution" role="note">You use single quotes for dialogue. Telling dialogue from narration is less reliable with them, because the closing quote is the same mark as an apostrophe. Expect the odd wrong suggestion.</p>
    {/if}
    <p class="sub">Characters who never use contractions</p>
    <p class="note">Their dialogue is checked as Avoid contractions whenever the speech tag names them (“said Rumbold”, “Sir Horace replied”). Lines tagged “he said”, or not tagged, can’t be traced to them.</p>
    {#if prefs.contractions.formal.length}
      <ul class="exceptions">
        {#each prefs.contractions.formal as name, i (name)}
          <li>
            <span>{name}</span>
            <button type="button" class="link" onclick={() => prefsState.prefs.contractions.formal.splice(i, 1)} aria-label={`Remove ${name}`}>Remove</button>
          </li>
        {/each}
      </ul>
    {/if}
    <form class="row" onsubmit={addFormal}>
      <label class="stack grow">
        <span>Character’s name</span>
        <input type="text" bind:value={newFormal} maxlength="60" autocomplete="off" spellcheck="false" />
      </label>
      <button type="submit" class="secondary" disabled={!newFormal.trim()}>Add name</button>
    </form>
  </fieldset>

  <fieldset>
    <legend>Repetition</legend>
    <p class="note">The Repetition tab, after a check, lists words you use more than usual and the same word close together. It never changes your text.</p>
    <label class="stack">
      <span>Close together means within</span>
      <select bind:value={prefsState.prefs.repetition.echoDistance}>
        {#each ECHO_DISTANCES as n (n)}<option value={n}>{n} words{n === 50 ? ' (two or three sentences)' : ''}</option>{/each}
      </select>
    </label>
    <p class="sub">Words to watch</p>
    <p class="note">Words you know you lean on. They’re always counted at the top of the Repetition tab. Every form counts, so gaze also finds gazed and gazing.</p>
    {#if prefs.repetition.watch.length}
      <ul class="exceptions">
        {#each prefs.repetition.watch as word, i (word)}
          <li>
            <span>{word}</span>
            <button type="button" class="link" onclick={() => prefsState.prefs.repetition.watch.splice(i, 1)} aria-label={`Remove ${word}`}>Remove</button>
          </li>
        {/each}
      </ul>
    {/if}
    <form class="row" onsubmit={addWatch}>
      <label class="stack grow">
        <span>Word</span>
        <input type="text" bind:value={newWatch} maxlength="40" autocapitalize="off" autocomplete="off" spellcheck="false" />
      </label>
      <button type="submit" class="secondary" disabled={!newWatch.trim()}>Add word</button>
    </form>
    {#if watchProblem}<p class="note" role="alert">{watchProblem}</p>{/if}
  </fieldset>

  <fieldset>
    <legend>Scene breaks</legend>
    <label class="stack">
      <span>Your scene break marker</span>
      <select bind:value={prefsState.prefs.sceneBreakMarker}>
        {#each SCENE_BREAK_MARKERS as marker (marker)}<option value={marker}>{marker}</option>{/each}
        {#if !(SCENE_BREAK_MARKERS as readonly string[]).includes(prefs.sceneBreakMarker)}
          <option value={prefs.sceneBreakMarker}>{prefs.sceneBreakMarker}</option>
        {/if}
      </select>
    </label>
    <label class="choice">
      <input type="checkbox" bind:checked={prefsState.prefs.standardiseSceneBreaks} />
      <span>Change other scene break styles to this marker</span>
    </label>
  </fieldset>
</section>

<section class="card" aria-labelledby="checks-heading">
  <h2 id="checks-heading">Checks</h2>
  <p class="note">“Correct automatically” only ever corrects certain cases. Anything uncertain still comes to you for review.</p>
  <ul class="checks">
    {#each CHECKS as check (check.id)}
      <li>
        <div class="check-text">
          <span class="check-name" id={`check-${check.id}`}>{check.name}</span>
          <span class="note">{check.safeguard}</span>
        </div>
        <select aria-labelledby={`check-${check.id}`} value={prefs.checks[check.id]} onchange={(e) => setCheck(check.id, e.currentTarget.value as CheckMode)}>
          {#each ['auto', 'review', 'ignore'] as const as mode (mode)}
            {#if mode !== 'auto' || check.allowAuto}
              <option value={mode}>{MODE_LABELS[mode]}</option>
            {/if}
          {/each}
        </select>
        {#if check.id === 'submission-layout' && prefs.checks[check.id] === 'review'}
          <div class="layout">
            <label class="stack">
              <span>Compare with</span>
              <select bind:value={prefsState.prefs.submission.preset}>
                <option value="standard">The usual standard</option>
                <option value="custom">My own layout</option>
              </select>
            </label>
            {#if prefs.submission.preset === 'standard'}
              <p class="note">Times New Roman, 12 pt, double spacing, 2.5 cm (1 inch) margins and page numbers.</p>
            {:else}
              <div class="layout-grid">
                {#each LAYOUT_FIELDS as field (field.key)}
                  <label class="stack">
                    <span>{field.label}</span>
                    <select bind:value={prefsState.prefs.submission[field.key]}>
                      {#each field.options as option (option.value)}<option value={option.value}>{option.label}</option>{/each}
                    </select>
                  </label>
                {/each}
              </div>
              <p class="note">Set these to match the guidelines of the agent or publisher you’re sending to. Choose Don’t check for anything they don’t mention.</p>
              <button type="button" class="link" onclick={() => (prefsState.prefs.submission = { ...STANDARD_LAYOUT, preset: 'custom' })}>Start again from the usual standard</button>
            {/if}
          </div>
        {/if}
      </li>
    {/each}
  </ul>
</section>

<section class="card" aria-labelledby="exceptions-heading">
  <h2 id="exceptions-heading">Permanent exceptions</h2>
  <p class="note">Text that should always be left alone, such as ’em, a character’s name with unusual punctuation, or a deliberate ?!. You’ll also be able to add these while reviewing.</p>
  {#if prefs.exceptions.length}
    <ul class="exceptions">
      {#each prefs.exceptions as exception, i (exception.check + exception.text)}
        <li>
          <span><code>{exception.text}</code> <span class="note">· {checkName(exception.check)}</span></span>
          <button type="button" class="link" onclick={() => removeException(i)} aria-label={`Remove exception ${exception.text}`}>Remove</button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="note">None yet.</p>
  {/if}
  <form class="row" onsubmit={addException}>
    <label class="stack grow">
      <span>Text to leave alone</span>
      <input type="text" bind:value={newException} maxlength="200" autocapitalize="off" autocomplete="off" spellcheck="false" />
    </label>
    <label class="stack">
      <span>For</span>
      <select bind:value={newExceptionCheck}>
        <option value="any">Every check</option>
        {#each CHECKS as check (check.id)}<option value={check.id}>{check.name}</option>{/each}
      </select>
    </label>
    <button type="submit" class="secondary" disabled={!newException.trim()}>Add</button>
  </form>
</section>

<section class="card" aria-labelledby="temp-heading">
  <h2 id="temp-heading">Temporary data</h2>
  <p class="note">
    While you work, your text and review progress are saved on this device so you can carry on after closing the app.
    They’re deleted when you tap Finish, or automatically 7 days after you last worked on them.
  </p>
  <p>{saved ? `Saved now: ${saved.title}, ${saved.words.toLocaleString('en-GB')} words.` : 'Nothing saved at the moment.'}</p>
  <div class="row"><button type="button" class="secondary" onclick={clearTemporary}>Clear all temporary data</button></div>
  <p class="status good" aria-live="polite">{tempMessage}</p>
</section>

<section class="card" aria-labelledby="backup-heading">
  <h2 id="backup-heading">Back up your settings</h2>
  <p class="note">{storageText} Safari can clear saved data from sites you haven’t visited for a while, so an exported copy is worth keeping.</p>
  <div class="row">
    <button type="button" onclick={exportFile}>Export preferences</button>
    <button type="button" class="secondary" onclick={() => fileInput?.click()}>Import preferences</button>
    <input bind:this={fileInput} type="file" accept=".json,application/json" class="visually-hidden" tabindex="-1" aria-hidden="true" onchange={importFile} />
  </div>
  <p class={`status ${backupKind}`} aria-live="polite">{backupMessage}</p>
  {#if importWarnings.length}
    <div class="warning" role="note"><ul>{#each importWarnings as w (w)}<li>{w}</li>{/each}</ul></div>
  {/if}
  <div class="row"><button type="button" class="link" onclick={reset}>Reset everything to the defaults</button></div>
</section>

<style>
  fieldset { border: 0; padding: 0; margin: 0 0 18px; }
  legend { font-weight: 700; margin-bottom: 6px; padding: 0; }
  .choice { display: flex; gap: 10px; align-items: flex-start; padding: 8px 0; cursor: pointer; min-height: 44px; }
  .choice input { width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--accent); flex: none; }
  .choice strong { font-weight: 600; display: block; }
  .example { display: block; color: var(--muted); font-family: 'Times New Roman', Times, serif; font-size: 17px; }
  .stack { display: grid; gap: 4px; font-size: 14px; color: var(--muted); }
  .grow { flex: 1 1 200px; }
  .checks { list-style: none; padding: 0; margin: 0; }
  .checks li { display: flex; gap: 12px; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid var(--line); flex-wrap: wrap; }
  .check-text { display: grid; flex: 1 1 260px; }
  .check-name { font-weight: 600; }
  .checks select { flex: 0 0 auto; width: 220px; max-width: 100%; }
  .pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-bottom: 8px; }
  .pair select { width: 100%; }
  .sub { font-weight: 600; margin: 14px 0 2px; }
  .caution { background: var(--warn-bg); border: 1px solid var(--warn-line); color: var(--ink, inherit); padding: 8px 12px; border-radius: 10px; }
  .layout { flex: 1 1 100%; display: grid; gap: 10px; padding: 12px 14px; background: var(--soft); border-radius: 12px; }
  .layout p { margin: 0; }
  .layout .link { justify-self: start; }
  .layout-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
  .layout select { width: 100%; }
  .exceptions { list-style: none; padding: 0; margin: 0 0 8px; }
  .exceptions li { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-top: 1px solid var(--line); }
  code { font-size: 17px; font-family: 'Times New Roman', Times, serif; background: var(--soft); padding: 1px 6px; border-radius: 6px; }
</style>
