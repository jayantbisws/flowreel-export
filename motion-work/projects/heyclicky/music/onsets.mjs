// strongest attacks in the low notes (bass = bar lines) and overall, with 10 ms steps
import { spawnSync } from 'node:child_process';
const [f, a, b] = process.argv.slice(2), SR = 8000, go = (flt) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', a, '-t', String(b - a), '-i', f, '-ac', '1', '-af', flt, '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }); return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2); };
for (const [name, flt] of [['bass under 160 Hz', 'lowpass=160,lowpass=160'], ['highs over 1500 Hz', 'highpass=1500']]) { const x = go(flt), h = 80, n = Math.floor(x.length / h), e = Array.from({ length: n }, (_, i) => { let s = 0; for (let j = 0; j < h; j++) s += x[i * h + j] ** 2; return Math.log10(s / h + 1e-7); });
  const s = e.map((_, i) => { let v = 0; for (let k = -2; k <= 2; k++) v += e[Math.min(n - 1, Math.max(0, i + k))]; return v / 5; }), d = s.map((v, i) => v - s[Math.max(0, i - 7)]), out = [];
  for (let i = 5; i < n - 5; i++) if (d[i] > 0.28 && d[i] === Math.max(...d.slice(i - 12, i + 13))) out.push(`${(Number(a) + (i - 3) / 100).toFixed(2)}(${(d[i] * 10).toFixed(0)})`);
  console.log(name, out.join(' ')); }
