// Key frames for three Rosaville launch-film concepts. One sheet per concept, six frames each.
import { createCanvas, loadImage, GlobalFonts } from '../../../flowreel/node_modules/@napi-rs/canvas/index.js';
import { writeFileSync } from 'node:fs';
import * as F from '../../../flowreel/engine/index.js';
import { ROSE } from '../reel/rosaville/rose.js';
const K = 0.42, W = 1080, H = 1920, film = { width: W, height: H };
F.setCanvasFactory((w, h) => createCanvas(w, h)); F.setRenderScale(K);
for (const w of [500, 700, 800]) GlobalFonts.registerFromPath(`fonts/host-grotesk-latin-${w}-normal.woff2`, `HG ${w}`);
const P = {};
for (const n of ['question', 'sleep', 'rules', 'grow', 'number', 'month', 'lock', 'thousand']) { P[n] = await loadImage(`assets/${n}.jpg`); P[n + 'D'] = await loadImage(`assets/${n}-duo.jpg`); }
for (const n of ['lens', 'sprout']) P[n] = await loadImage(`assets/${n}-rose.png`);
P.mark = await loadImage('../reel/rosaville/assets/mark.png'); P.word = await loadImage('../reel/rosaville/assets/word.png');
const C = { ink: '#14060f', plum: '#2c0a20', mag: '#961e68', hot: '#e2479f', pink: '#f0a3cd', blush: '#f7e3ee', paper: '#fffafb' };

// ---- type: one family, three roles, one anchor ----
const say = (c, s, { y = 1500, size = 150, w = 800, col = '#fff', x = W / 2, align = 'center', track = -0.035, a = 1, lead = 0.94 } = {}) => s.split('\n').forEach((l, i) => {
  c.save(); c.globalAlpha *= a; c.font = `${size}px "HG ${w}"`; c.letterSpacing = `${size * track}px`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(l, x, y + i * size * lead); c.restore(); });
const post = (c, img, x, y, w, { rot = 0, a = 1, r = 0.055, sh = 0.5 } = {}) => { const h = w * 1.25; c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= a; if (sh) { c.shadowColor = `rgba(10,2,8,${sh})`; c.shadowBlur = 90 * K; c.shadowOffsetY = 36 * K; c.fillStyle = '#14060f'; F.rr(c, -w / 2, -h / 2, w, h, w * r); c.fill(); c.shadowColor = 'transparent'; } F.rr(c, -w / 2, -h / 2, w, h, w * r); c.clip(); c.drawImage(P[img], -w / 2, -h / 2, w, h); c.restore(); };
const bg = (c, stops, x = W / 2, y = H * 0.45, r = 1250) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, v]) => g.addColorStop(o, v)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const dark = (c, x, y, v = '#3a0d2b') => bg(c, [[0, v], [0.55, '#1a0713'], [1, '#0a0307']], x, y);
const light = (c) => { bg(c, [[0, '#ffffff'], [0.5, '#fbeaf3'], [1, '#eec3da']], W / 2, 820, 1350); };
const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, F.rgba(col, a)); g.addColorStop(0.45, F.rgba(col, a * 0.35)); g.addColorStop(1, F.rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const arc = (c, x, y, r, a, b, lw, col, al = 1) => { c.save(); c.globalAlpha *= al; c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = col; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); c.restore(); };
const logo = (c, y, h, col) => { const mw = P.mark.width * h / P.mark.height, ww = P.word.width * h / P.word.height, t = mw + h * 0.17 + ww; let x = W / 2 - t / 2; c.drawImage(P.mark, x, y - h / 2, mw, h); if (col) { const t2 = createCanvas(P.word.width, P.word.height), o = t2.getContext('2d'); o.drawImage(P.word, 0, 0); o.globalCompositeOperation = 'source-in'; o.fillStyle = col; o.fillRect(0, 0, t2.width, t2.height); c.drawImage(t2, x + mw + h * 0.17, y - h / 2, ww, h); } else c.drawImage(P.word, x + mw + h * 0.17, y - h / 2, ww, h); };
const PI = Math.PI;

