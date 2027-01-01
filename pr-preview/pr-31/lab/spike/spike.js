// DOCX round trip page: prepares a file, runs the round trip in a background
// worker, shows the results and saves the corrected copy.

import { saveFile, DOCX_TYPE } from '../lib/save.js';
import { readZip, extract } from '../lib/zip.js';

const $ = (id) => document.getElementById(id);
const setStatus = (id, text, kind = '') => {
  const el = $(id);
  el.textContent = text;
  el.className = `status ${kind}`;
};
const mb = (bytes) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);
const seconds = (ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`);
const number = (n) => n.toLocaleString('en-GB');

let input = null; // { bytes, name, generated }
let output = null; // { bytes, name }
let lastReport = null;

// ---------- Worker, with a main-thread fallback for browsers without module workers ----------

let worker = null;
let pending = null;
try {
  worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    const resolve = pending;
    pending = null;
    if (resolve) resolve(data);
  };
  worker.onerror = (event) => {
    event.preventDefault();
    worker = null;
    const resolve = pending;
    pending = null;
    if (resolve) resolve({ ok: false, error: 'The background worker stopped, possibly because the device ran out of memory. Try the 20,000-word file.' });
  };
} catch {
  worker = null;
}

async function runTask(message, transfer = []) {
  if (worker) {
    return new Promise((resolve) => {
      pending = resolve;
      worker.postMessage(message, transfer);
    });
  }
  // Fallback: same code on the page itself (slower to respond, same result).
  try {
    if (message.command === 'generate') {
      const { generateManuscript } = await import('../lib/generate.js');
      const started = performance.now();
      const result = await generateManuscript({ words: message.words, heavy: message.heavy });
      return { ok: true, ...result, ms: Math.round(performance.now() - started) };
    }
    const { roundTrip } = await import('../lib/pipeline.js');
    const started = performance.now();
    const { output: bytes, report } = await roundTrip(new Uint8Array(message.bytes), { name: message.name });
    report.totalMs = Math.round(performance.now() - started);
    return { ok: true, output: bytes, report };
  } catch (error) {
    return { ok: false, error: error.message || String(error) };
  }
}

function setBusy(busy) {
  for (const id of ['gen200', 'gen200heavy', 'gen20', 'file', 'saveInput', 'saveOutput', 'xmlCheck', 'copyReport']) $(id).disabled = busy;
  $('run').disabled = busy || !input;
}

function useInput(next) {
  input = next;
  output = null;
  lastReport = null;
  $('results').hidden = true;
  $('saveInput').hidden = !next.generated;
  setStatus('runStatus', '');
  setBusy(false);
}

// ---------- Choosing a file ----------

async function generate(words, heavy) {
  setBusy(true);
  setStatus('fileStatus', `Generating ${number(words)} words…`);
  const reply = await runTask({ command: 'generate', words, heavy });
  if (!reply.ok) {
    setStatus('fileStatus', reply.error, 'bad');
    setBusy(false);
    return;
  }
  const bytes = new Uint8Array(reply.bytes);
  const name = `Test manuscript ${words / 1000}k${heavy ? ' heavy' : ''}.docx`;
  useInput({ bytes, name, generated: true });
  setStatus('fileStatus', `Ready: ${name}, ${number(reply.words)} words in ${reply.chapters} chapters (${mb(bytes.length)}), made in ${seconds(reply.ms)}.`, 'good');
}

$('gen200').addEventListener('click', () => generate(200000, false));
$('gen200heavy').addEventListener('click', () => generate(200000, true));
$('gen20').addEventListener('click', () => generate(20000, false));

$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  if (!file) return;
  setBusy(true);
  setStatus('fileStatus', `Reading ${file.name}…`);
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    useInput({ bytes, name: file.name, generated: false });
    setStatus('fileStatus', `Ready: ${file.name} (${mb(bytes.length)}). Your original file is not changed.`, 'good');
  } catch (error) {
    setStatus('fileStatus', `Couldn't read that file: ${error.message}`, 'bad');
    setBusy(false);
  }
});

$('saveInput').addEventListener('click', async () => {
  if (input) await saveFile(input.bytes, input.name, DOCX_TYPE);
});

// ---------- Running the round trip ----------

function fillTable(table, rows) {
  table.replaceChildren(
    ...rows.map(([label, value]) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      const td = document.createElement('td');
      th.textContent = label;
      td.textContent = value;
      if (/^[\d.,]+( (ms|s|KB|MB))?$/.test(value)) td.className = 'num';
      tr.append(th, td);
      return tr;
    }),
  );
}

