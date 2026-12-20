// Muse: concept launch film. 47 s, 2560x1440, 60 fps.
// One line carries the whole film: a pen stroke in an old ledger, a phone cord, ticker tape, the thread through a
// century of chores, a wire pulled taut until it snaps. Its loose end turns Muse blue and does the work from then on.
import * as F from '../../engine/index.js';
import FOOT from './footage/footage.json' with { type: 'json' };

const { ease, tween, lerp, clamp, smooth, invLerp, noise, hash } = F;
const Ty = F.type;
const W = 2560, H = 1440, CX = 1280, CY = 720, FPS = 60;
const FAM = 'Wix Madefor Display';

// ---------- theme (Muse's public colours) ----------
const C = {
  ink: '#1C2B33', mute: '#5F6E78', faint: '#93A0A8', hair: '#D7E0E6', field: '#F5F8FA',
  blue: '#0082FB', brand: '#0064E0', deep: '#0040DC', sky: '#B5DAFB', tint: '#CBE5FF', bubble: '#0074E8',
  night: '#0A0A0A', warm: '#EFE6D6', strip: '#0B0A09', hole: '#2C2721',
};
const SZ = { hero: 132, head: 84, ui: 46, small: 32, legal: 26 };

// ---------- beats (seconds, on the music's bars: 2.087 s) ----------
const BAR = 2.087, BEAT = BAR / 4;
const T = { calls: 4.17, faster: 8.35, busier: 12.52, never: 16.70, snap: 20.87, swell: 21.40, color: 22.71, ask: 26.88, works: 31.05, asks: 35.23, back: 39.40, logo: 43.0, end: 47.0 };
let film;

const fade = (t, a, b, fi = 0.3, fo = 0.3) => smooth(clamp((t - a) / fi)) * (1 - smooth(clamp((t - (b - fo)) / fo)));
const type = (weight, color, track = -0.012) => Ty.setType({ family: FAM, weight, track, color });
function txt(ctx, s, x, y, { size = SZ.ui, weight = 500, color = C.ink, alpha = 1, align = 'left', baseline = 'middle' } = {}) {
  if (alpha <= 0.003 || !s) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = F.font(size, weight, FAM); ctx.fillStyle = typeof color === 'string' ? color : F.rgba(color);
  ctx.textAlign = align; ctx.textBaseline = baseline; ctx.fillText(s, x, y); ctx.restore();
}
function textW(ctx, s, size, weight) { ctx.save(); ctx.font = F.font(size, weight, FAM); const w = ctx.measureText(s).width; ctx.restore(); return w; }

// ---------- paths ----------
// A path is built from moves, then resampled to even steps so it can be drawn up to any length and morphed point by point.
function path(x, y) {
  const raw = [[x, y]], mk = {};
  const last = () => raw[raw.length - 1];
  const api = {
    to(px, py, step = 6) { const [x0, y0] = last(), n = Math.max(1, Math.ceil(Math.hypot(px - x0, py - y0) / step)); for (let i = 1; i <= n; i++) raw.push([lerp(x0, px, i / n), lerp(y0, py, i / n)]); return api; },
    bez(c1, c2, p, n = 90) { const p0 = last(); for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; raw.push([v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p[0], v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p[1]]); } return api; },
    arc(cx, cy, r, a0, a1, n = 36) { for (let i = 1; i <= n; i++) { const a = lerp(a0, a1, i / n); raw.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return api; },
    // a coiled cord: loops below the line, then on its way again
    coil(loops, a, b, n = 40) { const [x0, y0] = last(); for (let i = 1; i <= loops * n; i++) { const th = (i / n) * Math.PI * 2; raw.push([x0 + a * th + b * Math.sin(th), y0 + b * (1 - Math.cos(th))]); } return api; },
    mark(k) { mk[k] = raw.length - 1; return api; },
    done(step = 4) {
      const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
      const len = cum[cum.length - 1], pts = []; let j = 0;
      for (let s = 0; s <= len; s += step) { while (j < cum.length - 2 && cum[j + 1] < s) j++; const u = (s - cum[j]) / (cum[j + 1] - cum[j] || 1); pts.push([lerp(raw[j][0], raw[j + 1][0], u), lerp(raw[j][1], raw[j + 1][1], u)]); }
      return { pts, len, step, at: (k) => cum[mk[k]] };
    },
  };
  return api;
}
// draw a path from arc length a to b; the first `tailFade` px fade in, like a thread's loose end
function stroke(ctx, P, a, b, { width = 6, color = C.blue, alpha = 1, glow = null, tailFade = 0, pts = P.pts } = {}) {
  a = clamp(a, 0, P.len); b = clamp(b, 0, P.len); if (b - a < 0.5 || alpha <= 0.003) return;
  const run = (s0, s1, al) => {
    const i0 = s0 / P.step, i1 = Math.min(pts.length - 1.001, s1 / P.step), k0 = Math.floor(i0), k1 = Math.floor(i1);
    const at = (k, f) => [lerp(pts[k][0], pts[Math.min(k + 1, pts.length - 1)][0], f), lerp(pts[k][1], pts[Math.min(k + 1, pts.length - 1)][1], f)];
    ctx.beginPath(); const p0 = at(k0, i0 - k0); ctx.moveTo(p0[0], p0[1]);
    for (let k = k0 + 1; k <= k1; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    const p1 = at(k1, i1 - k1); ctx.lineTo(p1[0], p1[1]);
    ctx.strokeStyle = F.rgba(color, alpha * al); ctx.stroke();
  };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = width;
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 16 * F.renderScale(); }
  const f = Math.min(tailFade, (b - a) * 0.6);
  if (f > 1) { const n = 10; for (let i = 0; i < n; i++) run(a + f * i / n, a + f * (i + 1) / n + 0.5, smooth((i + 0.5) / n)); run(a + f, b, 1); } else run(a, b, 1);
  ctx.restore();
}

// ---------- the archive wall (world space) ----------
// 6 x 4 film frames. The line runs under each row and turns down at the ends, so it threads every frame in order.
const TW = 1000, TH = 750, PXc = 1220, PYr = 1050, COLS = 6, ROWS = 4, RAD = 120;
const baseY = (r) => r * PYr + TH / 2 + 60, xR = (COLS - 1) * PXc + 620, xL = -620;
const WX = 2.5 * PXc, WY = 1.5 * PYr; // the wall's centre: the wire crosses here
const ORDER = []; for (let r = 0; r < ROWS; r++) for (let n = 0; n < COLS; n++) ORDER.push([r % 2 ? COLS - 1 - n : n, r]);
const TRACK = ['ledger', 'phone', 'teletype', 'clocks', 'calendar', 'papers', 'kitchen', 'tired', 'run', 'gears', 'map', 'drafting',
  'calendar', 'kitchen', 'teletype', 'papers', 'map', 'ledger', 'gears', 'clocks', 'drafting', 'phone', 'run', 'tired'];
