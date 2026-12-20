#!/usr/bin/env node
// Sound design without the voiceover. A voice is mixed in the centre, so left minus right drops it and keeps the wide
// parts: pads, whooshes, shimmers. Lists every event with its attack, decay, brightness path and place in the stereo field.
//   node tools/sound-events.mjs <video-or-wav> [--json out.json]
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const [file, flag, out] = process.argv.slice(2), SR = 48000, N = 2048, HOP = 480; // 10 ms steps
const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
if (r.status) throw new Error(String(r.stderr));
const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2), n = x.length >> 1;
const L = new Float32Array(n), R = new Float32Array(n), S = new Float32Array(n), M = new Float32Array(n);
for (let i = 0; i < n; i++) { L[i] = x[2 * i]; R[i] = x[2 * i + 1]; S[i] = (L[i] - R[i]) / 2; M[i] = (L[i] + R[i]) / 2; }
const fft = (re, im) => {
  const K = re.length;
  for (let i = 1, j = 0; i < K; i++) { let k = K >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= K; l <<= 1) { const w = -2 * Math.PI / l; for (let k = 0; k < l / 2; k++) { const c = Math.cos(w * k), s = Math.sin(w * k); for (let p = k; p < K; p += l) { const q = p + l / 2, a = re[q] * c - im[q] * s, b = re[q] * s + im[q] * c; re[q] = re[p] - a; im[q] = im[p] - b; re[p] += a; im[p] += b; } } }
};
const win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
const spec = (sig, at, K = N) => { const re = new Float64Array(K), im = new Float64Array(K); for (let i = 0; i < K; i++) re[i] = (sig[at + i - K / 2] || 0) * (K === N ? win[i] : 0.5 - 0.5 * Math.cos(2 * Math.PI * i / K)); fft(re, im); return Float64Array.from({ length: K / 2 }, (_, k) => (re[k] ** 2 + im[k] ** 2) / (K * K / 16)); };
const F = Math.floor(n / HOP), bin = (f) => Math.round(f * N / SR), dB = (p) => 10 * Math.log10(p + 1e-12), band = (m, a, b) => { let s = 0; for (let k = bin(a); k < bin(b); k++) s += m[k]; return s; };
const E = { sub: [], low: [], mid: [], air: [], mono: [], cen: [], pan: [] };
for (let f = 0; f < F; f++) {
  const s = spec(S, f * HOP), m = spec(M, f * HOP), a = band(s, 2500, 15000);
  E.sub.push(dB(band(m, 25, 90))); E.low.push(dB(band(s, 150, 700))); E.mid.push(dB(band(s, 700, 2500))); E.air.push(dB(a)); E.mono.push(dB(band(m, 200, 4000)));
  let c = 0; for (let k = bin(300); k < bin(15000); k++) c += s[k] * k * SR / N; E.cen.push(c / (band(s, 300, 15000) + 1e-12));
  const l = band(spec(L, f * HOP), 5000, 14000), q = band(spec(R, f * HOP), 5000, 14000); E.pan.push((q - l) / (q + l + 1e-12));
}
const sm = (a, w) => a.map((_, i) => { let s = 0, c = 0; for (let k = -w; k <= w; k++) if (a[i + k] !== undefined) { s += a[i + k]; c++; } return s / c; });
const air = sm(E.air, 3), floor = [...air].sort((a, b) => a - b)[Math.floor(F * 0.35)], ev = [];
for (let i = 5; i < F - 5; i++) {
  if (air[i] < floor + 12) continue;
  let top = true; for (let k = -15; k <= 15; k++) if ((air[i + k] ?? -200) > air[i] || ((air[i + k] ?? -200) === air[i] && k < 0)) top = false;
  if (!top) continue;
  let a = i, b = i; while (a > 0 && air[a] > air[i] - 15) a--; while (b < F - 1 && air[b] > air[i] - 15) b++;
  const at = (k) => Math.round(E.cen[Math.max(0, Math.min(F - 1, k))]), p = (u, v) => { const w = E.pan.slice(u, v); return w.reduce((s, z) => s + z, 0) / Math.max(1, w.length); };
  ev.push({ t: i / 100, level: +air[i].toFixed(0), rise: (i - a) / 100, fall: (b - i) / 100, hz: [at(a), at(Math.round((a + i) / 2)), at(i), at(Math.round((b + i) / 2)), at(b)], pan: [+p(a, i).toFixed(2), +p(i, b).toFixed(2)] });
}
console.log(`quiet floor of the bright wide band ${floor.toFixed(0)} dB, ${ev.length} events`);
console.log('time   level  rise  fall  brightness Hz (start, half, peak, half, end)   pan before/after peak');
for (const e of ev) console.log(`${e.t.toFixed(2).padStart(5)}  ${String(e.level).padStart(4)}  ${e.rise.toFixed(2)}  ${e.fall.toFixed(2)}  ${e.hz.map((h) => String(h).padStart(5)).join(' ')}   ${e.pan.map((p) => (p > 0 ? '+' : '') + p).join(' ')}`);
// pad: strongest steady notes per 2 s, and its level with and without the voice
const note = (f) => { const m = Math.round(69 + 12 * Math.log2(f / 440)); return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); };
console.log('\npad notes (wide channel)');
for (let t = 1; t < n / SR - 1; t += 2) { const K = 32768, p = spec(S, Math.round(t * SR), K), pk = []; for (let k = Math.ceil(60 * K / SR); k < 1300 * K / SR; k++) if (p[k] > p[k - 1] && p[k] > p[k + 1] && p[k] > p[k - 2] && p[k] > p[k + 2]) pk.push([p[k], k * SR / K]); pk.sort((a, b) => b[0] - a[0]); const seen = []; for (const [v, f] of pk) { const q = note(f); if (!seen.some((z) => z[0] === q)) seen.push([q, dB(v)]); if (seen.length === 8) break; } console.log(t.toFixed(0).padStart(3), seen.map(([q, v]) => `${q}(${v.toFixed(0)})`).join(' ')); }
console.log('\nlevels per second: sub (centre 25-90 Hz) | pad (wide 150-700) | voice band (centre 200-4k)');
for (let s = 0; s < F / 100; s++) { const m = (a) => { const w = a.slice(s * 100, s * 100 + 100); return (w.reduce((p, q) => p + q, 0) / w.length).toFixed(0); }; process.stdout.write(`${s}:${m(E.sub)}|${m(E.low)}|${m(E.mono)}  `); }
console.log();
if (flag === '--json') writeFileSync(out, JSON.stringify({ step: 0.01, ...E, events: ev }));