// ================= A. TAKEN APART =================
const ISO = [0.79, 0.36, -0.66, 0.47];
const slab = (c, x, y, w, h, { face = 'rgba(255,255,255,0.62)', side = 'rgba(150,30,104,0.35)', thick = 20, a = 1, sh = 0.22, s = 1 } = {}, draw) => {
  c.save(); c.globalAlpha *= a; c.translate(x, y);
  for (let k = thick; k > 0; k -= 2) { c.save(); c.translate(0, k * s); c.transform(...ISO, 0, 0); c.scale(s, s); if (k === thick && sh) { c.shadowColor = `rgba(90,10,60,${sh})`; c.shadowBlur = 110 * K; c.shadowOffsetY = 80 * K; } c.fillStyle = side; F.rr(c, -w / 2, -h / 2, w, h, 44); c.fill(); c.restore(); }
  c.transform(...ISO, 0, 0); c.scale(s, s); F.rr(c, -w / 2, -h / 2, w, h, 44); c.fillStyle = face; c.fill(); c.save(); c.clip(); draw?.(c); c.restore();
  F.rr(c, -w / 2, -h / 2, w, h, 44); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.stroke(); c.restore();
};
const L = { // what one post is made of
  style: (c, w = 560, h = 700) => { const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#2c0a20'); g.addColorStop(0.5, '#961e68'); g.addColorStop(1, '#f6b4d8'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); },
  topic: (c) => c.drawImage(P.lens, -215, -120, 430, 430),
  format: (c) => { c.strokeStyle = C.mag; c.lineWidth = 7; c.setLineDash([20, 15]); for (const [x, y, w, h] of [[-200, -270, 400, 170], [-200, -60, 400, 320]]) { F.rr(c, x, y, w, h, 24); c.stroke(); } c.setLineDash([]); },
  hook: (c) => { say(c, 'Where does\nyour money\ngo?', { x: -215, y: -215, size: 88, col: C.mag, align: 'left' }); },
};
const four = [['style', 'Style'], ['topic', 'Topic'], ['format', 'Format'], ['hook', 'Hook']];
const petals = (c, x, y, h, gap, a = 1) => [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => { const m = P.mark, w = m.width / 2, q = m.height / 2, s = h / m.height; c.save(); c.globalAlpha *= a; c.drawImage(m, i * w, j * q, w, q, x + (i ? gap : -gap - w * s), y + (j ? gap : -gap - q * s), w * s, q * s); c.restore(); });
const A = [
  ['0:00', 'One post, spotlit. The number under it climbs.', 'Cut on shape: the post keeps its place', (c) => { dark(c, W / 2, 760, '#5c1443'); glow(c, W / 2, 700, 820, C.hot, 0.35); for (const [n, x, y, r] of [['sleepD', -40, 560, -0.08], ['rulesD', 1120, 620, 0.08], ['growD', 10, 1060, 0.05], ['monthD', 1080, 1110, -0.06]]) post(c, n, x, y, 400, { rot: r, a: 0.26 }); const fd = c.createLinearGradient(0, 1150, 0, 1400); fd.addColorStop(0, 'rgba(14,4,10,0)'); fd.addColorStop(1, '#0e040a'); c.fillStyle = fd; c.fillRect(0, 1150, W, H); post(c, 'question', W / 2, 740, 680); say(c, 'This one worked.', { y: 1480, size: 128 }); }],
  ['0:03', 'It spins edge-on into a thin bright line. Everything else goes black.', 'The edge splits into four', (c) => { dark(c, W / 2, 800); glow(c, W / 2, 800, 700, C.hot, 0.5); const g = c.createLinearGradient(0, 380, 0, 1220); g.addColorStop(0, '#f7a9d3'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#e2479f'); c.save(); c.shadowColor = C.hot; c.shadowBlur = 90 * K; c.fillStyle = g; F.rr(c, W / 2 - 13, 390, 26, 820, 13); c.fill(); c.restore(); say(c, 'Why?', { y: 1460, size: 300 }); }],
  ['0:05', 'The drop. The line bursts open into a white world: four glass layers, one per beat.', 'Camera dives into the top layer', (c) => { light(c); four.forEach(([k, n], i) => { const y = 1400 - i * 265; slab(c, 420, y, 560, 700, { s: 0.83, face: k === 'style' ? '#961e68' : 'rgba(255,250,253,0.9)' }, L[k]); say(c, n, { x: 838, y: y - 5, size: 64, w: 700, col: C.ink, align: 'left', track: -0.02 }); c.strokeStyle = C.mag; c.lineWidth = 4; c.beginPath(); c.moveTo(770, y - 5); c.lineTo(818, y - 5); c.stroke(); }); }],
  ['0:10', 'Inside the hook. The layer fills the frame and its voice line becomes the result.', 'The bars drop flat and become layers again', (c) => { bg(c, [[0, '#d2388f'], [0.6, '#961e68'], [1, '#5a0f3d']], 300, 600, 1500); const n = 27; for (let i = 0; i < n; i++) { const u = i / (n - 1), h = 40 + 420 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.73)) * (0.35 + 0.65 * Math.exp(-((u - 0.2) ** 2) * 18)); c.fillStyle = u < 0.36 ? '#fff' : 'rgba(255,255,255,0.28)'; F.rr(c, 100 + i * 33, 560 - h / 2, 18, h, 9); c.fill(); } say(c, '1.6×', { y: 1130, size: 400, track: -0.05 }); say(c, 'The question hook', { y: 1400, size: 84, w: 700, col: '#ffd3ea' }); }],
  ['0:16', 'The layers fly back in with new content and snap shut as the next post.', 'Four layers swing out and turn', (c) => { light(c); slab(c, 540, 1120, 560, 700, { face: '#961e68', sh: 0.35 }, L.style); slab(c, 540, 980, 560, 700, { face: 'rgba(255,250,253,0.88)', sh: 0.1 }, L.format); slab(c, 540, 600, 560, 700, { face: 'rgba(255,250,253,0.94)', sh: 0.12 }, (o) => say(o, 'How do you\nsave your first\n$1,000?', { x: -240, y: -190, size: 80, col: C.mag, align: 'left' })); c.strokeStyle = 'rgba(150,30,104,0.4)'; c.lineWidth = 3; c.setLineDash([10, 12]); for (const [x, d] of [[92, 0], [988, 0]]) { c.beginPath(); c.moveTo(x, 640); c.lineTo(x, 1070); c.stroke(); } c.setLineDash([]); say(c, 'Do it again.', { y: 1560, size: 158, col: C.ink }); }],
  ['0:22', 'Four layers turn out to be four petals. They lock into the logo on the last chord.', 'Hold', (c) => { light(c); glow(c, W / 2, 720, 620, C.hot, 0.22); petals(c, W / 2, 720, 470, 14); say(c, 'Know what\nto post next.', { y: 1180, size: 132, col: C.ink }); logo(c, 1560, 92); }],
];

// ================= B. STOP REFRESHING =================
const R = 270, CY = 780;
const B = [
  ['0:00', 'A thumb pulls the feed down. The spinner turns. Nothing.', 'Cut on the circle: spinner to clock', (c) => { dark(c, W / 2, CY, '#30102a'); post(c, 'questionD', W / 2, 2010, 860, { a: 0.55 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI - PI / 2; c.strokeStyle = F.rgba('#ffffff', 0.12 + 0.88 * (i / 11) ** 2); c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * R * 0.6, CY + Math.sin(a) * R * 0.6); c.lineTo(W / 2 + Math.cos(a) * R, CY + Math.sin(a) * R); c.stroke(); } say(c, '12 views.', { y: 1300, size: 190 }); }],
  ['0:03', 'Same circle, now a clock. The hands race from noon to 3 a.m.', 'Cut on the circle: clock to record button', (c) => { dark(c, 860, 300, '#2a1238'); arc(c, W / 2, CY, R, 0, 7, 12, '#fff', 0.9); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; arc(c, W / 2 + Math.cos(a) * (R - 46), CY + Math.sin(a) * (R - 46), 4, 0, 7, 6, '#fff', 0.6); } const hand = (a, l, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(W / 2, CY); c.lineTo(W / 2 + Math.cos(a) * l, CY + Math.sin(a) * l); c.stroke(); }; for (let k = 7; k > 0; k--) { c.globalAlpha = 0.07; hand(-0.8 - k * 0.13, 205, 16, '#fff'); } c.globalAlpha = 1; hand(0.06, 130, 20, '#fff'); hand(-0.8, 205, 12, C.hot); say(c, 'Still 12.', { y: 1300, size: 190 }); }],
  ['0:05', 'The clock turns red: record. Another take, another guess. The music cuts out.', 'Silence, then the circle fills with light', (c) => { c.fillStyle = '#0a0307'; c.fillRect(0, 0, W, H); glow(c, W / 2, CY, 760, '#ff2f6d', 0.35); arc(c, W / 2, CY, R, 0, 7, 22, '#fff'); c.fillStyle = '#f0306f'; c.beginPath(); c.arc(W / 2, CY, R - 50, 0, 7); c.fill(); say(c, 'Guess again?', { y: 1300, size: 150 }); }],
  ['0:08', 'The drop. The circle is a lens, the world turns bright, and it finds the one post that worked.', 'Cut on the circle: lens rim to ring chart', (c) => { light(c); for (const [n, x, y] of [['sleepD', 130, 400], ['rulesD', 540, 250], ['growD', 950, 400], ['monthD', 130, 960], ['lockD', 950, 960], ['numberD', 540, 1330]]) post(c, n, x, y, 340, { a: 0.4, sh: 0.15 }); c.save(); c.beginPath(); c.arc(W / 2, CY, R + 70, 0, 7); c.clip(); c.fillStyle = '#14060f'; c.fillRect(0, 0, W, H); c.drawImage(P.question, W / 2 - 420, CY - 270, 840, 1050); c.restore(); arc(c, W / 2, CY, R + 70, 0, 7, 34, C.mag); arc(c, W / 2, CY, R + 79, -2.5, -0.9, 9, '#ffc4e4', 0.95); const g = c.createLinearGradient(0, 1280, 0, 1480); g.addColorStop(0, 'rgba(249,225,238,0)'); g.addColorStop(1, '#f7dcea'); c.fillStyle = g; c.fillRect(0, 1280, W, 640); say(c, 'Stop guessing.', { y: 1520, size: 146, col: C.ink }); }],
  ['0:14', 'The rim winds round into the result. Format, topic, hook and style light up around it.', 'Four arcs curl into four petals', (c) => { light(c); const r = R + 70; [0, 1, 2, 3].forEach((i) => arc(c, W / 2, CY, r, i * PI / 2 - PI / 2 + 0.13, (i + 1) * PI / 2 - PI / 2 - 0.13, 58, i === 1 ? C.mag : '#ecc0d8')); say(c, '1.6×', { y: CY + 5, size: 235, col: C.mag, track: -0.05 }); [['Format', 1, -1], ['Hook', 1, 1], ['Style', -1, 1], ['Topic', -1, -1]].forEach(([s, x, y]) => say(c, s, { x: W / 2 + x * 345, y: CY + y * 385, size: 64, w: 700, col: s === 'Hook' ? C.mag : '#a98b9c', track: -0.02 })); say(c, 'Know why.', { y: 1480, size: 190, col: C.ink }); }],
  ['0:22', 'The circle lands one last time, as the rose.', 'Hold', (c) => { light(c); glow(c, W / 2, CY, 620, C.hot, 0.22); c.drawImage(P.mark, W / 2 - 277, CY - 270, 554, 540); say(c, 'Stop refreshing.', { y: 1260, size: 128, col: C.ink }); logo(c, 1500, 92); }],
];

// ================= C. GROW ON PURPOSE =================
const ground = (c, y) => { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#240a1b'); g.addColorStop(1, '#070205'); c.fillStyle = g; c.fillRect(0, y, W, H - y); c.fillStyle = 'rgba(240,163,205,0.55)'; c.fillRect(0, y, W, 3); };
const D = [
  ['0:00', 'Posts rain down and hit the ground like seeds.', 'Camera follows one under the surface', (c) => { dark(c, W / 2, 500, '#4a1238'); [['sleepD', 190, 260, 0.5, 250], ['rulesD', 820, 170, -0.4, 300], ['growD', 510, 520, 0.2, 330], ['monthD', 180, 800, -0.3, 230], ['lockD', 900, 690, 0.6, 250]].forEach(([n, x, y, r, w]) => { for (let k = 5; k > 0; k--) post(c, n, x, y - k * 34, w, { rot: r, a: 0.06, sh: 0 }); post(c, n, x, y, w, { rot: r }); }); ground(c, 1130); say(c, 'You post.', { y: 1480, size: 200 }); }],
  ['0:03', 'Below ground. Rows of buried posts, all dark.', 'One of them cracks with light', (c) => { c.fillStyle = '#0a0307'; c.fillRect(0, 0, W, H); ground(c, 230); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) post(c, ['sleepD', 'rulesD', 'growD', 'monthD', 'lockD', 'numberD'][(i + j * 3) % 6], 150 + i * 260, 470 + j * 270, 150, { a: 0.2, rot: (F.hash(i * 7 + j) - 0.5) * 0.9, sh: 0 }); say(c, 'Nothing.', { y: 1560, size: 200, col: '#8f6c81' }); }],
  ['0:05', 'One takes. A glass shoot breaks the surface and lights the ground.', 'Camera rides the stem upward', (c) => { dark(c, W / 2, 800, '#7a1b59'); ground(c, 1240); glow(c, W / 2, 1180, 820, C.hot, 0.5); c.drawImage(P.sprout, W / 2 - 520, 280, 1040, 1040); say(c, 'This one took.', { y: 1530, size: 148 }); }],
  ['0:09', 'Dark becomes dawn. Each leaf that opens is a reason: hook, format, topic, style.', 'The stem is the chart line', (c) => { const g = c.createLinearGradient(0, 0, 0, H); [[0, '#fff3f9'], [0.45, '#f3b3d6'], [0.8, '#8a1c60'], [1, '#2c0a20']].forEach(([o, v]) => g.addColorStop(o, v)); c.fillStyle = g; c.fillRect(0, 0, W, H); const sg = c.createLinearGradient(0, 1180, 0, 1400); sg.addColorStop(0, '#fff'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = sg; c.lineWidth = 16; c.lineCap = 'round'; c.shadowColor = C.hot; c.shadowBlur = 50 * K; c.beginPath(); c.moveTo(540, 1960); c.bezierCurveTo(500, 1500, 610, 1100, 540, 130); c.stroke(); c.shadowColor = 'transparent'; [['Hook', 1, 420], ['Format', -1, 660], ['Topic', 1, 900], ['Style', -1, 1140]].forEach(([s, d, y], i) => { c.save(); c.translate(545, y + 90); c.scale(d, 1); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(60, -210, 290, -230, 420, -150); c.bezierCurveTo(350, 20, 160, 70, 0, 0); c.fillStyle = i ? 'rgba(255,255,255,0.42)' : C.mag; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.stroke(); c.restore(); say(c, s, { x: 545 + d * 225, y: y + 2, size: 70, w: 700, col: i ? C.plum : '#fff', track: -0.02 }); }); say(c, 'Know why.', { y: 1540, size: 190 }); }],
  ['0:16', 'From above, the plant opens. Every petal is a post.', 'The petals close into four', (c) => { bg(c, [[0, '#ffffff'], [0.5, '#fbd9ea'], [1, '#e58fc0']], W / 2, 760, 1300); ['sleepD', 'question', 'rulesD', 'thousand', 'growD', 'lock', 'monthD', 'number'].forEach((n, i) => { c.save(); c.translate(W / 2, 760); c.rotate(i / 8 * 2 * PI); post(c, n.replace('D', i % 2 ? '' : 'D'), 0, -345, 232, { sh: 0.3 }); c.restore(); }); glow(c, W / 2, 760, 330, '#ffffff', 1); c.drawImage(P.mark, W / 2 - 92, 760 - 90, 184, 180); say(c, 'Now plant the next.', { y: 1560, size: 112, col: C.ink }); }],
  ['0:22', 'The bloom is the logo.', 'Hold', (c) => { light(c); glow(c, W / 2, 740, 700, C.hot, 0.3); c.drawImage(P.mark, W / 2 - 277, 470, 554, 540); say(c, 'Grow on purpose.', { y: 1240, size: 124, col: C.ink }); logo(c, 1490, 92); }],
];

// ---------- the sheets ----------
const wrap = (c, s, w) => s.split(' ').reduce((ls, v) => { const n = ls.length - 1, j = ls[n] ? ls[n] + ' ' + v : v; if (c.measureText(j).width > w) ls.push(v); else ls[n] = j; return ls; }, ['']);
const FW = Math.round(W * K), FH = Math.round(H * K), G = 26, M = 44;
for (const [file, title, idea, frames] of [
  ['A-taken-apart', 'A. Taken apart', 'One post worked. Take it to pieces, find out why, build the next one. The four pieces are the four petals of the logo.', A],
  ['B-stop-refreshing', 'B. Stop refreshing', 'It is 3 a.m. and you are refreshing a post with 12 views. One circle runs through the whole film and ends as the logo.', B],
  ['C-grow-on-purpose', 'C. Grow on purpose', 'Posts are seeds. Most die. Rosaville shows why one grew, and the plant blooms into the logo.', D],
]) {
  const sw = M * 2 + 6 * FW + 5 * G, sh = 190 + FH + 250, out = createCanvas(sw, sh), o = out.getContext('2d');
  o.fillStyle = '#f4eef1'; o.fillRect(0, 0, sw, sh); o.fillStyle = C.ink; o.textBaseline = 'alphabetic';
  o.font = '64px "HG 800"'; o.letterSpacing = '-2px'; o.fillText(title, M, 92); o.letterSpacing = '0px'; o.font = '34px "HG 500"'; o.fillStyle = '#5d4453'; o.fillText(idea, M, 146);
  for (const [i, [time, see, cut, draw]] of frames.entries()) {
    const f = createCanvas(FW, FH), c = f.getContext('2d'); c.imageSmoothingQuality = 'high'; c.setTransform(K, 0, 0, K, 0, 0); c.save(); draw(c); c.restore(); c.setTransform(K, 0, 0, K, 0, 0); F.grain(c, 0.05, i);
    const x = M + i * (FW + G), y = 190; o.save(); F.rr(o, x, y, FW, FH, 18); o.clip(); o.drawImage(f, x, y); o.restore();
    let ty = y + FH + 42; o.fillStyle = C.ink; o.font = '25px "HG 500"'; for (const l of wrap(o, `${time}  ${see}`, FW - 8)) { o.fillText(l, x, ty); ty += 32; }
    o.fillStyle = C.mag; o.font = '25px "HG 700"'; ty += 8; for (const l of wrap(o, cut, FW - 8)) { o.fillText(l, x, ty); ty += 32; }
  }
  writeFileSync(`${file}.png`, out.toBuffer('image/png')); console.log(file, sw, sh);
}
