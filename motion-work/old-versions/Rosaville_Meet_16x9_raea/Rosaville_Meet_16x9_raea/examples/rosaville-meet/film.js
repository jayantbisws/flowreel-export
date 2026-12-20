// Rosaville, "Meet" study: 17 s, 1920 x 1080, 30 fps.
// A beat-for-beat motion study of a reference promo's first 17 seconds, redrawn in Rosaville's own colours, mark, type and words.
// Every key time below is the measured time of the same event in the reference.
import * as F from '../../engine/index.js';
const { ease, tween, lerp, clamp, smooth, hash } = F;
const W = 1920, H = 1080, CX = 960, CY = 540, FAM = 'Helvetica', TRACK = -0.06; // Helvetica, tracking -60, never italic

// ---------- colours: all from the Rosaville project (site ramp + the accents of its films) ----------
const PAPER = '#fffafb', T2 = '#f1dfe9', T4 = '#d9a7c6', T5 = '#c77dab', PLUM = '#961e68', NIGHT = '#14081e', INK = '#14081e', MUTED = '#4d4456', WHITE = '#ffffff';
const PINK = '#ff4fa8', CORAL = '#ff9672', VIOLET = '#a08bff', VIO2 = '#7a5cff', BLUSH = '#ffc4e0';
F.setPaper(true);

// ---------- words: change them here, the motion follows ----------
const COPY = {
  bubble: 'Today', a: 'Most creators', b: 'on social media', typed: 'guess what to post',
  turn: ['but that’s about', 'to', 'change'], meet: 'Meet', name: 'Rosaville',
  lead: 'Know your', four: ['hook', 'format', 'topic', 'style'], // the four reasons named on rosaville.ai
  big: 'Clearer', than: ['than', 'ever', 'before'], join: 'Join', others: ['Join other', 'creators'], verb: 'tracking',
  from: 7400, to: 18900, unit: 'median views', note: 'example cohort from rosaville.ai', // 18.9k is the site's own example
};
export const T = { zoom: 0.45, out: 1.1, grid: 1.36, line: 1.55, cursor: 2.62, type: 2.72, typed: 3.52, small: 3.0, brackets: 3.58, turn: 4.9, meet: 6.15, logo: 6.93, bloom: 7.7, dark: 8.83, words: [9.15, 9.48, 9.65, 9.82], hit: 10.36, big: 10.43, than: [11.17, 11.48, 11.65], white: 12.2, join: 12.45, others: 13.05, wipe: 13.58, verb: 13.86, count: 14.72, unit: 16.4, end: 17 };

// ---------- small tools ----------
const col = (a, b = a, k = 0, alpha = 1) => F.rgba(F.mixColor(a, b, k), alpha);
const setF = (c, size, w) => { c.font = F.font(size, w, FAM); c.textBaseline = 'alphabetic'; };
const wid = (c, s, size, w = 400) => { c.save(); setF(c, size, w); const v = c.measureText(s).width + Math.max(0, [...s].length - 1) * TRACK * size; c.restore(); return v; };
const gap = (c, size, w = 400) => wid(c, ' ', size, w) + 2 * TRACK * size; // a word space inside a tracked line
// every letter is placed by hand so the tracking is exact; fn(i) may move or fade single letters: { dy, a }
function glyphs(c, s, x, y, size, w, fn) {
  setF(c, size, w); c.textAlign = 'left'; const base = c.globalAlpha;
  [...s].forEach((ch, i) => { const m = fn ? fn(i) : null; if (m && m.a !== undefined) { if (m.a <= 0.004) return; c.globalAlpha = base * clamp(m.a); } c.fillText(ch, x + c.measureText(s.slice(0, i)).width + i * TRACK * size, y + (m?.dy || 0)); });
  c.globalAlpha = base;
}
function txt(c, s, x, y, size, { w = 400, color = INK, alpha = 1, align = 'left' } = {}, fn) {
  if (alpha <= 0.004) return;
  const x0 = align === 'center' ? x - wid(c, s, size, w) / 2 : align === 'right' ? x - wid(c, s, size, w) : x;
  c.save(); c.globalAlpha *= clamp(alpha); c.fillStyle = color; glyphs(c, s, x0, y, size, w, fn); c.restore();
}
function blob(c, x, y, r, color, a) { // a soft cloud of colour
  if (a <= 0.004 || r <= 1) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, F.rgba(color, a)); g.addColorStop(0.45, F.rgba(color, a * 0.55)); g.addColorStop(0.75, F.rgba(color, a * 0.16)); g.addColorStop(1, F.rgba(color, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
const paper = (c) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); };
function hazes(c, t, a = 1) { // the pink weather at the edges of the paper scenes
  const d = (i) => F.drift(t, i, 40, 0.35);
  blob(c, 1000 + d(1).x, -90 + d(1).y, 560, PINK, 0.5 * a);
  blob(c, 2010 + d(2).x, 520 + d(2).y, 600, PINK, 0.55 * a);
  blob(c, 420 + d(3).x, 1190 + d(3).y, 560, PINK, 0.42 * a);
  blob(c, -120 + d(4).x, 560 + d(4).y, 460, VIOLET, 0.3 * a);
}
const aboutCentre = (c, s, fn) => { c.save(); c.translate(CX, CY); c.scale(s, s); c.translate(-CX, -CY); fn(); c.restore(); };

