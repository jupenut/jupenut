// Reads and writes the ZIP container inside a DOCX file (from Stage 0), using only the
// browser's built-in compression. Entries that aren't replaced are copied
// byte for byte, so everything we don't touch stays exactly as it was.

const SIG_LOCAL = 0x04034b50;
const SIG_CENTRAL = 0x02014b50;
const SIG_END = 0x06054b50;
const SIG_DESCRIPTOR = 0x08074b50;

export class ZipError extends Error {}

export interface ZipEntry {
  name: string;
  nameBytes: Uint8Array;
  flags: number;
  method: number;
  crc: number;
  compressedSize: number;
  size: number;
  localOffset: number;
  central: Uint8Array;
  dataStart: number;
  local: Uint8Array;
}

export interface Zip {
  bytes: Uint8Array;
  entries: ZipEntry[];
  comment: Uint8Array;
}

let crcTable: Uint32Array | null = null;

export function crc32(bytes: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]!) & 0xff]! ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

async function pipeBytes(bytes: Uint8Array, transform: TransformStream<Uint8Array, Uint8Array>): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(transform);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export const inflateRaw = (bytes: Uint8Array) => pipeBytes(bytes, new DecompressionStream('deflate-raw') as unknown as TransformStream<Uint8Array, Uint8Array>);
export const deflateRaw = (bytes: Uint8Array) => pipeBytes(bytes, new CompressionStream('deflate-raw') as unknown as TransformStream<Uint8Array, Uint8Array>);

const asBytes = (input: Uint8Array | ArrayBuffer): Uint8Array => (input instanceof Uint8Array ? input : new Uint8Array(input));

