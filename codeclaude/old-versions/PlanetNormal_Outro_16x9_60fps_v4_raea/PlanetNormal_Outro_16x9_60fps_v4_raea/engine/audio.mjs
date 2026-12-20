// flowreel sound: a soft music bed plus one designed sound per cue, all synthesised.
// film.sound = { bpm: 96, root: 45, chords: [[0,7,12,16],...], bed: true, gain: 1 }
// film.cues  = [{ t: 4.0, type: 'rise', gain: 1, pan: 0 }, ...]
// Cue types: tick, pop, tap, whoosh, rise, thud, chime, type, shimmer
// t is the moment the sound PEAKS, so whoosh and rise start before it.
import { writeFileSync, readFileSync } from 'node:fs';
import { rng, clamp, smooth } from './core.js';

const SR = 48000, TAU = Math.PI * 2;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function makeSoundtrack(film, wavPath) {
  const N = Math.ceil(film.duration * SR), L = new Float32Array(N), R = new Float32Array(N);
  const wetL = new Float32Array(N), wetR = new Float32Array(N); // reverb send
  const rand = rng(film.seed + 99);
  const opt = { bpm: 96, root: 45, chords: [[0, 7, 12, 16, 19], [-4, 3, 8, 12, 15], [-7, 0, 5, 9, 12], [-5, 2, 7, 11, 14]], bed: !film.music?.path, gain: 1, ...(film.sound || {}) };
  const put = (i, v, pan = 0, send = 0.2) => {
    if (i < 0 || i >= N) return;
    const l = v * Math.sqrt((1 - pan) / 2) * 1.2, r = v * Math.sqrt((1 + pan) / 2) * 1.2;
    L[i] += l; R[i] += r; wetL[i] += l * send; wetR[i] += r * send;
  };

  if (opt.bed) {
    const beat = 60 / opt.bpm, bar = beat * 4, tail = 1.6;
    const bars = Math.ceil(film.duration / bar);
    // energy follows the film: louder filter and pulse near the peaks
    const energy = (t) => {
      let e = 0;
      for (const p of film.peaks || []) { const m = (p.from + p.to) / 2; e = Math.max(e, Math.exp(-(((t - m) / 1.3) ** 2))); }
      return e;
    };
    const env = (t) => smooth(clamp(t / 1.2)) * smooth(clamp((film.duration - t) / tail));
    for (let b = 0; b < bars; b++) {
      const chord = opt.chords[b % opt.chords.length], t0 = b * bar;
      // pad: two detuned voices per note through a gentle low-pass
      chord.forEach((n, k) => {
        const f = hz(opt.root + 12 + n), pan = ((k % 3) - 1) * 0.5;
        for (const det of [-0.0022, 0.0022]) {
          let ph = rand(), lp = 0, lp2 = 0;
          const i0 = Math.floor(t0 * SR), len = Math.floor((bar + 0.8) * SR);
          for (let i = 0; i < len && i0 + i < N; i++) {
            const t = t0 + i / SR, u = i / SR;
            ph += (f * (1 + det)) / SR; ph -= Math.floor(ph);
            const cut = 0.018 + 0.05 * energy(t) + 0.008 * Math.sin(t * 0.7 + k);
            lp += (2 * ph - 1 - lp) * cut; lp2 += (lp - lp2) * cut;
            put(i0 + i, lp2 * 0.085 * smooth(clamp(u / 0.7)) * smooth(clamp((bar + 0.8 - u) / 0.8)) * env(t), pan * (det > 0 ? 1 : -1), 0.35);
          }
        }
      });
      // sub: one soft low note per bar
      const fs = hz(opt.root + chord[0] - (chord[0] > 4 ? 12 : 0)), s0 = Math.floor(t0 * SR);
      for (let i = 0; i < bar * SR && s0 + i < N; i++) { const u = i / SR; put(s0 + i, Math.sin(TAU * fs * u) * 0.11 * smooth(clamp(u / 0.05)) * Math.exp(-u * 0.9) * env(t0 + u), 0, 0); }
      // plucks in eighth notes, soft kick on beats one and three
      for (let s = 0; s < 8; s++) {
        const t = t0 + s * beat / 2;
        if (t > film.duration - tail) break;
        const n = chord[(s * 3 + b) % chord.length], f = hz(opt.root + 24 + n), i0 = Math.floor(t * SR), v = (0.028 + 0.03 * energy(t)) * (s % 2 ? 0.6 : 1) * env(t);
        for (let i = 0; i < 0.5 * SR; i++) { const u = i / SR; put(i0 + i, (Math.sin(TAU * f * u) + 0.3 * Math.sin(TAU * f * 2 * u) * Math.exp(-u * 18)) * v * Math.min(1, u / 0.003) * Math.exp(-u * 9), s % 2 ? 0.45 : -0.45, 0.6); }
        if (s % 4 === 0 && t > bar * 0.9) { let ph = 0; for (let i = 0; i < 0.3 * SR; i++) { const u = i / SR; ph += (46 + 80 * Math.exp(-u * 45)) / SR; put(i0 + i, Math.sin(TAU * ph) * 0.17 * Math.min(1, u / 0.002) * Math.exp(-u * 13) * env(t), 0, 0.02); } }
      }
    }
  }

  // filtered noise sweep used by whoosh and rise
  const sweep = (t, g, pan, { pre, post, f0, f1, res = 0.75 }) => {
    const i0 = Math.floor((t - pre) * SR), len = Math.floor((pre + post) * SR);
    let low = 0, band = 0;
    for (let i = 0; i < len; i++) {
      const u = i / SR, p = u / pre, up = u < pre;
      const f = up ? f0 * (f1 / f0) ** p : f1 * (f0 / f1) ** ((u - pre) / post * 0.6);
      const e = up ? p ** 2.4 : Math.exp(-(u - pre) / post * 4.5) * smooth(clamp((pre + post - u) / 0.05));
      const q = 2 * Math.sin((Math.PI * Math.min(f, 9000)) / SR), n = rand() * 2 - 1;
      low += q * band; const high = n - low - (1 - res) * 2 * band; band += q * high;
      put(i0 + i, band * e * g * 0.16, clamp(pan + (up ? p - 1 : 0) * 0.5, -0.9, 0.9), 0.3);
    }
  };
  const tone = (t, f, g, pan, { dec = 8, att = 0.002, len = 0.8, bend = 0, harm = 0, send = 0.4 }) => {
    const i0 = Math.floor(t * SR); let ph = 0;
    for (let i = 0; i < len * SR; i++) { const u = i / SR; ph += (f * (1 + bend * Math.exp(-u * 40))) / SR; put(i0 + i, (Math.sin(TAU * ph) + harm * Math.sin(TAU * ph * 2.76) * Math.exp(-u * 14)) * g * Math.min(1, u / att) * Math.exp(-u * dec) * smooth(clamp((len - u) / 0.04)), pan, send); }
  };
  const C = {
    tick: (t, g, p) => tone(t, 2300, 0.045 * g, p, { dec: 70, len: 0.08, send: 0.3 }),
    type: (t, g, p) => tone(t, 1500 + rand() * 500, 0.022 * g, p, { dec: 90, len: 0.06, send: 0.15 }),
    tap: (t, g, p) => { tone(t, 420, 0.1 * g, p, { dec: 38, len: 0.15, bend: 0.8 }); tone(t, 1800, 0.03 * g, p, { dec: 80, len: 0.06 }); },
    pop: (t, g, p) => tone(t, 620, 0.1 * g, p, { dec: 22, len: 0.25, bend: -0.45, send: 0.5 }),
    thud: (t, g, p) => { tone(t, 52, 0.42 * g, p, { dec: 7, len: 0.9, bend: 1.6, send: 0.15 }); tone(t, 180, 0.07 * g, p, { dec: 28, len: 0.2 }); },
    chime: (t, g, p) => [24, 31, 36].forEach((n, i) => tone(t + i * 0.055, hz(opt.root + 12 + n), 0.06 * g, p + (i - 1) * 0.3, { dec: 3.2, len: 1.8, harm: 0.25, send: 0.8 })),
    shimmer: (t, g, p) => { for (let i = 0; i < 9; i++) tone(t + i * 0.045, hz(opt.root + 36 + [0, 7, 12, 16, 19, 24][Math.floor(rand() * 6)]), 0.02 * g, (rand() - 0.5) * 1.4, { dec: 6, len: 0.9, send: 1 }); },
    whoosh: (t, g, p) => sweep(t, g * 1.5, p, { pre: 0.55, post: 0.5, f0: 260, f1: 3200 }),
    rise: (t, g, p) => sweep(t, g * 0.9, p, { pre: 0.35, post: 0.35, f0: 400, f1: 1700 }),
  };
  for (const c of film.cues || []) {
    if (!C[c.type]) throw new Error(`unknown cue type "${c.type}" at ${c.t}s; use one of ${Object.keys(C).join(', ')}`);
    C[c.type](c.t, (c.gain ?? 1) * 1.3, c.pan ?? 0);
  }

  // small plate-like reverb on the send bus
  const verb = (inp, out, combs, alls) => {
    const acc = new Float32Array(N);
    for (const d of combs) { const b = new Float32Array(d); let k = 0, lp = 0; for (let i = 0; i < N; i++) { const y = b[k]; lp += (y - lp) * 0.55; b[k] = inp[i] + lp * 0.8; acc[i] += y * 0.25; if (++k === d) k = 0; } }
    for (const d of alls) { const b = new Float32Array(d); let k = 0; for (let i = 0; i < N; i++) { const y = b[k], x = acc[i] + y * 0.5; b[k] = x; acc[i] = y - x * 0.5; if (++k === d) k = 0; } }
    for (let i = 0; i < N; i++) out[i] += acc[i] * 0.5;
  };
  verb(wetL, L, [1687, 1931, 2239, 2473], [347, 113]);
  verb(wetR, R, [1733, 1987, 2179, 2557], [359, 127]);

  for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * 1.6 * opt.gain) * 0.977; R[i] = Math.tanh(R[i] * 1.6 * opt.gain) * 0.977; }
  writeWav(wavPath, L, R);
  return wavPath;
}

