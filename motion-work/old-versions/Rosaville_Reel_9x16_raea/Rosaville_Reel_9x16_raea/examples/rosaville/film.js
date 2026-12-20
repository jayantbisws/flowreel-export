// Rosaville reel, 29.5 s. One unbroken shot, cut to the Presto of Vivaldi's "Summer" (138 bpm).
// posts -> link box -> the app -> winning post -> rose -> insights -> cohort -> idea -> the new post -> whirl -> logo
// Rule for every frame: one thing to look at, one line to read. The speed comes from the camera.
import * as F from '../../engine/index.js';
import { ROSE } from './rose.js';
import { C, SW, SH, LIB, INS, COH, IDEA, OPEN, PREVIEW, BEST, app, around, button, cursor, mix, pop, previewTurn, sheet, tile } from './app.js';

const { ease, tween, lerp, clamp, smooth, invLerp } = F;
const W = 1080, H = 1920, CX = 540, B = 60 / 138;
const FEED = ['question', 'sleep', 'rules', 'grow', 'number', 'month', 'lock'];
const images = Object.fromEntries([...FEED, 'thousand', 'step', 'auto'].map((n) => [n, `assets/posts/${n}.jpg`]));

const T = { stop: 5.25, ask: 5.68, box: 6.15, type: 6.57, app: 7.88, lib: 9.4, score: 10.49, lift: 11.4, dots: 11.95, ins: 13.1, coh: 15.71, idea: 18.32, brief: 20.93, whirl: 23.53, gather: 25.2, logo: 26.14, end: 29.5 };
const BARS = [0.05, 1.35, 2.66, 3.96, 7.88, 9.18, 10.49, 13.1, 14.4, 15.71, 17.01, 18.32, 19.62, 20.93, 22.23, 23.53, 24.84, 26.14];
// a short push on the first note of every bar
const punch = (t) => BARS.reduce((s, b) => (t >= b && t < b + 1 ? s + Math.exp(-7 * (t - b)) * (1 - Math.exp(-60 * (t - b))) : s), 0);
let film;

// ---------- the site's background: #fffafb with three blurred colour blobs that drift ----------
// left, top, width, height (site pixels), colour, opacity, then the places its animation visits: dx, dy, scale; then seconds
const BLOBS = [
  [-30, -81, 613, 474, '#961e68', 0.16, [0, 0, 1], [140, 70, 1.18], [-60, 30, 0.95], 22],
  [154, -55, 629, 511, '#d9a7c6', 0.34, [0, 0, 1.05], [-160, 50, 0.9], [80, -40, 1.15], 27],
  [321, 194, 661, 496, '#f1dfe9', 0.7, [0, 0, 0.95], [90, -80, 1.2], [-110, 40, 1], 31],
];
const BLUR = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [u, 1 - F.smooth(u) ** 0.9]; }); // an edge after a 90 px blur
function background(c, t, power = 1, ox = 0, oy = 0) {
  c.fillStyle = C.paper; c.fillRect(0, 0, W, H);
  const k = 1.32, go = t * 3.2; // the site drifts over half a minute; a reel needs it quicker
  const one = ([l, tp, w, h, col, op, a, b, d, dur], flip) => {
    const u = (go / dur) % 2, p = ease.inOutSoft(u < 1 ? u : 2 - u), [m, n, q] = p < 0.5 ? [a, b, p * 2] : [b, d, p * 2 - 1];
    const dx = lerp(m[0], n[0], q), dy = lerp(m[1], n[1], q), s = lerp(m[2], n[2], q), x = (l + w / 2 + dx) * k, y = (tp + h / 2 + dy) * k;
    c.save();
    c.translate((flip ? W - x : x) + ox, (flip ? H - y : y) + oy); c.scale(((w / 2) * s + 150) * k, ((h / 2) * s + 150) * k);
    const g = c.createRadialGradient(0, 0, 0.12, 0, 0, 1);
    BLUR.forEach(([o, v]) => g.addColorStop(o, F.rgba(col, op * v * power)));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill();
    c.restore();
  };
  BLOBS.forEach((b) => { one(b, false); one(b, true); });
  F.grain(c, 0.04, Math.round(t * 30)); // keeps the soft gradient from showing steps after compression
}
// the picture fades into the page at the top, so a headline can stand there
function scrim(c, a, h = 520) {
  if (a <= 0.01) return;
  const g = c.createLinearGradient(0, 0, 0, h);
  [[0, 1], [0.6, 0.97], [0.82, 0.5], [1, 0]].forEach(([o, v]) => g.addColorStop(o, F.rgba('#fbf0f5', v * a)));
  c.fillStyle = g; c.fillRect(0, 0, W, h);
}
// a headline that slams in from below its own line and leaves upward
function headline(c, s, t, from, to, { y = 300, size = 104 } = {}) {
  const a = tween(t, from, from + 0.42, ease.arriveLong), b = tween(t, to - 0.22, to, ease.leave);
  if (a <= 0 || b >= 1) return;
  c.save();
  c.beginPath(); c.rect(0, y - size * 0.72, W, size * 1.44); c.clip();
  F.label(c, s, CX, y + size * 1.5 * (1 - a) - size * 1.5 * b, { size, weight: 600, color: C.ink });
  c.restore();
}