const APPEAR = ORDER.map((_, k) => (k === 0 ? -1 : k === 1 ? 5.25 : k === 2 ? 6.35 : k < 12 ? T.faster + (k - 3) * BEAT : T.busier + 0.26 + (k - 12) * BEAT / 2));
const SPEED = ORDER.map((_, k) => (k < 3 ? 1 : 1 + (k - 2) * 0.11)); // every new frame runs faster
const SPAN = Object.fromEntries(Object.entries(FOOT).map(([n, s]) => [n, [s.spans[0].from / s.fps, (s.spans[0].to - 1) / s.fps]]));
const clipAt = (name, x) => { const [a, b] = SPAN[name], len = b - a; return a + ((((x - a) % len) + len) % len); };
const START = ORDER.map((_, k) => (k < 3 ? Math.max(0, APPEAR[k]) : SPAN[TRACK[k]][0] + hash(k * 3.7) * (SPAN[TRACK[k]][1] - SPAN[TRACK[k]][0]) * 0.5));
const CROP = ORDER.map((_, k) => (k < 12 ? { cx: 0.5, cy: 0.5, view: 1 } : { cx: 0.5 + (hash(k * 3.1) - 0.5) * 0.24, cy: 0.5 + (hash(k * 7.7) - 0.5) * 0.16, view: 0.74 }));

// the line through the wall
const DARK = (() => {
  const B = path(330, -7).mark('pen').bez([400, 160], [470, baseY(0)], [600, baseY(0)]).mark('t0')
    .to(1000, baseY(0)).coil(5, 15, 46).mark('t1').to(2150, baseY(0)).mark('tapeA').to(2440, baseY(0)).mark('t2').to(2780, baseY(0)).mark('tapeB');
  let k = 3;
  for (let r = 0; r < ROWS; r++) {
    const right = r % 2 === 0;
    for (let n = r === 0 ? 3 : 0; n < COLS; n++) { const i = right ? n : COLS - 1 - n; B.to(i * PXc, baseY(r)).mark(`t${k++}`); }
    if (r === ROWS - 1) break;
    const y0 = baseY(r), y1 = baseY(r + 1);
    if (right) B.to(xR, y0).arc(xR, y0 + RAD, RAD, -Math.PI / 2, 0).to(xR + RAD, y1 - RAD).arc(xR, y1 - RAD, RAD, 0, Math.PI / 2);
    else B.to(xL, y0).arc(xL, y0 + RAD, RAD, -Math.PI / 2, -Math.PI).to(xL - RAD, y1 - RAD).arc(xL, y1 - RAD, RAD, Math.PI, Math.PI / 2);
  }
  return B.to(-3400, baseY(ROWS - 1)).mark('end').done(6);
})();
const tipTrack = F.track([
  { t: 2.15, v: 0 }, { t: 3.3, v: DARK.at('t0'), ease: ease.inOut }, { t: 5.25, v: DARK.at('t1'), ease: ease.inOut }, { t: 6.35, v: DARK.at('t2'), ease: ease.inOut },
  ...APPEAR.slice(3).map((a, i) => ({ t: a - 0.04, v: DARK.at(`t${i + 3}`), ease: i === 0 ? ease.inOut : ease.linear })),
  { t: 16.45, v: DARK.len, ease: ease.leave },
]);
const cam = F.track([
  { t: 0, v: { x: -150, y: 30, zoom: 1.1 } },
  { t: 3.2, v: { x: -110, y: 30, zoom: 1.145 }, ease: ease.inOutSoft },
  { t: 5.25, v: { x: 1220, y: 60, zoom: 1.12 }, ease: ease.inOut },
  { t: 5.75, v: { x: 1290, y: 60, zoom: 1.12 }, ease: ease.inOutSoft },
  { t: 6.35, v: { x: 2440, y: 60, zoom: 1.1 }, ease: ease.inOut },
  { t: 7.45, v: { x: 2560, y: 70, zoom: 1.08 }, ease: ease.inOutSoft },
  { t: 9.6, v: { x: WX, y: 420, zoom: 0.36 }, ease: ease.inOutSoft },
  { t: 12.6, v: { x: WX, y: 1240, zoom: 0.345 }, ease: ease.inOutSoft },
  { t: 14.1, v: { x: WX, y: WY, zoom: 0.335 }, ease: ease.inOutSoft },
  { t: T.never, v: { x: WX, y: WY, zoom: 0.37 }, ease: ease.inOutSoft },
  { t: 18.4, v: { x: WX, y: WY, zoom: 1.25 }, ease: ease.leave },
]);
const flyOut = (t) => 2.2 * tween(t, T.never, 18.4, ease.leave); // frames rush outward as the line is pulled straight

// the line, pulled straight: the middle first, the ends last
function darkPoints(t) {
  if (t <= T.never) return DARK.pts;
  const P = DARK.pts, n = P.length - 1;
  return P.map(([x, y], i) => { const u = i / n, d = Math.abs(u - 0.5) * 2, k = ease.inOut(clamp((t - T.never - 0.6 * d) / 1.1)); return [lerp(x, WX + (u - 0.5) * DARK.len * 0.35, k), lerp(y, WY, k)]; });
}

// one frame of archival film: sprocket strip, gate weave, flicker, warm tone, and at the snap a burn
function filmFrame(ctx, name, x, y, w, h, { at, alpha = 1, seed = 0, cx = 0.5, cy = 0.5, view = 1, burn = 0 }) {
  if (alpha <= 0.003) return;
  const f20 = Math.floor(at * 20), bw = w * 0.055, bh = h * 0.028;
  x += noise(f20 * 0.61, seed) * w * 0.0022; y += noise(f20 * 0.53 + 7, seed) * h * 0.003;
  ctx.save(); ctx.globalAlpha *= alpha;
  F.rr(ctx, x - w / 2 - bw, y - h / 2 - bh, w + 2 * bw, h + 2 * bh, w * 0.012); ctx.fillStyle = C.strip; ctx.fill();
  ctx.fillStyle = C.hole;
  for (let j = 0; j < 6; j++) { const yy = y - h / 2 + (j + 0.5) * h / 6, hw = bw * 0.42, hh = h * 0.075; for (const sx of [-1, 1]) { F.rr(ctx, x + sx * (w / 2 + bw / 2) - hw / 2, yy - hh / 2, hw, hh, hw * 0.28); ctx.fill(); } }
  F.footage(ctx, name, at, { x, y, w, h, at, cx, cy, view, r: w * 0.006 });
  ctx.save(); F.rr(ctx, x - w / 2, y - h / 2, w, h, w * 0.006); ctx.clip();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#F1E4CF'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = `rgba(0,0,0,${(0.05 + 0.05 * noise(f20 * 0.9, seed + 30)).toFixed(3)})`; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  const v = ctx.createRadialGradient(x, y, w * 0.3, x, y, w * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  if (burn > 0) { // the edges burn white, the picture blows out from one corner
    for (let j = 0; j < 7; j++) { ctx.lineWidth = (j + 1) * w * 0.022 * burn; ctx.strokeStyle = `rgba(255,248,236,${(0.16 * burn).toFixed(3)})`; ctx.strokeRect(x - w / 2, y - h / 2, w, h); }
    const hx = x + (hash(seed * 9.1) - 0.5) * w, hy = y + (hash(seed * 4.3) > 0.5 ? 1 : -1) * h / 2, g = ctx.createRadialGradient(hx, hy, 0, hx, hy, w * 1.1 * burn);
    g.addColorStop(0, `rgba(255,252,244,${burn.toFixed(3)})`); g.addColorStop(0.45, `rgba(255,214,160,${(0.7 * burn).toFixed(3)})`); g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  }
  ctx.restore(); ctx.restore();
}

