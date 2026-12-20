// Where can a fresh passage be put in? Both joins must sound alike: same notes around the cut, same loudness.
//   node insert.mjs track cutFrom cutTo minLength maxLength
import { spawnSync } from 'node:child_process';
const [f, ...n] = process.argv.slice(2), [c0, c1, d0, d1] = n.map(Number), SR = 11025, r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }), x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
const N = Math.floor(0.3 * SR), hop = SR / 20, M = Math.floor((x.length - N) / hop), win = Float64Array.from({ length: N }, (_, j) => 0.5 - 0.5 * Math.cos(2 * Math.PI * j / N)), U = [], C = [], E = [];
for (let i = 0; i < M; i++) { const i0 = Math.floor(i * hop), v = new Float64Array(52), h = new Float64Array(12); for (let m = 0; m < 52; m++) { const c = 2 * Math.cos(2 * Math.PI * 440 * 2 ** ((m - 29) / 12) / SR); let a = 0, b = 0; for (let j = 0; j < N; j++) { const s = x[i0 + j] * win[j] + c * a - b; b = a; a = s; } v[m] = Math.sqrt(Math.max(0, a * a + b * b - c * a * b)); h[(m + 40) % 12] += v[m]; } const l = Math.hypot(...v) || 1, g = Math.hypot(...h) || 1; U.push(v.map((q) => q / l)); C.push(h.map((q) => q / g)); E.push(20 * Math.log10(l)); }
const dot = (p, q) => { let s = 0; for (let i = 0; i < p.length; i++) s += p[i] * q[i]; return s; }, sim = (a, b) => (a < 7 || b < 7 || a > M - 8 || b > M - 8 ? -9 : 0.5 * dot(U[a], U[b]) + 0.25 * dot(C[a - 6], C[b - 6]) + 0.25 * dot(C[a + 6], C[b + 6]) - 0.015 * Math.abs(E[a - 6] - E[b]));



const fr = (t) => Math.round(t * 20); for (const A of [402.59, 403.15, 403.70, 404.26]) { for (const [nm, list, g] of [['enter', [222.96, 223.5, 224.05, 224.62, 225.3, 225.6, 226.2, 226.55], (p) => sim(fr(A), fr(p))], ['leave', [229.61, 230.26, 230.83, 231.43, 231.73, 232.21, 232.66, 233.05, 233.6, 233.81, 234.33, 234.83, 235.37, 235.76, 236.3], (p) => sim(fr(p), fr(A))]]) console.log(A, nm, list.map((p) => [g(p), p]).sort((a, b) => b[0] - a[0]).slice(0, 5).map(([s, p]) => `${p}:${s.toFixed(2)}`).join('  ')); }