// ---------- 1. the feed: one post per beat; the direction changes with every bar ----------
const steps = (t) => { const n = (t - 0.05) / B, i = Math.floor(n); return Math.max(0, i + ease.arriveLong(clamp((n - i) / 0.8))); };
const PATH = [[0, 0]];
for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [1, 0]]) for (let i = 0; i < 3; i++) { const [x, y] = PATH[PATH.length - 1]; PATH.push([x + dx * 850, y + dy * 1010]); }
PATH.push([PATH[12][0] + 850, PATH[12][1]]);
const lean = F.track([
  { t: 0, v: { r: -0.1, z: 1, tilt: 0.42 } }, { t: 1.35, v: { r: -0.06, z: 1.05, tilt: 0.36 }, ease: ease.linear },
  { t: 1.8, v: { r: 0.1, z: 1.0, tilt: 0.5 }, ease: ease.arriveLong }, { t: 2.66, v: { r: 0.07, z: 1.06, tilt: 0.44 }, ease: ease.linear },
  { t: 3.1, v: { r: -0.14, z: 0.96, tilt: 0.55 }, ease: ease.arriveLong }, { t: 3.96, v: { r: -0.1, z: 1.04, tilt: 0.46 }, ease: ease.linear },
  { t: 4.4, v: { r: 0.06, z: 1.08, tilt: 0.3 }, ease: ease.arriveLong }, { t: T.stop, v: { r: 0.03, z: 1.14, tilt: 0.24 }, ease: ease.linear },
  { t: 5.95, v: { r: -1.6, z: 0.01, tilt: 0 }, ease: ease.inOutSoft },
]);
function feed(c, t) {
  const w = lean(t), s = Math.min(12, steps(t)), i = Math.floor(s), f = s - i, a = PATH[i], b = PATH[Math.min(13, i + 1)], x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), z = w.z * (1 + 0.05 * punch(t));
  background(c, t, 1, -x * 0.05, -y * 0.05);
  if (t < 5.95) F.plane(c, film, { tilt: w.tilt, dist: 2300 }, (o) => {
    o.translate(CX, 1130); o.rotate(w.r); o.scale(z, z); o.translate(-x, -y);
    PATH.forEach(([px, py], n) => {
      const d = Math.hypot(px - x, py - y); if (d > 2300) return;
      const near = 1 - clamp(d / 900); // the post in front stands a little larger than its neighbours
      F.photo(o, FEED[n % FEED.length], { x: px, y: py, w: 700 * (0.9 + 0.1 * near), h: 875 * (0.9 + 0.1 * near), r: 44, shadow: 0.3, edge: 0 });
    });
  });
  scrim(c, 1 - tween(t, T.stop, T.stop + 0.3), 600);
  [['You post.', -0.4, 1.35], ['And post.', 1.35, 2.66], ['And post.', 2.66, 3.96], ['And guess.', 3.96, T.stop + 0.12]].forEach(([s2, p, q]) => headline(c, s2, t, p, q, { y: 300, size: 178 }));
  ask(c, t);
}
// ---------- 2. silence: the question, then the site's own link box ----------
const boxY = 1010;
function ask(c, t) {
  const up = tween(t, T.box - 0.05, T.box + 0.45, ease.inOut), out = tween(t, T.app - 0.14, T.app + 0.1, ease.leave);
  [['What', 'should', 'you'], ['post', 'next?']].forEach((line, l) => {
    const size = 114, gap = 29, ws = line.map((s) => F.measure(c, s, { size, weight: 600 })), total = ws.reduce((a, b) => a + b, 0) + gap * (line.length - 1);
    let x = CX - total / 2;
    line.forEach((s, i) => { const k = pop(t, T.ask + (l * 3 + i) * 0.11, 0.45), y = 750 + l * 132 - 170 * up - 300 * out; around(c, x + ws[i] / 2, y, 0.5 + 0.5 * k, () => F.label(c, s, x, y, { size, weight: 600, align: 'left', color: C.ink, alpha: clamp(k * 2) * (1 - out) })); x += ws[i] + gap; });
  });
}
const URL_TEXT = 'instagram.com/pocado';
function linkBox(c, t) {
  const k = pop(t, T.box, 0.5), y = boxY, gone = tween(t, T.app + 0.06, T.app + 0.24);
  if (k <= 0 || gone >= 1) return;
  const press = Math.sin(Math.PI * clamp((t - T.app + 0.12) / 0.3));
  c.save(); c.globalAlpha *= 1 - gone;
  sheet(c, CX - 490 * k, y - 78, 980 * k, 156, { r: 40, shadow: 1.3 });
  const n = Math.floor(URL_TEXT.length * tween(t, T.type, T.type + 0.9, ease.linear)), a = clamp(k * 3 - 2);
  F.label(c, n ? URL_TEXT.slice(0, n) : 'Paste your channel link', CX - 450, y + 2, { size: 46, weight: n ? 600 : 400, align: 'left', color: n ? C.ink : C.muted, alpha: a });
  if (n && n < URL_TEXT.length) { const x = CX - 446 + F.measure(c, URL_TEXT.slice(0, n), { size: 46, weight: 600 }); c.fillStyle = C.magenta; c.fillRect(x, y - 30, 4, 60); }
  c.save(); c.globalAlpha *= a; button(c, 'Get started', CX + 318, y, 312, 124, { press, size: 40 }); c.restore();
  c.restore();
}
const firstClick = (c, t) => { const p = tween(t, 7.05, 7.78, ease.inOut), o = tween(t, T.app + 0.2, T.app + 0.42); if (p > 0 && o < 1) cursor(c, lerp(1150, CX + 350, p), lerp(1700, boxY + 14, p), { s: 1.35, press: invLerp(T.app - 0.06, T.app + 0.4, t), alpha: 1 - o }); };

