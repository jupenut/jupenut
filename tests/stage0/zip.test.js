import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';
import { crc32, createZip, readZip, extract, writeZip, ZipError } from '../../public/lab/lib/zip.js';

const text = (s) => new TextEncoder().encode(s);
const decode = (b) => new TextDecoder().decode(b);

test('crc32 matches the standard check value', () => {
  assert.equal(crc32(text('123456789')), 0xcbf43926);
});

test('a created ZIP reads back, and Node’s own zlib agrees with our compression', async () => {
  const big = 'The quick brown fox. '.repeat(5000);
  const zip = await createZip([
    { name: 'a.txt', data: 'hello' },
    { name: 'folder/b.xml', data: big },
  ]);
  const read = readZip(zip);
  assert.deepEqual(read.entries.map((e) => e.name), ['a.txt', 'folder/b.xml']);
  assert.equal(decode(await extract(read, read.entries[0])), 'hello');
  assert.equal(decode(await extract(read, read.entries[1])), big);

  const entry = read.entries[1];
  const raw = read.bytes.subarray(entry.dataStart, entry.dataStart + entry.compressedSize);
  assert.equal(decode(inflateRawSync(raw)), big);
});

test('replacing one entry leaves every other entry byte-for-byte identical', async () => {
  const original = readZip(await createZip([
    { name: 'first.xml', data: '<a>one</a>' },
    { name: 'second.xml', data: '<b>two</b>' },
    { name: 'third.xml', data: '<c>three</c>' },
  ]));
  const output = readZip(await writeZip(original, new Map([['second.xml', text('<b>changed</b>')]])));

  assert.deepEqual(output.entries.map((e) => e.name), ['first.xml', 'second.xml', 'third.xml']);
  assert.deepEqual(output.entries[0].local, original.entries[0].local);
  assert.deepEqual(output.entries[2].local, original.entries[2].local);
  assert.equal(decode(await extract(output, output.entries[1])), '<b>changed</b>');
  assert.equal(decode(await extract(output, output.entries[2])), '<c>three</c>');
});

test('damaged and unsupported files are refused with a clear message', async () => {
  assert.throws(() => readZip(text('not a zip file at all')), ZipError);

  const zip = await createZip([{ name: 'a.txt', data: 'hello' }]);
  const read = readZip(zip);
  zip[read.entries[0].dataStart] ^= 0xff; // corrupt the compressed data
  await assert.rejects(() => extract(read, read.entries[0]));

  const locked = await createZip([{ name: 'a.txt', data: 'secret' }]);
  const view = new DataView(locked.buffer);
  const central = readZip(locked).entries[0].central;
  const centralOffset = central.byteOffset;
  view.setUint16(centralOffset + 8, view.getUint16(centralOffset + 8, true) | 1, true); // mark as encrypted
  assert.throws(() => readZip(locked), /password-protected/);
});
