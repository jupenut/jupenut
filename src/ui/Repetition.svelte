<script lang="ts">
  // The Repetition tab: words used much more than usual, the same word close
  // together, and the author's words to watch. A report only: nothing here
  // changes the text, and nothing needs a Got it or Ignore.
  import { analyseRepetition, loadFrequencies, MIN_WORDS_FOR_OVERUSE, type Place, type RepetitionReport, type WordReport } from '../engine/repetition';
  import { sentenceAround } from '../engine/present';
  import { prefsState } from '../lib/prefs-state.svelte';

  let { texts, onshow }: { texts: string[]; onshow?: (places: Place[], title: string, message: string) => void } = $props();

  let report = $state.raw<RepetitionReport | null>(null);
  let failed = $state(false);
  const distance = $derived(prefsState.prefs.repetition.echoDistance);

  $effect(() => {
    const options = { watch: [...prefsState.prefs.repetition.watch], echoDistance: prefsState.prefs.repetition.echoDistance };
    const current = texts;
    let cancelled = false;
    loadFrequencies()
      .then((roots) => {
        if (!cancelled) report = analyseRepetition(current, options, roots);
      })
      .catch(() => {
        if (!cancelled) failed = true;
      });
    return () => {
      cancelled = true;
    };
  });

  const PAGE = 10;
  let shownPlaces: Record<string, number> = $state({});
  const limit = (key: string) => shownPlaces[key] ?? PAGE;
  const fmt = (n: number) => n.toLocaleString('en-GB');
  const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${fmt(n)} times`);
  const howMuch = (r: number | null) => (r === null ? '' : r >= 1.5 ? `${r >= 10 ? fmt(Math.round(r)) : (Math.round(r * 10) / 10).toString()}× more than usual` : r <= 0.67 ? 'less than usual' : 'about as often as usual');

  type Piece = { text: string; mark: boolean };

  /** The sentence (or sentences) around one or two places in a paragraph, with the words marked. */
  function excerpt(places: Place[]): Piece[] {
    const text = texts[places[0]!.paragraph] ?? '';
    const first = sentenceAround(text, places[0]!.start, places[0]!.end, 160);
    const last = sentenceAround(text, places[places.length - 1]!.start, places[places.length - 1]!.end, 160);
    const from = first.from;
    const to = Math.max(first.to, last.to);
    const pieces: Piece[] = [];
    let at = from;
    for (const p of places) {
      pieces.push({ text: text.slice(at, p.start), mark: false }, { text: text.slice(p.start, p.end), mark: true });
      at = p.end;
    }
    pieces.push({ text: text.slice(at, to), mark: false });
    if (first.cutStart) pieces.unshift({ text: '…', mark: false });
    if (last.cutEnd) pieces.push({ text: '…', mark: false });
    return pieces;
  }

  /** Two uses close together: one excerpt when they share a sentence or two, otherwise one each. */
  function pairExcerpts(pair: [Place, Place]): Piece[][] {
    const [a, b] = pair;
    if (a.paragraph === b.paragraph && b.start - a.end < 400) return [excerpt([a, b])];
    return [excerpt([a]), excerpt([b])];
  }
</script>

{#snippet line(pieces: Piece[])}
  <span class="excerpt">{#each pieces as piece, i (i)}{#if piece.mark}<mark>{piece.text}</mark>{:else}{piece.text}{/if}{/each}</span>
{/snippet}

{#snippet wordList(items: WordReport[], key: string)}
  <ul class="words">
    {#each items as w (w.word)}
      <li>
        <details>
          <summary>
            <strong>{w.word}</strong>
            <span class="count">{w.count ? times(w.count) : 'not used'}{#if w.count && w.ratio !== null}{' · '}{howMuch(w.ratio)}{/if}</span>
            {#if w.forms.length}<span class="forms">also {w.forms.slice(0, 4).join(', ')}{w.forms.length > 4 ? '…' : ''}</span>{/if}
          </summary>
          {#if w.places.length}
            <ol class="places">
              {#each w.places.slice(0, limit(key + w.word)) as place, i (i)}
                <li>
                  {@render line(excerpt([place]))}
                  {#if onshow}<button type="button" class="link" onclick={() => onshow([place], w.word, `${fmt(i + 1)} of ${fmt(w.count)}.`)}>Show in text</button>{/if}
                </li>
              {/each}
            </ol>
            {#if w.places.length > limit(key + w.word)}
              <button type="button" class="secondary more" onclick={() => (shownPlaces[key + w.word] = limit(key + w.word) + PAGE * 3)}>Show more</button>
            {/if}
          {/if}
        </details>
      </li>
    {/each}
  </ul>
{/snippet}

<div class="repetition">
  <p class="note">Words you use more often than in everyday English, and the same word close together. It’s for information only: nothing here changes your text.</p>

  {#if failed}
    <p class="note">The word list couldn’t be loaded. Check your connection once, and it will work offline after that.</p>
  {:else if !report}
    <p class="note" role="status">Counting words…</p>
  {:else}
    {#if report.watched.length}
      <h3>Your words to watch</h3>
      {@render wordList(report.watched, 'watch:')}
    {/if}

    <h3>Used more than usual</h3>
    {#if !report.longEnough}
      <p class="note">This needs at least {fmt(MIN_WORDS_FOR_OVERUSE)} words to be meaningful. This text has {fmt(report.words)}.</p>
    {:else if !report.overused.length}
      <p class="note">Nothing stands out.</p>
    {:else}
      <p class="note">Some will simply be what your story is about. Look for the ones you didn’t mean to lean on.</p>
      {@render wordList(report.overused, 'over:')}
    {/if}

    <h3>Close together</h3>
    <p class="note">The same word twice within {distance} words.</p>
    {#if !report.echoes.length}
      <p class="note">None found.</p>
    {:else}
      <ul class="words">
        {#each report.echoes as echo (echo.word)}
          <li>
            <details>
              <summary>
                <strong>{echo.word}</strong>
                <span class="count">{times(echo.pairs.length)}</span>
                {#if echo.forms.length}<span class="forms">also {echo.forms.slice(0, 4).join(', ')}</span>{/if}
              </summary>
              <ol class="places">
                {#each echo.pairs.slice(0, limit(`echo:${echo.word}`)) as pair, i (i)}
                  <li>
                    {#each pairExcerpts(pair) as pieces, j (j)}
                      {#if j > 0}<span class="then">then, a little later:</span>{/if}
                      {@render line(pieces)}
                    {/each}
                    {#if onshow}<button type="button" class="link" onclick={() => onshow(pair, echo.word, `twice within ${distance} words.`)}>Show in text</button>{/if}
                  </li>
                {/each}
              </ol>
              {#if echo.pairs.length > limit(`echo:${echo.word}`)}
                <button type="button" class="secondary more" onclick={() => (shownPlaces[`echo:${echo.word}`] = limit(`echo:${echo.word}`) + PAGE * 3)}>Show more</button>
              {/if}
            </details>
          </li>
        {/each}
      </ul>
    {/if}

    <p class="note settings">Add your own words to watch, or change how close counts as an echo, under <a href="#settings">Settings &gt; Repetition</a>.</p>
  {/if}
</div>

<style>
  .repetition h3 { margin: 18px 0 4px; font-size: 16px; }
  .repetition > .note { margin: 4px 0 8px; }
  .words { list-style: none; padding: 0; margin: 0; }
  .words > li { border-bottom: 1px solid var(--line); }
  summary { cursor: pointer; padding: 10px 28px 10px 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; min-height: 44px; box-sizing: border-box; }
  summary strong { font-size: 16px; }
  .count { color: var(--muted); font-size: 14px; }
  .forms { flex-basis: 100%; color: var(--muted); font-size: 13px; }
  .places { margin: 0 0 12px; padding-left: 22px; display: grid; gap: 10px; }
  .places li { font-size: 15px; line-height: 1.45; }
  .excerpt mark { background: var(--warn-bg); outline: 1px solid var(--warn-line); color: inherit; border-radius: 2px; padding: 0 1px; }
  .then { display: block; color: var(--muted); font-size: 13px; margin: 2px 0; }
  .places .link { display: inline; margin-left: 6px; }
  .more { margin: 0 0 12px; }
  .settings { margin-top: 16px; }
</style>