// ---------- 3. the app: the camera swings around one screen, then whips to the next ----------
const at = (p, z, drop = 130) => ({ x: p.x, y: p.y - drop / z, z });
const cam = F.track([
  { t: T.app, v: { ...at(LIB, 1.04, 80), r: 0, tilt: 0 } },
  { t: 8.6, v: { ...at(LIB, 0.84, 40), r: -0.34, tilt: 0.78 }, ease: ease.arrive },
  { t: 9.05, v: { ...at(LIB, 0.88, 40), r: -0.24, tilt: 0.7 }, ease: ease.linear },
  { t: 9.6, v: { ...at(LIB, 1.0), r: 0.04, tilt: 0.24 }, ease: ease.inOut },
  { t: 10.49, v: { ...at(LIB, 1.02), r: -0.045, tilt: 0.16 }, ease: ease.inOutSoft }, { t: T.lift, v: { ...at(LIB, 1.05), r: 0.012, tilt: 0 }, ease: ease.inOutSoft },
  { t: 13.0, v: { ...at(INS, 0.35, 0), r: 0.7, tilt: 0.95 }, ease: ease.linear }, // moved while the rose covers the app
  { t: 13.75, v: { ...at(INS, 0.98), r: -0.075, tilt: 0.4 }, ease: ease.arriveLong },
  { t: 15.45, v: { ...at(INS, 1.06), r: 0.05, tilt: 0.04 }, ease: ease.inOutSoft },
  { t: 16.25, v: { ...at(COH, 0.97), r: -0.09, tilt: 0.44 }, ease: ease.inOut },
  { t: 18.0, v: { ...at(COH, 1.06), r: 0.05, tilt: 0.05 }, ease: ease.inOutSoft },
  { t: 18.85, v: { ...at(IDEA, 0.97), r: 0.09, tilt: 0.42 }, ease: ease.inOut },
  { t: 20.85, v: { ...at(IDEA, 1.06), r: -0.02, tilt: 0 }, ease: ease.inOutSoft },
  { t: 21.6, v: { ...at(IDEA, 0.6, 0), r: -0.3, tilt: 0.5 }, ease: ease.inOutSoft },
]);
const view = (t) => { const v = { ...cam(t) }; v.z *= 1 + 0.03 * punch(t); v.x += 9 * Math.sin(t * 1.3); v.y += 7 * Math.cos(t * 1.7); v.r += 0.007 * Math.sin(t * 1.9); return v; };
const toScreen = (v, x, y) => { const dx = (x - v.x) * v.z, dy = (y - v.y) * v.z, c = Math.cos(v.r), s = Math.sin(v.r); return F.onPlane(film, { tilt: v.tilt }, CX + dx * c - dy * s, 960 + dx * s + dy * c); };
function board(c, t) {
  const v = view(t), open = tween(t, T.app, T.app + 0.45, ease.arriveLong);
  F.plane(c, film, { tilt: v.tilt }, (o) => {
    o.translate(CX, 960); o.rotate(v.r); o.scale(v.z, v.z); o.translate(-v.x, -v.y);
    if (open < 1) { const h = lerp(150, SH + 300, open), y = lerp(v.y + (boxY - 960) / v.z, LIB.y, open), m = lerp(0, 150, open); F.rr(o, -SW / 2 - m, y - h / 2, SW + 2 * m, h, 50); o.clip(); } // the link box grows into the window
    app(o, t, T, F.picture('mark'), v);
  });
}
function appScene(c, t) {
  const v = view(t), away = tween(t, T.lift, T.lift + 0.45, smooth) * (1 - tween(t, T.ins - 0.06, T.ins + 0.2, smooth)), under = tween(t, T.brief + 0.02, T.brief + 0.4, smooth), off = Math.max(away, under);
  background(c, t, 1, -v.x * 0.08, -v.y * 0.06);
  if (off < 0.99) F.layer(c, { blur: 26 * off, alpha: 1 - off }, (o) => board(o, t));
  const heads = [['Every post, labelled', 9.3, T.lift + 0.05], ['See what works', T.ins + 0.35, T.coh + 0.1], ['Compare with your cohort', T.coh + 0.3, T.idea + 0.1], ['Know what to film', T.idea + 0.3, T.brief + 0.05]];
  scrim(c, Math.max(...heads.map(([, a, b]) => F.windowed(t, a - 0.2, b + 0.15, 0.3, 0.25))), 440);
  heads.forEach(([s, a, b], i) => headline(c, s, t, a, b, { y: 270, size: [100, 124, 78, 112][i] }));
  if (t < T.app + 1) { ask(c, t); linkBox(c, t); firstClick(c, t); }
  const p = tween(t, 20.0, 20.82, ease.inOut), o = tween(t, T.brief + 0.1, T.brief + 0.3); // the pointer presses Open brief
  if (t > T.lift && t < T.ins + 0.6) winner(c, t);
  if (t > T.brief) brief(c, t);
  if (p > 0 && o < 1) { const [x, y] = toScreen(v, OPEN.x + 150, OPEN.y + 14); cursor(c, lerp(1180, x, p), lerp(1900, y, p), { s: 1.35, press: invLerp(T.brief - 0.06, T.brief + 0.4, t), alpha: 1 - o }); }
}

