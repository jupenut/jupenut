<script lang="ts">
  // One quiet line at the bottom of every page.
  const version = __APP_VERSION__.split(' ')[0];
  // First published in 2026; the range grows by itself each year.
  const year = new Date().getFullYear();
  const years = year > 2026 ? `2026–${year}` : '2026';
</script>

<footer class="foot">
  <p>
    <span>© {years} Curly Quotes</span> · <span>Free to use</span> · <span>Version {version}</span> ·
    <span><a href="#whats-new">What’s new</a></span> · <span><a href="#contact">Contact us</a></span> ·
    <span><a href="https://reader.curlyquotes.uk/" target="_blank" rel="noopener">Poss Reader</a></span>
  </p>
</footer>

<style>
  .foot { max-width: 880px; margin: 24px auto 0; padding: 16px 16px calc(96px + env(safe-area-inset-bottom)); /* clear of the messages that sit at the bottom */ border-top: 1px solid var(--line); }
  p { margin: 0; font-size: 13px; color: var(--muted); text-align: center; line-height: 1.8; }
  a { color: var(--muted); }
  span { white-space: nowrap; }
</style>
