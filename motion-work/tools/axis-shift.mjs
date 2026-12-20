#!/usr/bin/env node
// Full-resolution camera travel along one axis for a time range, plus an easing fit.
// usage: node axis-shift.mjs <video> <x|y> <start_s> <end_s> [maxShiftPx=200]
// Method: each frame is collapsed to a 1-D brightness profile (column means for x,
// row means for y); the shift between neighbouring profiles is found by 1-D matching.
// Prints per-frame velocity, cumulative travel, and the best matching easing curve.
import { spawn } from 'node:child_process';

const [video, axis, s0, s1, maxArg] = process.argv.slice(2);
if (!video || !['x', 'y'].includes(axis) || s1 === undefined) {
  console.error('usage: node axis-shift.mjs <video> <x|y> <start_s> <end_s> [maxShiftPx]');
  process.exit(2);
}
const MAX = Number(maxArg || 200);
const W = 540, H = 960, K = 2;   // analysis at half resolution, K = source px per analysis px
const size = W * H, N = axis === 'x' ? W : H;
const M = Math.ceil(MAX / K);

const ff = spawn('ffmpeg', ['-v', 'error', '-ss', s0, '-to', s1, '-i', video, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });

const profiles = [];
let buf = Buffer.alloc(0);
ff.stdout.on('data', (d) => {
  buf = buf.length ? Buffer.concat([buf, d]) : d;
  while (buf.length >= size) {
    const f = buf.subarray(0, size), p = new Float64Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) p[axis === 'x' ? x : y] += f[y * W + x];
    for (let i = 0; i < N; i++) p[i] /= axis === 'x' ? H : W;
    profiles.push(p);
    buf = buf.subarray(size);
  }
});

function shift(a, b) {
  // b(i + s) ~ a(i): positive s means content moved towards larger coordinates
  let best = Infinity, bs = 0;
  for (let s = -M; s <= M; s++) {
    let e = 0, c = 0;
    for (let i = Math.max(0, -s); i < Math.min(N, N - s); i++) { e += Math.abs(a[i] - b[i + s]); c++; }
    e = e / c + Math.abs(s) * 1e-4; // tiny bias towards no motion on flat frames
    if (e < best) { best = e; bs = s; }
  }
  return bs * K;
}

const EASINGS = {
  linear: (t) => t,
  easeInQuad: (t) => t * t,
  easeInCubic: (t) => t ** 3,
  easeInQuart: (t) => t ** 4,
  easeInExpo: (t) => (t === 0 ? 0 : 2 ** (10 * t - 10)),
  easeOutQuad: (t) => 1 - (1 - t) ** 2,
  easeOutCubic: (t) => 1 - (1 - t) ** 3,
  easeOutQuart: (t) => 1 - (1 - t) ** 4,
  easeOutExpo: (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)),
  easeInOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  easeInOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  easeInOutCubic: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  easeInOutQuart: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2),
  easeInOutExpo: (t) => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
};

ff.on('close', () => {
  const v = [0];
  for (let i = 1; i < profiles.length; i++) v.push(shift(profiles[i - 1], profiles[i]));
  // trim leading and trailing still frames
  let a = v.findIndex((x) => x !== 0), b = v.length - 1;
  while (b > 0 && v[b] === 0) b--;
  if (a < 0) { console.log('no motion found on this axis'); return; }
  a = Math.max(0, a - 1);
  const pos = [0];
  for (let i = a + 1; i <= b; i++) pos.push(pos[pos.length - 1] + v[i]);
  const total = pos[pos.length - 1], n = pos.length - 1;
  console.log(`velocity px/frame: ${v.join(' ')}`);
  console.log(`move: starts ${(Number(s0) + a / 30).toFixed(2)}s, lasts ${n} frames (${(n / 30).toFixed(2)}s), travel ${total}px, peak ${Math.max(...v.map(Math.abs))}px/frame (${Math.max(...v.map(Math.abs)) * 30}px/s)`);
  const peakAt = v.slice(a, b + 1).map(Math.abs).indexOf(Math.max(...v.slice(a, b + 1).map(Math.abs))) / n;
  console.log(`peak velocity at ${(peakAt * 100).toFixed(0)}% of the move`);
  console.log('progress at 10% steps: ' + Array.from({ length: 11 }, (_, i) => (pos[Math.round((i / 10) * n)] / total).toFixed(2)).join(' '));
  const fit = Object.entries(EASINGS).map(([name, f]) => {
    let e = 0;
    for (let i = 0; i <= n; i++) e += (pos[i] / total - f(i / n)) ** 2;
    return [name, Math.sqrt(e / (n + 1))];
  }).sort((p, q) => p[1] - q[1]);
  console.log('best easing fits (rms error): ' + fit.slice(0, 4).map(([k, e]) => `${k} ${e.toFixed(3)}`).join(', '));
});
