#!/usr/bin/env node
// Render single frames or a contact sheet of a film.
//   node still.mjs film.js --at 6 --out still.png            one frame at 6 s
//   node still.mjs film.js --at 2,6,9.5 --out dir/            several frames (name: t0006.50.png)
//   node still.mjs film.js --sheet 0.5 --out sheet.jpg        contact sheet, one tile every 0.5 s
//   node still.mjs film.js --sheet 0.1 --from 8 --to 10 ...   dense sheet of a transition
// Options: --scale 0.5 (draft size), --cols 8, --blur (use the film's motion-blur samples), --verify WxH
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createCanvas } from '@napi-rs/canvas';
import { loadFilm, makeFrameRenderer, parseArgs } from './host.mjs';
import { font } from './draw.js';

const a = parseArgs(process.argv.slice(2), { blur: 'bool' });
if (!a._[0] || !a.out || (!a.at && !a.sheet)) {
  console.error('usage: node still.mjs <film.js> (--at <s[,s...]> | --sheet <step_s>) --out <file-or-dir> [--scale n] [--from s] [--to s] [--cols n] [--blur] [--verify WxH]');
  process.exit(2);
}
const sheet = a.sheet !== undefined;
const scale = Number(a.scale || (sheet ? 0.2 : 1));
const film = await loadFilm(a._[0], scale);
const R = makeFrameRenderer(film, scale);
const samples = a.blur ? undefined : 1;
const save = (canvas, path) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, path.endsWith('.jpg') ? canvas.toBuffer('image/jpeg', 90) : canvas.toBuffer('image/png'));
};

if (sheet) {
  const step = Number(a.sheet), from = Number(a.from || 0), to = Number(a.to || film.duration);
  const times = [];
  for (let t = from; t < to - 1e-6; t += step) times.push(t);
  const cols = Number(a.cols || Math.min(10, times.length)), rows = Math.ceil(times.length / cols);
  const out = createCanvas(cols * R.width, rows * R.height), o = out.getContext('2d');
  o.fillStyle = '#000'; o.fillRect(0, 0, out.width, out.height);
  for (const [i, t] of times.entries()) {
    const x = (i % cols) * R.width, y = Math.floor(i / cols) * R.height;
    await R.prepare(Math.round(t * film.fps)); o.drawImage(R.frame(Math.round(t * film.fps), samples), x, y);
    const fs = Math.max(11, R.width * 0.075);
    o.font = font(fs, 600); o.textBaseline = 'top';
    o.fillStyle = 'rgba(0,0,0,0.6)'; o.fillRect(x, y, fs * 3.6, fs * 1.4);
    o.fillStyle = '#fff'; o.fillText(t.toFixed(2), x + 4, y + 3);
  }
  save(out, a.out);
  console.log(`sheet: ${times.length} tiles, ${out.width}x${out.height} -> ${a.out}`);
} else {
  const times = String(a.at).split(',').map(Number);
  let last = null;
  for (const t of times) {
    await R.prepare(Math.round(t * film.fps)); const c = R.frame(Math.round(t * film.fps), samples);
    const path = times.length === 1 && /\.(png|jpg)$/.test(a.out) ? a.out : join(a.out, `t${t.toFixed(2).padStart(7, '0')}.png`);
    save(c, path);
    last = c;
    console.log(`still at ${t}s, ${c.width}x${c.height} -> ${path}`);
  }
  if (a.verify) {
    const [w, h] = a.verify.split('x').map(Number);
    // a frame that is one flat colour means the film drew nothing
    const d = last.getContext('2d').getImageData(0, 0, last.width, last.height).data;
    let min = 255, max = 0;
    for (let i = 0; i < d.length; i += 4 * 97) { const v = d[i] + d[i + 1] + d[i + 2]; if (v < min) min = v; if (v > max) max = v; }
    if (last.width !== w || last.height !== h) { console.error(`size is ${last.width}x${last.height}, expected ${w}x${h}`); process.exit(1); }
    if (max - min < 30) { console.error('frame is blank (one flat colour)'); process.exit(1); }
    console.log('still verification passed');
  }
}