function resultRows(report) {
  return [
    ['File', report.name],
    ['File size', mb(report.sizes.input)],
    ['Document XML', mb(report.sizes.xml)],
    ['Words', number(report.stats.words)],
    ['Paragraphs', number(report.stats.paragraphs)],
    ['Runs (formatting pieces)', number(report.stats.runs)],
    ['Apostrophes corrected', number(report.corrected)],
    ['Held back (tracked changes or protected text)', number(report.heldBack)],
    ['Other straight single marks (left for Stage 2)', number(report.otherSingleMarks)],
    ['Straight double quotes (left for Stage 2)', number(report.doubleMarks)],
    ['Integrity checks', report.problems.length ? report.problems.join(' ') : 'All passed'],
  ];
}

function timeRows(report) {
  return [...Object.entries(report.times).map(([step, ms]) => [step, seconds(ms)]), ['Total', seconds(report.totalMs)]];
}

$('run').addEventListener('click', async () => {
  if (!input) return;
  setBusy(true);
  setStatus('runStatus', 'Working… the page stays usable while this runs.');
  const copy = input.bytes.slice();
  const reply = await runTask({ command: 'run', bytes: copy.buffer, name: input.name }, [copy.buffer]);
  setBusy(false);
  if (!reply.ok) {
    setStatus('runStatus', reply.error, 'bad');
    return;
  }
  lastReport = reply.report;
  output = { bytes: new Uint8Array(reply.output), name: `${input.name.replace(/\.docx$/i, '')}_Corrected.docx` };
  fillTable($('resultTable'), resultRows(lastReport));
  fillTable($('timeTable'), timeRows(lastReport));
  $('examples').textContent = lastReport.examples.length ? lastReport.examples.join('\n') : 'No apostrophes inside words needed correcting.';
  $('results').hidden = false;
  setStatus(
    'runStatus',
    lastReport.problems.length ? 'Finished, but an integrity check failed. The corrected file should not be used.' : `Finished in ${seconds(lastReport.totalMs)}. Every integrity check passed.`,
    lastReport.problems.length ? 'bad' : 'good',
  );
  $('saveOutput').disabled = lastReport.problems.length > 0;
  setStatus('outputStatus', '');
});

$('saveOutput').addEventListener('click', async () => {
  if (!output) return;
  const result = await saveFile(output.bytes, output.name, DOCX_TYPE);
  if (result !== 'cancelled') setStatus('outputStatus', `Saved as ${output.name}.`, 'good');
});

// ---------- Extra checks and sharing results ----------

$('xmlCheck').addEventListener('click', async () => {
  if (!output) return;
  setBusy(true);
  setStatus('outputStatus', 'Checking…');
  try {
    const started = performance.now();
    const zip = readZip(output.bytes);
    const entry = zip.entries.find((e) => e.name === 'word/document.xml');
    const xml = new TextDecoder().decode(await extract(zip, entry));
    const parsed = new DOMParser().parseFromString(xml, 'application/xml');
    const failed = parsed.getElementsByTagName('parsererror').length > 0;
    const ms = Math.round(performance.now() - started);
    if (lastReport) lastReport.xmlCheck = failed ? 'failed' : `passed in ${seconds(ms)}`;
    setStatus('outputStatus', failed ? "The browser's XML reader found a problem in the corrected file." : `The browser's XML reader accepted the corrected file (${seconds(ms)}).`, failed ? 'bad' : 'good');
  } catch (error) {
    setStatus('outputStatus', `The check couldn't run: ${error.message}`, 'bad');
  }
  setBusy(false);
});

$('copyReport').addEventListener('click', async () => {
  if (!lastReport) return;
  const lines = [
    'DOCX round trip results',
    `Device: ${navigator.userAgent}`,
    `Ran in: ${worker ? 'background worker' : 'main page (fallback)'}`,
    ...resultRows(lastReport).map(([k, v]) => `${k}: ${v}`),
    ...timeRows(lastReport).map(([k, v]) => `Time, ${k}: ${v}`),
  ];
  if (lastReport.xmlCheck) lines.push(`Browser XML check: ${lastReport.xmlCheck}`);
  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    setStatus('outputStatus', 'Results copied. Paste them into the chat.', 'good');
  } catch {
    setStatus('outputStatus', 'Copying was blocked. Select the tables above and copy them instead.', 'bad');
  }
});
