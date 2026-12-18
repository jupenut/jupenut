<script lang="ts">
  import type { Paragraph, Run } from '../engine/model';

  let { paragraph, showSizes }: { paragraph: Paragraph; showSizes: boolean } = $props();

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
  <p class="para" class:blank={!paragraph.runs.length} class:heading={paragraph.kind === 'heading'} style={paragraphStyle}>
    {#if paragraph.runs.length}
      {#each paragraph.runs as run, i (i)}<span style={runStyle(run)} class:link={Boolean(run.link)}>{run.text}</span>{/each}
    {:else}
      <span class="blank-mark">(blank line)</span>
    {/if}
  </p>
{/if}

<style>
  .para { white-space: pre-wrap; overflow-wrap: break-word; font-size: 12pt; }
  .heading { font-weight: inherit; }
  .blank-mark { color: #8a8f8c; font-family: -apple-system, system-ui, sans-serif; font-size: 12px; font-style: italic; }
  .link { color: #1155cc; }
  .rule { border: 0; border-top: 1px solid #999; margin: 12pt 20%; }
</style>