function writeWav(path, L, R) { // 16-bit stereo at 48 kHz
  const N = L.length, buf = Buffer.alloc(44 + N * 4), v = (x) => Math.round(clamp(x, -1, 1) * 32767);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { buf.writeInt16LE(v(L[i]), 44 + i * 4); buf.writeInt16LE(v(R[i]), 46 + i * 4); }
  writeFileSync(path, buf);
}
function readWav(path) { // 16-bit PCM at 48 kHz, mono or stereo
  const b = readFileSync(path);
  let p = 12, ch = 2;
  while (p + 8 <= b.length) {
    const id = b.toString('latin1', p, p + 4), n = b.readUInt32LE(p + 4), d = p + 8;
    if (id === 'fmt ') {
      ch = b.readUInt16LE(d + 2);
      if (b.readUInt32LE(d + 4) !== SR || b.readUInt16LE(d + 14) !== 16) throw new Error(`${path}: expected 16-bit sound at 48 kHz`);
    }
    if (id === 'data') {
      const N = Math.floor(Math.min(n, b.length - d) / (2 * ch)), L = new Float32Array(N), R = new Float32Array(N);
      for (let i = 0; i < N; i++) { L[i] = b.readInt16LE(d + i * 2 * ch) / 32768; R[i] = ch > 1 ? b.readInt16LE(d + i * 2 * ch + 2) / 32768 : L[i]; }
      return [L, R];
    }
    p = d + n + (n % 2);
  }
  throw new Error(`${path}: no sound data`);
}