// ---------- 4. the winning post lifts out, turns once, breaks into dots; the dots are the rose ----------
const GX = 28, GY = 37, PX = new Map();
function pixels(name) { // the post as 28 x 37 colours, a few less than the rose has dots, so no hole shows
  if (!PX.has(name)) { const s = F.scratch('px' + name, GX, GY), o = s.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(F.picture(name), 0, 0, GX, GY); const d = o.getImageData(0, 0, GX, GY).data; PX.set(name, Array.from({ length: GX * GY }, (_, i) => `#${[0, 1, 2].map((m) => d[i * 4 + m].toString(16).padStart(2, '0')).join('')}`)); }
  return PX.get(name);
}
const SITE_ROSE = ['#961e68', '#b8327f', '#d668a8']; // the three colours the site's dots cycle through
const roseColor = (i, t) => { const u = (t * 0.6 + F.hash(i * 3) * 1.4 + Math.hypot(...ROSE[i]) * 0.9) % 3, a = Math.floor(u); return F.mixColor(SITE_ROSE[a], SITE_ROSE[(a + 1) % 3], smooth(invLerp(0.7, 1, u - a))); };
const ORDER = ROSE.map((_, i) => i).sort((a, b) => F.hash(a * 13 + 5) - F.hash(b * 13 + 5)).map((v) => Math.floor(v * (GX * GY) / ROSE.length));
const WIN = { x: CX, y: 930, w: 700, h: 875 };
function winner(c, t) {
  const v = view(T.lift), q = tile(BEST), [sx, sy] = toScreen(v, q.x, q.y), up = tween(t, T.lift, T.lift + 0.55, ease.inOut), burst = tween(t, T.ins - 0.02, T.ins + 0.5, ease.leave);
  const x = lerp(sx, WIN.x, up), y = lerp(sy, WIN.y, up) - 110 * Math.sin(Math.PI * up), w = lerp(q.w * v.z, WIN.w, up), h = lerp(q.h * v.z, WIN.h, up);
  if (t < T.dots + 0.08) {
    const turn = Math.cos(Math.PI * 2 * up);
    F.haze(c, x, y, 760, C.pink, 0.3 * up);
    c.save(); c.translate(x, y); c.transform(Math.max(0.03, Math.abs(turn)), 0.12 * Math.sin(Math.PI * 2 * up), 0, 1, 0, 0);
    F.photo(c, 'question', { x: 0, y: 0, w, h, r: 34 + 10 * up, edge: 0, shadow: 0.4, alpha: 1 - tween(t, T.dots - 0.02, T.dots + 0.08) });
    const a = 1 - tween(t, T.dots - 0.1, T.dots), k = w / 390;
    F.pill(c, { x: 0, y: h / 2 - 78 * k, w: 246 * k, h: 106 * k, fill: C.magenta, alpha: a }); F.label(c, '2.1×', 0, h / 2 - 76 * k, { size: 62 * k, weight: 700, alpha: a });
    c.restore();
  }
  if (t >= T.dots - 0.02) {
    const px = pixels('question'), R = 370 * (1 + 0.05 * Math.sin((t - T.dots) * 7) * tween(t, 12.7, 12.9)), spin = 0.12 * (t - 12.8);
    ROSE.forEach(([u, vv], i) => {
      const k = ORDER[i], gx = k % GX, gy = Math.floor(k / GX), d = F.hash(i * 5 + 1), p = tween(t, T.dots + d * 0.28, T.dots + 0.55 + d * 0.38, ease.inOut);
      const x0 = WIN.x + (gx + 0.5 - GX / 2) / GX * WIN.w, y0 = WIN.y + (gy + 0.5 - GY / 2) / GY * WIN.h, x1 = u * Math.cos(spin) - vv * Math.sin(spin), y1 = u * Math.sin(spin) + vv * Math.cos(spin);
      const sw = Math.sin(Math.PI * p) * (0.7 + 0.9 * F.hash(i + 9)), dx = lerp(x0, CX + x1 * R, p) - CX, dy = lerp(y0, 930 + y1 * R, p) - 930, cs = Math.cos(sw), sn = Math.sin(sw), far = 1 + 0.35 * Math.sin(Math.PI * p) + burst * (3 + 5 * d);
      c.globalAlpha = 1 - smooth(burst);
      c.fillStyle = mix(px[k], roseColor(i, t), smooth(p));
      c.beginPath(); c.arc(CX + (dx * cs - dy * sn) * far, 930 + (dx * sn + dy * cs) * far, lerp(14, 6.1 + 1.9 * F.hash(i + 2), p) * (1 + burst * 3), 0, 7); c.fill();
    });
    c.globalAlpha = 1;
  }
}

