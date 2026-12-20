// Measures music tracks for picking and cutting: tempo, beat strength, loudness curve, where the drops are.
//   node tools/track-scan.mjs a.mp3 b.mp3 ...        one summary per track
//   node tools/track-scan.mjs --grid a.mp3           beat and bar times as JSON
import { spawnSync } from 'node:child_process';
import { basename } from 'node:path';

const SR = 22050, HOP = 256;
export function pcm(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
  if (r.status) throw new Error(r.stderr.toString());
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
}
// one-pole filters split the signal in three bands; the onset curve is the summed rise of their log energy
export function bands(x) {
  const n = Math.floor(x.length / HOP), low = new Float32Array(n), mid = new Float32Array(n), high = new Float32Array(n);
  const k = (f) => 1 - Math.exp(-2 * Math.PI * f / SR), a1 = k(130), a2 = k(2500);
  let l1 = 0, l2 = 0, m1 = 0, m2 = 0;
  for (let i = 0; i < n; i++) {
    let L = 0, M = 0, H = 0;
    for (let j = 0; j < HOP; j++) {
      const v = x[i * HOP + j];
      l1 += a1 * (v - l1); l2 += a1 * (l1 - l2); m1 += a2 * (v - m1); m2 += a2 * (m1 - m2);
      L += l2 * l2; M += (m2 - l2) ** 2; H += (v - m2) ** 2;
    }
    low[i] = L / HOP; mid[i] = M / HOP; high[i] = H / HOP;
  }
  return { low, mid, high, n };
}
export function onsets({ low, mid, high, n }) {
  const o = new Float32Array(n), db = (v) => Math.log10(v + 1e-7);
  for (let i = 2; i < n; i++) for (const [b, w] of [[low, 1.2], [mid, 0.7], [high, 0.8]]) o[i] += w * Math.max(0, db(b[i]) - db(b[i - 2]));
  return o;
}
export function tempo(o) {
  const fps = SR / HOP, n = o.length;
  let mean = 0; for (const v of o) mean += v / n;
  const at = (lag) => { let s = 0, i0 = Math.floor(lag), f = lag - i0; for (let i = 0; i + i0 + 1 < n; i++) s += (o[i] - mean) * ((o[i + i0] - mean) * (1 - f) + (o[i + i0 + 1] - mean) * f); return s / (n - i0); };
  const z = at(0);
  let best = [0, 0];
  for (let bpm = 70; bpm <= 180; bpm += 0.25) {
    const lag = 60 / bpm * fps, v = (at(lag) + 0.5 * at(lag * 2) + 0.5 * at(lag * 4)) / z * Math.exp(-0.5 * (Math.log2(bpm / 118) / 0.7) ** 2);
    if (v > best[1]) best = [bpm, v];
  }
  for (let bpm = best[0] - 0.4; bpm <= best[0] + 0.4; bpm += 0.02) { // long lags pin the tempo down
    const lag = 60 / bpm * fps, v = (at(lag * 16) + at(lag * 32)) / z;
    if (!best[2] || v > best[2]) { best[2] = v; best[3] = bpm; }
  }
  const p = 60 / best[3] * fps;
  let phase = [0, -1];
  for (let s = 0; s < p; s += 0.25) { let v = 0, c = 0; for (let i = s; i < n - 1; i += p, c++) v += o[Math.round(i)]; if (v / c > phase[1]) phase = [s, v / c]; }
  return { bpm: best[3], pulse: best[1], first: phase[0] / fps, contrast: phase[1] / mean };
}

if (process.argv[1] && basename(process.argv[1]) === 'track-scan.mjs') {
  const grid = process.argv.includes('--grid');
  for (const f of process.argv.slice(2).filter((a) => !a.startsWith('--'))) {
    const x = pcm(f), b = bands(x), o = onsets(b), T = tempo(o), bar = 240 / T.bpm, fps = SR / HOP;
    const bars = [];
    for (let t = T.first; t + bar < x.length / SR; t += bar) {
      const i0 = Math.round(t * fps), i1 = Math.round((t + bar) * fps);
      const s = (a) => { let v = 0; for (let i = i0; i < i1; i++) v += a[i]; return 10 * Math.log10(v / (i1 - i0) + 1e-9); };
      bars.push({ t: +t.toFixed(3), low: +s(b.low).toFixed(1), mid: +s(b.mid).toFixed(1), high: +s(b.high).toFixed(1) });
    }
    if (grid) { console.log(JSON.stringify({ file: basename(f), bpm: +T.bpm.toFixed(2), first: +T.first.toFixed(3), bars }, null, 0)); continue; }
    const jump = bars.map((v, i) => i < 2 ? 0 : (v.low + v.mid + v.high) / 3 - (bars[i - 1].low + bars[i - 1].mid + bars[i - 1].high + bars[i - 2].low + bars[i - 2].mid + bars[i - 2].high) / 6);
    const drops = jump.map((v, i) => [v, bars[i].t]).sort((a, c) => c[0] - a[0]).slice(0, 3).map(([v, t]) => `${t.toFixed(1)}s +${v.toFixed(0)}dB`);
    const lv = bars.map((v) => ' .:-=+*#%@'[Math.max(0, Math.min(9, Math.round((v.low + 45) / 4)))]).join('');
    const hv = bars.map((v) => ' .:-=+*#%@'[Math.max(0, Math.min(9, Math.round((v.high + 55) / 4)))]).join('');
    console.log(`${basename(f).padEnd(9)} ${T.bpm.toFixed(1)} bpm  pulse ${T.pulse.toFixed(2)}  contrast ${T.contrast.toFixed(1)}  bar ${bar.toFixed(2)}s  drops ${drops.join(', ')}\n  low  ${lv}\n  high ${hv}`);
  }
}
