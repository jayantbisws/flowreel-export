// loudness and key (major or minor) every few seconds: where a piece builds, stops and opens
//   node timeline.mjs track [step] [from] [to]
import { spawnSync } from 'node:child_process';
const [f, stepS = '2', a = '0', b = '9999'] = process.argv.slice(2), SR = 11025, r0 = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }), x = new Float32Array(r0.stdout.buffer, r0.stdout.byteOffset, r0.stdout.length >> 2);
const step = Number(stepS), KM = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], Km = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], N = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const corr = (p, q) => { const m = (v) => v.reduce((s, c) => s + c, 0) / 12, P = m(p), Q = m(q); let n = 0, d = 0, e = 0; for (let i = 0; i < 12; i++) { n += (p[i] - P) * (q[i] - Q); d += (p[i] - P) ** 2; e += (q[i] - Q) ** 2; } return n / Math.sqrt(d * e || 1); };
const out = [];
for (let t = Number(a); t < Math.min(Number(b), x.length / SR - step); t += step) {
  const i0 = Math.floor(t * SR), n = Math.floor(step * SR), w = Math.floor(SR * 0.05); let e = 0, mn = 1e9;
  for (let k = 0; k + w <= n; k += w) { let q = 0; for (let j = 0; j < w; j++) q += x[i0 + k + j] ** 2; e += q; mn = Math.min(mn, q / w); }
  const ch = new Float64Array(12), span = Math.min(Math.floor(SR * Math.max(step, 2)), x.length - i0);
  for (let m = 45; m < 88; m++) { const c = 2 * Math.cos(2 * Math.PI * 440 * 2 ** ((m - 69) / 12) / SR); let s1 = 0, s2 = 0; for (let j = 0; j < span; j++) { const s0 = x[i0 + j] * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / span)) + c * s1 - s2; s2 = s1; s1 = s0; } ch[m % 12] += Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - c * s1 * s2)); }
  let best = [-2, '']; for (let r = 0; r < 12; r++) { const rot = Array.from({ length: 12 }, (_, i) => ch[(i + r) % 12]); for (const [P, s] of [[KM, ' major'], [Km, ' minor']]) { const v = corr(rot, P); if (v > best[0]) best = [v, N[r] + s]; } }
  const db = 10 * Math.log10(e / n + 1e-9); out.push(`${t.toFixed(1).padStart(6)} ${db.toFixed(0).padStart(4)} dB  quietest ${(10 * Math.log10(mn + 1e-9)).toFixed(0).padStart(4)}  ${best[1].padEnd(9)} ${'#'.repeat(Math.max(0, Math.round((db + 50) / 1.2)))}`);
}
console.log(out.join('\n'));
