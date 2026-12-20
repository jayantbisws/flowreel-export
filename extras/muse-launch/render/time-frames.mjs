#!/usr/bin/env node
// Times how long this computer takes to draw a few frames of a film, then guesses how long the whole render takes.
// It draws exactly as engine/render.mjs does (same size, same motion-blur samples), without writing a video.
//   node render/time-frames.mjs films/muse/film.js [--at 10] [--frames 3] [--draft] [--workers n]
import { cpus, freemem } from 'node:os';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { loadFilm, makeFrameRenderer, parseArgs } = await import(pathToFileURL(join(root, 'engine', 'host.mjs')).href);
const a = parseArgs(process.argv.slice(2), { draft: 'bool' });
if (!a._[0]) { console.error('usage: node render/time-frames.mjs <film.js> [--at seconds] [--frames n] [--draft] [--workers n]'); process.exit(2); }

const scale = a.draft ? 0.5 : 1, samples = a.draft ? 5 : 24; // the same defaults as render.mjs
const film = await loadFilm(a._[0], scale);
const R = makeFrameRenderer(film, scale, { maxSamples: samples });
const at = Number(a.at ?? 10), n = Math.max(1, Number(a.frames ?? 3)), f0 = Math.round(at * film.fps);
const times = [];
for (let f = f0; f < f0 + n; f++) {
  const t = performance.now();
  await R.prepare(f);
  R.frame(f).data();
  times.push((performance.now() - t) / 1000);
}
const sorted = [...times].sort((x, y) => x - y), each = sorted[Math.floor(sorted.length / 2)];

// how many frames render.mjs draws at once (its own rule: about 600 MB per full-size worker, inside free memory)
let free = freemem();
try { free = Number(/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1]) * 1024; } catch { /* not Linux */ }
const perWorker = 250e6 + 350e6 * scale * scale;
const workers = Math.max(1, Number(a.workers || Math.min(cpus().length, Math.floor((free * 0.8) / perWorker))));
const total = Math.round(film.duration * film.fps), encode = 0.15 * scale * scale; // rough cost of compressing one frame
const low = (total * (each + encode)) / workers, high = low * 1.6; // many workers share memory and get hot: slower each
const mins = (s) => (s < 90 ? `${Math.max(1, Math.round(s))} seconds` : `${Math.round(s / 60)} minutes`);

console.log(`Drew ${n} frame(s) at ${R.width}x${R.height}, starting at ${at} s: ${times.map((t) => `${t.toFixed(2)} s`).join(', ')}.`);
console.log(`One frame takes about ${each.toFixed(2)} seconds on one processor thread.`);
console.log(`This PC will draw ${workers} frames at a time (${cpus().length} processor threads, ${(free / 1e9).toFixed(0)} GB memory free).`);
console.log(`Rough guess for the whole film (${total.toLocaleString('en-US')} frames): ${mins(low)} to ${mins(high)}.`);
console.log('Busy moments of the film take longer to draw than quiet ones, so this is only a ballpark.');
