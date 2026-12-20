#!/usr/bin/env node
// Per-frame motion metrics for a video, with no dependencies beyond ffmpeg.
// usage: node motion-metrics.mjs <video> <out.csv>
// Streams small grayscale frames from ffmpeg (one frame in memory at a time) and writes:
//   frame,time,luma,diff,dx,dy,resid
//   luma  = mean brightness 0..255
//   diff  = mean absolute difference to the previous frame (motion energy)
//   dx,dy = global shift in source pixels per frame that best explains the change (camera move)
//   resid = motion energy left after removing that global shift (object motion)
import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';

const [video, out] = process.argv.slice(2);
if (!video || !out) {
  console.error('usage: node motion-metrics.mjs <video> <out.csv>');
  process.exit(2);
}

const W = 54, H = 96;          // analysis size (1080x1920 / 20)
const SCALE = 20;              // source pixels per analysis pixel
const R = 6;                   // search radius in analysis pixels (120 source px per frame)
const FPS = 30;
const size = W * H;

const ff = spawn('ffmpeg', ['-v', 'error', '-i', video, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
const csv = createWriteStream(out);
csv.write('frame,time,luma,diff,dx,dy,resid\n');

let buf = Buffer.alloc(0), prev = null, n = 0;

function sad(a, b, dx, dy) {
  // mean abs difference of a(x,y) against b(x+dx,y+dy) over the overlapping area
  let s = 0, c = 0;
  const x0 = Math.max(0, -dx) + R, x1 = Math.min(W, W - dx) - R;
  const y0 = Math.max(0, -dy) + R, y1 = Math.min(H, H - dy) - R;
  for (let y = y0; y < y1; y++) {
    const ra = y * W, rb = (y + dy) * W + dx;
    for (let x = x0; x < x1; x++) { s += Math.abs(a[ra + x] - b[rb + x]); c++; }
  }
  return s / c;
}

function analyse(cur) {
  let luma = 0;
  for (let i = 0; i < size; i++) luma += cur[i];
  luma /= size;
  let diff = 0, bdx = 0, bdy = 0, resid = 0;
  if (prev) {
    for (let i = 0; i < size; i++) diff += Math.abs(cur[i] - prev[i]);
    diff /= size;
    let best = sad(prev, cur, 0, 0);
    const zero = best;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      if (!dx && !dy) continue;
      const v = sad(prev, cur, dx, dy);
      if (v < best * 0.92) { best = v; bdx = dx; bdy = dy; } // need a clear win over "no shift"
    }
    resid = best;
    if (zero < 0.15) { bdx = 0; bdy = 0; } // nothing moving at all
  }
  csv.write(`${n},${(n / FPS).toFixed(3)},${luma.toFixed(2)},${diff.toFixed(3)},${bdx * SCALE},${bdy * SCALE},${resid.toFixed(3)}\n`);
  prev = cur; n++;
}

ff.stdout.on('data', (d) => {
  buf = buf.length ? Buffer.concat([buf, d]) : d;
  while (buf.length >= size) {
    analyse(Uint8Array.from(buf.subarray(0, size)));
    buf = buf.subarray(size);
  }
});
ff.on('close', (code) => {
  csv.end();
  console.log(`frames ${n}, ffmpeg exit ${code}`);
  process.exit(code ? 1 : 0);
});
