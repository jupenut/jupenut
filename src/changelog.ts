// What's new, written for authors. Shown on the What's new page (from About).
//
// When a change people would notice is merged, add it to the top: a new
// release when the version number in package.json goes up (middle number for
// new features, last number for fixes), or a line in the newest release.
// Keep it plain and short; technical detail belongs in the pull request.

export interface Release {
  version: string;
  date: string;
  title?: string;
  changes: string[];
}

export const RELEASES: Release[] = [
  {
    version: '1.10.1',
    date: '1 January 2027',
    changes: [
      'About now introduces Poss Reader, a calm e-reader for your own writing: paste in chapters or open a Word, EPUB, PDF or text file, and read it on your phone as a properly formatted book. There’s a link to it in the footer too. It’s a separate app, added to your Home Screen in the same way.',
      'The footer’s copyright year now updates by itself.',
    ],
  },
  {
    version: '1.10.0',
    date: '24 December 2026',
    title: 'Repetition',
    changes: [
      'A new Repetition tab, next to Review and Corrections. It lists words you use much more often than in everyday English, and the same word twice close together (within 50 words, which you can change under Settings).',
      'Add your own words to watch under Settings > Repetition, such as gaze or tightened. Every form counts, so gaze also finds gazed and gazing.',
      'Tap a word to see each place it’s used, and Show in text to go straight there.',
      'Everyday words like the, and and said are never counted, and nor are names. It’s for information only: nothing in the tab changes your text.',
      'The tab names now show their counts underneath, so all three fit on a phone.',
      'Every row that opens now has a small arrow on the right, pointing down when closed and up when open, so it’s clear you can tap it.',
    ],
  },
  {
    version: '1.9.0',
    date: '21 December 2026',
    title: 'Contractions',
    changes: [
      'A new Contractions check, off until you choose. Under Settings > Contractions, pick Prefer contractions (he’s, don’t) or Avoid contractions (he is, do not), separately for narration and dialogue.',
      'It never suggests a contraction where one can’t go, such as at the end of a sentence (“I know who he is.”) or for had and have meaning owning something (“They had dinner”).',
      'You can list characters who never use contractions. Their dialogue is checked as Avoid contractions whenever the speech tag names them, so a slip is caught even when everyone else contracts.',
      'It only ever asks. If you use single quotes for dialogue, Settings explains that telling dialogue from narration is less reliable.',
    ],
  },
  {
    version: '1.8.0',
    date: '20 December 2026',
    title: 'Your own submission layout',
    changes: [
      'Submission layout can now compare with your own layout as well as the usual standard. Once the check is switched on, choose My own layout under Settings and pick the font, text size, line spacing, margins and page numbers from simple lists. Choose Don’t check for anything your agent or publisher doesn’t mention.',
      'The usual standard now includes the font, Times New Roman.',
      'Your layout is saved with your other settings, and included when you export them.',
      'Submission layout is still off unless you switch it on, and it only ever asks: it never changes your layout.',
    ],
  },
  {
    version: '1.7.0',
    date: '20 December 2026',
    title: 'Seven new checks',
    changes: [
      'Dialogue punctuation: a full stop where a comma belongs before a speech tag (“I’m going.” she said), or a capital letter on the tag (“I’m going,” She said).',
      'Repeated words, such as “the the”. Doubles that are often deliberate, like “had had” and “that that”, are left alone.',
      'Words written two ways in one manuscript, such as e-mail and email, or OK and okay.',
      'Stray spaces inside quotes, such as “ Hello”.',
      'Invisible characters left over from copying text out of web pages and PDFs. They’re removed automatically, and show as ◊ in the excerpts.',
      'Word files: tracked changes and comments still in the file are pointed out, so they don’t go out by mistake.',
      'Word files: an optional Submission layout check compares your file with the usual standard (12 pt, double spacing, 2.5 cm margins, page numbers). It’s off until you switch it on under Settings, because agents and publishers each have their own guidelines.',
    ],
  },
  {
    version: '1.6.0',
    date: '20 December 2026',
    title: 'Semicolons',
    changes: [
      'A new check, Semicolons, asks about a semicolon before which, who, because, although and similar words, where a comma usually belongs (“She left early; which annoyed him”). It only ever asks, and you can switch it off under Settings.',
      'Semicolons before and or but are left alone: they’re correct, and many classic novels are full of them.',
    ],
  },
  {
    version: '1.5.1',
    date: '20 December 2026',
    changes: [
      'After a check, what the check found now comes first, straight under your text’s heading. Copy, Save and the finishing buttons follow in a “When you’re done” box, then your text.',
      'The List of changes buttons have moved to the bottom of the Corrections tab, next to the list they save.',
      'On phones, Show in text now sits on its own line under Previous and Next.',
    ],
  },
  {
    version: '1.5.0',
    date: '20 December 2026',
    title: 'Save as Word file',
    changes: [
      'Pasted text can now be saved as a Word file (.docx), with its italics, bold, indents, spacing, headings and page breaks. Word, Google Docs and Pages can all open it.',
      'Save as a web page has gone: pasted text saves as a Word file instead, and Word files keep Save corrected Word file.',
    ],
  },
  {
    version: '1.4.2',
    date: '20 December 2026',
    changes: [
      'Clearer buttons after a check: Back to editing is now Discard check and edit, and Finish is now Finish and clear, each with a line underneath saying exactly what it does.',
      'The Report buttons are now called List of changes, which says what they save.',
    ],
  },
  {
    version: '1.4.1',
    date: '20 December 2026',
    changes: [
      'Show in text is easier to spot, especially with reduced motion: the line gets a bar in the margin, an arrow points to the change, and the old and new characters are boxed in red and green.',
    ],
  },
  {
    version: '1.4.0',
    date: '20 December 2026',
    title: 'Simpler results',
    changes: [
      'The Before and after tab has been folded into Corrections, so the results have two tabs that fit on a phone: Review and Corrections.',
      'Each correction now has a Before and after button, which shows its sentence both ways, right where you are.',
    ],
  },
  {
    version: '1.3.1',
    date: '19 December 2026',
    changes: [
      'Fixed: leaving Check text for another page and coming back no longer loses the check. Your results, decisions and place are all still there.',
      'If you change your settings after a check, Check text says so, with a Check again button.',
    ],
  },
  {
    version: '1.3.0',
    date: '19 December 2026',
    title: 'Show in text',
    changes: [
      'Every correction and suggestion now has a Show in text button. It jumps to the spot in your manuscript, and the changed characters flash between old and new so you can see exactly what changed. Spaces show as dots while flashing. If your device is set to reduce motion, old and new are shown side by side instead.',
      'Back to review takes you straight back to where you were.',
      'In Before and after, show all of a paragraph’s changes at once, or tap any single change to jump to just that one. A note at the top explains what the tab lists.',
      'The Try it tab now has an outline, so it no longer looks like the page you’re on.',
      'Before and after now says “characters” rather than “text”, since only characters are ever changed.',
    ],
  },
  {
    version: '1.2.1',
    date: '19 December 2026',
    changes: [
      'Chapter headings like “1. The Arrival”, “Day 3” or “VII. The Return” are now recognised, so the space around them is no longer flagged.',
      'Clearer spacing messages: “12 pt of space after it, where most paragraphs have none” instead of “0 pt”.',
    ],
  },
  {
    version: '1.2.0',
    date: '19 December 2026',
    title: 'Try it',
    changes: [
      'A new Try it page with passages from The Wind in the Willows, Pride and Prejudice and the whole of The Adventures of Sherlock Holmes, with formatting mistakes added on purpose. Check one straight away, copy it, or download the book as a Word file.',
    ],
  },
  {
    version: '1.1.1',
    date: '19 December 2026',
    changes: [
      'Gentler wording for the backup reminder: keeping a backup is good practice with any writing tool.',
      'Clearer wording about how checks work and how updates arrive, on the About page.',
      'The update message now reads “An update is available”, with an Update button.',
    ],
  },
  {
    version: '1.1.0',
    date: '19 December 2026',
    title: 'A new name and a new home',
    changes: [
      'The tool is now called Curly Quotes and lives at curlyquotes.uk. The old address forwards here automatically.',
      'A new icon, and colours to match it, in light and dark mode.',
      'Help installing it as an app on Android, Windows, Mac and Chromebook, not just iPhone and iPad.',
      'A contact address for problems and ideas, contact@curlyquotes.uk, with a button to copy it.',
      'This What’s new page, and a footer on every page linking here and to Contact us.',
    ],
  },
  {
    version: '1.0.0',
    date: '18 December 2026',
    title: 'First release',
    changes: [
      'Checks a manuscript for 23 kinds of formatting problem: quotes and apostrophes, dashes, ellipses, stray spaces, indents, paragraph spacing, fonts, chapter headings, scene breaks and more.',
      'Open a Word file and get back a corrected copy with everything else exactly as it was, or paste text from Google Docs, Word or Pages and copy it back with its formatting.',
      'Certain fixes are made for you; anything that might be deliberate is asked about, with Accept, Ignore, Ignore all like this and Always ignore. Every change can be undone.',
      'See every change in a list or side by side, and save a report.',
      'Handles whole novels of 200,000 words and more, and offers to carry on where you left off if you close it part way through.',
      'Optional British or American spelling check, which flags spellings from the other variety for you to review.',
      'Your house style (dialogue quotes, dashes, ellipses, scene break marker and spelling) is remembered, and can be exported to another device.',
      'Everything happens on your device. Nothing is uploaded, no AI reads your writing, and it works offline.',
    ],
  },
];
