<script lang="ts">
  import BackupWarning from './BackupWarning.svelte';
  const version = __APP_VERSION__;
  const updated = __BUILD_DATE__;
  let copied = $state(false);

  async function copyAddress(): Promise<void> {
    try {
      await navigator.clipboard.writeText('contact@curlyquotes.uk');
      copied = true;
      setTimeout(() => { copied = false; }, 2000);
    } catch {
      // Clipboard blocked: the address is on screen to copy by hand.
    }
  }
</script>

<h1>About</h1>
<p class="lead">Curly Quotes is a free tool for authors. It finds the small formatting problems that slip into a manuscript, such as straight quotes, stray spaces, uneven indents and inconsistent chapter headings, and fixes them without disturbing anything else.</p>

<BackupWarning size="full" />

<section class="card" aria-labelledby="privacy-heading">
  <h2 id="privacy-heading">Your writing stays yours</h2>
  <ul>
    <li><strong>No AI reads your manuscript.</strong> Every check is a set of ordinary rules written in code and runs on your own phone or computer. No AI model sees your text, here or anywhere else. The same text always gets the same result.</li>
    <li><strong>Nothing is used to train AI.</strong> Your text never leaves your device, so there’s nothing that could be collected, stored or used to train anything.</li>
    <li><strong>No uploading.</strong> There’s no server. Nothing exists that could receive your text.</li>
    <li>The app blocks itself from connecting anywhere except its own address, so even a faulty part couldn’t send text out.</li>
    <li>No accounts, analytics, adverts, outside fonts or outside scripts.</li>
    <li>After your first visit it works in aeroplane mode, so you can check all this for yourself: turn off your connection and it still works.</li>
    <li>Settings and unfinished work are kept on this device only. Nothing syncs between devices.</li>
  </ul>
</section>

<section class="card" aria-labelledby="how-heading">
  <h2 id="how-heading">How to use it</h2>
  <p>Want to see it work first? You can <a href="#try">test the tool here</a> with passages from classic novels.</p>
  <h3>With a Word file (best for a whole manuscript)</h3>
  <ol>
    <li>From Google Docs, use File &gt; Download &gt; Microsoft Word (.docx). From Pages, export it as a Word file.</li>
    <li>On the start screen, tap <strong>Open a Word file</strong> and choose it.</li>
    <li>Tap <strong>Check this text</strong>, then go through anything it asks you about.</li>
    <li>Tap <strong>Save corrected Word file</strong>. You get a new file ending in “_Corrected”; your original file isn’t touched.</li>
  </ol>
  <h3>By pasting (good for a chapter or two)</h3>
  <ol>
    <li>Copy your text from Google Docs, Word or Pages and paste it into the box on the start screen. Italics, indents and spacing come with it.</li>
    <li>Tap <strong>Check this text</strong> and go through anything it asks you about.</li>
    <li>Tap <strong>Copy with formatting</strong> and paste the result where you want it, ideally into a new document first so you can compare. Or tap <strong>Save as Word file</strong> to get a .docx with your formatting, which Word, Google Docs and Pages can all open.</li>
  </ol>
</section>

<section class="card" aria-labelledby="review-heading">
  <h2 id="review-heading">Reviewing</h2>
  <p>Fixes that are certain, such as turning straight quotes curly, are made for you. Anything that could be deliberate comes to you instead, with the reason. For each one you can:</p>
  <ul>
    <li><strong>Accept</strong> the suggestion, or <strong>Ignore</strong> it just there.</li>
    <li><strong>Ignore all like this</strong> to skip every identical case in this manuscript.</li>
    <li><strong>Always ignore</strong>, so it’s never flagged again, such as a character’s name or a spelling you chose.</li>
  </ul>
  <p>Every change can be undone and redone. The <strong>Corrections</strong> tab lists everything that changed. On each one, <strong>Show in text</strong> takes you to it in your manuscript, and <strong>Before and after</strong> shows its sentence both ways. At the bottom of that tab, you can save a list of the changes as a spreadsheet or a web page.</p>
  <p>The <strong>Repetition</strong> tab lists words you use much more often than in everyday English, and the same word twice close together. Add your own words to watch, such as gaze, under Settings &gt; Repetition. It’s for information only and never changes your text.</p>
  <p>If you close the app part way through, it offers to carry on where you left off for 7 days.</p>
</section>

