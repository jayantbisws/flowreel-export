// Grain strength of a flat 64 px patch: mean absolute difference between neighbouring pixels (0..255).
// usage: node grain.mjs <label> <video> <seconds> <x> <y>
import { spawnSync } from 'node:child_process';
const [label, video, t, x, y] = process.argv.slice(2);
const r = spawnSync('ffmpeg', ['-v', 'error', '-ss', t, '-i', video, '-vf', `crop=64:64:${x}:${y},format=gray`, '-frames:v', '1', '-f', 'rawvideo', '-']);
const b = r.stdout;
if (b.length !== 4096) { console.error(String(r.stderr)); process.exit(1); }
let h = 0, c = 0, m = 0;
for (const v of b) m += v;
for (let j = 0; j < 63; j++) for (let i = 0; i < 63; i++) { const k = j * 64 + i; h += Math.abs(b[k] - b[k + 1]) + Math.abs(b[k] - b[k + 64]); c += 2; }
console.log(label.padEnd(14), 'brightness', (m / 4096).toFixed(0).padStart(4), ' grain', (h / c).toFixed(2));
