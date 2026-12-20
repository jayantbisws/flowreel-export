// Planet Normal brand kit, drawn from the brand guidelines (Dec 2026). Flat colour only: no glow, no grain, no gradients.
// The mark is redrawn as shapes so its parts can move: planet (navy disc), ring (red trail that tapers from thin behind
// the planet to thick at the rocket), the 24-unit gap where the ring crosses the planet, and the rocket.
// Mark units: the logo file scaled to 1000 wide; the planet centre is (443.5, 280.5), radius 280.
import * as F from '../../engine/index.js';
import RP from './rocket_path.js';

export const W = 1920, H = 1080;
export const C = { red: '#D11F2E', navy: '#15226B', cream: '#F7F1E6', ink: '#0D1433' };

export const IMAGES = {
  mark: '../common/assets/mark.png', rocket: '../common/assets/rocket.png', horizontal: '../common/assets/horizontal.png',
  stacked: '../common/assets/stacked.png', wordmark: '../common/assets/wordmark.png', critic: '../common/assets/TheCritic_Logo_Colour.png', stackedRev: '../common/assets/stacked_reverse.png', criticRev: '../common/assets/critic_reverse.png',
};
export const FONTS = [
  { family: 'Newsreader Display', weight: 800, path: '../common/assets/Newsreader-Display-ExtraBold.ttf' },
  { family: 'Newsreader Display', weight: 600, path: '../common/assets/Newsreader-Display-SemiBold.ttf' },
  { family: 'Instrument Sans', weight: 600, path: '../common/assets/InstrumentSans-SemiBold.ttf' },
  { family: 'Instrument Sans', weight: 400, path: '../common/assets/InstrumentSans-Regular.ttf' },
  // the countdown numerals
  { family: 'Big Shoulders Display', weight: 800, path: '../common/assets/BigShouldersDisplay-ExtraBold.ttf' },
];
export const STRAP = 'News and Views from beyond the bubble';

// ---------- type ----------
// serif: headlines and the strapline. sans: labels (red, caps, open tracking) and supporting text.
export function text(ctx, s, x, y, { size = 40, serif = false, family, weight, color = C.navy, track, align = 'left', alpha = 1 } = {}) {
  if (alpha <= 0.003) return 0;
  F.type.setType({ family: family || (serif ? 'Newsreader Display' : 'Instrument Sans'), weight: weight ?? (serif ? 800 : 600), track: track ?? (serif ? -0.01 : 0) });
  F.type.letters(ctx, s, { x, y, size, align, color, alpha, track: track ?? (serif ? -0.01 : 0) });
  return F.type.measure ? F.type.measure(ctx, s, size) : 0;
}
export const kicker = (ctx, s, x, y, o = {}) => text(ctx, s.toUpperCase(), x, y, { size: 30, color: C.red, track: 0.16, ...o });

