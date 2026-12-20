<script lang="ts">
  import type { Paragraph, Run } from '../engine/model';
  import { visible } from '../engine/present';
  import type { Phase, Spot } from '../engine/spot';

  let { paragraph, showSizes, anchor, spots = [], phase = 'settled' }: { paragraph: Paragraph; showSizes: boolean; anchor?: string; spots?: Spot[]; phase?: Phase } = $props();

  type Piece = { text: string; run: Run } | { flash: Spot; run: Run | null };

  // Character changes to flash, in order. Layout changes only light the paragraph.
  const ranges = $derived(spots.filter((s) => s.kind === 'text').sort((a, b) => a.start - b.start || a.end - b.end));

  /** The runs, with each spot's characters taken out and a flash piece put in their place. */
  const pieces = $derived.by((): Piece[] => {
    if (!ranges.length) return paragraph.runs.map((run) => ({ text: run.text, run }));
    const out: Piece[] = [];
    const runs = paragraph.runs;
    let base = 0;
    let next = 0;
    let skipTo = -1; // characters up to here belong to a flash already placed
    runs.forEach((run, r) => {
      const len = run.text.length;
      const last = r === runs.length - 1;
      let i = Math.min(len, Math.max(0, skipTo - base));
      for (;;) {
        const spot = ranges[next];
        const at = spot ? spot.start - base : Infinity;
        // A spot is placed in this run if it starts inside it, or at its very end
        // when nothing is being replaced (or this is the last run).
        const fits = spot && at >= i && (at < len || (at === len && (spot.end === spot.start || last)));
        if (!fits) {
          if (i < len) out.push({ text: run.text.slice(i), run });
          break;
        }
        if (at > i) out.push({ text: run.text.slice(i, at), run });
        out.push({ flash: spot, run });
        next++;
        skipTo = Math.max(skipTo, spot.end);
        i = Math.min(len, Math.max(at, skipTo - base));
      }
      base += len;
    });
    for (; next < ranges.length; next++) out.push({ flash: ranges[next]!, run: null });
    return out;
  });

  const shown = (text: string) => visible(text) || '‸';

  const paragraphStyle = $derived(
    [
      `text-align:${paragraph.align}`,
      `text-indent:${paragraph.indentFirstPt}pt`,
      `margin-left:${paragraph.indentLeftPt}pt`,
      `margin-top:${paragraph.spaceBeforePt ?? 0}pt`,
      `margin-bottom:${paragraph.spaceAfterPt}pt`,
      paragraph.lineSpacing ? `line-height:${paragraph.lineSpacing}` : '',
    ]
      .filter(Boolean)
      .join(';'),
  );

  function runStyle(run: Run): string {
    const parts: string[] = [];
    if (run.font) parts.push(`font-family:'${run.font.replace(/[\\']/g, '')}',serif`);
    if (showSizes && run.sizePt) parts.push(`font-size:${run.sizePt}pt`);
    if (run.italic) parts.push('font-style:italic');
    if (run.bold) parts.push('font-weight:700');
    const deco = [run.underline && 'underline', run.strike && 'line-through'].filter(Boolean).join(' ');
    if (deco) parts.push(`text-decoration:${deco}`);
    if (run.position !== 'normal') parts.push(`vertical-align:${run.position};font-size:0.75em`);
    return parts.join(';');
  }
</script>

{#if paragraph.kind === 'rule'}
  <hr class="rule" />
{:else}
  <!-- Written on one line on purpose: the text keeps its spaces exactly (so the checks' spacing shows), and any gap here would show as a space. -->
  <p id={anchor} class="para" class:lit={spots.length > 0} class:blank={!paragraph.runs.length} class:heading={paragraph.kind === 'heading'} class:note={paragraph.part === 'footnote' || paragraph.part === 'endnote'} style={paragraphStyle}>{#if paragraph.part === 'footnote' || paragraph.part === 'endnote'}<span class="note-label">{paragraph.part === 'footnote' ? 'Footnote' : 'Endnote'} {paragraph.noteNumber ?? ''}:</span>{/if}{#if paragraph.runs.length || ranges.length}{#each pieces as piece, i (i)}{#if 'flash' in piece}{@const f = piece.flash}<span class="flash" style={piece.run ? runStyle(piece.run) : ''}>{#if phase === 'both'}<del>{shown(f.before)}</del><ins>{shown(f.after)}</ins>{:else if phase === 'before'}<span class="old">{shown(f.before)}</span>{:else if phase === 'after'}<span class="new">{shown(f.after)}</span>{:else if f.applied}<span class="new settled">{f.after || '‸'}</span>{:else}<span class="old settled">{f.before || '‸'}</span>{/if}</span>{:else}<span style={runStyle(piece.run)} class:link={Boolean(piece.run.link)}>{piece.text}</span>{/if}{/each}{:else}<span class="blank-mark">(blank line)</span>{/if}</p>
{/if}

<style>
  .para { white-space: pre-wrap; overflow-wrap: break-word; font-size: 12pt; }
  .heading { font-weight: inherit; }
  .blank-mark { color: #8a8f8c; font-family: -apple-system, system-ui, sans-serif; font-size: 12px; font-style: italic; }
  .link { color: #1155cc; }
  .note { font-size: 10pt; border-left: 2px solid #ccc; padding-left: 8px; }
  .note-label { font-family: -apple-system, system-ui, sans-serif; font-size: 11px; color: #777; margin-right: 4px; }
  /* Show in text: the paragraph is lit, and the changed characters flash between old and new. */
  /* The paragraph: tinted, with a bar in the margin, so it stands out on a pale page. */
  .lit { background: color-mix(in srgb, var(--accent) 9%, transparent); box-shadow: -12px 0 0 0 var(--accent), 0 0 0 6px color-mix(in srgb, var(--accent) 9%, transparent); border-radius: 2px; }
  /* The spot: a pointer above it, and strong outlines, whether flashing, side by side or settled. */
  .flash { position: relative; }
  .flash::before { content: '▼'; position: absolute; left: 50%; bottom: 100%; transform: translateX(-50%); color: var(--accent); font: 700 14px/1 -apple-system, system-ui, sans-serif; pointer-events: none; }
  .flash .old { background: #f6d7d4; color: #7a1d16; outline: 2px solid #c0392b; border-radius: 2px; padding: 0 2px; }
  .flash .new { background: #d6efe2; color: #0f5132; outline: 2px solid #1e8449; border-radius: 2px; padding: 0 2px; }
  .flash .old.settled { background: none; color: inherit; outline-color: var(--accent); }
  .flash .new.settled { outline-color: color-mix(in srgb, #1e8449 60%, transparent); }
  .flash del { background: #f6d7d4; color: #7a1d16; outline: 2px solid #c0392b; border-radius: 2px; padding: 0 2px; margin-right: 4px; }
  .flash ins { background: #d6efe2; color: #0f5132; outline: 2px solid #1e8449; border-radius: 2px; text-decoration: none; padding: 0 2px; }
  .rule { border: 0; border-top: 1px solid #999; margin: 12pt 20%; }
</style>
