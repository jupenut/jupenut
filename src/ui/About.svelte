<script lang="ts">
  const version = __APP_VERSION__;
</script>

<h1>About</h1>
<p class="lead">A free tool that finds and fixes formatting problems in a manuscript, such as straight quotes, stray spaces and inconsistent indents, without disturbing your own formatting.</p>

<section class="card" aria-labelledby="privacy-heading">
  <h2 id="privacy-heading">Your writing stays on this device</h2>
  <ul>
    <li>There’s no server. Nothing exists that could receive your text.</li>
    <li>The app blocks itself from connecting anywhere except its own address, so even a faulty part couldn’t send text out.</li>
    <li>No analytics, adverts, outside fonts or outside scripts.</li>
    <li>After your first visit it works in aeroplane mode, so you can check this for yourself.</li>
    <li>Settings are kept on this device only, and nothing syncs between devices.</li>
  </ul>
</section>

<section class="card" aria-labelledby="status-heading">
  <h2 id="status-heading">What works so far</h2>
  <p>Opening Word files and pasting formatted text, all 23 checks (including British or American spelling) with automatic corrections when they’re certain, going through suggestions one by one with undo and before-and-after views, reports, saving a corrected Word file or copying the text back out, settings with backup, offline use, picking up where you left off after closing the app, and long manuscripts.</p>
  <p class="note">Version {version}. <a href="lab/">Test pages</a> for capturing clipboard samples and timing Word files.</p>
</section>

<section class="card" aria-labelledby="credits-heading">
  <h2 id="credits-heading">Credits</h2>
  <p>The British and American spelling pairs come from the English Speller Database by Kevin Atkinson (<a href="https://github.com/en-wl/wordlist">github.com/en-wl/wordlist</a>).</p>
  <p class="note">Copyright 2000-2026 by Kevin Atkinson. Permission to use, copy, modify, distribute, and sell any part of the English Speller Database (ESDB, previously known as SCOWLv2), or word lists created from it, is hereby granted without fee, provided that the above copyright notice appears in all copies and that both the above copyright notice and this notice appear in supporting documentation. Kevin Atkinson makes no representations about the suitability of this database for any purpose. It is provided "as is" without express or implied warranty.</p>
</section>

<style>
  ul { padding-left: 20px; margin: 0; }
  li { margin-bottom: 6px; }
</style>
