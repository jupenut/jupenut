<script lang="ts">
  // Shown only on test previews (…/pr-preview/pr-N/). Previews disappear once a
  // change is merged, so they must never be mistaken for the real app or added
  // to the Home Screen.
  const match = typeof location === 'undefined' ? null : /^(.*)\/pr-preview\/pr-(\d+)\//.exec(location.pathname);
  const liveUrl = match ? `${location.origin}${match[1]}/` : '';
  const number = match?.[2];
</script>

{#if match}
  <div class="preview" role="note">
    <strong>Test preview {number}.</strong> It disappears once the change is merged, so don’t add it to your Home Screen.
    <a href={liveUrl}>Open the real app</a>
  </div>
{/if}

<style>
  .preview {
    background: #7a4b00;
    color: #fff;
    padding: 8px max(16px, env(safe-area-inset-left));
    font-size: 14px;
    text-align: center;
  }
  .preview a { color: #fff; font-weight: 700; margin-left: 6px; }
</style>
