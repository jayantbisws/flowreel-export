// Last checks on the second reference: hidden cuts, colour fringes, blur on fast frames, chord loop, sound against picture.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const D = '/home/jb/motion-work/analysis/ref2/', V = '/home/jb/motion-work/dl/ref2/ref2.mp4';
const ff = (...a) => spawnSync('ffmpeg', ['-v', 'error', ...a], { maxBuffer: 1 << 30 }).stdout;
const g = ff('-i', V, '-vf', 'scale=90:160,format=gray', '-f', 'rawvideo', '-'), S = 14400, N = g.length / S, e = [0];
for (let i = 1; i < N; i++) { let s = 0; for (let k = 0; k < S; k++) s += Math.abs(g[i * S + k] - g[(i - 1) * S + k]); e.push(s / S); }
console.log('one-frame jumps: change at least 3x the frames around it and above 0.8');
for (let i = 3; i < N - 3; i++) { const around = Math.max(e[i - 2], e[i - 1], e[i + 1], e[i + 2]); if (e[i] > 0.8 && e[i] > 3 * around) console.log(`  ${(i / 30).toFixed(2)} s  ${e[i].toFixed(1)} against ${around.toFixed(1)}`); }
const row = (t, y, x, w) => { const d = ff('-ss', String(t), '-i', V, '-frames:v', '1', '-vf', `crop=${w}:2:${x}:${y},format=rgb24`, '-f', 'rawvideo', '-'); return Array.from({ length: w }, (_, i) => [d[i * 3], d[i * 3 + 1], d[i * 3 + 2]]); };
// where each colour crosses half way between its two ends, in pixels
const cross = (p, c) => { const a = p[0][c], b = p.at(-1)[c], m = (a + b) / 2; for (let i = 1; i < p.length; i++) if ((p[i - 1][c] - m) * (p[i][c] - m) <= 0 && p[i][c] !== p[i - 1][c]) return i - 1 + (m - p[i - 1][c]) / (p[i][c] - p[i - 1][c]); return NaN; };
console.log('\nedges of the black icon at 26.9 s, crossing point of red, green, blue');
const full = row(26.9, 960, 0, 1080), dark = full.map((p) => Math.max(...p) < 40);
for (let i = 12; i < 1066; i++) if (dark[i] !== dark[i - 1]) { const w = full.slice(i - 10, i + 10); if (Math.abs(w[0][1] - w.at(-1)[1]) > 150) console.log(`  x ${i}: ${[0, 1, 2].map((c) => (i - 10 + cross(w, c)).toFixed(2)).join('  ')}`); }
console.log('\ntext sharpness while the camera falls (largest step between neighbouring pixels in a column; sharp type is above 100)');
for (const t of [18.3, 18.6, 18.7, 18.8]) { const d = ff('-ss', String(t), '-i', V, '-frames:v', '1', '-vf', 'crop=700:1400:190:200,format=gray', '-f', 'rawvideo', '-'), v = []; for (let x = 0; x < 700; x++) for (let y = 1; y < 1400; y++) v.push(Math.abs(d[y * 700 + x] - d[(y - 1) * 700 + x])); v.sort((a, b) => b - a); console.log(`  ${t} s  ${v[200]}`); }
// bass note per second, from the centre and the wide channel together
const a = ff('-i', D + 'full.wav', '-ac', '1', '-ar', '2000', '-f', 'f32le', '-'), x = new Float32Array(a.buffer, a.byteOffset, a.length >> 2), K = 4000;
const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], power = (i0, f) => { let p = 0, q = 0; for (let i = 0; i < K; i++) { const z = (x[i0 + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / K)); p += z * Math.cos(2 * Math.PI * f * i / 2000); q += z * Math.sin(2 * Math.PI * f * i / 2000); } return p * p + q * q; };
const line = [];
for (let t = 0; t < 58; t++) { const r = []; for (let m = 26; m < 50; m++) r.push([power(t * 2000, 440 * 2 ** ((m - 69) / 12)), m]); r.sort((p, q) => q[0] - p[0]); line.push(`${t}:${r.slice(0, 2).map(([, m]) => names[m % 12] + (Math.floor(m / 12) - 1)).join('/')}`); }
console.log('\ntwo strongest notes below 150 Hz, window of 2 s: ' + line.join(' '));
const s = JSON.parse(readFileSync(D + 'sound.json')), air = s.air, at = (z, t) => { const i = Math.max(0, Math.min(z.length - 1, t)); return z[Math.floor(i)]; };
const E = e.map((v) => Math.log(v + 0.05)), corr = (lag) => { const p = [], q = []; for (let f = 20; f < 1690; f++) { p.push(E[f]); q.push(at(air, (f / 30 + lag) * 100)); } const m = (z) => z.reduce((u, v) => u + v, 0) / z.length, P = m(p), Q = m(q); let n = 0, u = 0, v = 0; p.forEach((z, i) => { n += (z - P) * (q[i] - Q); u += (z - P) ** 2; v += (q[i] - Q) ** 2; }); return n / Math.sqrt(u * v); };
const c = []; for (let l = -0.6; l <= 0.601; l += 0.05) c.push([l, corr(l)]);
console.log('\nbright wide sound against picture change, by delay of the sound: ' + c.map(([l, v]) => `${(l * 1000).toFixed(0)}:${v.toFixed(2)}`).join(' '));
