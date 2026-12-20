// Two diagrams for the storyboard page: what becomes what, music against picture, camera and words.
import { createCanvas } from '../../../../flowreel/node_modules/@napi-rs/canvas/index.js';
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { loadFilm, makeFrameRenderer } from '../../engine/host.mjs';
import { font } from '../../engine/draw.js';
const K = 0.25, film = await loadFilm('film.js', K), R = makeFrameRenderer(film, K);
const W = 2400, M = 70, INK = '#000', SOFT = 'rgba(0,0,0,0.6)', BLUE = '#0f7fff';
const shot = (t) => { const s = R.frame(Math.round(t * film.fps), 1), c = createCanvas(480, 270); c.getContext('2d').drawImage(s.canvas || s, 0, 0, 480, 270); return c; };
const sheet = (h, title) => { const cv = createCanvas(W, h), c = cv.getContext('2d'); c.fillStyle = '#f5f5f5'; c.fillRect(0, 0, W, h); say(c, title, M, 104, 54, 600); return [cv, c]; };
const say = (c, s, x, y, size = 28, w = 400, col = INK, al = 'left') => { c.font = font(size, w); c.letterSpacing = `${-0.025 * size}px`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
const wrap = (c, s, x, y, w, size = 28, wt = 400, col = INK) => { c.font = font(size, wt); c.letterSpacing = `${-0.025 * size}px`; let l = '', n = 0; for (const q of s.split(' ')) { if (c.measureText(l + q).width > w && l) { say(c, l.trim(), x, y + n++ * size * 1.32, size, wt, col); l = ''; } l += q + ' '; } say(c, l.trim(), x, y + n * size * 1.32, size, wt, col); return n + 1; };
const pic = (c, t, x, y, w) => { const h = w * 9 / 16; c.save(); c.beginPath(); c.roundRect(x, y, w, h, 10); c.clip(); c.drawImage(shot(t), x, y, w, h); c.restore(); c.beginPath(); c.roundRect(x, y, w, h, 10); c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 1.5; c.stroke(); };
const arrow = (c, x0, y0, x1, y1) => { c.strokeStyle = c.fillStyle = BLUE; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - 8, y1); c.stroke(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - 18, y1 - 11); c.lineTo(x1 - 18, y1 + 11); c.fill(); };
{ // 1. what turns into what
  const [cv, c] = sheet(1640, 'Seven windows and a desktop. Each one hands something to the next.');
  const S = [[2.1, 'again', 'the pile falls, one pointer is left'], [5.35, 'hey', 'its sound bars close into a ring'], [7.2, 'lecture', 'the ring lands on the circle, the circle becomes a wave'], [11.5, 'beat maker', 'the wave lies down as a recording'], [13.62, 'calendar', 'four lit steps become four mondays'], [16.3, 'desktop', 'the calendar flies up, the mess drops in'], [18.95, 'lease', 'the last file opens'], [21.15, '3d', 'the pen ring is carried to the figure'], [23.6, 'notes', 'the helix shrinks to the text cursor'], [25.4, 'mail', 'the buddy becomes three'], [27.05, 'home', 'every window pours into the notch'], [29.4, 'morning', 'the notch opens, three cards fall out'], [30.35, 'on it', 'one yes, one stamp'], [31.66, 'face', 'the pointer draws the mouth, the buddy is the eye'], [33.45, 'eyes open', 'light pours out of the face'], [34.5, 'logo', 'nothing else']];
  const w = 500, g = (W - 2 * M - 4 * w) / 3; S.forEach(([t, a, b], i) => { const x = M + (i % 4) * (w + g), y = 160 + Math.floor(i / 4) * 368; pic(c, t, x, y, w); say(c, a, x, y + 317, 27, 600); wrap(c, b, x + 160, y + 317, w - 160, 24, 400, SOFT); if (i % 4 < 3) arrow(c, x + w + 14, y + 140, x + w + g - 14, y + 140); });
  writeFileSync('diagram-1.png', cv.toBuffer('image/png')); }
{ // 2. the music's loudness with the picture's events on it
  const [cv, c] = sheet(900, 'The picture moves when the music does.'), x0 = M, x1 = W - M, X = (t) => x0 + (x1 - x0) * t / film.duration, base = 560, top = 190;
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', 'assets/music.wav', '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 }).stdout, pcm = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2), n = 560, hop = pcm.length / n;
  film.chapters.forEach(([s, a, b], i) => { c.fillStyle = i % 2 ? 'rgba(15,127,255,0.05)' : 'rgba(15,127,255,0.11)'; c.fillRect(X(a), top - 30, X(b) - X(a), base - top + 30); });
  for (let i = 0; i < n; i++) { let s = 0; for (let j = Math.floor(i * hop); j < (i + 1) * hop; j++) s += pcm[j] ** 2; const v = Math.max(0, (10 * Math.log10(s / hop + 1e-9) + 42) / 34), h = Math.min(1, v) * (base - top - 40); c.fillStyle = '#1d1d22'; c.fillRect(x0 + i * (x1 - x0) / n, base - h, (x1 - x0) / n - 1.3, h); }
  const E = [[0.68, 'again', 0], [2.46, 'it all falls', 1], [4.89, 'the burst', 0], [7.45, 'the wave', 2], [10.47, 'four clicks, a beat each', 1], [12.74, 'calendar', 0], [15.24, 'desktop', 2], [17.5, 'lease', 1], [19.58, 'whip', 2], [20.36, '3d', 0], [22.02, 'notes', 1], [24.16, 'mail lands', 0], [26.76, 'seven windows home', 2], [28.62, 'three cards', 1], [30.09, 'on it', 0], [32.04, 'eyes shut', 2], [33.22, 'eyes open', 0]];
  for (const [t, s, row] of E) { const y = base + 70 + row * 62; c.strokeStyle = BLUE; c.lineWidth = 3; c.beginPath(); c.moveTo(X(t), top - 30); c.lineTo(X(t), y - 8); c.stroke(); c.font = font(27, 500); const w = c.measureText(s).width; c.fillStyle = '#f5f5f5'; c.fillRect(X(t) + 8, y - 26, w + 6, 34); say(c, s, Math.min(X(t) + 10, W - 24 - w), y, 27, 500); }
  say(c, 'Music: Saint-Saëns, Piano Concerto No. 2, Presto. A short build-up, the silence, the burst, then the last 27 seconds of the piece with its two closing chords.', M, 840, 28, 400, SOFT);
  writeFileSync('diagram-2.png', cv.toBuffer('image/png')); }
