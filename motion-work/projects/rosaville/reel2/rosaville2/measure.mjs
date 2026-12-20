// Motion energy of the film, measured the same way as the reference video (mean change between frames, 90x160 grey).
import { loadFilm, makeFrameRenderer } from '../../engine/host.mjs';
import { createCanvas } from '../../../../flowreel/node_modules/@napi-rs/canvas/index.js';
import { writeFileSync } from 'node:fs';
const film = await loadFilm('film.js', 0.25), R = makeFrameRenderer(film, 0.25, { maxSamples: 6 }), s = createCanvas(90, 160), o = s.getContext('2d'); o.imageSmoothingQuality = 'high';
let prev; const e = [], l = [];
for (let f = 0; f < film.frames; f++) { o.drawImage(R.frame(f), 0, 0, 90, 160); const d = o.getImageData(0, 0, 90, 160).data, g = new Float32Array(14400); let a = 0, b = 0; for (let i = 0; i < 14400; i++) { g[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114; b += g[i]; if (prev) a += Math.abs(g[i] - prev[i]); } e.push(a / 14400); l.push(b / 14400); prev = g; }
writeFileSync('energy.json', JSON.stringify({ e, l }));
const q = [...e].sort((a, b) => a - b), Q = (p) => q[Math.floor(p * (q.length - 1))].toFixed(2); console.log('frames', e.length, 'median', Q(.5), 'p90', Q(.9), 'p99', Q(.99), 'max', Q(1), 'luma', Math.min(...l).toFixed(0), Math.max(...l).toFixed(0), 'nearly still', e.filter((x) => x < .15).length);
let t = ''; for (let i = 0; i < e.length; i += 15) t += `${(i / 30).toFixed(1)}:${(e.slice(i, i + 15).reduce((a, b) => a + b, 0) / 15).toFixed(1)}/${l[i].toFixed(0)} `; console.log(t);
