// Example film: Ledgerly, an invented bookkeeping product.
// One unbroken shot, six scenes. Every transition turns something on screen into the next scene.
import * as F from '../../engine/index.js';

const { ease, tween, move, lerp, clamp, smooth, stagger, drift, invLerp } = F;
const W = 1080, H = 1920, CX = 540;

// ---------- theme: the only block to change for a new brand ----------
const C = { teal: '#35c6ad', peach: '#f2a679', sky: '#6cc3ee', rose: '#e87f95', ink: '#0e1715', night: '#030807' };
const WORLD = { colors: ['#1f9488', '#eeb08c', '#f3e6cf'], shadow: '#04110f', angle: 0.5, seed: 3 };
const GRAIN = 0.1;
const ORB = ['#35c6ad', '#f2a679', '#f4fbf6'];

// ---------- beats (seconds) ----------
const T = { rows: 2.0, squash: 3.45, open: 3.95, match: 4.7, merge: 6.6, dive: 7.45, diveEnd: 8.15, ask: 8.5, answer: 9.7, pan: 11.8, panEnd: 15.3, iris: 15.85, irisEnd: 16.55, pages: 16.55, ringOn: 17.4, shrink: 19.25, shrinkEnd: 20.05, fill: 21.5, logo: 22.2, word: 22.55, end: 25.4 };
let film;

// ---------- scene 1: loose payments fall, then become tidy rows, then one line ----------
const SLIPS = [
  ['Coffee', '4.20', C.peach], ['Train ticket', '38.00', C.sky], ['Software', '29.00', C.teal], ['Client lunch', '61.50', C.rose], ['Print shop', '17.80', C.peach], ['Hotel', '142.00', C.sky], ['Invoice 0147', '+ 2,400', C.teal],
];
const r1 = F.rng(11);
const START = SLIPS.map((_, i) => ({ x: 170 + ((i * 397) % 760), y: -250 + i * 205 + r1.range(-50, 50), rot: r1.range(-0.16, 0.16), v: r1.range(380, 620) }));
const FAR = Array.from({ length: 9 }, (_, i) => ({ x: r1.range(60, 1020), y: -500 + i * 250, rot: r1.range(-0.3, 0.3), v: r1.range(170, 260), c: r1.pick([C.teal, C.peach, C.sky, C.rose]) }));
const NEAR = [{ x: 130, y: 160, rot: 0.22, v: 1150, c: C.teal }, { x: 985, y: 900, rot: -0.2, v: 1250, c: C.peach }, { x: 820, y: -900, rot: 0.14, v: 1150, c: C.sky }, { x: 190, y: -1500, rot: -0.18, v: 1250, c: C.rose }];

