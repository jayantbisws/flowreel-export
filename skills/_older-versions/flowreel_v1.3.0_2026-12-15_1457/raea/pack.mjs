#!/usr/bin/env node
// Pack a film with the engine into one small archive that renders on a Mac with raea.
//   node raea/pack.mjs examples/ledgerly --name Ledgerly_Reel_9x16 --out ~/out
// The folder must hold film.js; everything else in it (logos, fonts, music) goes along.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync, chmodSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [dir, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(`--${k}`); return i < 0 ? d : rest[i + 1]; };
if (!dir || !existsSync(join(dir, 'film.js'))) { console.error('usage: node raea/pack.mjs <folder with film.js> [--name Name] [--out dir]'); process.exit(2); }
const id = basename(resolve(dir)), name = opt('name', id), out = resolve(opt('out', '.'));
if (!/^[\w.-]+$/.test(name) || !/^[\w.-]+$/.test(id)) { console.error('use only letters, digits, dot, dash and underscore in the name and the folder'); process.exit(2); }

const tmp = mkdtempSync(join(tmpdir(), 'flowreel-pack-')), top = `${name}_raea`, P = join(tmp, top);
mkdirSync(join(P, 'examples'), { recursive: true });
const keep = (s) => !/node_modules|\/out$|\.DS_Store/.test(s);
cpSync(join(root, 'engine'), join(P, 'engine'), { recursive: true, filter: keep });
cpSync(join(root, 'assets'), join(P, 'assets'), { recursive: true, filter: keep });
cpSync(resolve(dir), join(P, 'examples', id), { recursive: true, filter: keep });
const canvas = JSON.parse(readFileSync(join(root, 'node_modules/@napi-rs/canvas/package.json'), 'utf8')).version;
const usesGpu = /plates\s*:/.test(readFileSync(join(dir, 'film.js'), 'utf8')), gpu = usesGpu ? JSON.parse(readFileSync(join(root, 'node_modules/webgpu/package.json'), 'utf8')).version : null; // only films with worlds need it
writeFileSync(join(P, 'package.json'), JSON.stringify({ name: 'flowreel-film', version: '1.0.0', private: true, type: 'module', dependencies: { '@napi-rs/canvas': canvas, ...(gpu ? { webgpu: gpu } : {}) } }, null, 2) + '\n');
writeFileSync(join(P, 'render-mac.sh'), readFileSync(join(root, 'raea/render-mac.sh'), 'utf8').replace('__FILM__', `examples/${id}/film.js`).replace('__NAME__', name));
chmodSync(join(P, 'render-mac.sh'), 0o755);
mkdirSync(out, { recursive: true });
const file = join(out, `${top}.tar.gz`);
const r = spawnSync('tar', ['-czf', file, '-C', tmp, top], { stdio: 'inherit' });
rmSync(tmp, { recursive: true, force: true });
if (r.status) process.exit(1);
console.log(`packed ${(statSync(file).size / 1024).toFixed(0)} KB -> ${file}`);

// --url http://host:port also writes a one-line downloader; --known "a.txt,b.txt" names files that mark the shared folder
const url = opt('url', null);
if (url) {
  const script = `render-${id}.sh`, known = opt('known', '').split(',').filter(Boolean).map((k) => `'${k.replace(/'/g, "'\\''")}'`).join(' ');
  const text = readFileSync(join(root, 'raea/get-and-render.sh'), 'utf8')
    .replaceAll('__URL__', url.replace(/\/$/, '')).replaceAll('__SCRIPT__', script).replaceAll('__PACK__', top).replaceAll('__NAME__', name).replaceAll('__KNOWN__', () => known);
  writeFileSync(join(out, script), text);
  console.log(`curl -fsSL ${url.replace(/\/$/, '')}/${script} | bash`);
}
