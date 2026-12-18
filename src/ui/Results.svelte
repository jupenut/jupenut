<script lang="ts">
  import { paragraphText, type Manuscript } from '../engine/model';
  import { CHECKS } from '../engine/prefs';
  import type { Decision, ScanResult } from '../engine/scan';
  import { describeLocation, locate, snippet, visible } from '../engine/present';

  let { result, original }: { result: ScanResult; original: Manuscript } = $props();

  const PAGE = 50;
  const texts = $derived(original.paragraphs.map(paragraphText));
  const locations = $derived(locate(result.labels, texts, original.paragraphs));

  const count = (outcome: Decision['outcome']) => result.decisions.filter((d) => d.outcome === outcome).length;
  const corrected = $derived(count('corrected'));
  const review = $derived(count('review'));
  const covered = $derived(count('covered'));

  const groups = $derived(
    CHECKS.map((info) => ({
      info,
      decisions: result.decisions.filter((d) => d.finding.check === info.id),
    })).filter((g) => g.decisions.length),
  );

  // How many items each group shows, so thousands of findings don't slow the screen.
  let shownCount: Record<string, number> = $state({});

  const OUTCOME: Record<string, string> = {
    corrected: 'Corrected automatically',
    suggested: 'Suggested',
    decide: 'For you to decide',
    covered: 'Covered by another correction',
  };
  const outcomeKey = (d: Decision) => (d.outcome === 'review' ? (d.finding.fix ? 'suggested' : 'decide') : d.outcome);

  const fmt = (n: number) => n.toLocaleString('en-GB');
  const plural = (n: number, one: string, many: string) => `${fmt(n)} ${n === 1 ? one : many}`;
</script>

<section class="card results" aria-labelledby="results-heading">
  <h2 id="results-heading">What the check found</h2>
  {#if !result.decisions.length}
    <p class="status good">Nothing to correct. Every check came back clean.</p>
  {:else}
    <p class="summary">
      <span class="pill corrected">{plural(corrected, 'correction', 'corrections')} made</span>
      <span class="pill review">{fmt(review)} for review</span>
      {#if covered}<span class="pill covered">{fmt(covered)} covered</span>{/if}
    </p>
  {/if}

  {#if result.skipped.length}
    <ul class="note skipped">
      {#each result.skipped as s (s.check)}
        <li><strong>{CHECKS.find((c) => c.id === s.check)?.name}:</strong> {s.reason}</li>
      {/each}
    </ul>
  {/if}

  {#each groups as group (group.info.id)}
    {@const fixedHere = group.decisions.filter((d) => d.outcome === 'corrected').length}
    {@const limit = shownCount[group.info.id] ?? PAGE}
    <details class="group">
      <summary>
        <span class="name">{group.info.name}</span>
        <span class="counts">
          {#if fixedHere}{fmt(fixedHere)} corrected{/if}{#if fixedHere && group.decisions.length - fixedHere} · {/if}{#if group.decisions.length - fixedHere}{fmt(group.decisions.length - fixedHere)} to review{/if}
        </span>
      </summary>
      <ol class="items">
        {#each group.decisions.slice(0, limit) as d (d.finding.id)}
          {@const s = snippet(texts[d.finding.paragraph] ?? '', d.finding)}
          {@const key = outcomeKey(d)}
          <li class={`item ${key}`}>
            <div class="where">{describeLocation(locations[d.finding.paragraph])}</div>
            <div class="excerpt" lang="en">
              {s.before}{#if s.original || s.replacement !== null}<del>{visible(s.original)}</del>{/if}{#if s.replacement}<ins>{visible(s.replacement)}</ins>{/if}{s.after}
            </div>
            <div class="message">{d.finding.message}</div>
            <div class={`badge ${key}`}>{OUTCOME[key]}</div>
          </li>
        {/each}
      </ol>
      {#if group.decisions.length > limit}
        <button type="button" class="secondary more" onclick={() => (shownCount[group.info.id] = limit + PAGE)}>
          Show {fmt(Math.min(PAGE, group.decisions.length - limit))} more of {fmt(group.decisions.length - limit)}
        </button>
      {/if}
    </details>
  {/each}

  {#if result.decisions.length}
    <p class="note key">In the excerpts, · is a space, ° a non-breaking space, → a tab and ↵ a line break.</p>
  {/if}
</section>

<style>
  .summary { display: flex; flex-wrap: wrap; gap: 8px; }
  .pill { border-radius: 999px; padding: 4px 12px; font-weight: 600; font-size: 15px; }
  .pill.corrected { background: var(--soft); }
  .pill.review { background: var(--warn-bg); border: 1px solid var(--warn-line); }
  .pill.covered { background: var(--bg); border: 1px solid var(--line); }
  .skipped { padding-left: 18px; }
  .group { border-top: 1px solid var(--line); }
  summary {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    cursor: pointer;
    min-height: 44px;
    align-items: center;
    flex-wrap: wrap;
  }
  .name { font-weight: 600; }
  .counts { color: var(--muted); font-size: 14px; }
  .items { list-style: none; padding: 0; margin: 0 0 12px; }
  .item { border-left: 3px solid var(--line); padding: 8px 0 8px 12px; margin-bottom: 8px; }
  .item.corrected { border-color: var(--accent); }
  .item.suggested, .item.decide { border-color: var(--warn-line); }
  .where { font-size: 13px; color: var(--muted); }
  .excerpt { font-family: 'Times New Roman', Times, serif; font-size: 17px; margin: 2px 0; overflow-wrap: anywhere; }
  del { background: #f6d7d4; color: #7a1d16; text-decoration: line-through; padding: 0 1px; }
  ins { background: #d6efe2; color: #0f5132; text-decoration: none; padding: 0 1px; }
  .message { font-size: 15px; }
  .badge { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); margin-top: 4px; }
  .badge.corrected { color: var(--accent); }
  .more { margin-bottom: 12px; }
  .key { margin-top: 12px; }
</style>