function slip(ctx, { x, y, w = 470, h = 104, rot = 0, name, amount, color, alpha = 1, text = 1 }) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  F.card(ctx, { x: 0, y: 0, w, h, r: Math.min(22, h / 2), alpha, fill: '#0e0f10', edge: 0.18, lift: 0.07, light: color, lightAmount: 0.62, see: name && h > 24 ? 1 : 0, frost: 9 });
  const a = alpha * text;
  F.glowDot(ctx, -w / 2 + 46, 0, 8, color, a, 5);
  if (name) {
    F.label(ctx, name, -w / 2 + 84, 1, { size: 34, weight: 500, align: 'left', alpha: a });
    F.label(ctx, amount, w / 2 - 36, 1, { size: 34, weight: 500, align: 'right', color: amount.startsWith('+') ? C.teal : '#aeb5b3', alpha: a });
  } else { // unreadable planes: a bar stands in for the text
    F.pill(ctx, { x: 12, y: 0, w: w * 0.45, h: 14, fill: '#8a9291', alpha: a * 0.6 });
  }
  ctx.restore();
}
function fallScene(ctx, t) {
  F.setLight({ x: 900, y: -300 });
  F.stage(ctx, film, { light: '#222726', lx: 0.95, ly: 0.95 });
  const calm = tween(t, T.rows, T.squash, smooth);
  F.haze(ctx, 900, 380, 760, C.teal, 0.2 * (1 - calm)); F.haze(ctx, 120, 1250, 700, C.peach, 0.15 * (1 - calm));
  const gone = tween(t, T.rows + 0.2, T.rows + 1.2, ease.leave);
  // a fall that never stops on its own, but loses speed as order takes over
  const fall = (v) => v * (t - 0.28 * tween(t, 0.6, 3.2, ease.linear) * t);
  F.blurLayer(ctx, 7, (c) => FAR.forEach((s) => slip(c, { x: s.x, y: s.y + fall(s.v) + gone * 900, rot: s.rot + t * 0.05, w: 250, h: 58, color: s.c })), { alpha: 0.6 * (1 - gone) });
  SLIPS.forEach(([name, amount, color], i) => {
    const s = START[i], t0 = stagger(T.rows, i, 0.07), p = tween(t, t0, t0 + 0.95, ease.inOut);
    const q = tween(t, T.squash + i * 0.015, T.open, ease.leaveHard);
    slip(ctx, {
      x: lerp(s.x, CX, p), y: lerp(lerp(s.y + fall(s.v), 594 + i * 122, p), 960, q), rot: lerp(s.rot + (i % 2 ? 0.05 : -0.05) * t, 0, p),
      w: lerp(lerp(470, 720, p), 860, q), h: lerp(104, 3, q), name, amount, color, text: 1 - smooth(invLerp(0, 0.45, q)),
    });
  });
  F.blurLayer(ctx, 15, (c) => NEAR.forEach((s) => slip(c, { x: s.x, y: s.y + s.v * t, rot: s.rot, w: 760, h: 170, color: s.c })), { alpha: 0.75 });
  const q = tween(t, T.squash + 0.2, T.open, ease.leave);
  if (q > 0) lineGlow(ctx, 960, 860, q);
}
function lineGlow(ctx, y, w, a) {
  if (a <= 0.01) return;
  ctx.save();
  const g = ctx.createLinearGradient(CX - w / 2, 0, CX + w / 2, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.95 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(CX - w / 2, y - 1.5, w, 3);
  ctx.translate(CX, y); ctx.scale(w * 0.42, 70);
  const h = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  h.addColorStop(0, F.rgba(C.teal, 0.3 * a)); h.addColorStop(1, F.rgba(C.teal, 0));
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = h; ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

// ---------- scene 2: the line opens into receipts above and bank entries below; they find each other ----------
const TOP = [['receipt', C.peach], ['cart', C.sky], ['card', C.teal], ['doc', C.rose]];
const PAIR = [2, 0, 3, 1]; // top tile i belongs to bottom slot PAIR[i]
const AMOUNTS = ['38.00', '61.50', '4.20', '29.00']; // bottom slots
const slotX = (i) => 156 + i * 256;
function matchScene(ctx, t) {
  F.setLight({ x: lerp(900, 120, tween(t, T.open, T.dive, ease.inOutSoft)), y: -300 });
  F.stage(ctx, film, { light: '#222726', lx: lerp(0.95, 0.15, tween(t, T.open, T.dive, ease.inOutSoft)), ly: 0.95 });
  const open = tween(t, T.open, T.open + 0.95, ease.arriveLong), m = tween(t, T.merge, T.dive, ease.inOut);
  const yT = lerp(960, 560, open), yB = lerp(960, 1360, open), fade = 1 - smooth(invLerp(0.55, 1, m));
  lineGlow(ctx, yT + 112 * open, 860 * (1 - 0.4 * open), (1 - tween(t, T.open + 0.1, T.open + 0.9)) * 0.9);
  lineGlow(ctx, yB - 112 * open, 860 * (1 - 0.4 * open), (1 - tween(t, T.open + 0.1, T.open + 0.9)) * 0.9);
  const heads = tween(t, T.open + 0.35, T.open + 0.95) * (1 - tween(t, T.merge - 0.1, T.merge + 0.3));
  F.label(ctx, 'Receipts', CX, yT - 168, { size: 42, alpha: heads });
  F.label(ctx, 'Bank', CX, yB + 168, { size: 42, alpha: heads });
  const at = (x, y, i, k) => { const d = drift(t, i + k * 9, 7, 0.4); return [lerp(x + d.x, CX, m), lerp(y + d.y, 960, m)]; };
  TOP.forEach(([, color], i) => { // links first, so they sit behind the tiles
    const t0 = stagger(T.match, i, 0.27), [ax, ay] = at(slotX(i), yT, i, 0), [bx, by] = at(slotX(PAIR[i]), yB, PAIR[i], 1);
    const p = tween(t, t0, t0 + 0.6, ease.inOut);
    F.drawOn(ctx, F.connector([ax, ay + 92 * (1 - m)], [bx, by - 62 * (1 - m)]), p, { width: 2.4, color: F.mixColor(color, '#ffffff', 0.25), alpha: 0.85 * fade, tip: 6, tipColor: color, glow: color });
  });
  // each tile starts as a thin lit piece of the line, so the stage is never empty
  const grow = (i) => tween(t, stagger(T.open, i, 0.04), stagger(T.open, i, 0.04) + 0.8, ease.arriveLong);
  const born = (e) => 1 - smooth(invLerp(0.45, 1, e)); // the colour it inherits from the line, fading as it opens
  TOP.forEach(([name, color], i) => {
    const e = grow(i), [x, y] = at(slotX(i), lerp(960, 560, e), i, 0);
    const on = tween(t, stagger(T.match, i, 0.27) - 0.05, stagger(T.match, i, 0.27) + 0.25);
    const s = lerp(176, 120, m), h = lerp(7, s, e), w = lerp(244, s, e);
    F.card(ctx, { x, y, w, h, r: Math.min(s * 0.2, h / 2), light: color, lightAmount: Math.max(on, born(e)), alpha: fade, edge: 0.17, see: 1, spill: 0.3 });
    F.icon(ctx, name, x, y + 8 * e, s * 0.44 * lerp(0.6, 1, e), { alpha: smooth(invLerp(0.45, 0.85, e)) * fade });
  });
  AMOUNTS.forEach((v, j) => {
    const i = PAIR.indexOf(j), color = TOP[i][1], e = grow(3 - j), [x, y] = at(slotX(j), lerp(960, 1360, e), j, 1);
    const on = tween(t, stagger(T.match, i, 0.27) + 0.5, stagger(T.match, i, 0.27) + 0.85);
    const h = lerp(7, 120, e);
    F.card(ctx, { x, y, w: lerp(lerp(244, 216, e), 120, m), h, r: Math.min(24, h / 2), light: color, lightAmount: Math.max(on, born(e)), alpha: fade, edge: 0.17, see: 1, spill: 0.3 });
    F.label(ctx, v, x, y + 10 * e, { size: 38, alpha: smooth(invLerp(0.45, 0.85, e)) * fade * (1 - smooth(invLerp(0, 0.5, m))) });
  });
  const o = smooth(invLerp(0.5, 1, m));
  if (o > 0) {
    const r = lerp(34, 92, o);
    F.orb(ctx, { x: CX, y: 960, r, colors: ORB, t, lit: o, alpha: smooth(clamp(o * 2)), glow: 0.9 });
    F.icon(ctx, 'check', CX, 960, r * 0.95, { alpha: o * (1 - tween(t, T.dive, T.dive + 0.12)), width: 2.4 });
  }
}

// ---------- scenes 3 and 4: the bright world. Ask a question, then ride the chart line through the year ----------
const BARS = [0.34, 0.52, 0.3, 0.74, 0.46, 0.62, 1.0];
const MONTHS = ['July', 'August', 'September'];
const monthX = (i) => 1250 + i * 340;
const END_X = 540 + 2140; // camera stop: the tax pack card
// slow enough in the middle that every month can be read
const camX = F.track([{ t: 0, v: 540 }, { t: T.pan, v: 540 }, { t: T.panEnd, v: END_X, ease: F.bezier(0.42, 0, 0.4, 1) }]);
// the camera never rests completely: it pushes in while something is being read
const push = F.track([{ t: 0, v: 1 }, { t: T.answer, v: 1 }, { t: T.pan + 0.4, v: 1.05, ease: smooth }, { t: T.panEnd - 0.5, v: 1, ease: smooth }, { t: T.irisEnd, v: 1.05, ease: smooth }]);
const headRun = (t) => tween(t, T.pan - 0.25, T.panEnd - 0.6, F.bezier(0.42, 0, 0.35, 1)); // the line's own progress
function brightScene(ctx, t) {
  F.setLight({ x: lerp(160, 760, tween(t, T.pan, T.panEnd, ease.inOutSoft)), y: -260, power: 1.1 });
  F.world(ctx, film, t * 1.7 + (camX(t) - 540) * 0.0011, WORLD);
  F.grain(ctx, GRAIN, Math.round(t * 30)); // on the world only: the glass diffuses it away
  const z = move(t, T.dive, T.dive + 1.7, 1.22, 1, ease.arriveLong) * push(t);
  const cam = { x: camX(t), y: 960 + move(t, T.dive, T.dive + 1.7, -40, 0), zoom: z };
  // far plane: soft numbers of the same product
  F.blurLayer(ctx, 9, (c) => F.withCamera(c, film, cam, 0.55, () => {
    [[900, 470, '88.40'], [1500, 1690, '240.00'], [1860, 440, '1,920']].forEach(([x, y, s], i) => {
      const d = drift(t, i + 30, 16, 0.22);
      F.glass(c, { x: x + d.x, y: y + d.y, w: 330, h: 132, r: 50, tint: '#2b8d80', fill: 0.4, edge: 0.18 });
      F.label(c, s, x + d.x, y + d.y, { size: 50, weight: 600, alpha: 0.9 });
    });
  }), { alpha: 0.62 });

  F.withCamera(ctx, film, cam, 1, () => {
    // the question
    const q = tween(t, T.dive + 0.62, T.dive + 1.25, ease.arriveLong); // not before the orb is large: inside a small orb the white pill is just a bar
    F.bubble(ctx, { x: CX, y: lerp(820, 690, q), w: 820, h: 124, r: 62, alpha: clamp(q * 2) });
    F.icon(ctx, 'search', 206, lerp(820, 690, q), 46, { color: '#4b5a57', alpha: q, width: 2.2 });
    F.typeOn(ctx, 'Travel spend this month?', 256, lerp(820, 690, q) - 20, { size: 44, weight: 500, color: C.ink, maxWidth: 700, progress: tween(t, T.ask, T.ask + 0.95, ease.linear) });
    // the answer
    const a = tween(t, T.answer, T.answer + 0.75, ease.arriveLong);
    const y = lerp(1120, 1050, a);
    F.glass(ctx, { x: CX, y, w: 820, h: 500, r: 40, alpha: clamp(a * 1.6), tint: '#042a27', fill: 0.46, frost: 22 });
    F.label(ctx, 'Travel', 180, y - 188, { size: 34, align: 'left', alpha: a * 0.8 });
    F.label(ctx, F.count(1284.6, tween(t, T.answer + 0.1, T.answer + 1.5, ease.arriveLong), { prefix: '$', decimals: 2 }), 180, y - 108, { size: 92, weight: 600, align: 'left', alpha: a });
    const base = y + 190;
    BARS.forEach((v, i) => {
      const g = tween(t, stagger(T.answer + 0.4, i, 0.06), stagger(T.answer + 0.4, i, 0.06) + 0.8, ease.arriveLong), h = 190 * v * g, x = 180 + i * 104;
      if (h < 1) return;
      F.rr(ctx, x, base - h, 80, h, 14);
      ctx.fillStyle = F.rgba(i === 6 ? C.peach : '#ffffff', i === 6 ? 1 : 0.34); ctx.fill();
    });
    // the chart's base line runs on and becomes the year
    const run = tween(t, T.answer + 0.3, T.answer + 1.1, ease.arrive), go = headRun(t);
    const bendX = END_X - 640, endX = END_X - 310, x1 = lerp(lerp(180, 884, run), endX, go);
    // straight along the year, then an S-curve up into the hero card
    if (run > 0) F.drawOn(ctx, [[180, base], [Math.min(x1, bendX), base]], 1, { width: 4, color: '#ffffff', alpha: 0.92 });
    const climb = F.connector([bendX, base], [endX, 960], { axis: 'x' }), cp = invLerp(bendX, endX, x1);
    if (cp > 0) F.drawOn(ctx, climb, cp, { width: 4, color: '#ffffff', alpha: 0.92 });
    if (go > 0 && go < 1) F.glowDot(ctx, ...(cp > 0 ? F.pointAt(climb, cp) : [x1, base]), 9, '#ffffff', 1, 6);
    MONTHS.forEach((name, i) => {
      const x = monthX(i), p = smooth(invLerp(x - 90, x + 70, x1));
      if (p <= 0) return;
      const up = i % 2 === 1, cy = base + (up ? -1 : 1) * lerp(100, 190, p), hh = 176;
      F.drawOn(ctx, [[x, base], [x, cy + (up ? hh / 2 : -hh / 2)]], p, { width: 3, alpha: 0.8 });
      F.glass(ctx, { x, y: cy, w: 292, h: hh, r: 32, alpha: p, tint: '#042a27', fill: 0.46 });
      F.label(ctx, name, x, cy - 30, { size: 44, weight: 600, alpha: p });
      const ck = smooth(invLerp(x + 60, x + 200, x1));
      F.label(ctx, 'Closed', x + 20, cy + 36, { size: 34, weight: 400, alpha: 0.9 * ck });
      F.icon(ctx, 'check', x - 62, cy + 36, 38, { color: F.mixColor(C.teal, '#ffffff', 0.35), alpha: ck, width: 3 });
    });
    packCard(ctx, END_X, 960, smooth(invLerp(0.72, 1, go)), 0, t);
  });

  // near plane: large, out of focus, moves faster than the subject
  F.blurLayer(ctx, 17, (c) => F.withCamera(c, film, cam, 1.6, () => {
    const d = drift(t, 50, 22, 0.2);
    F.bubble(c, { x: 830 + d.x, y: 1700 + d.y, w: 780, h: 190, fill: '#06211e', alpha: 0.72, shadow: 0 });
    F.label(c, 'Flights 612.00', 830 + d.x, 1700 + d.y, { size: 70, alpha: 0.8 });
    F.bubble(c, { x: 60 + d.y, y: 440 + d.x, w: 560, h: 170, fill: '#ffffff', alpha: 0.85, shadow: 0 });
    F.label(c, 'Paid today', 110 + d.y, 440 + d.x, { size: 66, color: C.ink, alpha: 0.85 });
    F.bubble(c, { x: 1480, y: 520 + d.x, w: 700, h: 190, fill: '#ffffff', alpha: 0.8, shadow: 0 });
    F.label(c, 'Hotel 142.00', 1480, 520 + d.x, { size: 68, color: C.ink, alpha: 0.85 });
    F.bubble(c, { x: 2050, y: 1710 + d.y, w: 760, h: 190, fill: '#06211e', alpha: 0.7, shadow: 0 });
  }), { alpha: 1 - 0.95 * tween(t, T.panEnd - 0.9, T.panEnd) });
}

// The hero card that survives from the bright world into the dark. dark 0..1 blends its surface.
function packCard(ctx, x, y, a, dark, t, k = 1) {
  if (a <= 0.003) return;
  const w = 620 * k, h = 190 * k;
  if (dark < 1) F.glass(ctx, { x, y, w, h, r: 34 * k, tint: '#042a27', fill: 0.48, alpha: a * (1 - dark) });
  if (dark > 0) F.card(ctx, { x, y, w, h, r: 34 * k, alpha: a * dark, light: C.teal, lightAmount: 0.75, edge: 0.2, see: 1, frost: 16 });
  F.icon(ctx, 'doc', x - w / 2 + 84 * k, y, 78 * k, { alpha: a, width: 1.7 });
  F.label(ctx, 'Tax pack', x - w / 2 + 150 * k, y - 24 * k, { size: 50 * k, weight: 600, align: 'left', alpha: a });
  F.label(ctx, 'Filed and ready to send', x - w / 2 + 150 * k, y + 34 * k, { size: 32 * k, weight: 400, align: 'left', color: '#b9c4c1', alpha: a });
}

// ---------- scene 5: in the dark, pages rise from behind the card and a ring closes around them ----------
const PAGES = [['Profit', C.peach, -1, 0.82], ['Balance', C.sky, 1, 0.66], ['VAT', C.teal, 0, 0.9]];
function packStage(ctx) {
  F.setLight({ x: 200, y: -200 });
  F.stage(ctx, film, { light: '#1b2422', lx: 0.1, ly: 0.2, base: '#000000' });
}
function packScene(ctx, t) {
  packStage(ctx);
  const rise = tween(t, T.pages, T.pages + 1.0, ease.arriveLong);
  PAGES.forEach(([name, color, side, fillTo], i) => {
    const e = tween(t, stagger(T.pages + 0.05, i, 0.13), stagger(T.pages + 0.05, i, 0.13) + 0.95, ease.arriveLong);
    if (e <= 0) return;
    const d = drift(t, i + 70, 6, 0.4);
    ctx.save();
    ctx.translate(CX + side * 238 * e + d.x, lerp(1000, side ? 800 : 730, e) + d.y); ctx.rotate(side * 0.16 * e);
    F.card(ctx, { x: 0, y: 0, w: 262, h: 344, r: 26, alpha: clamp(e * 2.5), light: color, lightAmount: e, edge: 0.18, fill: '#0b0d0d', see: 1, frost: 10 });
    F.label(ctx, name, -96, -104, { size: 34, align: 'left', alpha: e });
    for (let l = 0; l < 5; l++) {
      const g = tween(t, T.pages + 0.5 + l * 0.07 + i * 0.1, T.pages + 1.1 + l * 0.07 + i * 0.1);
      const lw = 192 * (0.5 + 0.5 * F.hash(i * 7 + l)) * g * (l === 4 ? fillTo : 1);
      if (lw > 4) { F.rr(ctx, -96, -54 + l * 36, lw, 11, 5.5); ctx.fillStyle = l === 4 ? F.rgba(color, 0.9) : 'rgba(255,255,255,0.2)'; ctx.fill(); }
    }
    ctx.restore();
  });
  packCard(ctx, CX, lerp(960, 1080, rise), 1, 1, t, lerp(push(T.irisEnd), 1, rise));
  const p = tween(t, T.ringOn, T.shrink, ease.inOut);
  if (p > 0) {
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * p, R = 478, y = 900;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    if (t < T.shrink) { ctx.beginPath(); ctx.arc(CX, y, R, a0, a1); ctx.stroke(); }
    ctx.restore();
    if (p < 1) F.glowDot(ctx, CX + Math.cos(a1) * R, y + Math.sin(a1) * R, 7, C.teal, 1, 8);
  }
}

// ---------- scene 6: the ring is all that is left; it counts down, fills, and becomes the mark ----------
const RING_Y = 900, MARK_Y = 840, RING_R = 312;
// twelve hours as twelve lights; they go out one by one
function clock(ctx, x, y, r, t, alpha) {
  if (alpha <= 0.003) return;
  const hours = lerp(12, 0, tween(t, T.shrinkEnd + 0.15, T.shrinkEnd + 1.15, ease.inOut));
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i + 0.5) / 12 * Math.PI * 2, on = smooth(clamp(hours - (11 - i))), R = r - 44;
    if (on > 0.01) F.glowDot(ctx, x + Math.cos(a) * R, y + Math.sin(a) * R, 7, C.teal, on * alpha, 6);
    F.pill(ctx, { x: x + Math.cos(a) * R, y: y + Math.sin(a) * R, w: 12, h: 12, fill: '#ffffff', alpha: lerp(0.16, 1, on) * alpha });
  }
  F.label(ctx, `${Math.round(hours)}`, x, y - 26, { size: 210, weight: 600, alpha });
  F.label(ctx, 'hours a month', x, y + 118, { size: 46, weight: 400, color: '#d5dedb', alpha });
}
function endScene(ctx, t) {
  ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H);
  const fill = tween(t, T.fill, T.fill + 0.45, ease.inOutSoft), go = tween(t, T.logo, T.logo + 0.7, ease.inOut);
  F.haze(ctx, CX, RING_Y, 900, C.teal, 0.1 + 0.16 * fill * (1 - go));
  F.haze(ctx, CX * 0.4, H, 1000, '#0f4a42', 0.22 * tween(t, T.logo, T.logo + 1.2, smooth));
  if (t < T.shrinkEnd) {
    const rNow = F.shrinkToRing(ctx, film, tween(t, T.shrink, T.shrinkEnd, ease.inOutSoft), { x: CX, y: RING_Y, r1: RING_R, ringR: 478, base: null, stage: packStage }, (c) => packScene(c, t));
    clock(ctx, CX, RING_Y, rNow, t, tween(t, T.shrink + 0.5, T.shrinkEnd));
    return;
  }
  ctx.save();
  const near = 1 + 0.035 * tween(t, T.shrinkEnd, T.end, ease.linear); // slow push to the last frame
  ctx.translate(CX, 930); ctx.scale(near, near); ctx.translate(-CX, -930);
  const word = 'Ledgerly', size = 138, ww = F.measure(ctx, word, { size, weight: 600 }), mark = 54, gap = 34;
  const total = mark * 2 + gap + ww, mx = CX - total / 2 + mark;
  const r = lerp(lerp(RING_R, RING_R - 14, tween(t, T.shrinkEnd, T.fill, ease.arrive)), mark, go), x = lerp(CX, mx, tween(t, T.word, T.word + 0.75, ease.inOut)), y = lerp(RING_Y, MARK_Y, go);
  F.ring(ctx, { x, y, r, alpha: 1 - fill, width: 2.5, fill: null });
  F.orb(ctx, { x, y, r, colors: ORB, t: t * 1.6, lit: fill, alpha: fill, glow: 1 - go * 0.6 });
  // the message inside the ring
  const outT = 1 - tween(t, T.fill + 0.08, T.fill + 0.34);
  clock(ctx, x, y, r, t, outT);
  // the mark: three ledger lines inside the orb
  const mk = tween(t, T.word - 0.1, T.word + 0.4);
  [-0.34, 0, 0.34].forEach((o, i) => F.pill(ctx, { x: x + (i === 2 ? -r * 0.16 : 0), y: y + o * r, w: r * (i === 2 ? 0.62 : 0.94) * mk, h: r * 0.15, fill: '#ffffff', alpha: mk }));
  const wp = tween(t, T.word + 0.15, T.word + 0.95, ease.inOut);
  if (wp > 0) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x + r + gap * 0.5, y - size, (mx + mark + gap + ww + 12 - (x + r)) * wp, size * 2); ctx.clip();
    F.label(ctx, word, mx + mark + gap + (1 - wp) * 46, y + 2, { size, weight: 600, align: 'left', alpha: smooth(clamp(wp * 2)) });
    ctx.restore();
  }
  F.label(ctx, 'Books that close themselves', CX, 1010, { size: 46, weight: 400, color: '#d5dedb', alpha: tween(t, T.word + 0.75, T.word + 1.2) });
  const b = tween(t, T.word + 0.95, T.word + 1.5, ease.arriveLong);
  F.pill(ctx, { x: CX, y: 1172, w: lerp(16, 350, b), h: lerp(16, 112, b), alpha: clamp(b * 4) });
  F.label(ctx, 'Start free', CX, 1173, { size: 44 * lerp(0.7, 1, b), weight: 600, color: '#04100e', alpha: smooth(invLerp(0.3, 0.6, b)) });
  ctx.restore();
}