function wallTile(ctx, k, t, c) {
  const a = k === 0 ? 1 : tween(t, APPEAR[k] - 0.05, APPEAR[k] + 0.4, ease.expoOut); if (a <= 0) return;
  const [i, r] = ORDER[k], o = 1 + flyOut(t);
  const x = WX + (i * PXc - WX) * o, y = WY + (r * PYr - WY) * o - 46 * (1 - a), w = TW * lerp(0.86, 1, a), h = TH * lerp(0.86, 1, a);
  const sx = CX + (x - c.x) * c.zoom, sy = CY + (y - c.y) * c.zoom, hw = (w * 0.56) * c.zoom, hh = (h * 0.53) * c.zoom;
  if (sx + hw < 0 || sx - hw > W || sy + hh < 0 || sy - hh > H) return; // off screen: not drawn, not decoded
  const ft = F.frameTime(t), at = clipAt(TRACK[k], START[k] + (ft - Math.max(0, APPEAR[k])) * SPEED[k]);
  filmFrame(ctx, TRACK[k], x, y, w, h, { at, alpha: smooth(a), seed: k, ...CROP[k] });
}

// two rows of frames race past in opposite directions, faster and faster, until the snap stops them dead
const RACE = [['clocks', 'papers', 'teletype', 'kitchen', 'phone', 'run'], ['calendar', 'gears', 'tired', 'map', 'drafting', 'ledger']];
const RW = 560, RH = 420, RGAP = 660;
function race(ctx, t) {
  const tau = clamp(t, 17.6, T.snap) - 17.6, D = 420 * tau + 400 * tau * tau, inA = tween(t, 17.7, 18.35);
  const ft = Math.min(F.frameTime(t), T.snap);
  RACE.forEach((row, ri) => {
    const dir = ri === 0 ? -1 : 1, y0 = ri === 0 ? 300 : 1140;
    for (let j = 0; j < 6; j++) {
      const seed = 40 + ri * 6 + j, x = (((j * RGAP + dir * D + ri * 330) % (6 * RGAP)) + 6 * RGAP) % (6 * RGAP) - RGAP * 0.6;
      const fall = Math.max(0, t - 21.0 - hash(seed) * 0.25), y = y0 + 0.5 * 3400 * fall * fall, rot = (hash(seed * 2.3) - 0.5) * 0.9 * fall;
      const burn = tween(t, T.snap + hash(seed) * 0.08, T.snap + 0.42, ease.arrive), alpha = inA * (1 - tween(t, 21.35, 21.95));
      if (alpha <= 0.003) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      filmFrame(ctx, row[j], 0, 0, RW, RH, { at: clipAt(row[j], SPAN[row[j]][0] + ft * (2.2 + 0.4 * j)), alpha, seed, burn });
      ctx.restore();
    }
  });
}

// the wire across the screen trembles harder and harder
const tremble = (t) => (2 + 13 * Math.pow(clamp((t - 18.4) / (T.snap - 18.4)), 2));
function wire(ctx, t, width) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = width; ctx.strokeStyle = F.rgba(C.warm, 0.95); ctx.shadowColor = 'rgba(255,236,200,0.55)'; ctx.shadowBlur = 14 * F.renderScale();
  ctx.beginPath(); const amp = tremble(t);
  for (let x = -60; x <= W + 60; x += 12) { const y = CY + amp * Math.sin(Math.PI * (x + 60) / (W + 120)) * Math.sin(t * 2 * Math.PI * 13.5) + amp * 0.3 * Math.sin(x * 0.011 + t * 61); x === -60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.stroke(); ctx.restore();
}
// after the snap: one loose end, recoiling, then floating; on the swell it turns blue
function pieceAt(t) {
  const tau = Math.max(0, t - T.snap), still = 1 - tween(t, 22.2, 22.6);
  const ex = 1280 - 600 * (1 - Math.exp(-tau * 6.5)) - 50 * Math.sin(tau * 9) * Math.exp(-tau * 4) + 360 * tween(t, 21.5, 22.7, ease.inOutSoft);
  const ey = CY + 80 * Math.sin(tau * 12) * Math.exp(-tau * 4) + 12 * noise(Math.min(t, 22.6) * 0.8, 3) * still;
  return (u) => { const x = lerp(-140, ex, u), w = Math.sin(u * Math.PI * 2.5 - tau * 18) * 70 * Math.exp(-tau * 3) * u + 26 * Math.sin(u * 4.4 + Math.min(t, 22.6) * 0.9) * still * u; return [x, lerp(CY + 6, ey, u * u) + w]; };
}
const pieceTail = (t) => 0.55 * tween(t, 21.0, 22.0, ease.inOutSoft);
const pieceColor = (t) => F.rgba(F.mixColor(C.warm, C.blue, tween(t, 21.45, 22.25, ease.inOut)));
const pieceWidth = (t) => lerp(5.5, 7, tween(t, 21.45, 22.25));
function piece(ctx, t) {
  const f = pieceAt(t), u0 = pieceTail(t), pts = []; for (let i = 0; i <= 90; i++) pts.push(f(lerp(u0, 1, i / 90)));
  const P = { pts, step: 1, len: pts.length - 1 };
  stroke(ctx, P, 0, P.len, { width: pieceWidth(t), color: pieceColor(t), tailFade: 40, glow: t < 21.6 ? 'rgba(255,236,200,0.5)' : null });
  const tau = t - T.snap; if (tau < 0.35) { const x0 = 1280 + 5200 * tau * tau + 900 * tau; ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 5.5; ctx.strokeStyle = F.rgba(C.warm, 0.95); ctx.beginPath(); ctx.moveTo(x0, CY + 60 * Math.sin(tau * 40)); ctx.quadraticCurveTo(x0 + 400, CY - 90 * Math.exp(-tau * 6), W + 80, CY); ctx.stroke(); ctx.restore(); }
}

