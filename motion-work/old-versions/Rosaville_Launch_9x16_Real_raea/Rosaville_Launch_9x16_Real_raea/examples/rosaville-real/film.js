// Rosaville launch film in light mode, 21.6 s. One shot, seven scenes on paper, in one plum and its shades.
// Every scene change is an object turning into the next scene. Cut to 138 bpm: one bar = 1.304 s.
// Layout: a strict grid. Margins 90, four columns of 210, gutters of 20. Type sits flush left on it and is ink, or white on plum.
import * as F from '../../engine/index.js';
import * as Ty from './type.js';
const { ease, tween, lerp, clamp, smooth, invLerp } = F;
const W = 1080, H = 1920, CX = 540, M = 90, COL = 210, GUT = 20, b = (n) => n * 1.3043;
// every value below is on rosaville.ai, except the two marked steps that fill gaps in the same ramp
const PAPER = '#fffafb', T1 = '#f6ebf1', T2 = '#f1dfe9', T3 = '#ead2df', T4 = '#d9a7c6', T5 = '#c77dab', T6 = '#ae4d89' /* step */, PLUM = '#961e68', DEEP = '#7d1857', NIGHT = '#4d0f37' /* step */, INK = '#14081e', MUTED = '#4d4456', WHITE = '#ffffff';
export const C = { hook: PLUM, format: T5, topic: NIGHT, style: T4 }; // the four reasons are four shades of one plum
const D = { ...C, white: WHITE, tint: T2 }, ON = { hook: WHITE, topic: WHITE, format: INK, style: INK, white: INK, tint: INK }; // areas, and the type they carry
const WORLD = { colors: ['#f0d8e5', T1, WHITE], shadow: '#d49fc0', angle: 0.55, seed: 5, half: 0.95, shadowAmount: 0.75 };
const ICON = { ...C, format: T6, style: T5 }, SOFT = [T5, T4, T6, T3]; // thin icons need a darker step; blurred shapes stay in the clear pinks
F.setPaper(true); Ty.setType({ color: INK });
export const T = { l1: b(0.25), l2: b(1), l3: b(1.75), one: b(2.5), why: b(4), fall: b(4.75) - 0.1, sphere: 9.08, dive: b(7.25), diveEnd: b(7.75), s0: b(8), s1: b(8.375), s2: b(8.75), pan: b(9.625), panEnd: b(10.375), build: b(12.25) - 0.34, hit: b(12.25), iris: b(12.25) + 0.06, irisEnd: 16.6, spin: b(13.55), petals: b(14), logo: b(14.5), lock: b(14.5) + 0.5, end: 21.6 };
let film;
const SHADE = F.track([{ t: 0, v: 0 }, { t: 3.2, v: 0.1 }, { t: 5.2, v: 0.75, ease: ease.inOut }, { t: 9.4, v: 0.45, ease: ease.linear }, { t: 16, v: 0.35 }, { t: 18.6, v: 0.6, ease: ease.linear }, { t: 20, v: 0, ease: ease.inOut }]); // the paper itself moves through the tints
const stage = (c, t = 0) => { const k = SHADE(t); F.stage(c, film, { base: F.mixColor(PAPER, T2, k), light: F.mixColor(T2, T4, k), lx: 0.95, ly: 1.02 }); F.haze(c, 160, 240, 900, WHITE, 0.5 * k); };
const still = (t) => Math.round(t * 30) / 30; // counters change once per frame, so blur never mixes two numbers
const bump = (t, t0, d = 0.3) => (t < t0 || t > t0 + d ? 0 : Math.sin(Math.PI * (t - t0) / d));
const colX = (i, span = 1) => M + i * (COL + GUT) + (span * (COL + GUT) - GUT) / 2, colW = (span = 1) => span * (COL + GUT) - GUT;

// ---------- the mark, redrawn from the site's 74 px logo as a clean path ----------
export function petal(c, x, y, s, qx, qy) { // one quarter; (x, y) is the mark's centre, s its full height
  const u = s / 74; c.save(); c.translate(x, y); c.scale(qx * u, qy * u); c.translate(-37, -37); c.beginPath();
  c.moveTo(33, 0); c.bezierCurveTo(24, 0, 17, 7.4, 17, 16.5); c.bezierCurveTo(7.6, 16.5, 0, 24, 0, 33); c.lineTo(20, 33); c.bezierCurveTo(27.2, 33, 33, 27.2, 33, 20); c.closePath(); c.fill(); c.restore();
}
const Q = [[1, -1, 'format'], [1, 1, 'hook'], [-1, 1, 'style'], [-1, -1, 'topic']]; // clockwise from the top right
export function mark(c, x, y, s, { rot = 0, gap = 0, color = null, alpha = 1 } = {}) {
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot);
  Q.forEach(([qx, qy, n]) => { const g = c.createLinearGradient(0, -s / 2, 0, s / 2); const k = color ?? 0; g.addColorStop(0, F.rgba(F.mixColor(C[n], '#a02a72', k))); g.addColorStop(1, F.rgba(F.mixColor(C[n], '#8d1a61', k))); c.fillStyle = g; petal(c, qx * gap * 0.7, qy * gap * 0.7, s, -qx, -qy); });
  c.restore();
}

