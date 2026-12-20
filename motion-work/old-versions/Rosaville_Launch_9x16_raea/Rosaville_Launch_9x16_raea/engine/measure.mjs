#!/usr/bin/env node
// How much the picture moves, frame by frame. Works on a film.js (no render needed) or on a finished video.
//   node measure.mjs <film.js | video.mp4> [--json out.json]
// Energy = mean change per pixel between two frames on a 90x160 grey picture, 0 to 255.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const W = 90, H = 160, N = W * H;
export async function measure(path) {
  const energy = [], light = []; let prev = null;
  const add = (g) => { let e = 0, l = 0; for (let i = 0; i < N; i++) { l += g[i]; if (prev) e += Math.abs(g[i] - prev[i]); } energy.push(e / N); light.push(l / N); prev = g; };
  if (path.endsWith('.js')) {
    const { loadFilm, makeFrameRenderer } = await import('./host.mjs'), { createCanvas } = await import('@napi-rs/canvas');
    const film = await loadFilm(path, 0.25), R = makeFrameRenderer(film, 0.25, { maxSamples: 6 }), s = createCanvas(W, H), o = s.getContext('2d'); o.imageSmoothingQuality = 'high';
    for (let f = 0; f < film.frames; f++) { o.drawImage(R.frame(f), 0, 0, W, H); const d = o.getImageData(0, 0, W, H).data, g = new Float32Array(N); for (let i = 0; i < N; i++) g[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114; add(g); }
    return { energy, light, fps: film.fps };
  }
  await new Promise((done, fail) => { const p = spawn('ffmpeg', ['-v', 'error', '-i', path, '-vf', `fps=30,scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-']); let b = Buffer.alloc(0); p.stdout.on('data', (d) => { b = Buffer.concat([b, d]); while (b.length >= N) { add(Buffer.from(b.subarray(0, N))); b = b.subarray(N); } }); p.on('error', fail); p.on('close', (c) => (c ? fail(new Error(`ffmpeg failed on ${path}`)) : done())); });
  return { energy, light, fps: 30 };
}
export const summary = ({ energy, light, fps }) => {
  const q = [...energy].sort((a, b) => a - b), at = (p) => q[Math.floor(p * (q.length - 1))], win = [];
  for (let i = 0; i < energy.length; i += fps / 2) { const a = energy.slice(i, i + fps / 2); win.push(a.reduce((x, y) => x + y, 0) / a.length); }
  return { seconds: energy.length / fps, median: at(0.5), p90: at(0.9), max: at(1), darkest: Math.min(...light), brightest: Math.max(...light), half: win };
};
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [path, flag, out] = process.argv.slice(2); if (!path) { console.error('usage: node measure.mjs <film.js | video> [--json out.json]'); process.exit(2); }
  const m = await measure(path), s = summary(m); if (flag === '--json') writeFileSync(out, JSON.stringify({ e: m.energy, l: m.light }));
  console.log(`${s.seconds.toFixed(1)} s  median ${s.median.toFixed(1)}  busiest tenth ${s.p90.toFixed(1)}  max ${s.max.toFixed(1)}  brightness ${s.darkest.toFixed(0)} to ${s.brightest.toFixed(0)}`);
  console.log(s.half.map((v, i) => `${(i / 2).toFixed(1)}:${v.toFixed(1)}`).join(' '));
}
