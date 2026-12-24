<script lang="ts">
  import { paragraphText, type Manuscript } from '../engine/model';
  import { CHECKS } from '../engine/prefs';
  import type { ScanResult } from '../engine/scan';
  import { describeLocation, locate, sentenceAround, snippet, visible } from '../engine/present';
  import {
    accept, alike, cannotAccept, counts, ignore, ignoreAlike, isActive, queue, redo, undo, undoAll,
    type Entry, type Session,
  } from '../engine/session';
  import { prefsState } from '../lib/prefs-state.svelte';
  import Repetition from './Repetition.svelte';
  import type { Place } from '../engine/repetition';

  let { original, result, session, onchange, onshow, onsavelist, corrected, onshowwords }: { original: Manuscript; result: ScanResult; session: Session; onchange: (s: Session) => void; onshow?: (ids: string | string[]) => void; onsavelist?: (kind: 'csv' | 'html') => Promise<boolean>; corrected?: string[]; onshowwords?: (places: Place[], title: string, message: string) => void } = $props();

  type Tab = 'review' | 'history' | 'words';
  let tab: Tab = $state('review');
  let cursor = $state(0);
  let notice = $state('');

  const texts = $derived(original.paragraphs.map(paragraphText));
  const locations = $derived(locate(result.labels, texts, original.paragraphs));
  const tally = $derived(counts(session));
  const waiting = $derived(queue(session));
  const current = $derived(waiting[Math.min(cursor, waiting.length - 1)]);
  const history = $derived(session.entries.filter((e) => isActive(e) || e.status === 'undone'));
  const hasInvisible = $derived(session.entries.some((e) => e.finding.check === 'invisible-characters'));
  const checkName = (id: string) => CHECKS.find((c) => c.id === id)?.name ?? id;
  const where = (e: Entry) => describeLocation(locations[e.finding.paragraph]);
  const fmt = (n: number) => n.toLocaleString('en-GB');

  function act(next: Session, message = ''): void {
    notice = message;
    onchange(next);
  }

  function acceptCurrent(): void {
    if (current) act(accept(session, original, current.finding.id), 'Accepted.');
  }
  function ignoreCurrent(): void {
    if (current) act(ignore(session, current.finding.id), 'Left as it is.');
  }
  function ignoreAllCurrent(): void {
    if (!current) return;
    const n = alike(session, current.finding.id).length;
    act(ignoreAlike(session, current.finding.id), `Left ${fmt(n)} alike as they are in this manuscript.`);
  }
  function alwaysIgnoreCurrent(): void {
    if (!current || !current.original.trim()) return;
    const text = current.original;
    const check = current.finding.check;
    if (!confirm(`Always leave “${text}” alone for “${checkName(check)}”? This is saved in your settings and applies to future checks too.`)) return;
    if (!prefsState.prefs.exceptions.some((e) => e.check === check && e.text === text)) prefsState.prefs.exceptions.push({ check, text });
    act(ignoreAlike(session, current.finding.id), `Saved as a permanent exception. You can remove it in Settings.`);
  }
  function go(step: number): void {
    cursor = Math.max(0, Math.min(waiting.length - 1, cursor + step));
    notice = '';
  }
  function jumpTo(id: string): void {
    const i = waiting.findIndex((e) => e.finding.id === id);
    if (i >= 0) {
      cursor = i;
      tab = 'review';
      notice = '';
      document.getElementById('review-card')?.scrollIntoView({ block: 'nearest' });
    }
  }

  // Lists show a page at a time, so thousands of findings stay quick.
  const PAGE = 50;
  let historyLimit = $state(PAGE);
  let allLimit: Record<string, number> = $state({});
  // Groups start closed, and their items are only drawn once opened.
  let open: Record<string, boolean> = $state({});
  let listSaved = $state('');
  async function saveList(kind: 'csv' | 'html'): Promise<void> {
    listSaved = '';
    if (await onsavelist?.(kind)) listSaved = 'List of changes saved.';
  }

  // Corrections whose Before and after is open.
  let compared: Record<string, boolean> = $state({});

  const groups = $derived(
    CHECKS.map((info) => ({ info, entries: session.entries.filter((e) => e.finding.check === info.id) })).filter((g) => g.entries.length),
  );

  const STATUS: Record<Entry['status'], string> = {
    pending: 'To review', auto: 'Corrected automatically', accepted: 'You accepted', ignored: 'Left as it is', undone: 'Undone', covered: 'Covered by another correction',
  };

  /** One correction's sentence, before and after, with the changed characters marked. */
  function comparison(e: Entry): { before: string[]; after: string[]; cutStart: boolean; cutEnd: boolean } | null {
    const fix = e.finding.fix;
    if (fix?.type !== 'text') return null;
    const text = texts[e.finding.paragraph] ?? '';
    const { from, to, cutStart, cutEnd } = sentenceAround(text, fix.start, fix.end);
    const lead = text.slice(from, fix.start);
    const tail = text.slice(fix.end, to);
    return {
      before: [lead, visible(text.slice(fix.start, fix.end)) || '‸', tail],
      after: [lead, visible(fix.replacement) || '‸', tail],
      cutStart,
      cutEnd,
    };
  }