// small brand line at the top while the product is on show
function lockup(ctx, t) {
  const a = F.windowed(t, T.diveEnd + 0.15, T.shrink - 0.1, 0.5, 0.4);
  if (a <= 0) return;
  const w = F.measure(ctx, 'Ledgerly', { size: 44, weight: 600 });
  const x = CX - (w + 52) / 2 + 18;
  F.pill(ctx, { x, y: 146, w: 36, h: 36, alpha: a });
  [-6, 0, 6].forEach((o, i) => F.pill(ctx, { x: x - (i === 2 ? 2.5 : 0), y: 146 + o, w: i === 2 ? 11 : 17, h: 2.8, fill: '#0c2420', alpha: a }));
  F.label(ctx, 'Ledgerly', x + 34, 147, { size: 44, weight: 600, align: 'left', alpha: a });
}

// when the line's head reaches x: the months tick in time with the picture
const passes = (x) => { let t = T.pan; while (t < T.panEnd && lerp(884, END_X - 310, headRun(t)) < x) t += 1 / 60; return t; };

film = F.defineFilm({
  title: 'Ledgerly', duration: T.end, fps: 30, seed: 7,
  // samples: about one per 2 px that the fastest object travels while the shutter is open
  peaks: [
    { from: 0, to: 2.2, samples: 8 }, { from: 2.2, to: 3.2, samples: 10 }, { from: T.squash, to: T.open + 0.4, samples: 12 }, { from: T.merge + 0.1, to: T.dive, samples: 18 }, { from: T.dive, to: T.diveEnd + 0.15, samples: 20 },
    { from: T.pan + 0.2, to: T.panEnd - 0.7, samples: 32 }, { from: T.panEnd - 0.7, to: T.panEnd, samples: 8 }, { from: T.iris, to: T.irisEnd, samples: 4 }, { from: T.pages, to: T.pages + 0.5, samples: 8 }, { from: T.shrink, to: T.shrinkEnd, samples: 16 }, { from: T.logo, to: T.word + 1.0, samples: 12 },
  ],
  scenes: [
    { id: 'fall', from: 0, to: T.open, draw: fallScene },
    { id: 'match', from: T.open, to: T.diveEnd, draw: matchScene },
    { id: 'dive', from: T.dive, to: T.diveEnd, draw: (ctx, t) => F.flyInto(ctx, film, tween(t, T.dive, T.diveEnd, ease.leave), { x: CX, y: 960, r0: 92, rim: '#eafff8' }, (c) => brightScene(c, t)) },
    { id: 'bright', from: T.diveEnd, to: T.irisEnd, draw: (ctx, t) => brightScene(ctx, t) },
    { id: 'iris', from: T.iris, to: T.irisEnd, draw: (ctx, t) => { F.iris(ctx, film, tween(t, T.iris, T.irisEnd, ease.inOutSoft), { x: CX, y: 960, soft: 0.16, r0: 60, frame: Math.round(t * 30), rim: C.teal }, packStage); packCard(ctx, CX, 960, 1, tween(t, T.iris, T.irisEnd - 0.15, smooth), t, push(t)); } },
    { id: 'pack', from: T.irisEnd, to: T.shrink, draw: packScene },
    { id: 'end', from: T.shrink, to: T.end, draw: endScene },
  ],
  overlay: lockup,
  // diffusion on the finished frame: strong in the dark, gentle in the bright world
  post: (ctx, t) => F.bloom(ctx, { amount: lerp(0.62, 0.16, F.windowed(t, T.dive + 0.3, T.irisEnd, 0.4, 0.4)) * lerp(1, 0.4, tween(t, T.word + 0.7, T.word + 1.2)), // a glowing button washes out its own label
    threshold: lerp(0.4, 0.8, F.windowed(t, T.dive + 0.3, T.irisEnd, 0.4, 0.4)) }),
  cues: [
    { t: 0.5, type: 'whoosh', gain: 0.4 }, ...SLIPS.map((_, i) => ({ t: stagger(T.rows, i, 0.07) + 0.7, type: 'tick', pan: (i - 3) * 0.15 })),
    { t: T.open, type: 'rise' }, { t: T.open + 0.02, type: 'tap', gain: 1.2 },
    ...TOP.map((_, i) => ({ t: stagger(T.match, i, 0.27) + 0.55, type: 'pop', gain: 0.8, pan: (PAIR[i] - 1.5) * 0.4 })),
    { t: T.dive - 0.05, type: 'chime', gain: 0.8 }, { t: T.diveEnd - 0.1, type: 'whoosh', gain: 1.3 }, { t: T.diveEnd, type: 'thud' },
    ...Array.from({ length: 9 }, (_, i) => ({ t: T.ask + i * 0.105, type: 'type' })), { t: T.answer + 0.1, type: 'pop' }, { t: T.answer + 0.4, type: 'shimmer', gain: 0.7 },
    { t: T.pan + 1.1, type: 'whoosh', gain: 0.9 }, ...MONTHS.map((_, i) => ({ t: passes(monthX(i)), type: 'tick', gain: 1.3, pan: 0.2 })), { t: T.panEnd - 0.5, type: 'tap' },
    { t: T.irisEnd - 0.1, type: 'whoosh', gain: 0.7 }, { t: T.irisEnd, type: 'thud', gain: 0.7 }, ...PAGES.map((_, i) => ({ t: stagger(T.pages + 0.15, i, 0.13), type: 'tap', gain: 0.7, pan: (i - 1) * 0.4 })),
    { t: T.shrinkEnd - 0.2, type: 'whoosh' }, ...Array.from({ length: 6 }, (_, i) => ({ t: T.shrinkEnd + 0.4 + i * 0.12, type: 'tick', gain: 0.6, pan: Math.sin(i) * 0.4 })), { t: T.shrinkEnd + 1.15, type: 'tick', gain: 1.4 }, { t: T.fill + 0.2, type: 'rise' },
    { t: T.word + 0.3, type: 'chime', gain: 1.3 }, { t: T.word + 1.05, type: 'pop', gain: 0.8 },
  ],
  sound: { bpm: 96, root: 45 },
});
export default film;
