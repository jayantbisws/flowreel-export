// Lines up sound with picture, and isolates effects the voice cannot reach (above 16.5 kHz).
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const D = '/home/jb/motion-work/analysis/ref2/', s = JSON.parse(readFileSync(D + 'sound.json')), { e } = JSON.parse(readFileSync(D + 'energy.json'));
const V = e.map((_, i) => (e[i - 1] + 2 * e[i] + e[i + 1]) / 4 || e[i]);
console.log('strong whooshes against the fastest picture moment within 0.5 s');
const off = [];
for (const w of s.events.filter((x) => x.level >= -36)) { let b = -1; for (let f = Math.max(0, Math.round((w.t - 0.5) * 30)); f < Math.min(V.length, (w.t + 0.5) * 30); f++) if (b < 0 || V[f] > V[b]) b = f; const d = w.t - b / 30; if (V[b] > 1) off.push(d); console.log(`  sound ${w.t.toFixed(2)}  picture ${(b / 30).toFixed(2)} (energy ${V[b].toFixed(1)})  offset ${(d * 1000).toFixed(0)} ms`); }
off.sort((a, b) => a - b); console.log(`  median offset ${(off[off.length >> 1] * 1000).toFixed(0)} ms over ${off.length}; middle half ${(off[off.length >> 2] * 1000).toFixed(0)} to ${(off[(3 * off.length) >> 2] * 1000).toFixed(0)} ms`);
const hf = (f, w) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-i', D + 'full.wav', '-af', f, '-ac', '1', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }); const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2), n = Math.floor(x.length / w), o = []; for (let i = 0; i < n; i++) { let p = 0; for (let j = 0; j < w; j++) p += x[i * w + j] ** 2; o.push(10 * Math.log10(p / w + 1e-12)); } return o; };
const peaks = (o, dt, over, gap) => { const f = [...o].sort((a, b) => a - b)[o.length >> 1], k = []; for (let i = 2; i < o.length - 2; i++) if (o[i] > f + over && o[i] >= o[i - 1] && o[i] > o[i + 1] && o[i] - Math.min(o[i - 1], o[i - 2]) > 5 && (!k.length || (i - k.at(-1)[0]) * dt > gap)) k.push([i, o[i]]); return k.map(([i, v]) => [i * dt, v]); };
const a = peaks(hf('highpass=f=16500:p=2,highpass=f=16500:p=2,highpass=f=16500:p=2', 240), 0.005, 10, 0.03);
console.log(`\nclicks above 16.5 kHz: ${a.length}\n ` + a.map(([t, v]) => `${t.toFixed(2)}(${v.toFixed(0)})`).join(' '));
const g = peaks(hf('pan=mono|c0=0.5*c0-0.5*c1,highpass=f=1200:p=2,lowpass=f=2600:p=2', 240), 0.005, 12, 0.03);
console.log(`\nwide ticks 1.2 to 2.6 kHz: ${g.length}\n ` + g.map(([t, v]) => `${t.toFixed(2)}(${v.toFixed(0)})`).join(' '));
const sub = hf('lowpass=f=70:p=2,lowpass=f=70:p=2', 2400); const hits = []; for (let i = 3; i < sub.length - 2; i++) if (sub[i] - sub[i - 2] > 6 && sub[i] > -24 && sub[i] >= sub[i + 1]) hits.push(`${(i * 0.05).toFixed(2)}(${sub[i].toFixed(0)})`);
console.log('\nsub hits ' + hits.join(' '));
const c = (p, q) => { const m = (z) => z.reduce((x, y) => x + y, 0) / z.length, P = m(p), Q = m(q); let n = 0, x = 0, y = 0; p.forEach((v, i) => { n += (v - P) * (q[i] - Q); x += (v - P) ** 2; y += (q[i] - Q) ** 2; }); return n / Math.sqrt(x * y); };
const avg = (z) => Array.from({ length: Math.floor(z.length / 20) }, (_, i) => z.slice(i * 20, i * 20 + 20).reduce((p, q) => p + q, 0) / 20); const u = avg(s.low.slice(100, 5500)), w = avg(s.mono.slice(100, 5500));
console.log(`\npad level against voice level: correlation ${c(u, w).toFixed(2)} (a ducked pad would be clearly negative); pad spread ${Math.min(...u).toFixed(0)} to ${Math.max(...u).toFixed(0)} dB`);
const G = spawnSync('ffmpeg', ['-v', 'error', '-ss', '28.2', '-t', '2.2', '-i', D + 'full.wav', '-af', 'pan=mono|c0=0.5*c0+0.5*c1,lowpass=f=420', '-ar', '4000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }).stdout, x = new Float32Array(G.buffer, G.byteOffset, G.length >> 2), line = [];
for (let t = 0.1; t < 2.1; t += 0.1) { const i0 = Math.round(t * 4000) - 200; let b = [0, 0]; for (let f = 60; f < 400; f += 4) { let p = 0, q = 0; for (let i = 0; i < 400; i++) { const h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / 400), z = (x[i0 + i] || 0) * h; p += z * Math.cos(2 * Math.PI * f * i / 4000); q += z * Math.sin(2 * Math.PI * f * i / 4000); } const r = p * p + q * q; if (r > b[0]) b = [r, f]; } line.push(`${(28.2 + t).toFixed(1)}:${b[1]}Hz`); }
console.log('\nstrongest low tone, 28.3 to 30.2 s: ' + line.join(' '));
