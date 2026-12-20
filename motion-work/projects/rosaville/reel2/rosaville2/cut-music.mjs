// Cuts the violin edit to the film: phrase 1, silence under WHY?, phrase 2, breath during the dive, finale, last chord on the logo.
import { readFileSync, writeFileSync } from 'node:fs';
const SR = 48000, b = readFileSync('../../reel/rosaville/assets/summer-presto-edit.wav'); let p = 12, d, n; while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4); n = b.readUInt32LE(p + 4) / 4; d = p + 8;
const src = [0, 1].map((c) => Float32Array.from({ length: n }, (_, i) => b.readInt16LE(d + i * 4 + c * 2) / 32768)), mono = src[0].map((v, i) => (v + src[1][i]) / 2);
const CRASH = 13.03, AT = 10.10, CHORD = 26.14, GOAL = 19.29, END = 21.6, want = (CHORD - CRASH) - (GOAL - AT); // seconds to lose inside the finale
// spectrum around a moment, 60 log bands: two moments with the same spectrum can be joined without a bump
const BANDS = Array.from({ length: 60 }, (_, i) => 180 * 2 ** (i / 12)), spec = (t, len = 0.11) => { const N = Math.round(len * SR), o = Math.round(t * SR); return BANDS.map((f) => { let re = 0, im = 0; for (let i = 0; i < N; i += 2) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N), v = mono[o + i] * w, a = 2 * Math.PI * f * i / SR; re += v * Math.cos(a); im += v * Math.sin(a); } return Math.sqrt(Math.hypot(re, im)); }); };
const cos = (a, c) => { let x = 0, y = 0, z = 0; a.forEach((v, i) => { x += v * c[i]; y += v * v; z += c[i] * c[i]; }); return x / Math.sqrt(y * z); };
const S = 0.1087, grid = []; for (let t = CRASH; t < CHORD; t += S / 2) grid.push(t); const cache = new Map(), sp = (t) => { const k = t.toFixed(3); if (!cache.has(k)) cache.set(k, spec(t)); return cache.get(k); };
let best = { v: -1 }; for (const t of grid) for (let k = -3; k <= 3; k++) { const u = t + want + k * 0.01; if (t < 14.5 || u > 24.6) continue; const v = (cos(sp(t - S), sp(u - S)) + cos(sp(t), sp(u)) + cos(sp(t + S), sp(u + S))) / 3 - Math.abs(k) * 0.002; if (v > best.v) best = { v, t, u }; }
console.log('join', best, 'chord lands at', (AT + (CHORD - CRASH) - (best.u - best.t)).toFixed(3));
const N = Math.round(END * SR), out = [new Float32Array(N), new Float32Array(N)], sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const lay = (from, to, at, fin, fout) => { for (let i = 0; i < (to - from) * SR; i++) { const o = Math.round(at * SR) + i, s = Math.round(from * SR) + i, t = i / SR, g = Math.sin(Math.PI / 2 * Math.min(1, fin ? t / fin : 1)) * (fout ? Math.sqrt(sm((to - from - t) / fout)) : 1); if (o >= 0 && o < N && s < n) for (const c of [0, 1]) out[c][o] += src[c][s] * g; } };
const X = 0.03; lay(0, 9.95, 0, 0, 0.5); lay(CRASH, best.t + X, AT, 0.004, X); lay(best.u, Math.min(n / SR, best.u + END), AT + best.t - CRASH, X, 0);
// after the crash the finale drops by 5 dB, then climbs back into the last chord
const env = (t) => 10 ** ((t < AT + 0.5 ? 0 : t < AT + 1.3 ? -5 * sm((t - AT - 0.5) / 0.8) : t < GOAL - 0.1 ? -5 * (1 - sm((t - AT - 1.3) / (GOAL - 0.1 - AT - 1.3))) : 0) / 20);
for (let i = 0; i < N; i++) for (const c of [0, 1]) out[c][i] *= env(i / SR);
const buf = Buffer.alloc(44 + N * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (const c of [0, 1]) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[c][i])) * 32767), 44 + i * 4 + c * 2); writeFileSync('assets/summer-presto-21s.wav', buf);
