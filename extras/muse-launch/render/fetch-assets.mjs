#!/usr/bin/env node
// Downloads the files the film needs that are not kept in the repository (listed in assets.json), checks each one
// against its SHA-256, then builds the film's sound (films/muse/audio/build-audio.mjs, needs ffmpeg).
// Plain Node 18 or newer, no packages; works on Windows, macOS and Linux.
//   node render/fetch-assets.mjs [--root <project folder>] [--no-build]
// A file already in place with the right checksum is not downloaded again. If a site refuses the download, get the
// file in a web browser from the page named in assets.json: this script then finds it in your Downloads folder.
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const opt = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === '--no-build') opt.noBuild = true;
  else if (a === '--root') opt.root = process.argv[++i];
  else stop(`unknown option ${a}\nusage: node render/fetch-assets.mjs [--root <project folder>] [--no-build]`);
}
if (typeof fetch !== 'function') stop(`this needs Node 18 or newer (this is ${process.version})`);
const root = resolve(opt.root || join(here, '..'));
const list = JSON.parse(readFileSync(join(here, 'assets.json'), 'utf8'));
// Some download sites turn away programs that do not look like a web browser.
const BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

for (const a of list.assets) {
  const dest = resolve(root, a.dest);
  if (existsSync(dest) && hashOf(readFileSync(dest)) === a.sha256) { console.log(`ok   ${a.name}: already here (${a.dest})`); continue; }
  // already downloaded by hand?
  const byHand = [join(homedir(), 'Downloads', a.filename), join(root, 'downloads', a.filename), join(root, a.filename)]
    .find((p) => existsSync(p) && hashOf(readFileSync(p)) === a.sha256);
  if (byHand) {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(byHand, dest);
    console.log(`ok   ${a.name}: copied from ${byHand}`);
    continue;
  }
  console.log(`get  ${a.name} from ${new URL(a.url).host} ...`);
  const data = await download(a, dest), got = hashOf(data);
  if (got !== a.sha256) {
    stop(`the ${a.name} file at its source has changed since the film was made.\n` +
      `  expected SHA-256 ${a.sha256}\n  got              ${got}\n` +
      `The film was cut to the original file, so nothing was changed and the render stops here.\n` +
      `Get the original "${a.title}" and put it here: ${dest}\nor ask the person who made the film.`);
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(`${dest}.part`, data);
  renameSync(`${dest}.part`, dest);
  console.log(`ok   ${a.name}: downloaded and checked (${(data.length / 1e6).toFixed(1)} MB)`);
}

if (!opt.noBuild && list.then) {
  const script = join(root, list.then);
  if (!existsSync(script)) stop(`missing ${script}`);
  const r = spawnSync(process.execPath, [script], { stdio: 'inherit', cwd: root });
  if (r.status !== 0) stop(`building the sound failed (${list.then})`);
}

async function download(a, dest) {
  let why = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(a.url, {
        headers: { 'User-Agent': BROWSER, Accept: '*/*', 'Accept-Language': 'en-US,en;q=0.9', Referer: new URL(a.page || a.url).origin + '/' },
        redirect: 'follow', signal: AbortSignal.timeout(300_000),
      });
      const type = res.headers.get('content-type') || '';
      if (res.ok && !/text\/html/i.test(type)) return Buffer.from(await res.arrayBuffer());
      why = res.ok ? 'the site sent a web page instead of the file' : `the site answered ${res.status} ${res.statusText}`;
      if (res.status === 401 || res.status === 403 || res.status === 404) break; // asking again will not help
    } catch (e) {
      why = e.name === 'TimeoutError' ? 'the download took too long' : (e.cause?.message || e.message);
    }
    if (attempt < 3) await new Promise((ok) => setTimeout(ok, 3000 * attempt));
  }
  stop(`could not download the ${a.name}: ${why}.\n` +
    `Do this instead:\n  1. Open ${a.page || a.url} in your web browser.\n  2. Click Download.\n` +
    `  3. Run this again: it finds ${a.filename} in your Downloads folder.\n` +
    `(Or put the file here yourself: ${dest})`);
}
function hashOf(buf) { return createHash('sha256').update(buf).digest('hex'); }
function stop(msg) { console.error(`\nfetch-assets: ${msg}`); process.exit(1); }
