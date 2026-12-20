// Lists note attacks and a fine loudness curve for part of a track, so picture can land on them.
//   node tools/hits.mjs track.mp3 <from> <to> [min strength 0..1]
import { pcm } from './track-scan.mjs';

const SR = 22050, HOP = 110, [file, a, b, min = '0.35'] = process.argv.slice(2), from = Number(a), to = Number(b);
const x = pcm(file).subarray(Math.floor(from * SR), Math.floor(to * SR)), n = Math.floor(x.length / HOP);
const fft = (re, im) => { // radix 2, in place
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) { let k = N >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let L = 2; L <= N; L <<= 1) for (let i = 0; i < N; i += L) for (let k = 0; k < L / 2; k++) {
    const t = -2 * Math.PI * k / L, c = Math.cos(t), s = Math.sin(t), p = i + k, q = p + L / 2, r = re[q] * c - im[q] * s, m = re[q] * s + im[q] * c;
    re[q] = re[p] - r; im[q] = im[p] - m; re[p] += r; im[p] += m;
  }
};
const N = 512, flux = new Float32Array(n), rms = new Float32Array(n);
let prev = null;
for (let i = 0; i < n; i++) {
  const re = new Float64Array(N), im = new Float64Array(N);
  let e = 0;
  for (let j = 0; j < N; j++) { const v = x[i * HOP + j - N / 2] || 0; re[j] = v * (0.5 - 0.5 * Math.cos(2 * Math.PI * j / N)); e += v * v; }
  rms[i] = 20 * Math.log10(Math.sqrt(e / N) + 1e-5);
  fft(re, im);
  const mag = Array.from({ length: N / 2 }, (_, k) => Math.log1p(30 * Math.hypot(re[k], im[k])));
  if (prev) for (let k = 1; k < N / 2; k++) flux[i] += Math.max(0, mag[k] - prev[k]);
  prev = mag;
}
const fps = SR / HOP, top = [...flux].sort((p, q) => q - p)[Math.floor(n * 0.004)];
const hits = [];
for (let i = 8; i < n - 8; i++) {
  let peak = true; for (let j = -8; j <= 8; j++) if (flux[i + j] > flux[i]) peak = false;
  if (peak && flux[i] / top >= Number(min)) hits.push([from + i / fps, flux[i] / top]);
}
console.log('loudness dB per 0.1 s from', from);
for (let t = 0; t < to - from; t += 2) console.log((from + t).toFixed(1).padStart(6), Array.from({ length: 20 }, (_, k) => { const i0 = Math.round((t + k * 0.1) * fps), s = rms.slice(i0, i0 + Math.round(0.1 * fps)); return s.length ? Math.round(s.reduce((p, v) => p + v, 0) / s.length) : ''; }).join(' '));
console.log('attacks', hits.map(([t, v]) => `${t.toFixed(2)}${v > 0.75 ? '!' : ''}`).join(' '));
const d = hits.slice(1).map((h, i) => h[0] - hits[i][0]).filter((v) => v < 0.6).sort((p, q) => p - q);
console.log('median gap', d[d.length >> 1]?.toFixed(3));