// ---------- 5. the brief: the suggested post grows out of the app, its three frames land on the beat ----------
const FRAMES = [['thousand', 'Ask the question', T.brief], ['step', 'Show the steps', T.brief + 2 * B], ['auto', 'End on the answer', T.brief + 4 * B]];
const DECK = { x: CX, y: 1090, w: 780, h: 975 };
function brief(c, t) {
  const close = tween(t, T.whirl - 0.1, T.whirl + 0.3, ease.inOut);
  if (close >= 1) return;
  const v = view(T.brief), [sx, sy] = toScreen(v, PREVIEW.x, PREVIEW.y);
  F.plane(c, film, { tilt: 0.1 + 0.1 * Math.sin((t - T.brief) * 2.6) }, (o) => FRAMES.forEach(([name, , t0], i) => {
    if (t < t0) return;
    const k = i ? pop(t, t0, 0.62) : tween(t, t0, t0 + 0.55, ease.arriveLong), back = FRAMES.slice(i + 1).reduce((s, [, , tn]) => s + tween(t, tn, tn + 0.5, ease.arriveLong), 0);
    const x = (i ? lerp(1650, DECK.x, k) : lerp(sx, DECK.x, k)) - back * 70, y = (i ? DECK.y : lerp(sy, DECK.y, k)) - back * 46, s = (i ? 1 : lerp(PREVIEW.w * v.z / DECK.w, 1, k)) * (1 - 0.07 * back) * (1 + 0.02 * punch(t)) * (1 - 0.8 * close);
    const rot = (i ? 0.45 * (1 - k) : lerp(previewTurn(T.brief) + v.r, 0.02, k)) - 0.07 * back + 0.012 * Math.sin(t * 2.3 + i) + close * 1.2;
    around(o, x, lerp(y, 960, close), s, () => F.photo(o, name, { x, y: lerp(y, 960, close), w: DECK.w, h: DECK.h, r: 52, shadow: 0.35, edge: 0, alpha: 1 - smooth(close), dim: 0.16 * back, dimColor: '#f3dbe8' }), rot);
  }));
  FRAMES.forEach(([, s, t0], i) => headline(c, s, t, t0 + (i ? 0.02 : 0.25), i < 2 ? FRAMES[i + 1][2] + 0.06 : T.whirl + 0.05, { y: 340, size: 112 }));
}