// ---------- the Rosaville mark, as redrawn for its launch film ----------
function petal(c, s, qx, qy) {
  const u = s / 74; c.save(); c.scale(qx * u, qy * u); c.translate(-37, -37); c.beginPath();
  c.moveTo(33, 0); c.bezierCurveTo(24, 0, 17, 7.4, 17, 16.5); c.bezierCurveTo(7.6, 16.5, 0, 24, 0, 33); c.lineTo(20, 33); c.bezierCurveTo(27.2, 33, 33, 27.2, 33, 20); c.closePath(); c.fill(); c.restore();
}
function mark(c, x, y, s, { rot = 0, color = WHITE, alpha = 1 } = {}) {
  if (alpha <= 0.004) return;
  c.save(); c.globalAlpha *= clamp(alpha); c.translate(x, y); c.rotate(rot); c.fillStyle = color;
  for (const [qx, qy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) petal(c, s, qx, qy);
  c.restore();
}

// ---------- 1. a field of bubbles; we push in on one that says "Today"; the field cools into a dot grid ----------
const ZOOM = F.track([{ t: 0, v: 1 }, { t: T.zoom, v: 1.85, ease: ease.expoOut }, { t: T.out, v: 2.0, ease: ease.linear }, { t: T.grid, v: 0.48, ease: ease.inOut }, { t: 1.85, v: 0.27, ease: ease.arrive }]);
const STEP = 320, ROW = 277, BUB = [];
for (let r = -9; r <= 9; r++) for (let q = -12; q <= 12; q++) { if (!r && !q) continue; const id = (r + 20) * 50 + q + 20; BUB.push({ gx: (q + (r & 1 ? 0.5 : 0)) * STEP, gy: r * ROW, a: hash(id * 3 + 1), b: hash(id * 3 + 2), k: hash(id * 3 + 3) }); }
let L1 = null; // where the first line and its mark sit
const line1 = (c) => { if (L1) return L1; const size = 84, g = 28, m = 62, wa = wid(c, COPY.a, size), wb = wid(c, COPY.b, size), x0 = CX - (wa + wb + 2 * g + m) / 2; return (L1 = { size, x0, wa, markX: x0 + wa + g + m / 2, xb: x0 + wa + 2 * g + m, m }); };
const DOT_R = F.track([{ t: T.out, v: 240 }, { t: T.grid, v: 44, ease: ease.inOut }, { t: 1.5, v: 28, ease: ease.linear }]);
function bubbles(c, t) {
  const z = ZOOM(t), j = 1 - tween(t, T.out, T.grid, smooth), grow = tween(t, 0, 0.5, ease.expoOut), pale = tween(t, T.out - 0.02, T.grid - 0.02, smooth);
  const hole = lerp(-200, 4200, tween(t, 1.2, 1.8, ease.linear)), gone = 1 - tween(t, 1.5, 1.82, smooth);
  for (const u of BUB) {
    const x = u.gx + (u.a - 0.5) * STEP * 0.5 * j, y = u.gy + (u.b - 0.5) * STEP * 0.5 * j;
    const r = lerp(118, lerp(66 * (0.7 + 0.6 * u.k), 120 * (0.85 + 0.3 * u.k), grow), j) * z, sx = CX + x * z, sy = CY + y * z;
    if (sx < -r || sx > W + r || sy < -r || sy > H + r) continue;
    const a = clamp((Math.hypot(x, y) - hole) / 300) * gone * lerp(1, 0.6, pale); if (a <= 0.004) continue;
    const un = sx / W, vn = sy / H, kv = clamp(1.25 - Math.hypot(un, vn * 1.3) / 0.62), kc = clamp((vn - 0.5) / 0.5);
    const base = F.mixColor(F.mixColor(F.mixColor(PINK, VIOLET, kv), CORAL, kc * 0.9), T2, pale * 0.78);
    const g = c.createRadialGradient(sx - r * 0.2, sy - r * 0.28, 0, sx, sy, r);
    g.addColorStop(0, col(base, WHITE, 0.3 * (1 - pale), a)); g.addColorStop(0.62, col(base, base, 0, a)); g.addColorStop(0.93, col(base, PLUM, 0.07 * (1 - pale), a)); g.addColorStop(1, col(base, base, 0, 0));
    c.fillStyle = g; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
  }
  // the one bubble that carries the word: it survives, shrinks to a dot and becomes the mark in the next line
  const L = line1(c), r = t < T.out ? lerp(55, 120, grow) * z : DOT_R(t), k = tween(t, 1.46, 1.66, smooth), x = lerp(CX, L.markX, tween(t, 1.5, 1.92, ease.inOut));
  if (k < 1) {
    const g = c.createRadialGradient(x - r * 0.2, CY - r * 0.28, 0, x, CY, r);
    g.addColorStop(0, col(PINK, WHITE, 0.25, 1 - k)); g.addColorStop(0.62, col(PINK, PINK, 0, 1 - k)); g.addColorStop(0.94, col(PINK, PLUM, 0.12, 1 - k)); g.addColorStop(1, col(PINK, PLUM, 0.12, 0));
    c.fillStyle = g; c.beginPath(); c.arc(x, CY, r, 0, 7); c.fill();
    txt(c, COPY.bubble, x, CY + r * 0.125, r * 0.36, { w: 700, color: WHITE, align: 'center', alpha: tween(t, 0.2, 0.38) * (1 - tween(t, T.out, T.out + 0.16)) });
  }
  mark(c, x, CY - 2, L.m * lerp(0.7, 1, tween(t, 1.46, 1.8, ease.expoOut)), { color: PLUM, alpha: k * (1 - tween(t, 2.56, 2.62)), rot: lerp(-1.6, 0, tween(t, 1.46, 1.9, ease.expoOut)) });
}
// ---------- 2. the first line runs in around the mark ----------
function lineOne(c, t) {
  const L = line1(c), y = CY + L.size * 0.35, out = 1 - tween(t, 2.56, 2.62); let x = L.x0;
  const run = tween(t, T.line, T.line + 0.42, ease.expoOut); // the words travel together and light up one after the other
  COPY.a.split(' ').forEach((s, i) => { txt(c, s, x - 300 * (1 - run), y, L.size, { alpha: tween(t, T.line + i * 0.1, T.line + 0.16 + i * 0.1) * out }); x += wid(c, s, L.size) + gap(c, L.size); });
  const p = tween(t, 1.76, 2.12, ease.expoOut); txt(c, COPY.b, L.xb + 50 * (1 - p), y + 26 * (1 - p), L.size, { alpha: p * 1.4 * out });
}
// ---------- 3. a cursor types the problem, huge, and the camera falls back; brackets close around it ----------
const CURSOR_X = F.track([{ t: T.cursor, v: CX }, { t: 2.85, v: 1150, ease: ease.linear }, { t: T.small, v: 1400, ease: ease.linear }]);
function rainbow(c, x0, y0, x1, y1, stops = [VIOLET, PINK, CORAL]) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; }
function typing(c, t) {
  const n = Math.floor(clamp((t - T.type) / (T.typed - T.type)) * COPY.typed.length + 1e-6), s = COPY.typed.slice(0, n), k = tween(t, T.small, T.small + 0.2, ease.inOut);
  const size = lerp(360, 84, k), w = k < 0.5 ? 700 : 400, x0 = lerp(CURSOR_X(t) - wid(c, s, 360, 700), CX - wid(c, COPY.typed, 84) / 2, k), y = CY + size * 0.35;
  const sc = 1 - 0.24 * tween(t, 4.55, T.turn, ease.leave);
  aboutCentre(c, sc, () => {
    txt(c, s, x0, y, size, { w });
    if (t < T.typed + 0.1) { const x = x0 + wid(c, s, size, w) + size * 0.07; c.fillStyle = rainbow(c, 0, y - size * 0.86, 0, y + size * 0.14); c.fillRect(x, y - size * 0.86, size * 0.075, size); }
  });
  // brackets: in from both sides, then they keep closing in
  const p = tween(t, T.brackets, T.brackets + 0.22, ease.expoOut); if (p <= 0) return;
  const close = tween(t, T.brackets + 0.1, T.turn, ease.leave), off = lerp(lerp(1300, 760, p), 450, close), bs = lerp(640, 400, close), by = CY + bs * 0.3;
  const draw = (o) => { for (const [ch, d] of [['(', -1], [')', 1]]) { o.save(); setF(o, bs, 700); o.textAlign = 'center'; o.fillStyle = rainbow(o, 0, by - bs * 0.8, 0, by + bs * 0.2, [PINK, BLUSH, VIOLET]); o.fillText(ch, CX + d * off, by); o.restore(); } };
  F.blurLayer(c, 22, draw, { alpha: 0.55 * p }); c.save(); c.globalAlpha *= p; draw(c); c.restore();
}
// ---------- 4. the turn: three beats of one sentence, and the weather comes in ----------
function turn(c, t) {
  hazes(c, t, tween(t, T.turn + 0.05, T.turn + 0.6, smooth));
  const [a, b, d] = COPY.turn, size = 84, sp = gap(c, size), wa = wid(c, a, size), wb = wid(c, b, size), x0 = CX - (wa + wb + wid(c, d, size) + 2 * sp) / 2;
  const k = tween(t, T.turn + 0.05, T.turn + 0.4, ease.inOut), s1 = lerp(116, size, k), y = CY + size * 0.35;
  aboutCentre(c, 1 - 0.3 * tween(t, 5.93, T.meet, ease.leave), () => {
    txt(c, a, lerp(CX - wid(c, a, 116) / 2, x0, k), CY + s1 * 0.35, s1, {});
    const p = tween(t, 5.22, 5.46, ease.expoOut); txt(c, b, x0 + wa + sp, y + 30 * (1 - p), size, { alpha: p * 2 });
    const q = tween(t, 5.38, 5.62, ease.expoOut); txt(c, d, x0 + wa + wb + 2 * sp + 34 * (1 - q), y + 24 * (1 - q), size, { alpha: q * 1.5, color: col(T5, INK, tween(t, 5.42, 5.75)) });
  });
}
// ---------- 5. "Meet": in the brand's own gradient, out of the blur ----------
function meet(c, t) {
  hazes(c, t, 1);
  const size = lerp(470, 400, tween(t, T.meet, T.logo, ease.linear)), w = wid(c, COPY.meet, size, 700), p = tween(t, T.meet, T.meet + 0.32, ease.arrive), x0 = CX - w / 2 - 90 * (1 - p), y = CY + size * 0.36;
  const draw = (o) => txt(o, COPY.meet, x0, y, size, { w: 700, color: rainbow(o, x0, 0, x0 + w, 0) }, (i) => ({ a: tween(t, T.meet + 0.02 + i * 0.055, T.meet + 0.16 + i * 0.055) }));
  F.blurLayer(c, 46 * (1 - p), draw);
}
// ---------- 6. the name: letters rise on violet, a sun comes up behind them, the bud opens into the mark ----------
function logo(c, t) {
  c.fillStyle = VIOLET; c.fillRect(0, 0, W, H);
  const up = tween(t, 7.02, 7.95, ease.arrive), cy = lerp(2560, 1400, up) - 110 * tween(t, 7.9, T.dark, ease.linear), core = tween(t, 7.45, 8.15, smooth), R = 1300;
  const g = c.createRadialGradient(CX, cy, 0, CX, cy, R);
  g.addColorStop(0, col(PINK, CORAL, core)); g.addColorStop(0.36, col(PINK, CORAL, core)); g.addColorStop(0.45, col(PINK, PLUM, 0.12)); g.addColorStop(0.6, PINK); g.addColorStop(0.8, col(PINK, BLUSH, 0.7, 0.9)); g.addColorStop(1, col(BLUSH, BLUSH, 0, 0));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const size = 300, m = 250, space = 54, w = wid(c, COPY.name, size, 700), x0 = CX - (m + space + w) / 2, y = CY + size * 0.35, k = tween(t, T.logo, T.logo + 0.4, ease.expoOut);
  const sc = lerp(1.75, 0.8, k) + 0.2 * tween(t, T.logo + 0.3, T.dark, ease.linear);
  c.save(); c.translate(CX + 520 * (1 - k), CY); c.scale(sc, sc); c.translate(-CX, -CY);
  const b = tween(t, T.bloom, T.bloom + 0.34, ease.expoOut), mx = x0 + m / 2, pulse = 1 + 0.06 * Math.sin((t - T.logo) * 9) * (1 - b);
  if (b < 1) { c.save(); c.globalAlpha = 1 - b; c.fillStyle = WHITE; c.beginPath(); c.arc(mx, CY, lerp(86, 60, b) * pulse, 0, 7); c.fill(); c.restore(); }
  mark(c, mx, CY, lerp(150, m, b), { alpha: b * 1.6, rot: lerp(-Math.PI / 2, 0, b) });
  txt(c, COPY.name, x0 + m + space, y, size, { w: 700, color: WHITE }, (i) => { const p = tween(t, T.logo + 0.02 + i * 0.04, T.logo + 0.3 + i * 0.04, ease.expoOut); return { a: p * 1.3, dy: 130 * (1 - p) }; });
  c.restore();
}
// ---------- 7. night: two spheres drift toward each other while four words tick past; they touch ----------
const key = (v) => F.track(v.map(([t, x, y, r, e]) => ({ t, v: { x, y, r }, ease: e || ease.linear })));
const TOP = key([[T.dark, 560, -230, 330], [9.5, 860, -200, 340], [9.9, 1330, -90, 400], [10.17, 1500, 230, 520], [T.hit, 1480, 400, 780, ease.leave]]);
const LOW = key([[T.dark, 1280, 1090, 280], [9.5, 960, 1160, 290], [9.9, 500, 1120, 310], [10.17, 230, 930, 400], [T.hit, 500, 640, 840, ease.leave]]);
function sphere(c, { x, y, r }, inner, outer, rim) {
  const g = c.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.05, x, y, r);
  g.addColorStop(0, col(inner)); g.addColorStop(0.7, col(outer)); g.addColorStop(0.965, col(outer, rim, 0.45)); g.addColorStop(0.992, col(rim, WHITE, 0.4)); g.addColorStop(1, col(rim, rim, 0, 0));
  blob(c, x, y, r * 1.25, rim, 0.22); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
