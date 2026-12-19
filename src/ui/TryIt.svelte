<script lang="ts">
  // Try it: real passages from classic novels with mistakes added on purpose,
  // so people can see Curly Quotes at work before using their own writing.
  import type { Manuscript } from '../engine/model';
  import { CHECKS } from '../engine/prefs';
  import { importClipboard } from '../lib/paste-import';
  import { SAMPLES, sampleHtml, sampleText, type Sample, type SampleParagraph } from '../samples';

  let { onimported }: { onimported: (m: Manuscript) => void } = $props();

  const names = new Map(CHECKS.map((c) => [c.id, c.name]));
  const loaded = new Map<string, Promise<SampleParagraph[]>>();
  let busy = $state<string | null>(null);
  let copied = $state<string | null>(null);
  let problem = $state<string | null>(null);

  function load(sample: Sample): Promise<SampleParagraph[]> {
    let promise = loaded.get(sample.id);
    if (!promise) {
      promise = fetch(`samples/${sample.id}.json`).then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<SampleParagraph[]>;
      });
      promise.catch(() => loaded.delete(sample.id));
      loaded.set(sample.id, promise);
    }
    return promise;
  }

  // Fetch the two small ones straight away, so Copy works instantly.
  for (const s of SAMPLES) if (s.id !== 'whole-book') load(s).catch(() => {});

  const offline = 'The samples need an internet connection the first time. Check your connection and try again.';

  async function check(sample: Sample): Promise<void> {
    problem = null;
    busy = sample.id;
    try {
      const paragraphs = await load(sample);
      const manuscript = await importClipboard({ html: sampleHtml(paragraphs), text: sampleText(paragraphs) });
      onimported(manuscript);
      location.hash = '#check';
    } catch {
      problem = offline;
    } finally {
      busy = null;
    }
  }

  async function copy(sample: Sample): Promise<void> {
    problem = null;
    const paragraphs = load(sample);
    try {
      // The item is made straight away, inside the tap, with the text to follow:
      // Safari only allows copying during the tap itself.
      const blob = (type: string, make: (p: SampleParagraph[]) => string) =>
        paragraphs.then((p) => new Blob([make(p)], { type }));
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/html': blob('text/html', sampleHtml), 'text/plain': blob('text/plain', sampleText) }),
      ]);
    } catch {
      try {
        await navigator.clipboard.writeText(sampleText(await paragraphs));
      } catch {
        problem = (await paragraphs.then(() => false).catch(() => true))
          ? offline
          : 'Your browser didn’t allow copying. Use Check it now instead.';
        return;
      }
    }
    copied = sample.id;
    setTimeout(() => { if (copied === sample.id) copied = null; }, 2500);
  }
</script>

<h1>Try it</h1>
<p class="lead">No manuscript to hand? See what Curly Quotes does with a passage from a classic novel. We’ve added formatting mistakes on purpose, the kind that creep into any manuscript.</p>

<section class="card" aria-labelledby="try-how">
  <h2 id="try-how">How to try it</h2>
  <ol>
    <li>Pick a passage below.</li>
    <li>Tap <strong>Check it now</strong> to load it straight into the checker. Or tap <strong>Copy</strong>, paste it into Google Docs, Word or Pages, then copy it from there and paste it into <a href="#check">Check text</a>, just as you would your own writing.</li>
    <li>See what was corrected, and go through anything it asks you about.</li>
  </ol>
</section>

{#if problem}
  <p class="problem" role="alert">{problem}</p>
{/if}

{#each SAMPLES as sample (sample.id)}
  <section class="card sample" aria-labelledby={`try-${sample.id}`}>
    <p class="kind">{sample.label} · about {sample.words.toLocaleString('en-GB')} words</p>
    <h2 id={`try-${sample.id}`}>{sample.title}</h2>
    <p class="note">{sample.author}, {sample.year}. {sample.extract}.</p>
    <p class="hidden"><strong>Hidden in it:</strong> {sample.hidden.map((id) => names.get(id)?.toLowerCase()).join(', ')}.</p>
    {#if sample.spellingTip}
      <p class="note">Written in British English. To see the spelling check too, choose American English under Settings &gt; Spelling first.</p>
    {/if}
    <div class="row">
      <button type="button" onclick={() => check(sample)} disabled={busy !== null}>{busy === sample.id ? 'Loading…' : 'Check it now'}</button>
      <button type="button" class="secondary" onclick={() => copy(sample)}>{copied === sample.id ? 'Copied' : 'Copy'}</button>
      {#if sample.wordFile}
        <a class="button secondary" href={sample.wordFile} download>Download Word file</a>
      {/if}
    </div>
    {#if sample.wordFile}
      <p class="note">The Word file is the same book, for trying <strong>Open a Word file</strong>.</p>
    {/if}
    <p class="note source">Text from <a href={sample.gutenberg}>Project Gutenberg</a>. The book is in the public domain.</p>
  </section>
{/each}

<style>
  ol { padding-left: 20px; margin: 0; }
  li { margin-bottom: 6px; }
  .kind { margin: 0 0 4px; color: var(--muted); font-size: 0.85rem; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; }
  .sample h2 { margin-bottom: 2px; }
  .hidden { margin: 8px 0; }
  .source { margin: 8px 0 0; }
  .problem { color: var(--bad); font-weight: 600; }
</style>
