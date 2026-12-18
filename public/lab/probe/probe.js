// Clipboard probe: records what the browser receives when you paste from
// another app, and tests what survives when this page copies formatted text out.

import { generateSampler } from '../lib/generate.js';
import { saveFile, DOCX_TYPE } from '../lib/save.js';

const $ = (id) => document.getElementById(id);
const setStatus = (id, text, kind = '') => {
  const el = $(id);
  el.textContent = text;
  el.className = `status ${kind}`;
};

// ---------- Formatting sampler (prepared early so Save works in one tap) ----------

let samplerBytes = null;
generateSampler().then((bytes) => (samplerBytes = bytes));

$('sampler').addEventListener('click', async () => {
  if (!samplerBytes) {
    setStatus('samplerStatus', 'Still preparing the sampler. Try again in a moment.');
    return;
  }
  const result = await saveFile(samplerBytes, 'Formatting sampler.docx', DOCX_TYPE);
  if (result !== 'cancelled') setStatus('samplerStatus', 'Saved. Open it in another app, copy everything, then paste below.', 'good');
});

// ---------- Paste test ----------

let lastSample = null;

const BLOCKED_ELEMENTS = 'script, iframe, frame, object, embed, link, base, form, input, button, textarea, select, meta, audio, video, source, track';

// Removes anything that could run code or reach the internet, but keeps all styling.
function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll(BLOCKED_ELEMENTS).forEach((el) => el.remove());
  for (const el of doc.querySelectorAll('*')) {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      else if ((name === 'src' || name === 'srcset') && !attr.value.trim().startsWith('data:')) el.removeAttribute(attr.name);
      else if (name === 'href' && /^\s*javascript:/i.test(attr.value)) el.removeAttribute(attr.name);
      else if (name === 'style' && /url\s*\(/i.test(attr.value)) el.setAttribute('style', attr.value.replace(/url\s*\([^)]*\)/gi, 'none'));
    }
  }
  for (const style of doc.querySelectorAll('style')) {
    style.textContent = style.textContent.replace(/@import[^;]*;/gi, '').replace(/url\s*\([^)]*\)/gi, 'none');
  }
  const styles = [...doc.querySelectorAll('style')].map((s) => s.outerHTML).join('');
  return (
    '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:">' +
    `${styles}</head><body>${doc.body ? doc.body.innerHTML : ''}</body></html>`
  );
}

const pt = (px) => `${Math.round(parseFloat(px) * 0.75 * 10) / 10} pt`;
const tally = (map, key, amount = 1) => map.set(key, (map.get(key) || 0) + amount);
const describe = (map, total, format = (k) => k) =>
  [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, value]) => `${format(key)} (${total ? Math.round((value / total) * 100) : value}${total ? '%' : ''})`)
    .join(', ') || 'none';

function hasUnderline(el, win) {
  for (let node = el; node && node !== win.document.body; node = node.parentElement) {
    if (win.getComputedStyle(node).textDecorationLine.includes('underline')) return true;
  }
  return false;
}