function night(c, t) {
  c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
  blob(c, 1560, 960, 1000, VIO2, 0.42); blob(c, 240, 260, 760, PLUM, 0.3);
  sphere(c, LOW(t), F.mixColor(PINK, CORAL, 0.35), F.mixColor(PINK, PLUM, 0.25), BLUSH);
  sphere(c, TOP(t), F.mixColor(VIOLET, WHITE, 0.25), VIO2, VIOLET);
  const list = [COPY.lead, ...COPY.four], at = [T.dark, ...T.words, 10.3];
  list.forEach((s, i) => { if (t < at[i] || t >= at[i + 1]) return; const p = tween(t, at[i], at[i] + 0.12, ease.expoOut); txt(c, s, CX, CY + 23 + 16 * (1 - p), 66, { w: 700, color: WHITE, align: 'center', alpha: (0.4 + p) * (i === 4 ? 1 - tween(t, 10.2, 10.3) : 1) }); });
  // the touch: a flare where the two rims meet
  const f = tween(t, 10.24, T.hit + 0.04, ease.leave); if (f <= 0) return;
  blob(c, 990, 520, 260 + 900 * f, CORAL, 0.5 * f); blob(c, 990, 520, 120 + 700 * f, WHITE, f);
  c.save(); c.translate(990, 520); c.rotate(-0.62); c.fillStyle = col(WHITE, WHITE, 0, f);
  for (const [a, b] of [[900 * f, 14], [12, 330 * f]]) { c.beginPath(); c.ellipse(0, 0, a, b, 0, 0, 7); c.fill(); }
  c.restore();
}
// ---------- 8. the promise, big, then small; a warm light grows from below until the frame is paper again ----------
function big(c, t) {
  c.fillStyle = PINK; c.fillRect(0, 0, W, H);
  const cool = 1 - tween(t, 10.95, 11.25, smooth); blob(c, -80, -160, 1000, VIO2, 0.95 * cool); blob(c, 2000, -160, 1000, VIO2, 0.95 * cool); blob(c, CX, -500, 1100, VIOLET, 0.8 * cool);
  const warm = tween(t, T.big, T.white, ease.linear); blob(c, CX, 1300, lerp(760, 1500, warm), CORAL, 1); blob(c, CX, 1420, lerp(500, 1150, warm), CORAL, 0.9);
  const pale = tween(t, 11.0, T.white, ease.linear); blob(c, CX, 1560, lerp(200, 1150, pale), F.mixColor(BLUSH, PAPER, 0.5), pale);
  if (t < T.than[0] - 0.02) { // the big word
    const size = lerp(350, 410, tween(t, T.big, T.than[0], ease.linear)), y = CY + size * 0.35;
    const g = c.createLinearGradient(0, y - size * 0.72, 0, y); g.addColorStop(0, WHITE); g.addColorStop(1, col(WHITE, BLUSH, 0.75)); txt(c, COPY.big, CX, y, size, { w: 700, color: g, align: 'center' });
  } else { // the small line grows word by word and stays centred
    const size = 98, sp = gap(c, size, 700), ws = COPY.than.map((s) => wid(c, s, size, 700)), ks = T.than.map((q) => tween(t, q, q + 0.2, ease.expoOut));
    const total = ws[0] + ks[1] * (sp + ws[1]) + ks[2] * (sp + ws[2]), out = tween(t, 12.28, T.join, ease.leave), y = CY + 92 - 50 * out; let x = CX - total / 2;
    COPY.than.forEach((s, i) => { const a = clamp(ks[i] * 1.2) * (1 - out); if (i < 2) txt(c, s, x, y + (i ? 0 : 24 * (1 - ks[0])), size, { w: 700, color: WHITE, alpha: a }); else F.blurLayer(c, 16 * (1 - ks[2]), (o) => txt(o, s, x, y, size, { w: 700, color: WHITE, alpha: a })); x += ws[i] + sp; });
  }
  const f = 1 - tween(t, T.big, T.big + 0.16); if (f > 0) { c.fillStyle = col(WHITE, WHITE, 0, f * 0.85); c.fillRect(0, 0, W, H); } // the flare dies away
  const wo = tween(t, T.white - 0.02, T.join + 0.03, ease.leave); if (wo > 0) { const r = 2700 * wo, g = c.createRadialGradient(CX, 1350, 0, CX, 1350, r); g.addColorStop(0, PAPER); g.addColorStop(0.72, PAPER); g.addColorStop(1, col(PAPER, PAPER, 0, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}
// ---------- 9. the invitation: one word, then the line, wiped away for a verb whose letters settle ----------
function join(c, t) {
  hazes(c, t, tween(t, T.join, T.join + 0.4, smooth));
  if (t < T.others) { const s = lerp(1.14, 1, tween(t, T.join, T.others, ease.arrive)); aboutCentre(c, s, () => txt(c, COPY.join, CX, CY + 72, 210, { align: 'center', alpha: tween(t, T.join - 0.03, T.join + 0.1) })); return; }
  if (t < T.verb - 0.02) {
    const size = 84, [a, b] = COPY.others, sp = gap(c, size), wa = wid(c, a, size), wb = wid(c, b, size), k = tween(t, 13.22, 13.4, ease.expoOut), total = wa + k * (sp + wb), x0 = CX - total / 2, p = tween(t, T.wipe, T.wipe + 0.24, ease.inOut);
    c.save(); c.beginPath(); c.rect(CX - (total / 2 + 20) * (1 - p), 0, (total + 40) * (1 - p), H); c.clip();
    txt(c, a, x0, CY + 30, size); txt(c, b, x0 + wa + sp + 24 * (1 - k), CY + 30, size, { alpha: k * 1.3 }); c.restore(); return;
  }
  txt(c, COPY.verb, CX, CY + 52, 150, { align: 'center' }, (i) => { const p = tween(t, T.verb + i * 0.022, T.verb + 0.26 + i * 0.022, ease.expoOut); return { a: p * 1.6, dy: (hash(i * 5 + 2) - 0.5) * 90 * (1 - p) }; });
}
// ---------- 10. the number counts while the line it measures draws itself underneath ----------
const PTS = (() => { const k = [[-260, 840], [-30, 810], [330, 700], [640, 850], [880, 640], [1010, 590], [1240, 572], [1500, 572]], out = []; // a smooth curve through the key points
  for (let i = 1; i < k.length - 2; i++) for (let s = 0; s < 40; s++) { const u = s / 40, [p0, p1, p2, p3] = [k[i - 1], k[i], k[i + 1], k[i + 2]], f = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u * u * u); out.push([f(0), f(1)]); }
  return out; })();
const still = (t) => Math.round(t * 30) / 30; // the number changes once per frame
function counter(c, t) {
  hazes(c, t, 1);
  const p = 1 - (1 - clamp((t - 14.6) / 1.72)) ** 3, v = Math.round(lerp(COPY.from, COPY.to, 1 - (1 - clamp((still(t) - 14.6) / 1.72)) ** 3)), s = v.toLocaleString('en-US');
  // the number: bold and upright, each digit in its own cell so it never shakes
  const size = 340, y = 520, x = lerp(560, CX, tween(t, T.count, 15.35, ease.arrive)), cell = wid(c, '0', size, 700) + TRACK * size, cw = [...s].map((ch) => (ch === ',' ? cell * 0.5 : cell)), total = cw.reduce((a, b) => a + b, 0);
  c.save(); c.translate(x, y); setF(c, size, 700); c.textAlign = 'center'; const g = c.createLinearGradient(0, -size * 0.72, 0, 0); g.addColorStop(0, INK); g.addColorStop(1, col(INK, T5, 0.5)); c.fillStyle = g; c.globalAlpha = tween(t, T.count - 0.02, T.count + 0.1);
  let cx = -total / 2; [...s].forEach((ch, i) => { c.fillText(ch, cx + cw[i] / 2, 0); cx += cw[i]; }); c.restore();
  // the line
  const n = Math.max(2, Math.round(p * (PTS.length - 1) * 0.86)), pts = PTS.slice(0, n + 1), tip = pts[n];
  F.blurLayer(c, 30, (o) => { o.beginPath(); o.moveTo(pts[0][0], H + 80); pts.forEach(([a, b]) => o.lineTo(a, b + 10)); o.lineTo(tip[0], H + 80); o.closePath(); const f = o.createLinearGradient(0, 0, 1300, 0); f.addColorStop(0, col(VIOLET, VIO2, 0.3, 0.75)); f.addColorStop(0.4, col(PINK, BLUSH, 0.35, 0.6)); f.addColorStop(0.75, col(PINK, BLUSH, 0.6, 0.35)); f.addColorStop(1, col(CORAL, CORAL, 0, 0.3)); o.fillStyle = f; o.fill(); });
  c.save(); c.lineWidth = 24; c.lineCap = 'round'; c.lineJoin = 'round'; const sg = c.createLinearGradient(0, 0, 1260, 0); sg.addColorStop(0, VIOLET); sg.addColorStop(0.3, PINK); sg.addColorStop(0.72, col(PINK, PLUM, 0.25)); sg.addColorStop(0.9, CORAL); sg.addColorStop(1, col(CORAL, BLUSH, 0.3)); c.strokeStyle = sg;
  c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); c.restore();
  blob(c, tip[0], tip[1], 90, WHITE, 0.95); c.fillStyle = WHITE; c.beginPath(); c.arc(tip[0], tip[1], 22, 0, 7); c.fill();
}
// ---------- 11. what was counted ----------
function unit(c, t) {
  hazes(c, t, 0.45);
  const p = tween(t, T.unit, T.unit + 0.3, ease.expoOut); txt(c, COPY.unit, CX, 690 + 22 * (1 - p), 66, { align: 'center', alpha: 0.3 + p });
  txt(c, COPY.note, CX, 764, 32, { align: 'center', color: MUTED, alpha: tween(t, T.unit + 0.12, T.unit + 0.4) });
}

const ticks = (a, b, n, type, gain) => Array.from({ length: n }, (_, i) => ({ t: lerp(a, b, i / (n - 1)), type, gain, pan: [-0.2, 0, 0.2][i % 3] }));
export default F.defineFilm({
  title: 'Rosaville: Meet (17 s study)', width: W, height: H, duration: T.end, fps: 30, seed: 3,
  fonts: [[400, 'Regular'], [700, 'Bold']].map(([weight, n]) => ({ family: FAM, weight, path: `fonts/NimbusSans-${n}.otf`, installed: 'Helvetica' })), // the Mac draws with its own Helvetica; Nimbus Sans has the same widths
  chapters: [['Bubbles', 0, T.line], ['Most creators', T.line, T.cursor], ['Typed', T.cursor, T.turn], ['The turn', T.turn, T.meet], ['Meet', T.meet, T.logo], ['Rosaville', T.logo, T.dark], ['Four words', T.dark, T.big], ['Clearer', T.big, T.join], ['Join', T.join, T.count], ['The count', T.count, T.end]],
  background: (c) => paper(c),
  cues: [
    { t: 0.12, type: 'whoosh', gain: 0.5 }, { t: 0.3, type: 'pop', gain: 0.5 }, { t: 1.3, type: 'whoosh', gain: 0.45 }, { t: 1.9, type: 'pop', gain: 0.35, pan: -0.1 },
    ...ticks(T.type, T.typed, COPY.typed.length, 'type', 1.5), { t: T.small + 0.15, type: 'whoosh', gain: 0.3 }, { t: T.brackets + 0.14, type: 'whoosh', gain: 0.4 }, { t: T.brackets + 0.2, type: 'tap', gain: 0.5 },
    { t: T.turn + 0.03, type: 'thud', gain: 0.35 }, { t: 5.25, type: 'tap', gain: 0.5 }, { t: 5.42, type: 'tap', gain: 0.6, pan: 0.2 }, { t: T.meet + 0.2, type: 'rise', gain: 0.45 },
    { t: T.logo + 0.02, type: 'thud', gain: 0.6 }, { t: 7.3, type: 'whoosh', gain: 0.35 }, { t: T.bloom + 0.1, type: 'chime', gain: 0.55, pan: -0.3 },
    { t: T.dark + 0.02, type: 'thud', gain: 0.5 }, ...T.words.map((t, i) => ({ t, type: 'tick', gain: 1.3, pan: i * 0.2 - 0.3 })), { t: 10.22, type: 'rise', gain: 0.4 }, { t: T.hit, type: 'shimmer', gain: 0.8 }, { t: T.big + 0.02, type: 'thud', gain: 0.7 },
    ...T.than.map((t) => ({ t: t + 0.03, type: 'tap', gain: 0.55 })), { t: 12.38, type: 'whoosh', gain: 0.45 }, { t: T.join + 0.08, type: 'pop', gain: 0.5 }, { t: T.others, type: 'tap', gain: 0.5 }, { t: 13.24, type: 'tap', gain: 0.5, pan: 0.2 },
    { t: T.wipe + 0.16, type: 'whoosh', gain: 0.25 }, { t: T.verb + 0.12, type: 'pop', gain: 0.5 }, { t: T.count + 0.05, type: 'rise', gain: 0.45 }, ...ticks(14.8, 16.0, 16, 'tick', 0.7), { t: T.unit + 0.04, type: 'chime', gain: 0.5 },
  ].sort((a, b) => a.t - b.t),
  peaks: [{ from: 0, to: 0.5, samples: 12 }, { from: T.out, to: 1.6, samples: 14 }, { from: 2.95, to: 3.25, samples: 16 }, { from: T.brackets, to: 3.85, samples: 12 }, { from: T.logo, to: 7.4, samples: 14 }, { from: 10.15, to: 10.45, samples: 14 }, { from: T.white, to: T.join + 0.1, samples: 8 }],
  scenes: [
    { id: 'bubbles', from: 0, to: T.cursor, draw: bubbles }, { id: 'line', from: T.line, to: T.cursor, draw: lineOne }, { id: 'typing', from: T.cursor, to: T.turn, draw: typing },
    { id: 'turn', from: T.turn, to: T.meet, draw: turn }, { id: 'meet', from: T.meet, to: T.logo, draw: meet }, { id: 'logo', from: T.logo, to: T.dark, draw: logo },
    { id: 'night', from: T.dark, to: T.big, draw: night }, { id: 'big', from: T.big, to: T.join + 0.03, draw: big }, { id: 'join', from: T.join, to: T.count, draw: join },
    { id: 'counter', from: T.count, to: T.unit, draw: counter }, { id: 'unit', from: T.unit, to: T.end, draw: unit },
  ],
  post: (c, t) => F.dither(c, 1.6, Math.round(t * 30)),
});