// ---------- 1. every line lands in the same place and punches the pile down; posts bury it ----------
const CW = 52, CH = 65, RH = 72, COLS = 15, STEP = (900 - CW) / 14, LINE = 160, HUE = [PLUM, T5, NIGHT, T4, T6, T3, DEEP];
const BASE = [-40, -436, -832], TOP = [-172, -568, -964]; // baselines of the three lines, and where the posts above each line begin
const tiles = []; // one tile = one real cover, tinted
const cover = (c, n, close, ramp, x, y, w, h) => c.drawImage(F.picture('wall'), n * 104, (ramp * 2 + close) * 130, 104, 130, x - w / 2, y - h / 2, w, h); // ramp 0 deep plum, 1 rose, 2 pale
for (const [layer, t0, rows] of [[0, 0.38, 3], [1, 1.5, 3], [2, 2.42, 2]]) for (let r = 0; r < rows; r++) for (let i = 0; i < COLS; i++) {
  const g = Math.floor((i + r * 2) / 3), lit = layer === 2 && r === 1 && i === 7; // neighbours fall together, in threes
  tiles.push({ x: M + CW / 2 + i * STEP, y: TOP[layer] - r * RH - CH / 2, t: lit ? 3.02 : t0 + r * 0.14 + F.hash(g * 7 + r * 31 + layer * 97) * 0.24, c: HUE[Math.floor(F.hash(i * 5 + r * 17 + layer * 3) * HUE.length)], lit, n: lit ? 0 : 1 + (i * 4 + r * 7 + layer * 5 + Math.floor(i / 9)) % 9, close: lit ? 1 : Math.floor(F.hash(i * 11 + r * 3 + layer * 41) * 1.75) ? 1 : 0, ramp: lit ? 0 : [0, 1, 1, 2, 2][Math.floor(F.hash(i * 5 + r * 17 + layer * 3) * 5)], v: layer ? 2900 : 1400, id: i + r * 40 + layer * 200 });
}
const litTile = tiles.find((k) => k.lit);
const camPile = F.track([{ t: 0, v: -330 }, { t: 0.95, v: -372, ease: ease.linear }, { t: T.l2 - 0.02, v: -768, ease: ease.leaveHard }, { t: 1.93, v: -782, ease: ease.linear }, { t: T.l3 - 0.02, v: -1164, ease: ease.leaveHard }, { t: 3.4, v: -1200, ease: ease.linear }]);
function pile(c, t) {
  const cy = camPile(t) - [T.l1, T.l2, T.l3].reduce((a, q) => a + 16 * bump(t, q + 0.04, 0.2), 0), dark = tween(t, T.one - 0.12, T.one + 0.14, smooth), sy = (y) => y - cy + 960;
  if (t > T.one + 0.7) return;
  c.save(); c.globalAlpha *= (1 - dark * 0.9) * (1 - tween(t, T.one + 0.2, T.one + 0.65));
  c.strokeStyle = 'rgba(20,8,30,0.35)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(M, sy(0)); c.quadraticCurveTo(CX, sy(30 * bump(t, T.l1 + 0.04, 0.24)), W - M, sy(0)); c.stroke();
  ['You post', 'and post', 'and post.'].forEach((s, i) => Ty.drop(c, s, { x: M - 6, y: sy(BASE[i]), size: LINE, align: 'left', alpha: 1 - dark }, t, i ? [T.l1, T.l2, T.l3][i] : (n) => (n < 3 ? -0.1 : T.l1 + (n - 4) * 0.028))); // the first word is already there on frame one
  for (const k of tiles) {
    if (k.lit && t > T.one - 0.12) continue;
    const left = k.t - t; if (left > 0.8) continue;
    const up = left > 0 ? Math.ceil(left * k.v / RH) * RH : 0, y = sy(k.y - up); if (y < -120 || y > H + 80) continue; // falls in grid steps
    const shimmer = k.lit ? 1 : 0.72 + 0.28 * F.noise(t * 2.2, k.id), flash = left <= 0 ? Math.exp(left * 7) : 0;
    if (left > 0) for (const g of [1, 2]) { c.fillStyle = F.rgba(F.mixColor(k.c, T5, 0.75), 0.3 / g); F.rr(c, k.x - CW / 2, y - CH / 2 - g * RH, CW, CH, 8); c.fill(); }
    c.fillStyle = F.rgba(T1); F.rr(c, k.x - CW / 2 + 1, y - CH / 2 + 1, CW - 2, CH - 2, 8); c.fill();
    c.save(); c.globalAlpha *= shimmer; cover(c, k.n, k.close, k.ramp, k.x, y, CW, CH); c.restore();
    if (flash > 0.02) { c.fillStyle = `rgba(255,255,255,${flash * 0.6})`; F.rr(c, k.x - CW / 2, y - CH / 2, CW, CH, 8); c.fill(); }
  }
  c.restore();
}
// ---------- 2. one post stays lit; its numbers fly out from behind it and land on the grid ----------
const ROW = (r, span = 1) => 250 + r * 285 + (span * 285 - 20) / 2, rowH = (span = 1) => span * 285 - 20;
const CARD = { x: colX(1, 2), y: ROW(1, 2), w: colW(2), h: rowH(2) };
const HEART = 'M12 20.500C5 15.800 3 12.500 3 9.200A4.700 4.700 0 0 1 12 7.200 4.700 4.700 0 0 1 21 9.200C21 12.500 19 15.800 12 20.500z', RISE = 'M4 17.500l5.500-6 4 3.500L20 7.500M14.500 7.500H20V13';
const STATS = [ // column, row, columns wide, rows high, kind, fill, value, unit, label: together with the post they fill the grid
  [1, 3, 3, 1, 'line', 'white', 0, '', 'First line'], // lands first: it needs the most reading time
  [0, 0, 3, 1, 'versus', 'white', 1318, '', ''], [3, 0, 1, 1, HEART, 'hook', 22, '', 'Likes'], [0, 1, 1, 2, 'rings', 'white', 1318, '', 'Views'],
  [3, 1, 1, 2, RISE, 'topic', 2.8, '×', 'vs typical'], [0, 3, 1, 1, 'clock', 'format', 37, 's', 'Length'], // all real: posts.csv, post Ewx3ni6laIY; typical = the account's median over 30 posts
];
function postCard(c, x, y, w, h, { turn = 1, a = 1, img = 'winner', r = 0.06, zoom = 1 } = {}) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.transform(Math.max(0.012, Math.abs(turn)), 0.1 * Math.sign(turn) * (1 - Math.abs(turn)), 0, 1, 0, 0); F.photo(c, img, { x: 0, y: 0, w, h, r: w * r, zoom, shadow: 0.2, edge: 0.4 }); c.restore(); }
function stat(c, [, , span, tall, kind, fill, val, unit, label], t, t0) { // drawn around 0, 0
  const w = colW(span), h = rowH(tall), L = -w / 2, U = -h / 2, p = tween(t, t0 + 0.1, t0 + 0.95, ease.arriveLong), beat = Math.exp(-6 * ((t / b(0.25)) % 1) * b(0.25));
  const on = ON[fill]; c.save(); F.rr(c, L, U, w, h, 26); c.fillStyle = D[fill]; c.fill(); c.shadowColor = 'transparent'; F.rr(c, L, U, w, h, 26); c.clip();
  if (kind === 'versus') [['Typical post', 466, T4, MUTED], ['This post', 1318, PLUM, INK]].forEach(([name, n, col, tone], i) => { // two bars on one scale
    const q = tween(still(t), t0 + 0.12 + i * 0.14, t0 + 0.8 + i * 0.14, ease.arriveLong), Y = U + 24 + i * 116, z = 440 * n / 1318 * tween(t, t0 + 0.12 + i * 0.14, t0 + 0.8 + i * 0.14, ease.arriveLong);
    Ty.letters(c, name, { x: L + 26, y: Y + 28, size: 32, align: 'left', track: -0.03, color: tone }); c.fillStyle = col; F.rr(c, L + 28, Y + 44, Math.max(2, z), 52, 10); c.fill(); Ty.letters(c, Math.round(n * q).toLocaleString('en-US'), { x: L + 28 + z + 18, y: Y + 88, size: 52, align: 'left', color: tone }); });
  else if (kind === 'rings') for (let i = 3; i > 0; i--) { c.fillStyle = [null, PLUM, T5, T3][i]; c.beginPath(); c.arc(L + w, U, i * (tall > 1 ? 84 : 52) * (1 + 0.06 * beat) * p, 0, 7); c.fill(); }
  else if (kind === 'line') ['Why is the most talented', 'person in the room usually', 'not the richest?'].forEach((line, i) => { let n = 0; const words = line.split(' '), q = [0, 5, 10][i]; words.forEach((word, m) => { const a = tween(t, t0 + 0.04 + (q + m) * 0.014, t0 + 0.2 + (q + m) * 0.014); Ty.letters(c, word, { x: L + 25 + n, y: U + 118 + i * 56 + 14 * (1 - a), size: 54, align: 'left', alpha: a, color: i + m ? INK : PLUM }); n += Ty.lay(c, `${word} `, 54).w; }); });
  else { c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.arc(L + w, U + h, w * 0.92, 0, 7); c.fill(); F.icon(c, kind, L + (tall > 1 ? 72 : 54), U + (tall > 1 ? 82 : 58), (tall > 1 ? 96 : 60) * (1 + 0.14 * beat), { fill: kind === HEART, width: 2, color: on }); }
  const v = val * tween(still(t), t0 + 0.1, t0 + 0.95, ease.arriveLong), txt = val ? (val % 1 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US')) + unit : '';
  if (kind === 'line') Ty.letters(c, label, { x: L + 26, y: U + 52, size: 32, align: 'left', track: -0.03, color: MUTED });
  else if (kind === 'versus') { /* drawn above */ }
  else { Ty.letters(c, txt, { x: L + 21, y: U + h - 64, size: 62, align: 'left', color: on }); Ty.letters(c, label, { x: L + 23, y: U + h - 26, size: 32, align: 'left', track: -0.03, color: on }); }
  c.restore();
}
function one(c, t) {
  if (t < T.one - 0.12) return;
  const g = tween(t, T.one + 0.1, T.one + 0.56, ease.inOut), y0 = litTile.y - camPile(t) + 960, x = CARD.x, y = lerp(y0, CARD.y, g), w = lerp(CW, CARD.w, g), h = lerp(CH, CARD.h, g), push = tween(t, T.one + 0.5, T.why - 0.22, ease.linear);
  F.haze(c, x, y, lerp(260, 960, g), T5, 0.34);
  STATS.forEach((s, i) => { // from behind the post to its cell; nearer cards drift faster
    const t0 = T.one + 0.46 + i * 0.075, p = tween(t, t0, t0 + 0.55, ease.arriveLong); if (p <= 0) return;
    const z = [0.05, 0.11, 0.08, 0.06, 0.12, 0.04][i], X = colX(s[0], s[2]) - CX, Y = ROW(s[1], s[3]) - CARD.y, k = p * (1 - z * (1 - push)); // they finish exactly on the grid
    c.save(); c.translate(CX + X * k, CARD.y + Y * k); c.rotate((i % 2 ? 0.5 : -0.5) * (1 - p)); c.scale(lerp(0.3, 1, p), lerp(0.3, 1, p)); c.globalAlpha *= clamp(p * 4); c.shadowColor = 'rgba(20,8,30,0.16)'; c.shadowBlur = 44 * F.renderScale(); c.shadowOffsetY = 18 * F.renderScale(); stat(c, s, t, t0); c.restore();
  });
  const s = lerp(1, lerp(0.96, 1, push), g), veil = 1 - tween(t, T.one + 0.4, T.one + 0.75, smooth), look = { r: lerp(0.14, 0.06, g), zoom: lerp(1.9, 1, g) * (1 + 0.05 * push) }; // the tiny plum cover grows into the real post
  postCard(c, x, y, w * s, h * s, look); if (veil > 0) postCard(c, x, y, w * s, h * s, { ...look, img: 'winnerPlum', a: veil });
  Ty.tighten(c, 'One worked.', { x: M - 5, y: 1520, size: 124, align: 'left' }, t, T.one + 0.36, 99, 0.26);
}
// ---------- the camera whips sideways to the question; its own dot swells, rounds off and drops ----------
const FAR = 2500, WHY = { y: 1010, size: 183.6 }, DOT0 = WHY.y - 0.0735 * WHY.size; // at this size the dot of the ? sits exactly on the centre line
const whipX = (t) => FAR * tween(t, T.why - 0.2, T.why + 0.3, ease.inOut);
function streak(c, t) { // the posts the camera tears past
  const x = whipX(t), v = (whipX(t + 0.01) - whipX(t - 0.01)) / 0.02; if (v < 200) return;
  for (let i = 0; i < 22; i++) { const z = 0.8 + 0.9 * F.hash(i * 3 + 1), X = 1250 + (i % 11) * 115 * z + 300 * (z - 1) - (x - FAR / 2) * (z - 1) - x, w = 130 * z + v * 0.028, y = 120 + ((i * 7) % 22) * 82; c.fillStyle = F.rgba([PLUM, T5, NIGHT, T4, T6][i % 5], 0.9); F.rr(c, X, y, w, 100 * z, 14); c.fill(); }
}
function why(c, t) {
  const up = t > T.fall ? camY(t) - 960 : 0; if (up > 1300) return;
  const S = WHY.size, x0 = M, y = WHY.y - up, L = Ty.lay(c, 'WHY?', S), qx = x0 + L.xs[3], q = 0.072 * S;
  F.haze(c, CX, y - 60, 900, WHITE, 0.75);
  c.save(); c.beginPath(); c.rect(-3000, y - 1000, qx + 3000, 2000); c.rect(qx, y - 1000, 600, 1000 - 0.174 * S); c.clip(); // the glyph without its dot; the dot is an object of its own
  Ty.letters(c, 'WHY?', { x: x0, y, size: S, align: 'left' }, (i) => ({ dx: 300 * i * (1 - tween(t, T.why + 0.02, T.why + 0.5, ease.expoOut)) })); c.restore();
  if (t >= T.fall) return;
  const lag = 900 * (1 - tween(t, T.why + 0.02, T.why + 0.5, ease.expoOut)), m = tween(t, T.fall - 0.4, T.fall - 0.12, ease.inOut), sink = 24 * m, r = lerp(q, 21, m) * (1 + 0.35 * bump(t, T.fall - 0.3, 0.26)); // the square dot rounds off, swells and comes loose
  if (m > 0) F.haze(c, CX, DOT0 + sink, 150 * m, PLUM, 0.22 * m);
  c.fillStyle = F.rgba(F.mixColor(INK, PLUM, m)); F.rr(c, CX + lag - r, DOT0 + sink - r, r * 2, r * 2, r * m); c.fill();
}
// ---------- 3. the dot falls and pulls a line; four reasons fire out of it ----------
const N0 = 1900, GAP = 640, NODES = [['Format', 'format', 1], ['Topic', 'topic', -1], ['Hook', 'hook', 1], ['Style', 'style', -1]].map(([s, k, d], i) => ({ s, k, d, y: N0 + i * GAP, t: b(5.15 + i * 0.5) })), SPH = N0 + 4 * GAP - 40;
const dotY = F.track([{ t: T.fall, v: DOT0 + 24 }, { t: NODES[0].t, v: NODES[0].y, ease: ease.leave }, ...NODES.slice(1).map((n) => ({ t: n.t, v: n.y, ease: ease.inOut })), { t: T.sphere + 0.05, v: SPH - 100, ease: ease.leave }]);
const camY = F.track([{ t: T.fall, v: 960 }, { t: NODES[0].t, v: NODES[0].y - 60, ease: ease.leave }, ...NODES.slice(1).map((n) => ({ t: n.t + 0.04, v: n.y - 60, ease: ease.inOutSoft })), { t: T.dive - 0.02, v: SPH, ease: ease.inOutSoft }]);
function gadget(c, k, x, y, t, p) { // the small glass tile opposite each word
  const w = 250, h = 250; if (p <= 0) return; c.save(); c.translate(x, y); c.scale(0.45 + 0.3 * p, 0.45 + 0.3 * p); c.globalAlpha *= clamp(p * 2);
  F.card(c, { x: 0, y: 0, w, h, r: 54, fill: WHITE, edge: 0.3 }); { const g = c.createLinearGradient(0, -h / 2, 0, h * 0.2); g.addColorStop(0, F.rgba(C[k], 0.26)); g.addColorStop(0.4, F.rgba(C[k], 0.09)); g.addColorStop(1, F.rgba(C[k], 0)); c.fillStyle = g; F.rr(c, -w / 2, -h / 2, w, h, 54); c.fill(); } c.strokeStyle = c.fillStyle = ICON[k]; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round';
  if (k === 'hook') for (let i = 0; i < 7; i++) { const z = 24 + 84 * Math.abs(Math.sin(t * 5 + i * 1.25)); F.rr(c, -72 + i * 22, -z / 2, 11, z, 5); c.fill(); }
  if (k === 'format') { const s = 0.5 + 0.5 * Math.sin(t * 4); F.rr(c, -62, -70, 124, lerp(46, 84, s), 14); c.stroke(); F.rr(c, -62, lerp(-4, 34, s), 124, lerp(74, 36, s), 14); c.stroke(); }
  if (k === 'topic') { c.beginPath(); c.arc(-10 + 8 * Math.cos(t * 4), -10 + 8 * Math.sin(t * 4), 46, 0, 7); c.stroke(); c.beginPath(); c.moveTo(28 + 8 * Math.cos(t * 4), 28 + 8 * Math.sin(t * 4)); c.lineTo(68, 68); c.stroke(); }
  if (k === 'style') for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - i * 0.28; const a = t * 2.2 + i * 2.09; c.beginPath(); c.arc(Math.cos(a) * 34, Math.sin(a) * 34, 34, 0, 7); c.fill(); }
  c.restore();
}
function ball(c, x, y, r, lit) { // a clear glass ball; it fills with rose when the colours reach it
  F.haze(c, x, y + r * 0.5, r * 2.4, T6, 0.14 + 0.2 * lit); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  const g = c.createRadialGradient(x - r * 0.25, y - r * 0.35, r * 0.05, x, y, r); g.addColorStop(0, F.rgba(F.mixColor(WHITE, T2, lit))); g.addColorStop(0.6, F.rgba(F.mixColor(T1, T4, lit))); g.addColorStop(1, F.rgba(F.mixColor(T4, T6, lit))); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
  c.strokeStyle = F.rgba(F.mixColor(T5, PLUM, lit), 0.8); c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r - 1.2, 0, 7); c.stroke();
}
function rail(c, t, zk = 1) {
  const cy = camY(t), sy = (y) => y - cy + 960, d = dotY(t);
  // posts stream past out of focus: near ones faster, far ones slower
  F.blurLayer(c, 9, (o) => { for (let i = 0; i < 12; i++) { const z = i % 2 ? 1.7 : 0.5, y = 1500 + i * 560 * (z > 1 ? 1.5 : 0.62) - (cy - 960) * z; if (y < -400 || y > H + 400) continue; const w = z > 1 ? 330 : 120, X = [40, 1050, 190, 1000, 860, 60][i % 6]; o.save(); o.globalAlpha *= (z > 1 ? 0.5 : 0.6) * tween(t, T.fall, T.fall + 0.35); cover(o, 1 + (i * 4) % 9, i % 3 ? 1 : 0, z > 1 ? 2 : 1, X, y, w, w * 1.25); o.restore(); } });
  const g = c.createLinearGradient(0, sy(d - 1700), 0, sy(d)); g.addColorStop(0, 'rgba(150,30,104,0)'); g.addColorStop(1, 'rgba(150,30,104,0.85)');
  c.strokeStyle = g; c.lineWidth = 4 / zk ** 0.7; c.beginPath(); c.moveTo(CX, sy(DOT0 + 24)); c.lineTo(CX, sy(d)); c.stroke();
  const pull = tween(t, T.sphere - 0.1, T.dive, ease.leave);
  for (const n of NODES) {
    if (t < n.t - 0.02) continue; const y = sy(n.y), p = tween(t, n.t, n.t + 0.4, ease.expoOut), hit = Math.exp(-5 * (t - n.t)); if (y < -300) continue;
    F.haze(c, CX, y, 520, n.k === 'topic' ? T6 : C[n.k], 0.3 * hit + 0.08); const left = smooth(invLerp(30, 110, d - n.y)); if (left > 0) F.glowDot(c, CX, y, 11 * left, C[n.k], left, 8); // the mark stays behind once the falling dot has moved on
    Ty.shoot(c, n.s, { x: CX + n.d * 60, y: y + 37, size: 104, align: n.d > 0 ? 'left' : 'right' }, t, n.t, CX + n.d * 26);
    gadget(c, n.k, CX - n.d * 175, y + 4, t, p);
  }
  // the sphere waits at the end of the line; the four colours run down into it
  const lit = tween(t, T.sphere, T.dive + 0.02, smooth), y = sy(SPH);
  if (y < H + 300) ball(c, CX, y, 104 * (1 + 0.1 * lit), lit); // dim glass, waiting to be switched on
  if (t > T.sphere - 0.35) NODES.forEach((n, i) => { const q = tween(t, T.sphere - 0.35 + i * 0.07, T.sphere + 0.12 + i * 0.07, ease.leave); if (q > 0 && q < 1) F.glowDot(c, CX + (i - 1.5) * 30 * Math.sin(Math.PI * q), lerp(-60, y - 100, q), 10, C[n.k], 1, 8); });
  if (t < T.sphere + 0.08) F.glowDot(c, CX, sy(d), lerp(21, 13, tween(t, T.fall, T.fall + 0.35)) + NODES.reduce((a, n) => a + (t >= n.t ? 9 * Math.exp(-7 * (t - n.t)) : 0), 0), PLUM, 1, 6);
}
// ---------- 4. inside the sphere: the product, an imagined screen that measures one post against the rest ----------
const LOW = 100, P2 = 1775, ARR = T.diveEnd - 0.34,  BOX = { x: P2 + 230, y: 1035, w: colW(2), h: 550 }, TAB = { y: 930, h: 137 };
// median views of the account's posts that share this trait, against its median over all 30
const FACT = [['Format', '30 to 40s', 1.0], ['Topic', 'Advice', 1.1], ['Hook', 'Question', 1.6], ['Style', 'One person', 0.9]];
const camX = F.track([{ t: T.pan - 0.05, v: 0 }, { t: T.panEnd, v: 1225, ease: ease.inOut }, { t: T.iris + 0.6, v: 1244, ease: ease.linear }]);
const camV = F.track([{ t: T.build - 0.3, v: 0 }, { t: T.hit, v: 75, ease: ease.inOut }]);
const zoom = F.track([{ t: T.diveEnd - 0.3, v: 1.12 }, { t: T.s0 + 0.1, v: 1, ease: ease.arrive }, { t: T.s2 - 0.1, v: 1.01, ease: ease.linear }, { t: T.pan + 0.05, v: 1.1, ease: ease.inOutSoft }, { t: T.panEnd, v: 1, ease: ease.inOut }, { t: T.build, v: 1.03, ease: ease.linear }, { t: T.hit - 0.02, v: 1, ease: ease.inOut }]);
const pick = F.track([{ t: T.s0, v: 0 }, { t: T.s1 - 0.12, v: 0 }, { t: T.s1 + 0.08, v: 1, ease: ease.inOut }, { t: T.s2 - 0.12, v: 1 }, { t: T.s2 + 0.08, v: 2, ease: ease.inOut }]); // which row is being measured
const score = F.track([{ t: ARR + 0.2, v: 0 }, { t: T.s0 + 0.16, v: 1, ease: ease.arrive }, { t: T.s1, v: 1 }, { t: T.s1 + 0.28, v: 1.1, ease: ease.arriveLong }, { t: T.s2, v: 1.1 }, { t: T.s2 + 0.55, v: 1.6, ease: ease.arriveLong }]);
function panel(c, { x, y, w, h, r }) { // a plain white card, as on the site
  c.save(); c.shadowColor = 'rgba(77,15,55,0.2)'; c.shadowBlur = 60 * F.renderScale(); c.shadowOffsetY = 24 * F.renderScale(); c.fillStyle = WHITE; F.rr(c, x - w / 2, y - h / 2, w, h, r); c.fill(); c.restore();
}
function product(c, t, at) {
  const n0 = ARR, go = (i, d = 0.7) => 1 - tween(t, n0 + i * 0.07, n0 + i * 0.07 + d, ease.arriveLong), v = score(t), win = tween(t, T.s2, T.s2 + 0.4, ease.arrive);
  // every part flies out from the middle of the sphere to its place, so the dive keeps going
  const pop = (i, x, y, draw) => { const p = 1 - go(i); if (p <= 0) return; c.save(); c.translate(lerp(at(CX), x, p), lerp(960 - LOW, y, p)); c.scale(lerp(0.2, 1, p), lerp(0.2, 1, p)); c.translate(-x, -y); c.globalAlpha *= clamp(p * 3); draw(); c.restore(); };
  c.save(); c.translate(0, LOW);
  Ty.rise(c, 'Why it worked', { x: at(M - 3), y: 268, size: 76, align: 'left' }, t, n0 - 0.1, 99, 0.014);
  mark(c, at(W - M - 30), 242, 60, { color: 0, rot: -3 * go(3) });
  // the post being measured
  pop(0, at(colX(0, 2)), 615, () => postCard(c, at(colX(0, 2)), 615, colW(2), 550, { zoom: 1 + 0.07 * tween(t, n0, T.pan + 0.4, ease.linear) }));
  // the meter: this post against a typical one
  const mx = at(colX(2, 2)), L = mx - colW(2) / 2 + 36, foot = 826, unit = 152;
  pop(1, mx, 615, () => {
  panel(c, { x: mx, y: 615, w: colW(2), h: 550, r: 26 });
  Ty.letters(c, `${score(still(t)).toFixed(1)}×`, { x: L - 4, y: 478, size: 124, align: 'left' }); Ty.letters(c, 'your typical post', { x: L, y: 526, size: 34, align: 'left', track: -0.03 });
  const z = unit * tween(t, n0 + 0.2, n0 + 0.7, ease.arriveLong); c.fillStyle = T3; c.fillRect(L, foot - z, 174, z); c.fillStyle = F.rgba(F.mixColor(T5, PLUM, win)); c.fillRect(L + 194, foot - unit * v, 174, unit * v);
  c.strokeStyle = 'rgba(20,8,30,0.55)'; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(L, foot - unit); c.lineTo(L + 368 * tween(t, n0 + 0.45, n0 + 0.8), foot - unit); c.stroke(); c.setLineDash([]);
  Ty.letters(c, 'Typical', { x: L, y: 868, size: 32, align: 'left', track: -0.03 }); Ty.letters(c, FACT[Math.round(pick(t))][1], { x: L + 194, y: 868, size: 32, align: 'left', track: -0.03 }); });
  // the table: what the post is made of; a bar steps down the rows and stops on the one that stands out
  const ty = 0, tx = at(CX), th = TAB.h * 4; pop(2, tx, TAB.y + th / 2, () => { panel(c, { x: tx, y: TAB.y + th / 2 + ty, w: 900, h: th, r: 26 });
  const on = tween(t, T.s0 - 0.15, T.s0 + 0.15, ease.arrive), k = pick(t); if (on > 0) { c.fillStyle = F.rgba(F.mixColor(T2, PLUM, win)); F.rr(c, tx - 450, TAB.y + k * TAB.h + ty, 900 * on, TAB.h, 26); c.fill(); }
  FACT.forEach(([name, val, x], i) => {
    const y = TAB.y + (i + 0.5) * TAB.h + ty, color = i === 2 && win > 0.35 ? WHITE : INK, dim = 1 - 0.5 * win * (i === 2 ? 0 : 1), key = name.toLowerCase();
    if (i && Math.abs(k - i) > 0.5 && Math.abs(k - i + 1) > 0.5) { c.fillStyle = 'rgba(20,8,30,0.1)'; c.fillRect(tx - 414, TAB.y + i * TAB.h + ty - 1, 828, 2); }
    c.save(); c.globalAlpha *= dim; c.fillStyle = i === 2 && win > 0.5 ? '#fff' : C[key]; { const qx = [1, -1, 1, -1][i], qy = [1, 1, -1, -1][i]; petal(c, tx - 390 + qx * 25, y + qy * 25, 112, qx, qy); }
    Ty.letters(c, name, { x: tx - 330, y: y + 17, size: 50, align: 'left', color }); Ty.letters(c, val, { x: tx + 46, y: y + 17, size: 50, align: 'left', color }); Ty.letters(c, `${x.toFixed(1)}×`, { x: tx + 414, y: y + 17, size: 50, align: 'right', color, alpha: tween(t, [T.s0, T.s1, T.s2, T.s2 + 0.2][i], [T.s0, T.s1, T.s2, T.s2 + 0.2][i] + 0.2) }); c.restore();
  }); });
  // the pointer
  const hand = F.track([{ t: T.s0 - 0.5, v: { x: 1180, y: 1640 } }, { t: T.s0 - 0.05, v: { x: 760, y: 1030 }, ease: ease.arrive }, { t: T.s1 - 0.12, v: { x: 755, y: 1034 } }, { t: T.s1 + 0.08, v: { x: 735, y: 1166 }, ease: ease.inOut }, { t: T.s2 - 0.12, v: { x: 733, y: 1170 } }, { t: T.s2 + 0.08, v: { x: 770, y: 1304 }, ease: ease.inOut }, { t: T.pan, v: { x: 778, y: 1312 }, ease: ease.linear }])(t), press = 1 - 0.18 * bump(t, T.s2 + 0.06, 0.2);
  c.save(); c.translate(at(hand.x), hand.y); c.scale(3.1 * press, 3.1 * press); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 19); c.lineTo(4.6, 15); c.lineTo(7.8, 22); c.lineTo(11, 20.6); c.lineTo(7.9, 13.8); c.lineTo(13.8, 13.4); c.closePath(); c.fillStyle = INK; c.strokeStyle = WHITE; c.lineWidth = 2.4; c.lineJoin = 'round'; c.shadowColor = 'rgba(20,8,30,0.3)'; c.shadowBlur = 14; c.stroke(); c.shadowColor = 'transparent'; c.fill(); c.restore();
  c.restore();
}
// ---------- 5. the chosen row becomes a line; its dot opens into four tiles that turn with every word and close into a post ----------
const SWAP = [T.panEnd, b(10.875), b(11.375)];
const path = [[990, LOW + TAB.y + 2.5 * TAB.h], ...F.connector([1080, LOW + TAB.y + 2.5 * TAB.h], [BOX.x, BOX.y], { axis: 'x' })];
function fourTiles(c, t, at, v) {
  const t0 = T.panEnd - 0.12, open = tween(t, t0, t0 + 0.5, ease.arriveLong), slam = tween(t, T.build + 0.12, T.build + 0.34, ease.leaveHard), wind = tween(t, T.build - 0.12, T.build + 0.12, ease.arrive); if (open <= 0) return;
  const turn = SWAP.slice(1).reduce((a, q) => a + tween(t, q - 0.1, q + 0.26, ease.inOut), 0) - 2, kick = SWAP.slice(1).reduce((a, q) => a + bump(t, q - 0.1, 0.36), 0), gap = lerp(lerp(GUT + 34 * kick, 84, wind), 0, slam), hh = lerp(COL, BOX.h / 2, slam), ww = lerp(COL, BOX.w / 2, slam);
  Q.forEach(([qx, qy, k], i) => {
    const w = ww * open, h = hh * open, X = at(BOX.x) + qx * (ww + gap) / 2 * open, Y = BOX.y - v + qy * (hh + gap) / 2 * open;
    c.save(); F.rr(c, X - w / 2, Y - h / 2, w, h, 26 * open * (1 - slam)); c.clip(); c.fillStyle = D[k]; c.fillRect(X - w / 2, Y - h / 2, w, h);
    c.translate(X, Y); c.scale(open, open); c.save(); c.rotate(turn * Math.PI / 2 * (i % 2 ? 1 : -1)); c.fillStyle = `rgba(255,255,255,${0.2 * (1 - slam)})`; c.beginPath(); c.moveTo(-qx * ww / 2, -qy * hh / 2); c.arc(-qx * ww / 2, -qy * hh / 2, COL * 0.9, 0, 7); c.fill(); c.restore();
    Ty.letters(c, ['Format', 'Hook', 'Style', 'Topic'][i], { x: -COL / 2 + 22, y: COL / 2 - 26, size: 42, align: 'left', color: ON[k], alpha: clamp(open * 4 - 3) * (1 - wind) }); c.restore();
  });
}
function bright(c, t) {
  const x = camX(t), v = camV(t), z = zoom(t), at = (wx, k = 1) => wx - x * k;
  F.world(c, film, t * 1.5 + x * 0.0013, WORLD); F.grain(c, 0.06, Math.round(t * 30));
  c.save(); c.translate(CX, 960); c.scale(z, z); c.translate(-CX, -960);
  if (x < 1150) product(c, t, at);
  const ln = tween(t, T.pan - 0.12, T.panEnd - 0.1, ease.inOutSoft), fade = 1 - tween(t, T.panEnd + 0.15, T.panEnd + 0.5);
  if (ln > 0 && fade > 0) { const pts = path.map(([a, q]) => [at(a), q - v]); F.drawOn(c, pts, ln, { width: 5, alpha: 0.95 * fade, color: PLUM }); if (ln < 1) { const e = F.pointAt(pts, ln); F.glowDot(c, e.x ?? e[0], e.y ?? e[1], 15, PLUM, 1, 7); } }
  if (t > T.panEnd - 0.65) {
    const S = 140, base = { y: 604 - v, size: S, align: 'left' }, left = at(P2 - 450) - 5;
    Ty.rise(c, 'Know what', { x: left, y: 462 - v, size: S, align: 'left' }, t, T.panEnd - 0.55); // the words arrive with the camera, and stay until the dark covers them
    Ty.rise(c, 'to', { x: left, ...base }, t, T.panEnd - 0.34);
    ['film.', 'say.', 'post.'].forEach((s, i) => { if (t > SWAP[i] - 0.4) Ty.rise(c, s, { x: left + Ty.lay(c, 'to ', S).w - 8, ...base }, t, SWAP[i] - (i ? 0.04 : 0.26), i < 2 ? SWAP[i + 1] : 99); });
    if (t < T.hit) fourTiles(c, t, at, v);
  }
  c.restore();
}
// ---------- 6. the dark closes in; four words and four arcs run around the post and spin into a ring ----------
const RING = { y: 900, r: 350 };
const SPIN0 = 17.2, SPIN1 = 19.22, REST = -Math.PI / 4 + 0.6 * (SPIN0 - 17.1); // one angle drives words, arcs and petals: calm while we read, fast, then it stops dead upright
const spinA = (t) => (t < SPIN0 ? -Math.PI / 4 + 0.6 * (t - 17.1) : REST + 0.18 * (1 - Math.exp(-(t - SPIN0) / 0.3)) + (3.5 * Math.PI - REST - 0.18) * tween(t, SPIN0, SPIN1, ease.inOutSoft));
const shutAt = (t) => tween(t, T.petals, T.logo + 0.1, ease.leave);
function ringScene(c, t) {
  stage(c, t); const a = spinA(t), inn = tween(t, T.irisEnd - 0.1, T.irisEnd + 0.4, ease.arriveLong), solid = tween(t, T.petals - 0.35, T.petals + 0.05, smooth), shut = shutAt(t), r = lerp(lerp(760, RING.r, inn), 120, shut), S = 92 * r / 350;
  F.haze(c, CX, RING.y, 800, WHITE, 0.8 * inn * (1 - shut));
  if (solid < 1) ['Format', 'Hook', 'Style', 'Topic'].forEach((s, i) => Ty.arc(c, s, { x: CX, y: RING.y, r, size: S, angle: a + i * Math.PI / 2, color: F.rgba(F.mixColor(INK, T5, clamp(solid * 2.5))), alpha: inn * (1 - solid), flip: i === 1 || i === 2 }));
  if (shut < 1) Q.forEach(([, , k], i) => { const half = lerp(0.24 * inn, Math.PI / 4 - 0.16, solid), mid = a + (i + 0.5) * Math.PI / 2; c.save(); c.globalAlpha *= inn * (1 - smooth(invLerp(0.12, 0.5, shut))); c.lineCap = 'round'; c.lineWidth = lerp(lerp(26, 60, solid), 110, shut); c.strokeStyle = C[k]; c.beginPath(); c.arc(CX, RING.y, r + 0.36 * S, mid - half, mid + half); c.stroke(); c.restore(); });
  F.blurLayer(c, 8, (o) => { o.strokeStyle = F.rgba(T5, 0.3 * inn * (1 - shut)); o.lineWidth = 26; o.setLineDash([260, 190]); o.lineDashOffset = -a * 0.8 * 760; o.beginPath(); o.arc(CX, RING.y, 760 * (1 - 0.6 * shut), 0, 7); o.stroke(); o.setLineDash([]); });
}
// the finished post never parks: it lands, grows towards us on its way to the middle while the dark closes in, then shrinks into the wheel
const cardGo = (t) => tween(t, T.hit, T.hit + 0.64, ease.inOut), cardX = (t) => lerp(BOX.x - camX(t), CX, cardGo(t));
function midCard(c, t) {
  const u = cardGo(t), out = tween(t, 17.15, T.petals, ease.leave), w0 = t < T.hit + 0.34 ? lerp(BOX.w, 590, tween(t, T.hit, T.hit + 0.34, ease.inOutSoft)) : lerp(590, 280, tween(t, T.hit + 0.34, T.hit + 1.02, ease.inOut)), w = w0 * (1 - out), x = cardX(t), y = lerp(BOX.y - camV(t), RING.y, u), f = 1 - tween(t, T.hit + 0.035, T.hit + 0.11);
  if (w < 4) return; if (f > 0) F.haze(c, x, y, 620, WHITE, 0.8 * f);
  c.save(); c.translate(x, y); c.rotate(-0.07 * Math.sin(Math.PI * u)); postCard(c, 0, 0, w, w * 1.25, { img: 'next', zoom: 1.08 - 0.08 * u, turn: Math.cos(out * Math.PI * 3) });
  if (f > 0) { c.globalAlpha *= f; c.fillStyle = '#fff'; F.rr(c, -w / 2, -w * 0.625, w, w * 1.25, w * 0.06); c.fill(); } c.restore();
}
// ---------- 7. four arcs curl into four petals; the mark slides to the margin and opens into the name ----------
function ending(c, t) {
  const inn = tween(t, T.petals + 0.1, T.logo + 0.12, ease.arriveLong); if (inn <= 0) return;
  const go = tween(t, T.lock, T.lock + 0.45, ease.inOut), word = F.picture('word'), WH = 118, s = lerp(lerp(300, 440, inn) * (1 + 0.07 * bump(t, 19.22, 0.28)), WH, go), ww = word.width * WH / word.height, left = M + WH + 22, push = 1 + 0.035 * tween(t, T.lock + 0.4, T.end + 0.6, ease.linear);
  const turn = spinA(t) + Math.PI / 2, rr = lerp(RING.r, 120, shutAt(t)), x = lerp(CX, M + WH / 2, go), y = lerp(RING.y, 800, go);
  // the same mark, huge and cropped, keeps turning behind the name
  const big = tween(t, T.lock + 0.05, T.lock + 0.9, ease.arriveLong); if (big > 0) mark(c, lerp(1500, 900, big), lerp(2100, 1660, big), 1050, { rot: 0.5 * (1 - big) + 0.16 * (t - T.lock), color: 1, alpha: 0.1 * big });
  F.haze(c, x, y, lerp(700, 520, go), T4, 0.4 * inn * (1 - go) + 0.5 * bump(t, 19.2, 0.4));
  c.save(); c.translate(M, 800); c.scale(push, push); c.translate(-M, -800);
  const w = tween(t, T.lock + 0.3, T.lock + 0.78, ease.arrive); // the name opens from R to e once the mark has cleared the space
  if (w > 0) { c.save(); c.beginPath(); c.rect(Math.max(left - 8, x + s / 2 + 8), y - 120, Math.max(0, (ww + 20) * w), 240); c.clip(); c.imageSmoothingQuality = 'high'; c.drawImage(word, left - 24 * (1 - w), y - WH / 2, ww, WH); c.restore(); }
  mark(c, x, y, s, { rot: turn, gap: Math.max(0, rr * 1.095 - 0.3 * s) * (1 - tween(t, T.logo + 0.02, T.logo + 0.2)) + // each petal rides on its own arc
    12 * bump(t, 19.24, 0.26), color: tween(t, T.logo, T.lock), alpha: smooth(invLerp(0.02, 0.4, inn)) });
  Ty.rise(c, 'Know what', { x: M - 3, y: 990, size: 84, align: 'left' }, t, T.lock + 0.48); Ty.rise(c, 'to post next.', { x: M - 3, y: 1076, size: 84, align: 'left' }, t, T.lock + 0.56);
  const bt = tween(t, T.lock + 0.74, T.lock + 1.08, ease.arriveLong); if (bt > 0) { c.fillStyle = INK; F.rr(c, M, 1196 - lerp(12, 50, bt), lerp(24, 320, bt), lerp(24, 100, bt), lerp(12, 26, bt)); c.fill(); Ty.letters(c, 'Get started', { x: M + 160, y: 1212, size: 48, color: WHITE, alpha: clamp(bt * 3 - 2) }); Ty.letters(c, 'rosaville.ai', { x: M + 352 - 40 * (1 - bt), y: 1212, size: 48, align: 'left', track: -0.04, color: PLUM, alpha: clamp(bt * 3 - 2) }); }
  c.restore();
}