// Reads the formatting of the pasted content as the browser actually displays it.
function analyse(win) {
  const doc = win.document;
  const summary = { characters: 0, italic: 0, bold: 0, underline: 0, link: 0 };
  const fonts = new Map();
  const sizes = new Map();

  const walker = doc.createTreeWalker(doc.body, win.NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const length = node.data.replace(/\s+/g, ' ').trim().length;
    if (!length) continue;
    const el = node.parentElement;
    const style = win.getComputedStyle(el);
    summary.characters += length;
    if (style.fontStyle === 'italic' || style.fontStyle.startsWith('oblique')) summary.italic += length;
    if (parseInt(style.fontWeight, 10) >= 600) summary.bold += length;
    if (hasUnderline(el, win)) summary.underline += length;
    if (el.closest('a[href]')) summary.link += length;
    tally(fonts, style.fontFamily.split(',')[0].replace(/["']/g, '').trim(), length);
    tally(sizes, pt(style.fontSize), length);
  }

  const blockSelector = 'p, div, h1, h2, h3, h4, h5, h6, li, blockquote';
  const blocks = [...doc.body.querySelectorAll(blockSelector)].filter(
    (el) => el.textContent.trim() && !el.querySelector(blockSelector),
  );
  const alignments = new Map();
  const indents = new Map();
  const spacing = new Map();
  let headings = 0;
  for (const block of blocks) {
    const style = win.getComputedStyle(block);
    if (/^H[1-6]$/.test(block.tagName)) headings++;
    tally(alignments, style.textAlign === 'start' ? 'left' : style.textAlign);
    tally(indents, pt(style.textIndent));
    tally(spacing, `${pt(style.marginTop)} before, ${pt(style.marginBottom)} after`);
  }

  return {
    paragraphs: blocks.length,
    headings,
    characters: summary.characters,
    italic: summary.italic,
    bold: summary.bold,
    underline: summary.underline,
    link: summary.link,
    alignments: describe(alignments, 0),
    indents: describe(indents, 0),
    spacing: describe(spacing, 0),
    fonts: describe(fonts, summary.characters),
    sizes: describe(sizes, summary.characters),
  };
}

function fillTable(table, rows) {
  table.replaceChildren(
    ...rows.map(([label, value]) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      const td = document.createElement('td');
      th.textContent = label;
      td.textContent = value;
      tr.append(th, td);
      return tr;
    }),
  );
}

function summaryRows(s) {
  const share = (n) => (s.characters ? `${Math.round((n / s.characters) * 100)}% of characters` : '0');
  return [
    ['Paragraphs', String(s.paragraphs)],
    ['Headings (as headings)', String(s.headings)],
    ['Italic', share(s.italic)],
    ['Bold', share(s.bold)],
    ['Underlined', share(s.underline)],
    ['Link text', share(s.link)],
    ['Alignment (paragraphs)', s.alignments],
    ['First-line indents (paragraphs)', s.indents],
    ['Spacing (paragraphs)', s.spacing],
    ['Fonts', s.fonts],
    ['Sizes', s.sizes],
  ];
}

function summaryText(sample) {
  const lines = [
    `Clipboard probe: ${sample.app}`,
    `How it was pasted: ${sample.method}`,
    `Device: ${sample.device}`,
    `Formats received: ${sample.types.map((t) => `${t} (${(sample.data[t] || '').length} characters)`).join(', ')}`,
  ];
  if (sample.summary) for (const [label, value] of summaryRows(sample.summary)) lines.push(`${label}: ${value}`);
  else lines.push('No HTML was received, so no formatting came through.');
  return lines.join('\n');
}

function showSample(sample) {
  $('results').hidden = false;
  fillTable(
    $('types'),
    sample.types.length
      ? sample.types.map((type) => [type, type === 'Files' ? `${sample.files.length} file(s)` : `${(sample.data[type] || '').length.toLocaleString()} characters`])
      : [['Nothing', 'The browser received no data']],
  );
  $('rawHtml').textContent = sample.data['text/html'] || '(no HTML received)';
  $('rawText').textContent = sample.data['text/plain'] || '(no plain text received)';

  const html = sample.data['text/html'];
  const frame = $('preview');
  if (!html) {
    frame.srcdoc = '<p style="font:15px sans-serif;color:#555">No HTML was received, so no formatting came through.</p>';
    fillTable($('summary'), [['Formatting', 'None: only plain text arrived']]);
    sample.summary = null;
    return;
  }
  frame.onload = () => {
    try {
      sample.summary = analyse(frame.contentWindow);
      fillTable($('summary'), summaryRows(sample.summary));
    } catch (error) {
      fillTable($('summary'), [['Could not analyse', String(error.message || error)]]);
    }
  };
  frame.srcdoc = cleanHtml(html);
}

// Records one paste, whichever way it arrived. `method` notes the route,
// because browsers can clean the HTML differently for each one.
function recordSample(method, types, data, files = []) {
  lastSample = {
    app: $('source').value,
    method,
    device: navigator.userAgent,
    capturedAt: new Date().toISOString(),
    types,
    files,
    data,
    summary: null,
  };
  $('paste').textContent = `Pasted from ${lastSample.app}. Paste again to replace it.`;
  const rich = Boolean(data['text/html']);
  setStatus('pasteStatus', rich ? 'Rich text (HTML) received.' : 'Only plain text received: no formatting came through.', rich ? 'good' : 'bad');
  showSample(lastSample);
}

// Route 1: the system Paste command, inside the box.
$('paste').addEventListener('paste', (event) => {
  event.preventDefault();
  const clipboard = event.clipboardData;
  if (!clipboard) {
    setStatus('pasteStatus', 'This browser did not give the page any clipboard data.', 'bad');
    return;
  }
  const types = [...clipboard.types];
  const data = {};
  for (const type of types) {
    if (type === 'Files') continue;
    try {
      data[type] = clipboard.getData(type);
    } catch {
      data[type] = '';
    }
  }
  const files = [...(clipboard.files || [])].map((f) => ({ name: f.name, type: f.type, size: f.size }));
  recordSample('paste into the box', types, data, files);
});

// Route 2: the Paste button. On iPhone, Safari shows a small Paste bubble to confirm.
$('pasteButton').addEventListener('click', async () => {
  if (!navigator.clipboard || !navigator.clipboard.read) {
    setStatus('pasteStatus', "This browser can't paste from a button. Use the box below instead.", 'bad');
    return;
  }
  try {
    const items = await navigator.clipboard.read();
    const types = [];
    const data = {};
    for (const item of items) {
      for (const type of item.types) {
        if (types.includes(type)) continue;
        types.push(type);
        if (type.startsWith('text/')) data[type] = await (await item.getType(type)).text();
      }
    }
    if (!types.length) {
      setStatus('pasteStatus', 'The clipboard is empty. Copy something in another app first.', 'bad');
      return;
    }
    recordSample('Paste button', types, data);
  } catch (error) {
    const refused = error && error.name === 'NotAllowedError';
    setStatus(
      'pasteStatus',
      refused ? 'Pasting was not allowed. Tap the button again, then tap Paste in the bubble that appears.' : `Couldn't read the clipboard: ${error && error.message ? error.message : error}`,
      'bad',
    );
  }
});

// Stop typing in the box from adding stray text; it only exists to receive pastes.
$('paste').addEventListener('beforeinput', (event) => {
  if (event.inputType !== 'insertFromPaste') event.preventDefault();
});

$('saveSample').addEventListener('click', async () => {
  if (!lastSample) return;
  const day = new Date().toISOString().slice(0, 10);
  const slug = lastSample.app.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const result = await saveFile(JSON.stringify(lastSample, null, 2), `clipboard-${slug}-${day}.json`, 'application/json');
  if (result !== 'cancelled') setStatus('sampleStatus', 'Sample saved.', 'good');
});

$('copySummary').addEventListener('click', async () => {
  if (!lastSample) return;
  try {
    await navigator.clipboard.writeText(summaryText(lastSample));
    setStatus('sampleStatus', 'Summary copied. Paste it into the chat.', 'good');
  } catch {
    setStatus('sampleStatus', 'Copying was blocked. Select the tables above and copy them instead.', 'bad');
  }
});

// ---------- Copy-out test ----------

const SERIF = "font-family:'Times New Roman',Times,serif;font-size:12pt";
const SAMPLE_HTML =
  `<h1 style="text-align:center;font-family:'Times New Roman',Times,serif;font-size:16pt">Copy-out test</h1>` +
  `<p style="text-indent:0;margin:0 0 0 0;${SERIF}">This first paragraph has no indent. It contains <em>italic words</em>, <strong>bold words</strong> and <u>underlined words</u>.</p>` +
  `<p style="text-indent:36pt;margin:0;${SERIF}">This paragraph starts with a half-inch first-line indent. \u2018Curly quotes\u2019, \u201cdouble quotes\u201d, an ellipsis\u2026 and an em dash\u2014all here.</p>` +
  `<p style="text-align:center;text-indent:0;margin:12pt 0;${SERIF}">* * *</p>` +
  `<p style="text-indent:36pt;margin:0 0 24pt 0;${SERIF}">This paragraph has extra space after it and a <a href="https://example.com/">link</a>.</p>` +
  `<p style="text-align:right;text-indent:0;margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14pt">Right-aligned Arial at 14 point.</p>`;
const SAMPLE_TEXT = [
  'Copy-out test',
  'This first paragraph has no indent. It contains italic words, bold words and underlined words.',
  '\tThis paragraph starts with a half-inch first-line indent. \u2018Curly quotes\u2019, \u201cdouble quotes\u201d, an ellipsis\u2026 and an em dash\u2014all here.',
  '* * *',
  '\tThis paragraph has extra space after it and a link.',
  'Right-aligned Arial at 14 point.',
].join('\n');

$('copySource').innerHTML = SAMPLE_HTML;

function copyBySelection() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents($('copySource'));
  selection.removeAllRanges();
  selection.addRange(range);
  const copied = document.execCommand('copy');
  selection.removeAllRanges();
  return copied;
}

$('copyOut').addEventListener('click', async () => {
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([SAMPLE_HTML], { type: 'text/html' }),
          'text/plain': new Blob([SAMPLE_TEXT], { type: 'text/plain' }),
        }),
      ]);
      setStatus('copyStatus', 'Copied with formatting. Now paste it into another app.', 'good');
      return;
    } catch {
      // Fall back to copying a selection below.
    }
  }
  if (copyBySelection()) setStatus('copyStatus', 'Copied using the older method. Now paste it into another app.', 'good');
  else setStatus('copyStatus', 'This browser blocked copying with formatting.', 'bad');
});