<section class="card" aria-labelledby="checks-heading">
  <h2 id="checks-heading">What it checks</h2>
  <ul>
    <li><strong>Quotes and apostrophes:</strong> straight quotes and apostrophes, apostrophes facing the wrong way (’tis, rock ’n’ roll), quotes or brackets that are opened but never closed, and stray spaces inside quotes.</li>
    <li><strong>Dialogue:</strong> a full stop or a capital letter where a speech tag follows (“I’m going.” she said).</li>
    <li><strong>Punctuation:</strong> three full stops instead of an ellipsis, dash spacing, a mix of dash styles, doubled punctuation, a missing space after punctuation, a stray space before it, and a semicolon where a comma belongs.</li>
    <li><strong>Spaces and hidden characters:</strong> double spaces, spaces at the end of a paragraph, tabs or spaces used as indents, blank paragraphs, and invisible characters left over from copying text out of web pages and PDFs.</li>
    <li><strong>Words:</strong> the same word twice in a row, and a word written two ways in one manuscript (e-mail and email).</li>
    <li><strong>Layout:</strong> paragraph spacing, first-line indents, alignment and fonts, compared with the rest of your manuscript.</li>
    <li><strong>Structure:</strong> chapter headings, chapter numbering, scene breaks and page breaks.</li>
    <li><strong>Spelling (optional):</strong> American spellings in British English, or the other way round. Choose under Settings &gt; Spelling.</li>
    <li><strong>Contractions (optional):</strong> he is where you want he’s, or the other way round, set separately for narration and dialogue. You can also list characters who never use contractions. Choose under Settings &gt; Contractions.</li>
    <li><strong>Word files:</strong> tracked changes and comments still in the file, so they don’t go out by mistake. There’s also a <strong>Submission layout</strong> check (off until you switch it on under Settings). It compares your file with the usual standard of Times New Roman, 12 pt, double spacing, 2.5 cm margins and page numbers, or with your own choice of font, size, spacing and margins. It only ever asks, and never changes your layout.</li>
  </ul>
  <p>Under Settings you can choose your house style (dialogue quotes, dashes, ellipses, scene break marker and spelling) and set each check to correct automatically, ask you, or be ignored. Use <strong>Export preferences</strong> to keep a copy of your settings or move them to another device.</p>
  <p class="note">It isn’t a grammar or general spelling checker, and it never rewrites your sentences.</p>
</section>

<section class="card" id="poss-reader" aria-labelledby="reader-heading">
  <h2 id="reader-heading">Poss Reader</h2>
  <p>A calm e-reader for your own writing. Paste in your chapters, or open a Word, EPUB, PDF or text file, and it can lay them out as a properly formatted book if you like. Then read it on your phone the way a reader would, with pages to turn and a shelf for your books.</p>
  <p>It’s a separate app from Curly Quotes, so you add it to your Home Screen (or your computer) in the same way. Like Curly Quotes, it’s free, and everything stays on your device.</p>
  <p><a class="button secondary" href="https://reader.curlyquotes.uk/" target="_blank" rel="noopener">Open Poss Reader</a></p>
</section>

<section class="card" id="contact" aria-labelledby="contact-heading">
  <h2 id="contact-heading">Contact and feature requests</h2>
  <p>Found a problem, or have an idea for a check? Email <a href="mailto:contact@curlyquotes.uk">contact@curlyquotes.uk</a>.</p>
  <div class="row">
    <button type="button" class="secondary" onclick={copyAddress}>{copied ? 'Copied' : 'Copy address'}</button>
  </div>
  <p class="note">Please don’t send your manuscript. A sentence or two showing the problem is enough.</p>
</section>

<section class="card" aria-labelledby="version-heading">
  <h2 id="version-heading">Version</h2>
  <p class="note">Version {version}, updated {updated}.</p>
  <p>Curly Quotes updates itself. When a new version is available, a message appears at the bottom of the screen. Choose <strong>Update</strong> whenever you’re ready: if you’re part way through a check, it picks up where you left off.</p>
  <a class="button secondary" href="#whats-new">What’s new</a>
</section>

<section class="card" aria-labelledby="credits-heading">
  <h2 id="credits-heading">Credits</h2>
  <p>The Try it passages are from public domain books, via <a href="https://www.gutenberg.org/">Project Gutenberg</a>, with formatting mistakes added on purpose.</p>
  <p>The Repetition tab compares your words with word frequencies from wordfreq by Robyn Speer (<a href="https://github.com/rspeer/wordfreq">github.com/rspeer/wordfreq</a>), used under the <a href="https://creativecommons.org/licenses/by-sa/4.0/">Creative Commons Attribution-ShareAlike 4.0</a> licence. wordfreq includes data from Google Books Ngrams, SUBTLEX, OPUS OpenSubtitles 2018, the Leeds Internet Corpus, Wikipedia and ParaCrawl.</p>
  <p>The British and American spelling pairs come from the English Speller Database by Kevin Atkinson (<a href="https://github.com/en-wl/wordlist">github.com/en-wl/wordlist</a>).</p>
  <p class="note">Copyright 2000-2026 by Kevin Atkinson. Permission to use, copy, modify, distribute, and sell any part of the English Speller Database (ESDB, previously known as SCOWLv2), or word lists created from it, is hereby granted without fee, provided that the above copyright notice appears in all copies and that both the above copyright notice and this notice appear in supporting documentation. Kevin Atkinson makes no representations about the suitability of this database for any purpose. It is provided "as is" without express or implied warranty.</p>
</section>

<style>
  ul, ol { padding-left: 20px; margin: 0 0 10px; }
  li { margin-bottom: 6px; }
  h3 { font-size: 1rem; margin: 14px 0 6px; }
</style>
