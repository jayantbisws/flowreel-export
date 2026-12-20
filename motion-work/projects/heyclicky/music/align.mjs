// exact join: slide one side by up to 120 ms and compare the attack pattern before and after the cut
import { spawnSync } from 'node:child_process';
const [f, aS, bS] = process.argv.slice(2), a = +aS, b = +bS, SR = 8000, r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-af', 'highpass=200', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }), x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
const env = (t) => { const o = []; let p = null; for (let k = -100; k < 100; k++) { const i = Math.round((t + k / 100) * SR); let s = 0; for (let j = 0; j < 160; j++) s += x[i + j] ** 2; const v = Math.log10(s + 1e-6); o.push(p === null ? 0 : Math.max(0, v - p)); p = v; } return o; }, A = env(a), res = [];
for (let d = -150; d <= 150; d += 5) { const B = env(b + d / 1000); let s = 0, u = 0, w = 0; A.forEach((v, i) => { s += v * B[i]; u += v * v; w += B[i] ** 2; }); res.push([s / Math.sqrt(u * w), b + d / 1000]); }
console.log(`leave ${a} enter`, res.sort((p, q) => q[0] - p[0]).slice(0, 5).map(([s, t]) => `${t.toFixed(3)} (${s.toFixed(2)})`).join('  '));