film = F.defineFilm({
  title: 'Rosaville launch', duration: T.end, fps: 30, seed: 7,
  images: { winner: 'assets/winner.jpg', winnerPlum: 'assets/winner-plum.jpg', next: 'assets/next.jpg', wall: 'assets/wall.png', word: 'assets/word.png' },
  fonts: [{ family: 'Helvetica', weight: 700, path: 'fonts/NimbusSans-Bold.otf', installed: 'Helvetica' }],
  chapters: [['The pile', 0, 3.2], ['One worked', 3.2, 5.0], ['Whip to WHY?', 5.0, 6.1], ['The dot falls', 6.1, 9.5], ['The product', 9.5, 12.5], ['Know what to post', 12.5, 16.0], ['The wheel', 16.0, 18.3], ['The logo', 18.3, 21.6]],
  music: { path: 'assets/summer-presto-21s.wav', gain: 1 }, // Vivaldi, "Summer", Presto. Gregor Quendel, pixabay.com track 175720
  sound: { gain: 0.8 },
  cues: [
    ...[T.l1, T.l2, T.l3].map((t) => ({ t: t + 0.06, type: 'thud', gain: 0.5 })), { t: 3.02, type: 'tick', gain: 1.2 }, { t: T.one + 0.4, type: 'whoosh', gain: 0.35 },
    ...STATS.map((s, i) => ({ t: T.one + 0.62 + i * 0.075, type: 'pop', gain: 0.4, pan: (s[0] + s[2] / 2 - 2) * 0.4 })),
    { t: T.why + 0.05, type: 'whoosh', gain: 1.1 }, { t: T.why + 0.28, type: 'thud', gain: 0.7 }, { t: T.fall - 0.22, type: 'pop', gain: 0.9 }, { t: NODES[0].t, type: 'rise', gain: 0.6 },
    ...NODES.map((n) => ({ t: n.t, type: 'tap', gain: 0.6, pan: n.d * 0.4 })), { t: T.sphere + 0.1, type: 'shimmer', gain: 0.6 }, { t: T.diveEnd - 0.02, type: 'whoosh', gain: 1.1 }, { t: T.diveEnd, type: 'thud', gain: 0.8 },
    ...[T.s0, T.s1, T.s2].map((t, i) => ({ t, type: 'tap', gain: i === 2 ? 1.1 : 0.6 })), { t: T.s2 + 0.05, type: 'chime', gain: 0.5 }, { t: T.pan + 0.5, type: 'whoosh', gain: 0.6 }, { t: T.panEnd, type: 'pop', gain: 0.6 },
    ...SWAP.slice(1).map((t) => ({ t, type: 'tap', gain: 0.7 })), { t: T.hit, type: 'thud', gain: 0.9 }, { t: T.irisEnd - 0.1, type: 'whoosh', gain: 0.5 }, { t: T.petals, type: 'rise', gain: 0.8 }, { t: 19.3, type: 'thud', gain: 0.8 }, { t: T.lock + 1.0, type: 'tap', gain: 0.7 },
  ],
  // blur samples follow the speed: one for every 2 to 4 pixels of travel, so fast letters smear instead of breaking into copies
  peaks: [[T.hit - 0.05, T.hit + 0.05, 1], [0, T.l1 + 0.16, 40], [T.l1 + 0.16, T.l2 - 0.32, 6], [T.l2 - 0.32, T.l2 + 0.28, 40], [T.l2 + 0.28, T.l3 - 0.32, 6], [T.l3 - 0.32, T.l3 + 0.28, 40], [T.l3 + 0.28, T.one, 6], [T.one, T.one + 0.75, 24], [T.one + 0.75, T.why - 0.2, 10], [T.why - 0.2, T.why + 0.5, 48], [T.fall - 0.4, T.dive, 22], [T.dive, T.diveEnd + 0.5, 36], [T.diveEnd + 0.5, T.s2 + 0.3, 10], [T.pan, T.panEnd + 0.15, 32], [T.panEnd + 0.15, T.hit - 0.05, 12], [T.hit + 0.05, T.irisEnd + 0.5, 20], [T.irisEnd + 0.5, 17.5, 8], [17.5, 19.3, 48], [19.3, T.lock + 0.6, 24], [T.lock + 0.6, T.lock + 1.2, 10]].map(([from, to, samples]) => ({ from, to, samples })),
  scenes: [
    { id: 'open', from: 0, to: T.why + 0.32, draw: (c, t) => { stage(c, t); const x = whipX(t); if (x < FAR * 0.6) { c.save(); c.translate(-x, 0); pile(c, t); one(c, t); c.restore(); } if (x > 0) { streak(c, t); if (x > FAR * 0.4) { c.save(); c.translate(FAR - x, 0); why(c, t); c.restore(); } } } },
    { id: 'rail', from: T.why + 0.32, to: T.diveEnd, draw: (c, t) => { stage(c, t); why(c, t); if (t >= T.fall) { const k = (1105.5 / 114) ** tween(t, T.dive, T.diveEnd, ease.leave); c.save(); c.translate(CX, 960); c.scale(k, k); c.translate(-CX, -960); rail(c, t, k); c.restore(); } } }, // the whole scene rushes past as we fly into the sphere
    { id: 'dive', from: T.dive, to: T.diveEnd, draw: (c, t) => F.flyInto(c, film, tween(t, T.dive, T.diveEnd, ease.leave), { x: CX, y: 960, r0: 114, rim: WHITE, edge: T6 }, (o) => bright(o, t)) },
    { id: 'bright', from: T.diveEnd, to: T.irisEnd, draw: bright },
    { id: 'iris', from: T.iris, to: T.irisEnd, draw: (c, t) => F.iris(c, film, tween(t, T.iris, T.irisEnd, ease.inOutSoft), { x: cardX(t), y: 960, soft: 0.16, r0: 60, frame: Math.round(t * 30), rim: null }, (o) => ringScene(o, t)) },
    { id: 'ring', from: T.irisEnd, to: T.end, draw: ringScene },
    { id: 'card', from: T.hit, to: T.petals, draw: midCard },
    { id: 'logo', from: T.petals, to: T.end, draw: ending },
  ],
  post: (c, t) => F.dither(c, 2.5 * (1 - F.windowed(t, T.diveEnd, T.irisEnd, 0.1, 0.1)), Math.round(t * 30)), // no bloom on paper: it would wash the plum out
});
export default film;
