#!/usr/bin/env node
// Packs everything the Windows render needs into one zip: for when the GitHub repo does not exist yet, and as the list
// of what the repo must hold. It follows the engine link, adds the engine's own fonts (assets/fonts), and leaves out
// the music (downloaded on the render machine), built sound files, video files and node_modules.
//   node render/make-project-zip.mjs [--out muse-film.zip]
// The zip has no top folder: "Extract All" on Windows (or a double-click on a Mac) gives one clean muse-film folder.
// On the laptop: unzip it and double-click render\Test-Muse.cmd, then render\Render-Muse.cmd.
import { readdirSync, statSync, realpathSync, readFileSync, openSync, writeSync, closeSync, existsSync, renameSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import * as zlib from 'node:zlib';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outArg = process.argv.indexOf('--out');
const out = resolve(outArg > 0 ? process.argv[outArg + 1] : join(root, 'muse-film.zip'));

const skip = (rel) => /(^|\/)(node_modules|\.git|\.DS_Store|Thumbs\.db|[^/]*\.parts)(\/|$)/.test(rel) || /\.(mp3|mp4|mov|m4a|zip|part)$/i.test(rel);
const files = [];
function add(dir, prefix, also = () => false) {
  if (!existsSync(dir)) throw new Error(`missing folder: ${dir}`);
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name), rel = prefix + e.name;
    if (skip(rel) || also(rel)) continue;
    const st = statSync(p); // follows links
    if (st.isDirectory()) add(p, `${rel}/`, also);
    else if (st.isFile()) files.push({ name: rel, path: p, mtime: st.mtime });
  }
}
const engine = realpathSync(join(root, 'engine'));
add(engine, 'engine/');
add(join(engine, '..', 'assets', 'fonts'), 'assets/fonts/'); // the engine loads its default fonts from ../assets/fonts
add(join(root, 'films', 'muse'), 'films/muse/', (rel) => /^films\/muse\/audio\/(music|soundtrack)(\.new|\.mix)?\.wav$/.test(rel));
add(join(root, 'render'), 'render/');
const pkg = existsSync(join(root, 'package.json')) ? join(root, 'package.json') : join(root, 'render', 'package.json');
files.push({ name: 'package.json', path: pkg, mtime: statSync(pkg).mtime });
if (!existsSync(join(root, 'films', 'muse', 'film.js'))) console.warn('warning: films/muse/film.js is not there yet, so this zip cannot render the film.');

// ---- a plain zip file (deflate, UTF-8 names), readable by Windows Explorer and Expand-Archive ----
const crcTable = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = zlib.crc32 || ((buf) => { let c = -1; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ -1) >>> 0; });
const dos = (d) => ({ time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date: ((Math.max(1980, d.getFullYear()) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() });
if (files.length > 65000) throw new Error('too many files for a simple zip');
const tmp = `${out}.part`, fd = openSync(tmp, 'w'), central = [];
let offset = 0;
const put = (buf) => { writeSync(fd, buf); offset += buf.length; };
for (const f of files) {
  const raw = readFileSync(f.path), name = Buffer.from(f.name, 'utf8'), crc = crc32(raw) >>> 0, { time, date } = dos(f.mtime);
  let body = deflateRawSync(raw, { level: 9 }), method = 8;
  if (body.length >= raw.length) { body = raw; method = 0; }
  if (offset + body.length > 0xfffffff0) throw new Error('the project is over 4 GB: too big for a simple zip');
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(method, 8);
  local.writeUInt16LE(time, 10); local.writeUInt16LE(date, 12); local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(name.length, 26); local.writeUInt16LE(0, 28);
  const head = Buffer.alloc(46);
  head.writeUInt32LE(0x02014b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(20, 6); head.writeUInt16LE(0x0800, 8); head.writeUInt16LE(method, 10);
  head.writeUInt16LE(time, 12); head.writeUInt16LE(date, 14); head.writeUInt32LE(crc, 16); head.writeUInt32LE(body.length, 20);
  head.writeUInt32LE(raw.length, 24); head.writeUInt16LE(name.length, 28); head.writeUInt32LE(offset, 42);
  central.push(Buffer.concat([head, name]));
  put(local); put(name); put(body);
}
const dir = Buffer.concat(central), end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length, 8); end.writeUInt16LE(central.length, 10);
end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
put(dir); put(end);
closeSync(fd);
renameSync(tmp, out);
console.log(`${files.length} files, ${(offset / 1e6).toFixed(1)} MB -> ${out}`);
console.log('Left out on purpose: the music (downloaded on the render machine), built sound files, videos, node_modules.');
