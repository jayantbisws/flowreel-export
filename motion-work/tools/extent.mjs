#!/usr/bin/env node
// Measures how one object grows, shrinks or travels, and fits a cubic-bezier easing to it.
//   node tools/extent.mjs <video> <x|y> <line> <from_s> <to_s> <rule> [size|start|end|mid]
// Reads one full-size pixel line per frame (a row at y=line for x, a column at x=line for y) and finds the longest run of
// pixels that obey the rule. Rules: white, dark, colour, lit (brighter than 40), not:#rrggbb:tolerance
import { spawnSync } from 'node:child_process';
const [file, axis, line, a, b, rule, what = 'size'] = process.argv.slice(2);
const crop = axis === 'x' ? `crop=1080:2:0:${line & ~1}` : `crop=2:1920:${line & ~1}:0`, n = axis === 'x' ? 1080 : 1920;
const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', a, '-to', b, '-i', file, '-vf', `${crop},format=rgb24`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 28 }), d = r.stdout, B = 1080 * 2 * 3, SZ = axis === 'x' ? B : 2 * 1920 * 3;
const hex = /^not:#(..)(..)(..):(\d+)$/.exec(rule), ref = hex && hex.slice(1, 4).map((h) => parseInt(h, 16));
const test = { white: (p) => Math.min(...p) > 250, pale: (p) => Math.min(...p) > 190, dark: (p) => Math.max(...p) < 60, colour: (p) => Math.max(...p) - Math.min(...p) > 40, lit: (p) => Math.max(...p) > 40 }[rule] || ((p) => Math.hypot(p[0] - ref[0], p[1] - ref[1], p[2] - ref[2]) > Number(hex[4]));
const v = [];
for (let f = 0; (f + 1) * SZ <= d.length; f++) {
  let best = [0, 0], s = -1, gap = 0;
  for (let i = 0; i <= n; i++) { const o = f * SZ + (axis === 'x' ? i * 3 : i * 6), ok = i < n && test([d[o], d[o + 1], d[o + 2]]); if (ok) { if (s < 0) s = i; gap = 0; } else if (s >= 0 && ++gap > (i < n ? 3 : 0)) { if (i - gap - s > best[1] - best[0]) best = [s, i - gap]; s = -1; } }
  if (what.startsWith('span')) { let lo = n, hi = 0; for (let i = 0; i < n; i++) { const o = f * SZ + (axis === 'x' ? i * 3 : i * 6); if (test([d[o], d[o + 1], d[o + 2]])) { lo = Math.min(lo, i); hi = i + 1; } } best = [lo, Math.max(lo, hi)]; } // first to last, whatever is written inside
  v.push(what === 'size' || what === 'span' ? best[1] - best[0] : what === 'start' || what === 'spanstart' ? best[0] : what === 'end' ? best[1] : (best[0] + best[1]) / 2);
}
console.log(v.map((z) => Math.round(z)).join(' '));
const p0 = v[0], p1 = v.at(-1), q = v.map((z) => (z - p0) / (p1 - p0 || 1)), K = q.length - 1, step = v.slice(1).map((z, i) => z - v[i]), pk = step.reduce((m, z, i) => (Math.abs(z) > Math.abs(step[m]) ? i : m), 0);
const over = Math.max(...q) - 1;
console.log(`${(Number(b) - Number(a)).toFixed(2)} s, ${K} frames, ${Math.round(p0)} to ${Math.round(p1)} px; fastest ${Math.abs(step[pk]).toFixed(0)} px/frame at ${Math.round(100 * (pk + 0.5) / K)}% of the move; overshoot ${(over * 100).toFixed(1)}%`);
const bez = (x1, y1, x2, y2, x) => { let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const t = (lo + hi) / 2, X = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3; if (X < x) lo = t; else hi = t; } const t = (lo + hi) / 2; return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3; };
let best = [9]; const R = (s, e, k) => Array.from({ length: Math.round((e - s) / k) + 1 }, (_, i) => s + i * k), err = (c) => { let e = 0; for (let i = 0; i <= K; i++) e += (bez(...c, i / K) - q[i]) ** 2; return Math.sqrt(e / (K + 1)); };
for (const x1 of R(0, 1, 0.2)) for (const y1 of R(0, 1, 0.2)) for (const x2 of R(0, 1, 0.2)) for (const y2 of R(0, 1, 0.2)) { const e = err([x1, y1, x2, y2]); if (e < best[0]) best = [e, x1, y1, x2, y2]; }
for (const k of [0.1, 0.05, 0.025]) { let go = true; while (go) { go = false; for (let i = 1; i < 5; i++) for (const s of [-k, k]) { const c = best.slice(1); c[i - 1] = Math.max(0, Math.min(1, c[i - 1] + s)); const e = err(c); if (e < best[0] - 1e-6) { best = [e, ...c]; go = true; } } } }
console.log(`cubic-bezier(${best.slice(1).map((z) => z.toFixed(2)).join(', ')})  fit error ${(best[0] * 100).toFixed(1)}%`);