// ---------- 6. two rings of posts turn around the promise, then fall into the rose ----------
function whirl(c, t) {
  const out = tween(t, T.whirl - 0.05, T.whirl + 0.7, ease.arriveLong), g = tween(t, T.gather, T.logo - 0.06, ease.leave), turn = 2.2 * (t - T.whirl) + 1.0 * (t - T.whirl) ** 2 + 5 * g, open = out * (1 - g);
  const list = ['question', 'sleep', 'thousand', 'month', 'lock', 'grow'].map((n, i) => { const low = i % 2, a = Math.floor(i / 2) / 3 * Math.PI * 2 + (low ? -turn + 1 : turn), z = Math.sin(a); return { n, a, z, x: CX + Math.cos(a) * 430 * open, y: 960 + ((low ? 1 : -1) * 560 + z * 60) * open, s: (0.78 + 0.26 * z) * lerp(0.3, 1, out) * (1 - 0.95 * g) }; }).sort((p, q) => p.z - q.z);
  const put = (o, p) => { o.save(); o.translate(p.x, p.y); o.transform(1 - 0.35 * Math.abs(Math.cos(p.a)), 0.16 * Math.cos(p.a), 0, 1, 0, 0); o.scale(p.s, p.s); F.photo(o, p.n, { x: 0, y: 0, w: 420, h: 525, r: 36, shadow: 0.3, edge: 0 }); o.restore(); };
  F.blurLayer(c, 6 * (1 - g), (o) => list.filter((p) => p.z < -0.4).forEach((p) => put(o, p)));
  list.filter((p) => p.z >= -0.4).forEach((p) => put(c, p));
  const o = tween(t, T.gather - 0.05, T.gather + 0.25, ease.leave);
  if (o < 1) ['Know what', 'to post next'].forEach((s, i) => { const k = pop(t, T.whirl + 0.25 + i * B / 2, 0.5); if (k > 0) around(c, CX, 960, (0.6 + 0.4 * k) * (1 + 0.05 * punch(t)) * (1 - o), () => F.label(c, s, CX, 880 + i * 168, { size: 158, weight: 700, color: C.ink, alpha: clamp(k * 2) })); });
}

