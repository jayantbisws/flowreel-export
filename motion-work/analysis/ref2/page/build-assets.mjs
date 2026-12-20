// Stills and numbers for the write-up page of the second reference.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const R = '/home/jb/motion-work/', D = R + 'analysis/ref2/', P = D + 'page/', V = R + 'dl/ref2/ref2.mp4';
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 30 }); if (r.status) throw new Error(String(r.stderr)); return r.stdout; };
const strip = (name, times, crop, w) => { const a = []; for (const t of times) a.push('-ss', String(t), '-i', V); const f = times.map((_, i) => `[${i}:v]trim=end_frame=1,crop=${crop},scale=${w}:-2[v${i}]`).join(';') + ';' + times.map((_, i) => `[v${i}]`).join('') + `hstack=${times.length}`; ff(...a, '-filter_complex', f, '-frames:v', '1', '-q:v', '3', P + name + '.jpg'); };
const sq = '1080:1080:0:420', S = {
  planet: [1.2, 1.5, 1.73, 1.87, 2.03, 2.27], card: [4.0, 4.3, 4.5, 4.63, 4.73, 5.3], lens: [9.3, 9.6, 9.87, 10.13, 10.4, 10.7],
  cursor: [12.3, 12.6, 12.8, 13.0, 13.2, 13.6], send: [14.9, 15.0, 15.07, 15.2, 15.5, 16.2], bloom: [20.2, 20.4, 20.5, 20.6, 20.8, 21.5],
  phone: [27.0, 27.6, 27.9, 28.3, 28.8, 29.3], deck: [36.3, 36.6, 36.9, 37.1, 37.4, 38.1], badge: [41.3, 41.6, 41.8, 41.97, 42.17, 42.7],
  window: [50.2, 50.6, 50.9, 51.3, 51.6, 52.0], bars: [54.6, 55.1, 55.5, 55.9, 56.4, 56.8] };
for (const [n, t] of Object.entries(S)) strip(n, t, sq, 240);
strip('film', Array.from({ length: 20 }, (_, i) => i * 3 + 1.5), '1080:1920:0:0', 110);
const one = (n, t, crop, w) => ff('-ss', String(t), '-i', V, '-frames:v', '1', '-vf', `crop=${crop},scale=${w}:-2:flags=lanczos`, '-q:v', '3', P + n + '.jpg');
one('m-crescent', 0.6, '800:600:200:660', 640); one('m-sphere', 7.4, '400:300:640:800', 640); one('m-planet', 52.5, '480:360:300:780', 640);
one('m-glass', 29.3, '400:300:120:420', 640); one('m-cool', 13.4, '700:525:380:700', 640); one('m-traces', 42.4, '900:675:90:620', 640);
one('m-fringe', 26.9, '120:90:40:900', 640); one('m-yellow', 27.2, '120:90:0:915', 640); one('m-gap', 51.2, '600:450:340:430', 640);
const energy = (f) => { const g = ff('-i', f, '-vf', 'scale=90:160,format=gray', '-f', 'rawvideo', '-'), A = 14400, N = g.length / A, e = [0]; for (let i = 1; i < N; i++) { let s = 0; for (let k = 0; k < A; k++) s += Math.abs(g[i * A + k] - g[(i - 1) * A + k]); e.push(s / A); } const o = []; for (let i = 0; i + 6 <= N; i += 6) o.push(+(e.slice(i, i + 6).reduce((a, b) => a + b) / 6).toFixed(2)); return o; };
const s = JSON.parse(readFileSync(D + 'sound.json')), five = (z) => Array.from({ length: 300 }, (_, i) => { const w = z.slice(i * 20, i * 20 + 20); return +(w.reduce((a, b) => a + b, 0) / w.length).toFixed(1); });
writeFileSync(P + 'data.json', JSON.stringify({ step: 0.2, picture: energy(V), first: energy(R + 'cook/refs/V01.mp4'), air: five(s.air), sub: five(s.sub), pad: five(s.low) }));
