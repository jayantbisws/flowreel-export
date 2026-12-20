// Draws the storyboard as one picture: ten key frames with time, words and what moves.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import * as F from '../../../flowreel/engine/index.js';
import { ROSE } from '../film/rose.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const { loadImage, createCanvas, GlobalFonts, Path2D } = createRequire(join(root, '../../flowreel/package.json'))('@napi-rs/canvas');
globalThis.Path2D ??= Path2D;
F.setCanvasFactory((w, h) => createCanvas(w, h));
for (const w of [400, 500, 600, 700]) { GlobalFonts.registerFromPath(join(root, `../../flowreel/assets/fonts/inter-latin-${w}-normal.woff2`), F.faceName('Inter', w)); F.addFace('Inter', w); }
for (const n of ['jacket', 'way1', 'way2', 'way3', 'boots', 'red', 'jeans', 'knit', 'watch', 'pink', 'white', 'bag', 'folded', 'coat', 'rail']) F.setPicture(n, await loadImage(join(root, `film/assets/${n}.jpg`)));
const mark = await loadImage(join(root, 'film/assets/mark.png')), word = await loadImage(join(root, 'film/assets/word.png'));

const C = { ink: '#14081e', magenta: '#961e68', pink: '#d94f9c', blush: '#f6c6da', paper: '#fffafb', muted: '#6e6875' };
const film = { width: 1080, height: 1920 }, CX = 540, K = 0.34;
const WORLD = { colors: ['#a92572', '#f0a3c4', '#ffe6ee'], shadow: '#1a0822', angle: 0.5, seed: 2 };
F.setRenderScale(K);
const dark = (c, lx = 0.9) => { F.setLight({ x: 850, y: -300 }); F.stage(c, film, { base: '#0a0410', light: '#3a1638', lx, ly: 1 }); F.haze(c, 900, 300, 800, C.magenta, 0.28); };
const bright = (c, t) => { F.setLight({ x: 250, y: -260, power: 1.1 }); F.world(c, film, t, WORLD); F.grain(c, 0.1, Math.round(t * 30)); };
const post = (c, n, x, y, w, o = {}) => { F.photo(c, n, { x, y, w, h: w * 1.4, r: w * 0.08, shade: 0.5, ...o }); if (!o.plain) F.icon(c, 'play', x + w / 2 - w * 0.13, y - w * 0.7 + w * 0.13, w * 0.13, { fill: true, alpha: (o.alpha ?? 1) * 0.9 }); };
const chip = (c, text, x, y, o = {}) => { const size = o.size || 38, w = F.measure(c, text, { size, weight: 600 }) + size * 1.5; F.pill(c, { x, y, w, h: size * 2, fill: o.fill || '#ffffff' }); F.label(c, text, x, y + 1, { size, weight: 600, color: o.color || C.ink }); };
const pane = (c, o) => F.glass(c, { r: 40, tint: '#3b0c30', fill: 0.5, frost: 22, ...o });
const FEED = ['boots', 'jeans', 'red', 'knit', 'watch', 'bag', 'pink', 'folded', 'white', 'rail', 'coat'];
const GRID = [['boots', '0.9×'], ['jacket', '2.1×'], ['knit', '1.4×'], ['red', '0.7×'], ['bag', '1.1×'], ['jeans', '1.8×']];
const cell = (i) => [200 + (i % 3) * 340, 730 + Math.floor(i / 3) * 500];
const rose = (c, x, y, R, spread = 0) => ROSE.forEach(([u, v], i) => { const n = F.hash(i + 3), a = F.hash(i * 7) * 6.28, d = spread * n * n * 260; c.fillStyle = F.rgba(F.mixColor(C.magenta, '#ff9fd0', F.hash(i * 3)), 0.95); c.beginPath(); c.arc(x + u * R + Math.cos(a) * d, y + v * R + Math.sin(a) * d, R / 46 * (0.62 + 0.3 * n), 0, 7); c.fill(); });