// Reads the ZIP directory. Nothing is decompressed until extract() is called.
export function readZip(input: Uint8Array | ArrayBuffer): Zip {
  const bytes = asBytes(input);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let end = -1;
  const lowest = Math.max(0, bytes.length - 22 - 65535);
  for (let i = bytes.length - 22; i >= lowest; i--) {
    if (view.getUint32(i, true) === SIG_END) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new ZipError('This file is not a DOCX file (no ZIP directory was found).');

  const count = view.getUint16(end + 10, true);
  const directoryOffset = view.getUint32(end + 16, true);
  const commentLength = view.getUint16(end + 20, true);
  if (count === 0xffff || directoryOffset === 0xffffffff) {
    throw new ZipError('Very large ZIP64 files are not supported yet.');
  }

  const entries: ZipEntry[] = [];
  let p = directoryOffset;
  for (let i = 0; i < count; i++) {
    if (p + 46 > bytes.length || view.getUint32(p, true) !== SIG_CENTRAL) {
      throw new ZipError('The ZIP directory inside this file is damaged.');
    }
    const flags = view.getUint16(p + 8, true);
    const method = view.getUint16(p + 10, true);
    const crc = view.getUint32(p + 16, true);
    const compressedSize = view.getUint32(p + 20, true);
    const size = view.getUint32(p + 24, true);
    const nameLength = view.getUint16(p + 28, true);
    const extraLength = view.getUint16(p + 30, true);
    const entryCommentLength = view.getUint16(p + 32, true);
    const localOffset = view.getUint32(p + 42, true);
    const recordLength = 46 + nameLength + extraLength + entryCommentLength;
    const nameBytes = bytes.subarray(p + 46, p + 46 + nameLength);
    const name = new TextDecoder().decode(nameBytes);

    if (flags & 1) throw new ZipError('This file is password-protected, so it cannot be opened.');
    if (compressedSize === 0xffffffff || size === 0xffffffff || localOffset === 0xffffffff) {
      throw new ZipError('Very large ZIP64 files are not supported yet.');
    }

    entries.push({
      name,
      nameBytes,
      flags,
      method,
      crc,
      compressedSize,
      size,
      localOffset,
      central: bytes.subarray(p, p + recordLength),
      dataStart: 0,
      local: new Uint8Array(0),
    });
    p += recordLength;
  }

  for (const entry of entries) {
    const at = entry.localOffset;
    if (at + 30 > bytes.length || view.getUint32(at, true) !== SIG_LOCAL) {
      throw new ZipError(`Part ${entry.name} inside this file is damaged.`);
    }
    const nameLength = view.getUint16(at + 26, true);
    const extraLength = view.getUint16(at + 28, true);
    entry.dataStart = at + 30 + nameLength + extraLength;
    let localEnd = entry.dataStart + entry.compressedSize;
    if (entry.flags & 8) {
      // A data descriptor follows the data, with or without its optional signature.
      localEnd += localEnd + 4 <= bytes.length && view.getUint32(localEnd, true) === SIG_DESCRIPTOR ? 16 : 12;
    }
    if (localEnd > bytes.length) throw new ZipError(`Part ${entry.name} inside this file is cut short.`);
    entry.local = bytes.subarray(at, localEnd);
  }

  return { bytes, entries, comment: bytes.subarray(end + 22, end + 22 + commentLength) };
}

// Decompresses one entry and checks it against its stored checksum.
export async function extract(zip: Zip, entry: ZipEntry): Promise<Uint8Array> {
  const data = zip.bytes.subarray(entry.dataStart, entry.dataStart + entry.compressedSize);
  let out: Uint8Array;
  if (entry.method === 0) out = data.slice();
  else if (entry.method === 8) out = await inflateRaw(data);
  else throw new ZipError(`Part ${entry.name} uses a compression method this app can't read.`);
  if (out.length !== entry.size || crc32(out) !== entry.crc) {
    throw new ZipError(`Part ${entry.name} failed its integrity check.`);
  }
  return out;
}

interface HeaderFields {
  versionNeeded: number;
  flags: number;
  method: number;
  time: number;
  date: number;
  crc: number;
  compressedSize: number;
  size: number;
  nameBytes: Uint8Array;
}

function localHeader({ versionNeeded, flags, method, time, date, crc, compressedSize, size, nameBytes }: HeaderFields): Uint8Array {
  const header = new Uint8Array(30 + nameBytes.length);
  const v = new DataView(header.buffer);
  v.setUint32(0, SIG_LOCAL, true);
  v.setUint16(4, versionNeeded, true);
  v.setUint16(6, flags, true);
  v.setUint16(8, method, true);
  v.setUint16(10, time, true);
  v.setUint16(12, date, true);
  v.setUint32(14, crc, true);
  v.setUint32(18, compressedSize, true);
  v.setUint32(22, size, true);
  v.setUint16(26, nameBytes.length, true);
  v.setUint16(28, 0, true);
  header.set(nameBytes, 30);
  return header;
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function endRecord(count: number, directorySize: number, directoryOffset: number, comment: Uint8Array): Uint8Array {
  const record = new Uint8Array(22 + comment.length);
  const v = new DataView(record.buffer);
  v.setUint32(0, SIG_END, true);
  v.setUint16(8, count, true);
  v.setUint16(10, count, true);
  v.setUint32(12, directorySize, true);
  v.setUint32(16, directoryOffset, true);
  v.setUint16(20, comment.length, true);
  record.set(comment, 22);
  return record;
}

// Writes a new ZIP with the same entries in the same order. Entries named in
// `replacements` (a Map of name to bytes) get new, compressed content. Every
// other entry is copied exactly, compressed bytes included.
export async function writeZip(zip: Zip, replacements: Map<string, Uint8Array> = new Map()): Promise<Uint8Array> {
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;

  for (const entry of zip.entries) {
    const replacement = replacements.get(entry.name);
    let local: Uint8Array;
    const central = entry.central.slice();
    const cv = new DataView(central.buffer);

    if (replacement === undefined) {
      local = entry.local;
    } else {
      const compressed = await deflateRaw(replacement);
      const crc = crc32(replacement);
      const flags = entry.flags & ~8; // no data descriptor: sizes go in the header
      local = concat([
        localHeader({
          versionNeeded: cv.getUint16(6, true),
          flags,
          method: 8,
          time: cv.getUint16(12, true),
          date: cv.getUint16(14, true),
          crc,
          compressedSize: compressed.length,
          size: replacement.length,
          nameBytes: entry.nameBytes,
        }),
        compressed,
      ]);
      cv.setUint16(8, flags, true);
      cv.setUint16(10, 8, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, compressed.length, true);
      cv.setUint32(24, replacement.length, true);
    }

    cv.setUint32(42, offset, true);
    locals.push(local);
    centrals.push(central);
    offset += local.length;
  }

  for (const name of replacements.keys()) {
    if (!zip.entries.some((entry) => entry.name === name)) {
      throw new ZipError(`Cannot replace ${name}: it isn't in this file.`);
    }
  }

  const directory = concat(centrals);
  return concat([...locals, directory, endRecord(zip.entries.length, directory.length, offset, zip.comment)]);
}

// Builds a brand-new ZIP from a list of { name, data } files (used for test files).
export async function createZip(files: Array<{ name: string; data: string | Uint8Array }>): Promise<Uint8Array> {
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  const time = (12 << 11) | (0 << 5); // 12:00:00
  const date = ((2026 - 1980) << 9) | (1 << 5) | 1; // 1 January 2026

  for (const file of files) {
    const nameBytes = new TextEncoder().encode(file.name);
    const data = typeof file.data === 'string' ? new TextEncoder().encode(file.data) : file.data;
    const compressed = await deflateRaw(data);
    const crc = crc32(data);
    const header = localHeader({
      versionNeeded: 20,
      flags: 0x0800, // file names are UTF-8
      method: 8,
      time,
      date,
      crc,
      compressedSize: compressed.length,
      size: data.length,
      nameBytes,
    });

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, SIG_CENTRAL, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 8, true);
    cv.setUint16(12, time, true);
    cv.setUint16(14, date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, compressed.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    locals.push(header, compressed);
    centrals.push(central);
    offset += header.length + compressed.length;
  }

  const directory = concat(centrals);
  return concat([...locals, directory, endRecord(files.length, directory.length, offset, new Uint8Array(0))]);
}