// ---------- 7. the logo ----------
const MH = 168;
function ending(c, t) {
  background(c, t, 1 + 0.5 * Math.exp(-3 * Math.max(0, t - T.logo)) * tween(t, T.gather, T.logo), -IDEA.x * 0.08, -IDEA.y * 0.06 * (1 - tween(t, T.whirl, T.logo, ease.inOutSoft)));
  if (t < T.logo) whirl(c, t);
  if (t < T.whirl + 0.35) brief(c, t);
  const mark = F.picture('mark'), word = F.picture('word'), mw = mark.width * MH / mark.height, ww = word.width * MH / word.height, total = mw + 30 + ww, k = Math.min(1, 940 / total), near = 1 + 0.03 * tween(t, T.logo, T.end, ease.linear);
  const born = tween(t, T.logo - 0.32, T.logo + 0.12, ease.arriveLong), go = tween(t, T.logo + 0.34, T.logo + 0.95, ease.inOut);
  if (born <= 0) return;
  c.save(); c.translate(CX, 900); c.scale(near, near); c.translate(-CX, -900);
  const LY = 800, x0 = CX - total * k / 2, x = lerp(CX, x0 + mw * k / 2, go), y = lerp(900, LY, go), R = lerp(380 * born, MH * k / 2, go), hit = 1 + 0.12 * Math.sin(Math.PI * clamp((t - T.logo) / 0.35)), solid = tween(t, T.logo + 0.7, T.logo + 0.95, smooth);
  F.haze(c, CX, 900, 900, C.pink, 0.26 * born * (1 - go));
  if (solid < 1) ROSE.forEach(([u, v], i) => {
    const d = F.hash(i * 5 + 1), p = tween(t, T.logo - 0.32 + d * 0.12, T.logo + 0.02 + d * 0.16, ease.arrive), a = (1 - p) * (1.4 + d * 1.5), far = p * (1 + 0.5 * Math.sin(Math.PI * p) * d) * hit;
    c.globalAlpha = 1 - solid; c.fillStyle = mix(roseColor(i, t), C.magenta, go);
    c.beginPath(); c.arc(x + (u * Math.cos(a) - v * Math.sin(a)) * far * R, y + (u * Math.sin(a) + v * Math.cos(a)) * far * R, Math.max(1.4, R / 46 * lerp(0.82, 1.1, go)), 0, 7); c.fill();
  });
  c.globalAlpha = solid; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(mark, x0, LY - MH * k / 2, mw * k, MH * k); c.globalAlpha = 1;
  const wp = tween(t, T.logo + 0.62, T.logo + 1.25, ease.arriveLong), wx = x0 + (mw + 30) * k, from = Math.max(wx - 6, x + R + 22); // never over the rose
  if (wp > 0) { c.save(); c.beginPath(); c.rect(from, LY - MH, Math.max(0, wx - 6 + (ww * k + 20) * wp - from), MH * 2); c.clip(); c.drawImage(word, wx - 70 * (1 - wp), LY - MH * k / 2, ww * k, MH * k); c.restore(); }
  headline(c, 'The AI that grows your social media', t, T.logo + 0.95, 40, { y: 990, size: 53 });
  const b = pop(t, T.logo + 1.25, 0.55), press = Math.sin(Math.PI * clamp((t - 28.25) / 0.32));
  around(c, CX, 1180, b, () => button(c, 'Get started', CX, 1180, 440, 140, { size: 52, press, r: 34 }));
  F.label(c, 'rosaville.ai', CX, 1334 + 30 * (1 - tween(t, T.logo + 1.5, T.logo + 1.9)), { size: 50, weight: 600, color: C.magenta, alpha: tween(t, T.logo + 1.5, T.logo + 1.9) });
  const p = tween(t, 27.5, 28.2, ease.inOut);
  if (p > 0) cursor(c, lerp(1180, CX + 170, p), lerp(1780, 1212, p), { s: 1.35, press: invLerp(28.25, 28.7, t) });
  c.restore();
}