const FRAMES = [
  ['0.0 to 5.3 s', 'The feed snaps up, one post per beat', (c) => {
    dark(c);
    F.blurLayer(c, 7, (o) => [0, 1, 2, 3].forEach((i) => { post(o, FEED[i + 4], 90, 120 + i * 560, 340, { alpha: 0.7, plain: 1 }); post(o, FEED[(i + 8) % 11], 990, -60 + i * 560, 340, { alpha: 0.7, plain: 1 }); }));
    [-1, 0, 1].forEach((i) => post(c, FEED[i + 1], CX, 960 + i * 900, 600, { dim: 0.45 }));
    F.label(c, 'And post.', CX, 960, { size: 150, weight: 600 });
  }],
  ['5.3 to 6.5 s', 'The music stops dead, so does everything', (c) => { dark(c); F.label(c, 'What should you', CX, 900, { size: 104, weight: 600 }); F.label(c, 'post next?', CX, 1030, { size: 104, weight: 600 }); }],
  ['6.6 to 9.2 s', 'Posts fly into a grid and get labelled', (c) => {
    dark(c); F.label(c, 'Rosaville labels every post', CX, 330, { size: 58, weight: 600 });
    GRID.forEach(([n], i) => post(c, n, ...cell(i), 300));
    chip(c, 'Hook', 540, 560); chip(c, 'Format', 200, 900); chip(c, 'Topic', 880, 1060); chip(c, 'Style', 540, 1400);
  }],
  ['9.2 to 11.4 s', 'Scores land, the best post lifts out', (c) => {
    dark(c); GRID.forEach(([n, s], i) => { if (i !== 1) { const [x, y] = cell(i); post(c, n, x, y, 280, { dim: 0.6, plain: 1 }); F.label(c, s, x, y, { size: 64, weight: 600, alpha: 0.6 }); } });
    F.haze(c, CX, 900, 700, C.pink, 0.35); post(c, 'jacket', CX, 900, 560); F.label(c, '2.1× typical', CX, 1210, { size: 76, weight: 600 });
  }],
  ['11.4 to 13.1 s', 'It breaks into dots: the Rosaville rose', (c) => { dark(c); F.haze(c, CX, 960, 800, C.magenta, 0.4); rose(c, CX, 960, 400, 0.8); }],
  ['13.1 to 17.0 s', 'The rose bursts open: why it worked', (c) => {
    bright(c, 13.1); post(c, 'jacket', CX, 640, 560);
    pane(c, { x: CX, y: 1330, w: 900, h: 560 });
    F.label(c, 'Question in the first 3 seconds', 130, 1130, { size: 44, align: 'left', weight: 500 }); F.label(c, '1.6× your typical post', 130, 1216, { size: 70, align: 'left', weight: 600 });
    [['Typical', 0.6, '#ffffff', 0.4], ['This hook', 0.96, C.blush, 1]].forEach(([s, v, col, a], i) => { F.pill(c, { x: 130 + 760 * v / 2, y: 1340 + i * 92, w: 760 * v, h: 62, fill: col, alpha: a }); F.label(c, s, 164, 1341 + i * 92, { size: 32, align: 'left', weight: 600, color: i ? C.ink : '#ffffff' }); });
    F.label(c, '14 posts, confidence: medium. Example', 130, 1552, { size: 32, align: 'left', alpha: 0.8 });
  }],
  ['17.0 to 19.6 s', 'Camera runs right to your competitors', (c) => {
    bright(c, 17.5); pane(c, { x: CX, y: 960, w: 920, h: 820 }); F.label(c, 'Your cohort', 130, 640, { size: 70, weight: 600, align: 'left' }); F.label(c, 'Median views, 30 days. Example', 130, 712, { size: 34, align: 'left', alpha: 0.8 });
    [['Cohort account A', '18.9k', 1, 'rail'], ['Your account', '12.4k', 0.66, 'jacket'], ['Cohort account B', '9.7k', 0.51, 'watch']].forEach(([s, v, p, n], i) => {
      const y = 850 + i * 190, me = i === 1; F.photo(c, n, { x: 176, y, w: 92, h: 92, r: 46, shadow: 0 }); F.label(c, s, 250, y - 26, { size: 42, weight: 600, align: 'left' }); F.label(c, v, 950, y - 26, { size: 46, weight: 600, align: 'right' });
      F.pill(c, { x: 250 + 700 * p / 2, y: y + 32, w: 700 * p, h: 22, fill: me ? C.blush : '#ffffff', alpha: me ? 1 : 0.4 });
    });
  }],
  ['19.6 to 22.2 s', 'The idea, with three shots springing out', (c) => {
    bright(c, 20.2); [['way1', -1], ['way3', 1], ['way2', 0]].forEach(([n, s]) => { c.save(); c.translate(CX + s * 300, s ? 800 : 740); c.rotate(s * 0.14); post(c, n, 0, 0, 440, { plain: 1 }); c.restore(); });
    pane(c, { x: CX, y: 1330, w: 900, h: 330 }); F.label(c, 'What to film next', CX, 1240, { size: 40, weight: 500, alpha: 0.85 }); F.label(c, 'One product, three', CX, 1322, { size: 68, weight: 600 }); F.label(c, 'ways to wear it', CX, 1404, { size: 68, weight: 600 });
  }],
  ['22.2 to 24.8 s', 'They become one new post, cut to the beat', (c) => {
    bright(c, 22.8); post(c, 'way1', CX, 760, 680);
    ['Script', 'Storyboard', 'Shot list'].forEach((s, i) => { const x = 205 + i * 335; pane(c, { x, y: 1440, w: 310, h: 150, r: 34 }); F.icon(c, 'check', x - 112, 1440, 40, { color: C.blush, width: 3 }); F.label(c, s, x - 76, 1441, { size: 40, weight: 600, align: 'left' }); });
  }],
  ['26.1 to 29.5 s', 'Logo lands on the last chord', (c) => {
    c.fillStyle = C.paper; c.fillRect(0, 0, 1080, 1920); F.haze(c, 300, 400, 1000, '#e9b9d2', 0.5); F.haze(c, 900, 1500, 900, '#f6d6e4', 0.6);
    const h = 150, mw = mark.width * h / mark.height, ww = word.width * h / word.height, x = CX - (mw + 26 + ww) / 2;
    c.imageSmoothingQuality = 'high'; c.drawImage(mark, x, 780, mw, h); c.drawImage(word, x + mw + 26, 780, ww, h);
    F.label(c, 'The AI that grows your social media', CX, 1030, { size: 48, weight: 500, color: '#4d4456' }); F.pill(c, { x: CX, y: 1200, w: 380, h: 120, fill: C.ink }); F.label(c, 'Get started', CX, 1201, { size: 48, weight: 600 }); F.label(c, 'rosaville.ai', CX, 1340, { size: 44, weight: 500, color: C.magenta });
  }],
];
const w = Math.round(1080 * K), h = Math.round(1920 * K), gap = 28, top = 92, cols = 5, rows = 2;
const out = createCanvas(cols * (w + gap) + gap, rows * (h + top + gap) + gap), o = out.getContext('2d');
o.fillStyle = '#ffffff'; o.fillRect(0, 0, out.width, out.height);
FRAMES.forEach(([time, what, draw], i) => {
  const c = createCanvas(w, h), x = c.getContext('2d');
  x.setTransform(K, 0, 0, K, 0, 0); draw(x);
  const X = gap + (i % cols) * (w + gap), Y = gap + Math.floor(i / cols) * (h + top + gap);
  o.drawImage(c, X, Y + top);
  F.label(o, time, X, Y + 22, { size: 25, weight: 700, color: C.magenta, align: 'left' });
  F.label(o, what, X, Y + 58, { size: 17.5, weight: 500, color: C.ink, align: 'left' });
});
writeFileSync(join(root, 'storyboard.png'), out.toBuffer('image/png'));
console.log(`storyboard.png ${out.width}x${out.height}`);