</script>

{#snippet excerpt(e: Entry)}
  {@const s = snippet(texts[e.finding.paragraph] ?? '', e.finding)}
  <div class="excerpt" lang="en">
    {s.before}{#if s.original || s.replacement !== null}<del>{visible(s.original)}</del>{/if}{#if s.replacement}<ins>{visible(s.replacement)}</ins>{/if}{s.after}
  </div>
{/snippet}

<section class="card review" aria-labelledby="review-heading">
  <h2 id="review-heading">What the check found</h2>
  {#if !session.entries.length}
    <p class="status good">Nothing to correct. Every check came back clean.</p>
  {/if}
  <p class="summary" class:visually-hidden={!session.entries.length}>
    <span class="pill corrected">{fmt(tally.auto + tally.accepted)} {tally.auto + tally.accepted === 1 ? 'correction' : 'corrections'} made</span>
    <span class="pill review">{fmt(tally.pending)} to review</span>
    {#if tally.ignored}<span class="pill quiet">{fmt(tally.ignored)} left as they are</span>{/if}
    {#if tally.covered}<span class="pill quiet">{fmt(tally.covered)} covered</span>{/if}
  </p>
  {#if result.skipped.length}
    <ul class="note skipped">
      {#each result.skipped as s (s.check)}<li><strong>{checkName(s.check)}:</strong> {s.reason}</li>{/each}
    </ul>
  {/if}

  <div class="tabs" role="tablist" aria-label="Review">
    <button type="button" role="tab" aria-selected={tab === 'review'} class:on={tab === 'review'} onclick={() => (tab = 'review')}><span>Review</span> <span class="n">{fmt(tally.pending)}</span></button>
    <button type="button" role="tab" aria-selected={tab === 'history'} class:on={tab === 'history'} onclick={() => (tab = 'history')}><span>Corrections</span> <span class="n">{fmt(history.length)}</span></button>
    {#if corrected}<button type="button" role="tab" aria-selected={tab === 'words'} class:on={tab === 'words'} onclick={() => (tab = 'words')}><span>Repetition</span></button>{/if}
  </div>
  <p class="status good" aria-live="polite">{notice}</p>

  {#if tab === 'review'}
    {#if current}
      {@const why = cannotAccept(session, original, current.finding.id)}
      {@const same = alike(session, current.finding.id).length}
      <div id="review-card" class="item-card">
        <div class="meta">
          <span>{fmt(Math.min(cursor, waiting.length - 1) + 1)} of {fmt(waiting.length)}</span>
          <span>{checkName(current.finding.check)}</span>
        </div>
        <div class="where">{where(current)}</div>
        {@render excerpt(current)}
        <p class="message">{current.finding.message}</p>
        {#if why && current.finding.fix}<p class="note">{why}</p>{/if}
        <div class="row">
          {#if current.finding.fix}<button type="button" onclick={acceptCurrent} disabled={Boolean(why)}>Accept</button>{/if}
          <button type="button" class="secondary" onclick={ignoreCurrent}>{current.finding.fix ? 'Ignore' : 'Got it'}</button>
          {#if same > 1}<button type="button" class="secondary" onclick={ignoreAllCurrent}>Ignore all {fmt(same)} like this</button>{/if}
          {#if current.original.trim() && current.original.length <= 200}<button type="button" class="link" onclick={alwaysIgnoreCurrent}>Always ignore this</button>{/if}
        </div>
        <div class="row nav">
          <button type="button" class="secondary" onclick={() => go(-1)} disabled={cursor === 0}>Previous</button>
          <button type="button" class="secondary" onclick={() => go(1)} disabled={cursor >= waiting.length - 1}>Next</button>
        </div>
        {#if onshow}<div class="row"><button type="button" class="secondary" onclick={() => onshow(current.finding.id)}>Show in text</button></div>{/if}
      </div>
    {:else}
      <p class="status good">Nothing left to review.</p>
      {#if tally.auto + tally.accepted}
        <p class="note">Everything else the check found was certain, so it was corrected automatically. You can undo any of those in the list below, or under Corrections.</p>
      {/if}
    {/if}

    <h3>Everything the check found</h3>
    {#each groups as group (group.info.id)}
      {@const limit = allLimit[group.info.id] ?? PAGE}
      {@const pendingHere = group.entries.filter((e) => e.status === 'pending').length}
      <details class="group" ontoggle={(e) => (open[group.info.id] = (e.currentTarget as HTMLDetailsElement).open)}>
        <summary><span class="name">{group.info.name}</span><span class="counts">{fmt(group.entries.length)}{pendingHere ? ` · ${fmt(pendingHere)} to review` : ''}</span></summary>
        {#if open[group.info.id]}
        <ol class="items">
          {#each group.entries.slice(0, limit) as e (e.finding.id)}
            <li class={`item ${e.status}`}>
              <div class="where">{where(e)}</div>
              {@render excerpt(e)}
              <div class="message">{e.finding.message}</div>
              <div class="foot">
                <span class={`badge ${e.status}`}>{STATUS[e.status]}</span>
                {#if e.status === 'pending'}<button type="button" class="link" onclick={() => jumpTo(e.finding.id)}>Review this</button>{/if}
                {#if isActive(e)}<button type="button" class="link" onclick={() => act(undo(session, e.finding.id), 'Undone.')}>Undo</button>{/if}
                {#if e.status === 'undone'}<button type="button" class="link" onclick={() => act(redo(session, original, e.finding.id), 'Redone.')}>Redo</button>{/if}
                {#if onshow}<button type="button" class="link" onclick={() => onshow(e.finding.id)}>Show in text</button>{/if}
              </div>
            </li>
          {/each}
        </ol>
        {#if group.entries.length > limit}
          <button type="button" class="secondary more" onclick={() => (allLimit[group.info.id] = limit + PAGE)}>Show more</button>
        {/if}
        {/if}
      </details>
    {/each}
  {:else if tab === 'history'}
    {#if history.length}
      <div class="row">
        <button type="button" class="secondary" onclick={() => confirm('Undo every correction? You can redo them one by one.') && act(undoAll(session), 'Every correction undone.')} disabled={!tally.auto && !tally.accepted}>Undo all corrections</button>
      </div>
      <ol class="items">
        {#each history.slice(0, historyLimit) as e (e.finding.id)}
          <li class={`item ${e.status}`}>
            <div class="where">{checkName(e.finding.check)} · {where(e)}</div>
            {@render excerpt(e)}
            <div class="foot">
              <span class={`badge ${e.status}`}>{e.status === 'undone' ? 'Undone' : e.how === 'automatic' ? 'Corrected automatically' : 'You accepted'}</span>
              {#if isActive(e)}
                <button type="button" class="link" onclick={() => act(undo(session, e.finding.id), 'Undone.')}>Undo</button>
              {:else}
                <button type="button" class="link" onclick={() => act(redo(session, original, e.finding.id), 'Redone.')}>Redo</button>
              {/if}
              {#if onshow}<button type="button" class="link" onclick={() => onshow(e.finding.id)}>Show in text</button>{/if}
              {#if e.finding.fix?.type === 'text'}<button type="button" class="link" aria-expanded={Boolean(compared[e.finding.id])} onclick={() => (compared[e.finding.id] = !compared[e.finding.id])}>Before and after</button>{/if}
            </div>
            {#if compared[e.finding.id]}
              {@const c = comparison(e)}
              {#if c}
                <div class="pair">
                  <div class="side"><div class="label">Before</div><p lang="en">{c.cutStart ? '…' : ''}{c.before[0]}<del>{c.before[1]}</del>{c.before[2]}{c.cutEnd ? '…' : ''}</p></div>
                  <div class="side"><div class="label">After</div><p lang="en">{c.cutStart ? '…' : ''}{c.after[0]}<ins>{c.after[1]}</ins>{c.after[2]}{c.cutEnd ? '…' : ''}</p></div>
                </div>
              {/if}
            {/if}
          </li>
        {/each}
      </ol>
      <p class="note">Tap <strong>Before and after</strong> on any correction to compare its sentence: removed characters are struck through, added characters are highlighted.</p>
      {#if history.length > historyLimit}<button type="button" class="secondary more" onclick={() => (historyLimit += PAGE)}>Show more</button>{/if}
      {#if onsavelist}
        <div class="save-list">
          <p><strong>Save this list of changes</strong>, every finding and what happened to it:</p>
          <div class="row">
            <button type="button" class="secondary" onclick={() => saveList('csv')}>List of changes (spreadsheet)</button>
            <button type="button" class="secondary" onclick={() => saveList('html')}>List of changes (web page)</button>
          </div>
          <p class="note" aria-live="polite">{listSaved}</p>
        </div>
      {/if}
    {:else}
      <p class="note">No corrections yet. Accepted suggestions appear here, and each can be undone.</p>
    {/if}
  {:else if tab === 'words' && corrected}
    <Repetition texts={corrected} onshow={onshowwords} />
  {/if}
  <p class="note key">In the excerpts, · is a space, ° a non-breaking space, → a tab, ↵ a line break{#if hasInvisible}, ◊ an invisible character{/if} and ‸ marks where something was added or removed.</p>
</section>

<style>
  .summary { display: flex; flex-wrap: wrap; gap: 8px; }
  .pill { border-radius: 999px; padding: 4px 12px; font-weight: 600; font-size: 15px; }
  .pill.corrected { background: var(--soft); }
  .pill.review { background: var(--warn-bg); border: 1px solid var(--warn-line); }
  .pill.quiet { background: var(--bg); border: 1px solid var(--line); }
  .skipped { padding-left: 18px; }
  /* One row, scrolling sideways on narrow phones rather than wrapping. */
  .tabs { display: flex; gap: 2px; overflow-x: auto; -webkit-overflow-scrolling: touch; scrollbar-width: none; border-bottom: 1px solid var(--line); margin: 12px 0 4px; }
  .tabs::-webkit-scrollbar { display: none; }
  .tabs button { background: none; color: var(--muted); border-radius: 10px 10px 0 0; min-height: 48px; padding: 4px 8px; font-size: 15px; white-space: nowrap; flex: 1 1 auto; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.2; }
  .tabs .n { font-size: 13px; font-variant-numeric: tabular-nums; }
  .tabs button.on { background: var(--soft); color: var(--ink); }
  .item-card { border: 2px solid var(--accent); border-radius: 12px; padding: 12px 14px; margin: 8px 0 16px; }
  .meta { display: flex; justify-content: space-between; font-size: 13px; color: var(--muted); font-weight: 600; }
  .nav { justify-content: space-between; }
  .group { border-top: 1px solid var(--line); }
  summary { display: flex; justify-content: space-between; gap: 12px; padding: 12px 28px 12px 0; cursor: pointer; min-height: 44px; align-items: center; flex-wrap: wrap; }
  .name { font-weight: 600; }
  .counts { color: var(--muted); font-size: 14px; }
  .items { list-style: none; padding: 0; margin: 0 0 12px; }
  .item { border-left: 3px solid var(--line); padding: 8px 0 8px 12px; margin-bottom: 8px; }
  .item.auto, .item.accepted { border-color: var(--accent); }
  .item.pending { border-color: var(--warn-line); }
  .item.undone, .item.ignored, .item.covered { opacity: 0.75; }
  .where { font-size: 13px; color: var(--muted); }
  .excerpt { font-family: 'Times New Roman', Times, serif; font-size: 17px; margin: 2px 0; overflow-wrap: anywhere; }
  del { background: #f6d7d4; color: #7a1d16; text-decoration: line-through; padding: 0 1px; }
  ins { background: #d6efe2; color: #0f5132; text-decoration: none; padding: 0 1px; }
  .message { font-size: 15px; margin: 4px 0; }
  .foot { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .badge { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
  .badge.auto, .badge.accepted { color: var(--accent); }
  .more { margin-bottom: 12px; }
  .item .pair { margin-top: 8px; }
  .save-list { margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--line); }
  .save-list p { margin: 0 0 8px; }
  .pair { display: grid; grid-template-columns: 1fr; gap: 8px; }
  @media (min-width: 700px) { .pair { grid-template-columns: 1fr 1fr; } }
  .side p { font-family: 'Times New Roman', Times, serif; font-size: 16px; margin: 2px 0; white-space: pre-wrap; overflow-wrap: anywhere; }
  .label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
  .key { margin-top: 12px; }
</style>