film = F.defineFilm({
  title: 'Rosaville', duration: T.end, fps: 30, seed: 5, images: { ...images, mark: 'assets/mark.png', word: 'assets/word.png' },
  music: { path: 'assets/summer-presto-edit.wav', gain: 1 },
  peaks: [
    { from: 0, to: T.stop, samples: 32 }, { from: T.stop, to: 6.2, samples: 16 }, { from: T.app, to: 8.6, samples: 14 }, { from: 9.05, to: 9.6, samples: 16 },
    { from: T.lift, to: T.dots, samples: 14 }, { from: T.dots, to: 12.9, samples: 8 }, { from: 13.05, to: 13.6, samples: 20 }, { from: 15.5, to: 16.25, samples: 32 }, { from: 18.0, to: 18.85, samples: 32 }, { from: T.brief, to: 21.4, samples: 12 },
    { from: 21.8, to: 22.2, samples: 18 }, { from: 22.67, to: 23.1, samples: 18 }, { from: T.whirl - 0.1, to: T.logo, samples: 18 }, { from: T.logo, to: 27.1, samples: 10 },
  ],
  scenes: [
    { id: 'feed', from: 0, to: T.app, draw: (c, t) => { feed(c, t); linkBox(c, t); firstClick(c, t); } },
    { id: 'app', from: T.app, to: T.whirl - 0.1, draw: appScene },
    { id: 'end', from: T.whirl - 0.1, to: T.end, draw: ending },
  ],
  cues: [
    { t: T.stop - 0.05, type: 'whoosh', gain: 0.5 }, ...Array.from({ length: 10 }, (_, i) => ({ t: T.type + i * 0.09, type: 'type', gain: 0.5 })), { t: T.app, type: 'tap', gain: 0.8 }, { t: 9.2, type: 'whoosh', gain: 0.4 },
    { t: T.lift + 0.1, type: 'whoosh', gain: 0.5 }, { t: T.ins - 0.1, type: 'whoosh', gain: 0.6 }, { t: 15.75, type: 'whoosh', gain: 0.4 }, { t: 18.35, type: 'whoosh', gain: 0.4 }, { t: T.brief, type: 'tap', gain: 0.7 }, { t: T.gather + 0.3, type: 'whoosh', gain: 0.6 }, { t: T.logo, type: 'thud', gain: 0.6 }, { t: 28.3, type: 'tap', gain: 0.8 },
  ],
});
export default film;