function darkWorld(ctx, t) {
  F.stage(ctx, film, { base: C.night, light: '#2E271F', lx: 0.08, ly: 1.05, reach: 1.25 });
  if (t < 18.45) {
    const c = cam(t), lineW = (3.2 + 2.3 * clamp((c.zoom - 0.34) / 0.8)) / c.zoom;
    F.withCamera(ctx, film, c, 1, (g) => {
      wallTile(g, 0, t, c);
      const tip = t < 2.15 ? 0 : tipTrack(t), pts = darkPoints(t);
      stroke(g, DARK, 0, tip, { width: lineW, color: C.warm, alpha: 0.96, glow: 'rgba(255,236,200,0.45)', pts });
      const tape = 1 - tween(t, T.never, T.never + 0.5);
      if (tip > DARK.at('tapeA') && tape > 0) { // ticker tape out of the teletype
        const a = DARK.at('tapeA'), b = Math.min(tip, DARK.at('tapeB'));
        stroke(g, DARK, a + 10, b - 10, { width: 30, color: '#D9CEB9', alpha: 0.92 * tape, pts });
        g.save(); g.fillStyle = F.rgba('#3A332B', tape); for (let s = a + 30; s < b - 20; s += 26) { const p = pts[Math.round(s / DARK.step)]; g.beginPath(); g.arc(p[0], p[1] - 6, 3.6, 0, Math.PI * 2); g.fill(); } g.restore();
      }
      for (let k = 1; k < ORDER.length; k++) wallTile(g, k, t, c);
    });
  }
  if (t > 17.6 && t < 22.0) race(ctx, t);
  if (t >= 18.4 && t < T.snap) wire(ctx, t, 5.5);
  if (t >= T.snap) piece(ctx, t);
  // words
  if (t < 3.7) { type(500, C.warm); Ty.letters(ctx, "We've always done it ourselves.", { x: 895, y: 1232, size: 64, align: 'left', alpha: 1 - smooth(invLerp(2.95, 3.6, t)) }); }
  if (t > 19.0 && t < 21.6) { type(600, C.warm); Ty.rise(ctx, 'Never done.', { x: CX, y: 842, size: SZ.ui, align: 'center', alpha: 1 - smooth(invLerp(21.0, 21.5, t)) }, t, 19.15); }
}

// ---------- the bright world (screen space) ----------
const MEET = { x: 888, y: 560, size: 220 }, END = { x: CX, y: 318, size: 210 };
const markPt = (m, u, v) => [m.x - m.size / 2 + u * m.size, m.y - m.size / 2 + v * m.size];
const IN = [0.012, 0.462], OUT = [0.998, 0.53];
const BARC = { x: CX, y: 960, w: 1500, h: 150 }, BTN = { x: CX, y: 1035, w: 780, h: 136 };
const E0 = pieceAt(T.color)(1);

// the logo file as given, written on from left to right
function mark(ctx, m, { alpha = 1, reveal = 1 } = {}) {
  if (alpha <= 0.003 || reveal <= 0) return;
  const img = F.picture('logo'), L = m.x - m.size / 2, Tp = m.y - m.size / 2, edge = L + m.size * lerp(-0.04, 1.04, reveal), soft = m.size * 0.07;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.save(); ctx.beginPath(); ctx.rect(L - 4, Tp - 4, edge - soft - L + 4, m.size + 8); ctx.clip(); ctx.drawImage(img, L, Tp, m.size, m.size); ctx.restore();
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.globalAlpha *= 1 - (i + 0.5) / 4; ctx.beginPath(); ctx.rect(edge - soft + soft * i / 4, Tp - 4, soft / 4 + 0.5, m.size + 8); ctx.clip(); ctx.drawImage(img, L, Tp, m.size, m.size); ctx.restore(); }
  ctx.restore();
}
function paper(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.55, '#F2F8FE'); g.addColorStop(1, '#D2E7FB');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const lx = W * 0.8 + 140 * noise(t * 0.06, 5), k = ctx.createRadialGradient(lx, -300, 0, lx, -300, 1800); k.addColorStop(0, 'rgba(255,255,255,0.95)'); k.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = k; ctx.fillRect(0, 0, W, H);
  const s = ctx.createRadialGradient(W * 0.08, H * 1.2, 0, W * 0.08, H * 1.2, 1500); s.addColorStop(0, F.rgba(C.sky, 0.55)); s.addColorStop(1, F.rgba(C.sky, 0));
  ctx.fillStyle = s; ctx.fillRect(0, 0, W, H);
}
function uiCard(ctx, x, y, w, h, r, { alpha = 1, fill = '#FFFFFF', lift = 1 } = {}) {
  if (alpha <= 0.003) return;
  const k = F.renderScale();
  ctx.save(); ctx.globalAlpha *= alpha; ctx.shadowColor = `rgba(16,56,130,${(0.15 * lift).toFixed(3)})`; ctx.shadowBlur = 80 * k; ctx.shadowOffsetY = 30 * k;
  F.rr(ctx, x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(28,43,51,0.07)'; ctx.stroke(); ctx.restore();
}
function circle(ctx, x, y, r, fill, alpha = 1) { if (alpha <= 0.003) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); }
function check(ctx, x, y, s, p, color = '#FFFFFF', width = 6) { if (p <= 0) return; const P = { pts: [[x - s * 0.42, y + s * 0.02], [x - s * 0.12, y + s * 0.32], [x + s * 0.45, y - s * 0.3]], step: 1, len: 0 }; const a = Math.hypot(s * 0.3, s * 0.3), b = Math.hypot(s * 0.57, s * 0.62), L = (a + b) * p; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(...P.pts[0]); if (L <= a) ctx.lineTo(lerp(P.pts[0][0], P.pts[1][0], L / a), lerp(P.pts[0][1], P.pts[1][1], L / a)); else { ctx.lineTo(...P.pts[1]); ctx.lineTo(lerp(P.pts[1][0], P.pts[2][0], (L - a) / b), lerp(P.pts[1][1], P.pts[2][1], (L - a) / b)); } ctx.stroke(); ctx.restore(); }
function arrowUp(ctx, x, y, s, color) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.16; ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(x, y + s * 0.42); ctx.lineTo(x, y - s * 0.42); ctx.moveTo(x - s * 0.34, y - s * 0.08); ctx.lineTo(x, y - s * 0.42); ctx.lineTo(x + s * 0.34, y - s * 0.08); ctx.stroke(); ctx.restore(); }

// blue line, part 1: from the loose end into the mark, out of it and round the request bar
const B1 = (() => { const f = pieceAt(T.color), u0 = pieceTail(T.color), B = path(...f(u0)); for (let i = 1; i <= 90; i++) B.to(...f(lerp(u0, 1, i / 90)), 3); const [ix, iy] = markPt(MEET, ...IN); return B.mark('E').bez([E0[0] + 240, E0[1] + 300], [ix - 420, iy + 330], [ix, iy]).mark('in').done(4); })();
const B2 = (() => { const [ox, oy] = markPt(MEET, ...OUT), top = BARC.y - BARC.h / 2, r = BARC.h / 2, L = BARC.x - BARC.w / 2 + r, R = BARC.x + BARC.w / 2 - r;
  return path(ox, oy).bez([ox + 12, oy + 230], [BARC.x - 170, top], [BARC.x, top]).mark('bar0').to(R, top).arc(R, BARC.y, r, -Math.PI / 2, Math.PI / 2).to(L, top + BARC.h).arc(L, BARC.y, r, Math.PI / 2, Math.PI * 1.5).to(BARC.x, top).mark('barEnd').done(4); })();