// Integrated loudness (ITU-R BS.1770: K-weighting, 400 ms blocks, gated at -70 LUFS and 10 LU under the mean).
export function loudness(chans) {
  const hop = SR / 10, n = Math.floor(chans[0].length / hop), e = new Float64Array(n);
  for (const x of chans) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, u1 = 0, u2 = 0, z1 = 0, z2 = 0;
    for (let i = 0; i < n * hop; i++) {
      const y = 1.53512485958697 * x[i] - 2.69169618940638 * x1 + 1.19839281085285 * x2 + 1.69065929318241 * y1 - 0.73248077421585 * y2;
      const z = y - 2 * u1 + u2 + 1.99004745483398 * z1 - 0.99007225036621 * z2;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = y; u2 = u1; u1 = y; z2 = z1; z1 = z;
      e[Math.floor(i / hop)] += z * z;
    }
  }
  const blocks = [], L = (p) => -0.691 + 10 * Math.log10(p), mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  for (let i = 0; i + 4 <= n; i++) blocks.push((e[i] + e[i + 1] + e[i + 2] + e[i + 3]) / (4 * hop));
  const loud = blocks.filter((p) => p > 0 && L(p) > -70);
  if (!loud.length) return -Infinity;
  const gate = L(mean(loud)) - 10;
  return L(mean(loud.filter((p) => L(p) > gate)));
}
// Look-ahead limiter: the gain is already down when a peak arrives, so nothing clips or clicks.
function limit(chans, ceiling) {
  const N = chans[0].length, A = Math.round(SR * 0.004), rel = 1 - Math.exp(-1 / (SR * 0.12));
  const g = new Float32Array(N + 2 * A).fill(1);
  for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(chans[0][i]), Math.abs(chans[1][i])); g[i] = p > ceiling ? ceiling / p : 1; }
  for (let i = 1, v = g[0]; i < g.length; i++) { v = Math.min(g[i], v + (1 - v) * rel); g[i] = v; }
  const low = new Float32Array(N + A), q = new Int32Array(N + 2 * A);
  for (let i = 0, h = 0, t = 0; i < N + 2 * A; i++) { // lowest gain within the next A samples
    while (t > h && g[q[t - 1]] >= g[i]) t--;
    q[t++] = i;
    const at = i - A;
    if (at >= 0) { while (q[h] < at) h++; low[at] = g[q[h]]; }
  }
  let sum = A + 1; // averaged over the A samples before: ramps down in time for the peak
  for (let i = 0; i < N; i++) { sum += low[i] - (i > A ? low[i - A - 1] : 1); const k = Math.min(1, sum / (A + 1)); chans[0][i] *= k; chans[1][i] *= k; }
}
// Cut to from..to, mix in music if given, bring to the target loudness and limit the peaks. Rewrites the WAV.
export function master(path, { from = 0, to = Infinity, music = null, target = -14, peak = -2, fade = 1 } = {}) {
  const src = readWav(path), i0 = Math.round(from * SR), i1 = Math.min(src[0].length, Math.round(to * SR));
  const x = src.map((c) => c.slice(i0, i1)), N = x[0].length;
  if (music) readWav(music.path).forEach((m, c) => { const o = i0 + Math.round(music.start * SR); for (let i = 0; i < N && o + i < m.length; i++) x[c][i] += m[o + i] * music.gain; });
  const ceiling = 10 ** (peak / 20);
  for (let k = 0; k < 3; k++) { // limiting costs a little loudness, so measure again
    const now = loudness(x);
    if (!Number.isFinite(now) || (k && Math.abs(now - target) < 0.2)) break;
    const g = 10 ** ((target - now) / 20);
    for (const c of x) for (let i = 0; i < N; i++) c[i] *= g;
    limit(x, ceiling);
  }
  const F = Math.min(N, Math.round(fade * SR));
  for (const c of x) for (let i = 0; i < F; i++) c[N - 1 - i] *= smooth(i / F);
  writeWav(path, x[0], x[1]);
  let top = 0;
  for (const c of x) for (const v of c) top = Math.max(top, Math.abs(v));
  return { lufs: loudness(x), peak: 20 * Math.log10(top || 1e-9) };
}