// ---------- Blank line test ----------
// Four ways of writing an empty paragraph, to find which ones the Google Docs
// app keeps when pasting. 1 is what the app copies today.

const BLANK_STYLE = "margin:0;color:#000000;font-family:Georgia,serif;font-size:12pt";
const blankLine = {
  1: `<p style="${BLANK_STYLE}"><br></p>`,
  2: `<p style="${BLANK_STYLE}">&nbsp;</p>`,
  3: `<p style="${BLANK_STYLE};min-height:13.8px"><span style="font-family:Georgia"></span><br></p>`,
  4: `<div style="${BLANK_STYLE}"><br></div>`,
};
const paragraph = (n, text) => (n === 4 ? `<div style="${BLANK_STYLE}">${text}</div>` : `<p style="${BLANK_STYLE}">${text}</p>`);

for (const button of document.querySelectorAll('[data-blank]')) {
  button.addEventListener('click', async () => {
    const n = Number(button.dataset.blank);
    const html = [paragraph(n, `Test ${n}: first paragraph.`), blankLine[n], paragraph(n, 'Second paragraph.'), blankLine[n], paragraph(n, 'Third paragraph.')].join('');
    const text = `Test ${n}: first paragraph.\n\nSecond paragraph.\n\nThird paragraph.`;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([text], { type: 'text/plain' }),
        }),
      ]);
      setStatus('blankStatus', `Copied test ${n}. Paste it into Google Docs.`, 'good');
    } catch {
      setStatus('blankStatus', 'This browser blocked copying with formatting.', 'bad');
    }
  });
}

// The same sample written the way the app now copies: paragraphs as <div>
// blocks, which the Google Docs app on iPhone keeps blank lines for.
$('copyOutDivs').addEventListener('click', async () => {
  const html = SAMPLE_HTML.replace(/<p /g, '<div ').replace(/<\/p>/g, '</div>');
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([SAMPLE_TEXT], { type: 'text/plain' }),
      }),
    ]);
    setStatus('copyStatus', 'Copied the app’s way. Paste it into Google Docs and check the list below.', 'good');
  } catch {
    setStatus('copyStatus', 'This browser blocked copying with formatting.', 'bad');
  }
});