// part 2: from the send button down the task card's steps
const CARD = { x: 1660, y: 800, w: 1100, h: 720 }, WIN = { x: 620, y: 800, w: 860, h: 720 };
const CL = CARD.x - CARD.w / 2, CT = CARD.y - CARD.h / 2, RAIL = CL + 100, STEPY = [CT + 300, CT + 440, CT + 580];
const SEND = [CX + (BARC.w / 2 - 95) * 1.12, CY];
const B3 = path(...SEND).bez([SEND[0] + 40, 360], [RAIL + 40, 250], [RAIL, CT - 10]).mark('top').to(RAIL, STEPY[0]).mark('s0').to(RAIL, STEPY[1]).mark('s1').to(RAIL, STEPY[2]).mark('s2').done(4);
// part 3: along the bottom of the warm window, then up into the mark and round the button
const WIDE = { x: CX, y: 690, w: 2140, h: 1204, r: 56 };
const B5 = (() => { const y = WIDE.y + WIDE.h / 2, [ix, iy] = markPt(END, ...IN); return path(WIDE.x - WIDE.w / 2 + WIDE.r, y).to(WIDE.x + WIDE.w / 2 - WIDE.r, y).mark('edge').bez([2490, y], [2470, 150], [1720, 140]).bez([1320, 132], [ix - 240, iy], [ix, iy]).mark('in').done(4); })();
const B6 = (() => { const [ox, oy] = markPt(END, ...OUT), r = BTN.h / 2, L = BTN.x - BTN.w / 2 + r, R = BTN.x + BTN.w / 2 - r, top = BTN.y - r, bot = BTN.y + r;
  return path(ox, oy).bez([1900, oy - 6], [2060, top], [R, top]).mark('b0').to(L, top).arc(L, BTN.y, r, -Math.PI / 2, -Math.PI * 1.5).to(R, bot).arc(R, BTN.y, r, Math.PI / 2, -Math.PI / 2).mark('bEnd').done(4); })();

function blueLine(ctx, t) {
  const o = { width: 7, color: C.blue };
  if (t >= T.color && t < 24.0) {
    const tip = lerp(B1.at('E'), B1.at('in'), tween(t, 22.8, 23.45, ease.inOut));
    const tail = lerp(Math.max(0, tip - 1300), B1.at('in'), tween(t, 23.4, 23.95, ease.inOut));
    stroke(ctx, B1, tail, tip, { ...o, tailFade: t < 23.2 ? 40 : 0 });
  }
  if (t >= 24.0 && t < 25.5) stroke(ctx, B2, B2.at('bar0') * tween(t, 24.45, 25.45, ease.inOut), B2.at('barEnd') * tween(t, 24.02, 25.4, ease.inOut), o);
  if (t >= 30.25 && t < 35.6) {
    const tip = t < 31.5 ? lerp(0, B3.at('s0'), tween(t, 30.25, 31.5, ease.inOut)) : t < 32.75 ? lerp(B3.at('s0'), B3.at('s1'), tween(t, 32.25, 32.75, ease.inOut)) : lerp(B3.at('s1'), B3.at('s2'), tween(t, 33.3, 33.8, ease.inOut));
    stroke(ctx, B3, B3.at('top') * tween(t, 30.75, 31.35, ease.inOut), tip, { ...o, alpha: 1 - tween(t, 35.25, 35.55) });
  }
  if (t >= 39.95 && t < 44.0) {
    const tip = t < 42.9 ? B5.at('edge') * tween(t, 40.0, 42.8, ease.inOutSoft) : lerp(B5.at('edge'), B5.at('in'), tween(t, 42.9, 43.7, ease.inOut));
    stroke(ctx, B5, B5.at('in') * tween(t, 42.95, 43.95, ease.inOut), tip, o);
  }
  if (t >= 44.25) {
    const tip = t < 45.0 ? B6.at('b0') * tween(t, 44.25, 45.0, ease.inOut) : lerp(B6.at('b0'), B6.at('bEnd'), tween(t, 45.0, 45.65, ease.inOut));
    stroke(ctx, B6, B6.at('b0') * tween(t, 44.55, 45.3, ease.inOut), tip, o);
  }
}

// Meet Muse: the mark is written, the name rises, the request bar is drawn
function meet(ctx, t) {
  const out = tween(t, T.ask, T.ask + 0.45, ease.inOutSoft), a = 1 - out, dy = -50 * out; if (a <= 0.003) return;
  ctx.save(); ctx.translate(0, dy); ctx.globalAlpha *= a;
  mark(ctx, MEET, { reveal: tween(t, 23.45, 24.05, ease.inOut) });
  type(700, C.ink, -0.018); Ty.rise(ctx, 'Meet Muse.', { x: MEET.x + MEET.size / 2 + 44, y: 610, size: SZ.hero, align: 'left' }, t, 23.75);
  ctx.restore();
  txt(ctx, 'Your personal AI agent, from Meta.', CX, 1140, { size: SZ.ui, color: C.mute, align: 'center', alpha: tween(t, 25.0, 25.5) * a });
}
const REQ = "Get Maya's tryout form in before Friday.";
const KEYS = [...REQ].map((_, i) => 27.3 + i * 0.0515 + (hash(i * 1.7) - 0.5) * 0.024);
function composer(ctx, t) {
  const e = tween(t, T.ask, T.ask + 0.75, ease.inOutSoft), out = tween(t, 30.15, 30.75, ease.inOutSoft), body = tween(t, 25.2, 25.6, ease.arrive);
  const y = lerp(BARC.y, CY, e) + 90 * out, s = lerp(1, 1.12, e), w = BARC.w, h = BARC.h;
  ctx.save(); ctx.translate(BARC.x, y); ctx.scale(s, s); ctx.globalAlpha *= 1 - out;
  uiCard(ctx, 0, 0, w, h, h / 2, { alpha: body });
  if (t >= 25.4) { F.rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.lineWidth = 7 / s; ctx.strokeStyle = C.blue; ctx.stroke(); }
  const ia = tween(t, 25.45, 25.85);
  circle(ctx, -w / 2 + 95, 0, 42, '#EEF3F7', ia);
  ctx.save(); ctx.globalAlpha *= ia; ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-w / 2 + 95 - 15, 0); ctx.lineTo(-w / 2 + 95 + 15, 0); ctx.moveTo(-w / 2 + 95, -15); ctx.lineTo(-w / 2 + 95, 15); ctx.stroke(); ctx.restore();
  const ft = F.frameTime(t), n = KEYS.filter((k) => k <= ft).length, tx = -w / 2 + 170;
  if (n === 0) txt(ctx, 'Ask Muse anything', tx, 0, { size: 50, color: C.faint, alpha: tween(t, 25.6, 25.95) });
  else if (t < 29.85) {
    txt(ctx, REQ.slice(0, n), tx, 0, { size: 50, color: C.ink });
    const cw = textW(ctx, REQ.slice(0, n), 50, 500), on = n < REQ.length || Math.floor((ft - 29.3) * 3.6) % 2 === 0;
    if (on) { ctx.fillStyle = C.blue; ctx.fillRect(tx + cw + 6, -30, 4, 60); }
  }
  const go = tween(t, 29.5, 29.65), press = Math.sin(Math.PI * tween(t, 29.62, 29.8)) * 0.08;
  ctx.save(); ctx.translate(w / 2 - 95, 0); ctx.scale(1 - press, 1 - press);
  circle(ctx, 0, 0, 52, F.rgba(F.mixColor('#E6ECF1', C.brand, go)), ia);
  ctx.globalAlpha *= ia; arrowUp(ctx, 0, 0, 42, F.rgba(F.mixColor('#9AA7B0', '#FFFFFF', go))); ctx.restore();
  ctx.restore();
}