// ---------- the mark, as parts ----------
export const PC = [443.5, 280.5], PR = 280;
// centre line of the ring, from its thin end behind the planet, round the left, across the front, to the rocket
const RING = [[156, 266], [150, 270], [125, 285], [100, 301], [75, 320], [50, 341], [30, 365], [14, 392], [8, 412], [12, 432], [25, 447], [50, 457], [75, 462], [100, 465], [150, 467], [200, 464], [250, 458], [300, 450], [350, 440], [400, 427], [450, 413], [500, 397], [550, 379], [600, 359], [650, 338], [700, 313], [750, 285], [800, 252], [826, 231]];
const cum = [0]; for (let i = 1; i < RING.length; i++) cum.push(cum[i - 1] + Math.hypot(RING[i][0] - RING[i - 1][0], RING[i][1] - RING[i - 1][1]));
export const RING_LEN = cum[cum.length - 1];
const S_FRONT = cum[13]; // where the ring comes out in front of the planet
// width of the ring along its length: 9 at the thin end, 30 at the bottom of the loop, 62 at the rocket
const widthAt = (s) => (s < cum[14] ? F.lerp(9, 30, (s / cum[14]) ** 1.3) : F.lerp(30, 62, (s - cum[14]) / (RING_LEN - cum[14])));
export function ringPoint(s) {
  s = F.clamp(s, 0, RING_LEN); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
  const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), a = RING[i - 1], b = RING[i];
  return { x: F.lerp(a[0], b[0], k), y: F.lerp(a[1], b[1], k), ang: Math.atan2(b[1] - a[1], b[0] - a[0]), w: widthAt(s) };
}
// the rocket picture is the logo's top right corner (800..1000, 0..300 mark units); it joins the ring at ROCKET_JOIN
const ROCKET_JOIN = [818, 238], ROCKET_ANG = Math.atan2(231 - 252, 826 - 800);
function strokeRange(ctx, s0, s1, color, extra = 0) {
  if (s1 <= s0) return;
  ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const n = Math.max(2, Math.ceil((s1 - s0) / 6));
  let p = ringPoint(s0);
  for (let k = 1; k <= n; k++) {
    const q = ringPoint(F.lerp(s0, s1, k / n));
    ctx.lineWidth = (p.w + q.w) / 2 + extra; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); p = q;
  }
  ctx.restore();
}
// The rocket, redrawn as a vector shape traced from the 4000 px logo file (common/rocket_path.json), so it is sharp
// at every size. AXIS: the way its nose points in the logo. TAIL: the middle of its flat tail, where a flame starts.
const WIN = RP.window.c, WIN_R = RP.window.r;
export const AXIS = Math.atan2(RP.nose[1] - WIN[1], RP.nose[0] - WIN[0]);
const U = [Math.cos(AXIS), Math.sin(AXIS)], TAIL_D = -192;
export const TAIL = [WIN[0] + U[0] * TAIL_D, WIN[1] + U[1] * TAIL_D];
function rocketPath(ctx, stub) {
  ctx.beginPath(); RP.outline.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.moveTo(WIN[0] + WIN_R, WIN[1]); ctx.arc(WIN[0], WIN[1], WIN_R, 0, Math.PI * 2, true);
}
function fillRocket(ctx, stub, color) {
  ctx.fillStyle = color;
  if (!stub) { ctx.save(); ctx.translate(TAIL[0], TAIL[1]); ctx.rotate(AXIS); ctx.beginPath(); ctx.rect(0, -400, 600, 800); ctx.restore(); ctx.save(); ctx.clip(); }
  rocketPath(ctx, stub); ctx.fill('evenodd');
  if (!stub) ctx.restore();
}
// joined to the ring, as in the logo: (x, y) is where the ring meets it, ang the ring's direction there
export function rocket(ctx, x, y, ang, k = 1, alpha = 1, color = C.red) {
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(ang - ROCKET_ANG); ctx.scale(k, k); ctx.translate(-ROCKET_JOIN[0], -ROCKET_JOIN[1]);
  fillRocket(ctx, true, color); ctx.restore();
}
// free-flying, no trail: the middle of its tail at (x, y), nose pointing along ang; stretch > 1 lengthens it along its path
export function rocketFree(ctx, x, y, ang, k = 1, { alpha = 1, stretch = 1, color = C.red } = {}) {
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k * stretch, k / Math.sqrt(stretch)); ctx.rotate(-AXIS); ctx.translate(-TAIL[0], -TAIL[1]);
  fillRocket(ctx, false, color); ctx.restore();
}
// Draw the mark in parts. x, y: planet centre on screen. k: screen px per mark unit.
//   planet: 0..1 size of the disc. ring: 0..1 how far the trail has drawn (the rocket rides its tip). bg: colour of the gap.
//   planetColor: navy on paper, cream on navy (reverse).
export function mark(ctx, x, y, k, { planet = 1, ring = 1, rocketOn = true, bg = C.cream, planetColor = C.navy, alpha = 1, ringColor = C.red } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-PC[0], -PC[1]);
  if (planet > 0) { ctx.fillStyle = planetColor; ctx.beginPath(); ctx.arc(PC[0], PC[1], PR * planet, 0, Math.PI * 2); ctx.fill(); }
  const s = ring * RING_LEN;
  if (s > S_FRONT) strokeRange(ctx, S_FRONT, s, bg, 48); // the gap, only where the ring crosses the planet
  strokeRange(ctx, 0, s, ringColor);
  if (rocketOn && ring > 0) { const p = ringPoint(Math.max(s, 1)); const end = ring >= 1; rocket(ctx, end ? ROCKET_JOIN[0] : p.x, end ? ROCKET_JOIN[1] : p.y, end ? ROCKET_ANG : p.ang, 1); }
  ctx.restore();
}
// the exact logo files, for resting states. k as in mark(): screen px per mark unit.
export function markImage(ctx, x, y, k, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(F.picture('mark'), x - PC[0] * k, y - PC[1] * k, 1000 * k, 562 * k); ctx.restore();
}
export function logoImage(ctx, name, cx, cy, w, alpha = 1) {
  const im = F.picture(name), h = (w * im.height) / im.width;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h); ctx.restore();
  return h;
}

// ---------- the navy wave band (from the banners) ----------
// top edge is a long, slow wave. y: its mean height. phase moves the wave sideways.
export function band(ctx, y, { color = C.navy, amp = 22, phase = 0, x0 = 0, x1 = W } = {}) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x0, H + 10);
  for (let x = x0; x <= x1; x += 16) ctx.lineTo(x, y + amp * Math.sin((x / W) * Math.PI * 2.1 + phase) + amp * 0.45 * Math.sin((x / W) * Math.PI * 4.7 + phase * 1.7));
  ctx.lineTo(x1, H + 10); ctx.closePath(); ctx.fill(); ctx.restore();
}
export function sponsor(ctx, x, y, { color = C.cream, size = 30, logoH = 64, align = 'left', alpha = 1 } = {}) {
  F.type.setType({ family: 'Instrument Sans', weight: 600, track: 0 });
  ctx.save(); ctx.font = F.font(size, 600, 'Instrument Sans'); const tw = ctx.measureText('Sponsored by').width; ctx.restore();
  const im = F.picture(color === C.cream ? 'criticRev' : 'critic'), lw = (logoH * im.width) / im.height, gap = size * 0.5, total = tw + gap + lw;
  const x0 = align === 'center' ? x - total / 2 : x;
  text(ctx, 'Sponsored by', x0, y + size * 0.36, { size, color, alpha });
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.drawImage(im, x0 + tw + gap, y - logoH / 2, lw, logoH); ctx.restore();
}