// Works: the request becomes a sent bubble; a task card ticks through its steps; a window shows its own computer
const BUB = { r: 2290, y: 190, size: 44 };
function bubble(ctx, t) {
  const p = tween(t, 29.85, 30.55, ease.inOutSoft), gone = tween(t, 35.25, 35.55); if (p <= 0 || gone >= 1) return;
  const tw = textW(ctx, REQ, BUB.size, 500), bx = BUB.r - tw - 92, fillA = tween(t, 30.15, 30.5);
  const sx = CX + (-BARC.w / 2 + 170) * 1.12, x = lerp(sx, bx + 46, p), y = lerp(CY, BUB.y, p) - Math.sin(Math.PI * p) * 70, size = lerp(56, BUB.size, p);
  ctx.save(); ctx.globalAlpha *= 1 - gone;
  if (fillA > 0) { ctx.save(); const k = lerp(0.94, 1, fillA); ctx.translate(BUB.r - (tw + 92) / 2, BUB.y); ctx.scale(k, k); F.rr(ctx, -(tw + 92) / 2, -52, tw + 92, 104, 52); ctx.globalAlpha *= fillA; ctx.fillStyle = C.bubble; ctx.fill(); ctx.restore(); }
  txt(ctx, REQ, x, y, { size, color: F.rgba(F.mixColor(C.ink, '#FFFFFF', tween(t, 30.15, 30.45))) });
  ctx.restore();
}
const STEPS = ['Found the form in your email', "Filled in Maya's details", 'Ready to submit'], STEP_T = [31.5, 32.75, 33.8], STEP_IN = [31.2, 31.85, 32.95];
const FIELDS = [['Player name', 'Maya Ortiz'], ['Grade', '7'], ['Parent phone', '(555) 014-2290']];
function works(ctx, t) {
  const gone = tween(t, 35.25, 35.6, ease.inOutSoft);
  // the task card
  const ca = tween(t, 30.7, 31.25, ease.arrive), a = ca * (1 - gone);
  if (a > 0.003) {
    ctx.save(); ctx.translate(0, 50 * (1 - ca)); ctx.globalAlpha *= a;
    uiCard(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 44);
    mark(ctx, { x: CL + 196, y: CT + 100, size: 56 });
    txt(ctx, 'Muse', CL + 240, CT + 100, { size: 40, weight: 700 });
    const ready = tween(t, 33.85, 34.15);
    txt(ctx, 'Working on its own computer', CL + 170, CT + 172, { size: SZ.small, color: C.mute, alpha: 1 - ready });
    txt(ctx, 'Ready for your OK', CL + 170, CT + 172, { size: SZ.small, weight: 600, color: C.brand, alpha: ready });
    STEPS.forEach((s, i) => {
      const on = tween(t, STEP_IN[i], STEP_IN[i] + 0.3), done = tween(t, STEP_T[i], STEP_T[i] + 0.14);
      circle(ctx, RAIL, STEPY[i], 27, '#FFFFFF', on);
      ctx.save(); ctx.globalAlpha *= on * (1 - done); ctx.beginPath(); ctx.arc(RAIL, STEPY[i], 25, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = C.hair; ctx.stroke(); ctx.restore();
      circle(ctx, RAIL, STEPY[i], 28, C.brand, done);
      check(ctx, RAIL, STEPY[i], 30, tween(t, STEP_T[i] + 0.04, STEP_T[i] + 0.26, ease.inOut), '#FFFFFF', 5.5);
      txt(ctx, s, CL + 170, STEPY[i], { size: SZ.ui, color: F.rgba(F.mixColor(C.faint, C.ink, done)), alpha: on });
    });
    ctx.restore();
  }
  // its own computer
  const wa = tween(t, 30.95, 31.45, ease.arrive), b = wa * (1 - gone);
  if (b > 0.003) {
    const L = WIN.x - WIN.w / 2, Tp = WIN.y - WIN.h / 2, R = L + WIN.w;
    ctx.save(); ctx.translate(-60 * gone, 50 * (1 - wa)); ctx.globalAlpha *= b;
    txt(ctx, 'Its own computer', L + 6, Tp - 44, { size: SZ.small, color: C.mute });
    uiCard(ctx, WIN.x, WIN.y, WIN.w, WIN.h, 36);
    ctx.save(); F.rr(ctx, L, Tp, WIN.w, WIN.h, 36); ctx.clip(); ctx.fillStyle = '#F1F5F8'; ctx.fillRect(L, Tp, WIN.w, 72); ctx.restore();
    [0, 1, 2].forEach((i) => circle(ctx, L + 42 + i * 30, Tp + 36, 8, '#CBD4DB'));
    F.rr(ctx, L + 150, Tp + 18, WIN.w - 190, 36, 18); ctx.fillStyle = '#FFFFFF'; ctx.fill(); F.rr(ctx, L + 176, Tp + 32, 190, 9, 4.5); ctx.fillStyle = '#D8E0E6'; ctx.fill();
    const page = tween(t, 31.35, 31.7);
    ctx.save(); ctx.globalAlpha *= page;
    txt(ctx, 'Spring Tryouts', L + 60, Tp + 150, { size: 44, weight: 700 });
    txt(ctx, 'Registration form', L + 60, Tp + 198, { size: 28, color: C.mute });
    const ft = F.frameTime(t);
    FIELDS.forEach(([label, value], i) => {
      const y = Tp + 262 + i * 110, t0 = 32.0 + i * 0.25, n = Math.floor(value.length * clamp((ft - t0) / 0.22));
      txt(ctx, label, L + 60, y, { size: 26, color: C.mute });
      F.rr(ctx, L + 60, y + 22, WIN.w - 120, 64, 14); ctx.fillStyle = C.field; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = n > 0 && n < value.length ? C.blue : C.hair; ctx.stroke();
      txt(ctx, value.slice(0, n), L + 84, y + 54, { size: 32 });
    });
    const ok = tween(t, 33.8, 34.0);
    F.rr(ctx, L + 60, Tp + 610, 230, 72, 36); ctx.fillStyle = F.rgba(F.mixColor('#E3E9EE', C.brand, ok)); ctx.fill();
    txt(ctx, 'Submit', L + 175, Tp + 646, { size: 30, weight: 600, align: 'center', color: F.rgba(F.mixColor('#9AA7B0', '#FFFFFF', ok)) });
    ctx.restore(); ctx.restore();
  }
}

// Asks, then Time back: the last step grows into an approval card, which then opens onto the old film, now warm
const ASK = { x: CX, y: 700, w: 1360, h: 620, r: 48 };
function approvalRect(t) {
  const g = tween(t, 35.3, 35.95, ease.arriveLong), o = tween(t, T.back, T.back + 0.85, ease.inOut), s = tween(t, 42.9, 43.4, ease.inOutSoft);
  const from = { x: CARD.x, y: STEPY[2], w: CARD.w - 80, h: 110, r: 30 };
  const k = (key) => lerp(lerp(from[key], ASK[key], g), WIDE[key], o);
  return { x: k('x'), y: k('y'), w: k('w') * lerp(1, 0.9, s), h: k('h') * lerp(1, 0.9, s), r: k('r'), a: (1 - s) * smooth(clamp((t - 35.25) / 0.12)) };
}
function warmFootage(ctx, name, R, at, alpha, cy = 0.45) {
  if (alpha <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= alpha; F.rr(ctx, R.x - R.w / 2, R.y - R.h / 2, R.w, R.h, R.r); ctx.clip();
  F.footage(ctx, name, at, { x: R.x, y: R.y, w: R.w, h: R.h, at, cy });
  const L = R.x - R.w / 2, Tp = R.y - R.h / 2;
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#F6CC97'; ctx.fillRect(L, Tp, R.w, R.h);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(70,38,12,0.5)'; ctx.fillRect(L, Tp, R.w, R.h);
  const g = ctx.createRadialGradient(R.x + R.w * 0.3, Tp, 0, R.x + R.w * 0.3, Tp, R.w * 0.8); g.addColorStop(0, 'rgba(255,214,150,0.42)'); g.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = g; ctx.fillRect(L, Tp, R.w, R.h);
  ctx.globalCompositeOperation = 'source-over';
  const v = ctx.createRadialGradient(R.x, R.y, R.h * 0.45, R.x, R.y, R.w * 0.62); v.addColorStop(0, 'rgba(40,20,6,0)'); v.addColorStop(1, 'rgba(40,20,6,0.35)');
  ctx.fillStyle = v; ctx.fillRect(L, Tp, R.w, R.h);
  ctx.restore();
}
function approval(ctx, t) {
  const R = approvalRect(t); if (R.a <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= R.a;
  uiCard(ctx, R.x, R.y, R.w, R.h, R.r, { lift: 1.2 });
  const L = ASK.x - ASK.w / 2 + 70, q = tween(t, 35.75, 36.1) * (1 - tween(t, 37.2, 37.42)), done = tween(t, 37.35, 37.7) * (1 - tween(t, T.back, T.back + 0.25));
  if (q > 0.003) {
    ctx.save(); ctx.globalAlpha *= q; ctx.translate(0, -20 * tween(t, 37.2, 37.42));
    mark(ctx, { x: L + 22, y: 470, size: 44 }); txt(ctx, 'Muse needs your OK', L + 60, 470, { size: SZ.small, weight: 600, color: C.mute });
    txt(ctx, "Submit Maya's tryout form?", L, 588, { size: 68, weight: 700 });
    txt(ctx, "It goes to the school's sports office.", L, 668, { size: 38, color: C.mute });
    F.rr(ctx, 1320 - 180, 870 - 56, 360, 112, 56); ctx.fillStyle = '#EEF2F5'; ctx.fill(); txt(ctx, 'Deny', 1320, 870, { size: 42, weight: 600, align: 'center' });
    const press = Math.sin(Math.PI * tween(t, 36.95, 37.13)) * 0.05;
    ctx.save(); ctx.translate(1710, 870); ctx.scale(1 - press, 1 - press); F.rr(ctx, -180, -56, 360, 112, 56); ctx.fillStyle = F.rgba(F.mixColor(C.brand, C.deep, tween(t, 36.95, 37.05))); ctx.fill(); txt(ctx, 'Allow', 0, 0, { size: 42, weight: 600, align: 'center', color: '#FFFFFF' }); ctx.restore();
    ctx.restore();
  }
  if (done > 0.003) {
    ctx.save(); ctx.globalAlpha *= done; const up = 24 * (1 - tween(t, 37.35, 37.75, ease.arrive)); ctx.translate(0, up);
    circle(ctx, CX, 572, 66, C.brand); check(ctx, CX, 572, 66, tween(t, 37.4, 37.65, ease.inOut), '#FFFFFF', 9);
    type(700, C.ink); Ty.letters(ctx, 'Submitted.', { x: CX, y: 758, size: SZ.head, align: 'center' });
    txt(ctx, '4 hours to spare.', CX, 836, { size: 52, color: C.brand, align: 'center' });
    ctx.restore();
  }
  // the warm window: a farmer looks up at the sky, then sun through the trees
  const fa = tween(t, 39.5, 40.0) * (1 - tween(t, 42.9, 43.35));
  if (fa > 0.003) { const ft = F.frameTime(t); warmFootage(ctx, 'farmer', R, ft, fa * (1 - tween(t, 42.15, 42.5)), 0.4); warmFootage(ctx, 'sun', R, ft, fa * tween(t, 42.15, 42.5), 0.55); }
  ctx.restore();
  // the pointer that says Allow
  const pa = tween(t, 36.15, 36.35) * (1 - tween(t, 37.35, 37.6)); if (pa > 0.003) {
    const p = tween(t, 36.2, 36.85, ease.inOutSoft), x = lerp(2140, 1738, p), y = lerp(1300, 892, p), k = 1 - 0.1 * Math.sin(Math.PI * tween(t, 36.93, 37.12));
    ctx.save(); ctx.globalAlpha *= pa; ctx.translate(x, y); ctx.scale(k * 1.5, k * 1.5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(8, 26); ctx.lineTo(14, 40); ctx.lineTo(20, 37); ctx.lineTo(14, 24); ctx.lineTo(25, 24); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = '#111111'; ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 8 * F.renderScale(); ctx.stroke(); ctx.shadowColor = 'transparent'; ctx.fill(); ctx.restore();
  }
}

// the end: the mark, the name, the promise, the button
function endCard(ctx, t) {
  mark(ctx, END, { reveal: tween(t, 43.7, 44.25, ease.inOut) });
  type(700, C.ink, -0.02); Ty.rise(ctx, 'Muse', { x: CX, y: 545, size: 120, align: 'center' }, t, 43.95);
  type(600, C.ink); Ty.rise(ctx, 'Muse does the work.', { x: CX, y: 735, size: SZ.head, align: 'center' }, t, 44.25);
  type(600, C.brand); Ty.rise(ctx, 'You stay in control.', { x: CX, y: 845, size: SZ.head, align: 'center' }, t, 44.95);
  const f = tween(t, 45.55, 45.85, ease.arrive);
  if (f > 0) { ctx.save(); ctx.globalAlpha *= f; F.rr(ctx, BTN.x - BTN.w / 2, BTN.y - BTN.h / 2, BTN.w, BTN.h, BTN.h / 2); ctx.fillStyle = C.brand; ctx.fill(); ctx.restore(); }
  txt(ctx, 'Try Muse at muse.ai', BTN.x, BTN.y + 2, { size: SZ.ui, weight: 600, color: '#FFFFFF', align: 'center', alpha: tween(t, 45.7, 46.0) });
  txt(ctx, 'Concept film. Not affiliated with Meta.', CX, 1372, { size: SZ.legal, color: C.ink, align: 'center', alpha: 0.6 * tween(t, 46.0, 46.4) });
}

function brightBase(ctx, t) {
  paper(ctx, t);
  const z = 1 + 0.025 * tween(t, 43.5, T.end, ease.inOutSoft);
  ctx.save(); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY);
  if (t < T.ask + 0.5) meet(ctx, t);
  if (t > 25.0 && t < 30.8) composer(ctx, t);
  if (t > 30.6 && t < 35.7) works(ctx, t);
  if (t > 29.8 && t < 35.6) bubble(ctx, t);
  if (t > 35.2 && t < 43.5) approval(ctx, t);
  if (t > 43.5) endCard(ctx, t);
  ctx.restore();
}
function brightWorld(ctx, t) {
  const p = tween(t, T.color, T.color + 0.6, ease.inOutSoft);
  if (p < 1) F.iris(ctx, film, p, { x: E0[0], y: E0[1], soft: 0.22, r0: 0, frame: Math.round(t * FPS) }, (c) => brightBase(c, t));
  else brightBase(ctx, t);
  const z = 1 + 0.025 * tween(t, 43.5, T.end, ease.inOutSoft);
  ctx.save(); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY); blueLine(ctx, t); ctx.restore();
}

// ---------- sound ----------
const pan = (x) => clamp((x - CX) / CX, -0.8, 0.8);
const CUES = [
  { t: 2.4, type: 'rise', gain: 0.3 },
  { t: 4.5, type: 'whoosh', gain: 0.45 }, ...[0, 1, 2, 3, 4].map((i) => ({ t: 4.62 + i * 0.1, type: 'tick', gain: 0.4, pan: -0.15 })), { t: 5.25, type: 'tap', gain: 0.8 },
  { t: 5.95, type: 'whoosh', gain: 0.4 }, { t: 6.35, type: 'tap', gain: 0.8, pan: 0.15 }, ...Array.from({ length: 12 }, (_, i) => ({ t: 6.45 + i * 0.085, type: 'type', gain: 0.9, pan: 0.25 })),
  { t: 8.1, type: 'whoosh', gain: 0.55 }, ...APPEAR.slice(3, 12).map((a, i) => ({ t: a, type: 'tap', gain: 0.5 + i * 0.03, pan: ((i % 3) - 1) * 0.4 })),
  ...APPEAR.slice(12).map((a, i) => ({ t: a, type: 'tick', gain: 0.75, pan: ((i % 4) - 1.5) * 0.3 })),
  ...Array.from({ length: 26 }, (_, i) => ({ t: 12.7 + i * 0.13 + hash(i) * 0.03, type: 'type', gain: 0.55, pan: Math.sin(i * 1.3) * 0.5 })),
  { t: 17.3, type: 'whoosh', gain: 1.0 }, { t: 18.25, type: 'whoosh', gain: 0.8 },
  ...Array.from({ length: 16 }, (_, i) => ({ t: 18.5 + 2.3 * Math.sqrt(i / 16), type: 'tick', gain: 0.45 + i * 0.03, pan: i % 2 ? 0.5 : -0.5 })),
  { t: 20.8, type: 'rise', gain: 0.9 }, { t: T.snap, type: 'thud', gain: 1.4 }, { t: T.snap + 0.005, type: 'tap', gain: 1.6 },
  { t: 22.15, type: 'shimmer', gain: 0.45 }, { t: 22.95, type: 'whoosh', gain: 0.55 }, { t: 23.75, type: 'chime', gain: 0.8 }, { t: 25.35, type: 'pop', gain: 0.6 },
  ...KEYS.map((k) => ({ t: k, type: 'type', gain: 0.9, pan: -0.1 })), { t: 29.65, type: 'pop', gain: 1.0, pan: 0.4 }, { t: 30.3, type: 'whoosh', gain: 0.5 },
  ...STEP_T.map((s) => ({ t: s + 0.05, type: 'tick', gain: 1.2, pan: pan(RAIL) })), ...Array.from({ length: 14 }, (_, i) => ({ t: 32.02 + i * 0.054, type: 'type', gain: 0.45, pan: pan(WIN.x) })),
  { t: 35.75, type: 'whoosh', gain: 0.5 }, { t: 35.95, type: 'thud', gain: 0.35 }, { t: 36.95, type: 'tap', gain: 1.2, pan: pan(1710) }, { t: 37.45, type: 'chime', gain: 1.0 },
  { t: 39.85, type: 'whoosh', gain: 0.5 }, { t: 43.35, type: 'whoosh', gain: 0.7 }, { t: 43.85, type: 'chime', gain: 1.0 }, { t: 45.6, type: 'pop', gain: 0.8 }, { t: 45.95, type: 'shimmer', gain: 0.35 },
];

film = F.defineFilm({
  title: 'Muse', duration: T.end, fps: FPS, width: W, height: H, seed: 47,
  fonts: [400, 500, 600, 700, 800].map((w) => ({ family: FAM, weight: w, path: `fonts/WixMadeforDisplay-${w}.ttf` })),
  images: { logo: 'brand/muse-logo-1024.png' },
  footage: FOOT,
  music: { path: 'audio/soundtrack.wav', gain: 0.9 },
  chapters: [['Ledger', 0, T.calls], ['Calls', T.calls, T.faster], ['Faster', T.faster, T.busier], ['Busier', T.busier, T.never], ['Never done', T.never, T.snap], ['Break', T.snap, T.color],
    ['Meet Muse', T.color, T.ask], ['Ask', T.ask, T.works], ['Works', T.works, T.asks], ['Asks', T.asks, T.back], ['Time back', T.back, T.logo], ['Logo', T.logo, T.end]],
  peaks: [
    { from: 3.3, to: 6.6, samples: 8 }, { from: 7.45, to: 10.0, samples: 10 }, { from: 12.5, to: 16.6, samples: 8 }, { from: 16.6, to: 18.45, samples: 32 }, { from: 18.45, to: 20.869, samples: 14 },
    { from: T.snap, to: 21.45, samples: 16 }, { from: 21.45, to: 22.0, samples: 6 }, { from: T.color, to: 23.5, samples: 10 }, { from: 23.5, to: 25.5, samples: 6 }, { from: T.ask, to: 27.65, samples: 6 },
    { from: 29.8, to: 31.6, samples: 10 }, { from: 35.25, to: 36.0, samples: 10 }, { from: 36.2, to: 37.0, samples: 6 }, { from: T.back, to: 40.3, samples: 8 }, { from: 42.85, to: 44.3, samples: 20 }, { from: 44.3, to: 45.7, samples: 8 },
  ],
  scenes: [
    { id: 'archive', from: 0, to: T.color + 0.62, draw: darkWorld },
    { id: 'muse', from: T.color, to: T.end, draw: brightWorld },
  ],
  post: (ctx, t) => {
    const frame = Math.round(t * FPS), dark = 1 - tween(t, T.color, T.color + 0.6);
    if (dark > 0.01) F.bloom(ctx, { amount: 0.22 * dark, threshold: 0.6, radius: 40 });
    F.grain(ctx, lerp(0.03, 0.1, dark), frame);
    F.dither(ctx, 2, frame);
  },
  cues: CUES,
  sound: { bpm: 115, root: 45 },
});
export default film;
