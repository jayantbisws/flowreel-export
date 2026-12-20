// Planet Normal: INTRO v6. The count is back to five, and a line from the episode comes in after every number:
// 5 Liam, 4 Allison, 3 the guest, 2 Liam, 1 Allison, then liftoff as before. Flat brand colour only, 1920x1080, 60 fps.
// The film has two clocks. The count clock is the old 5-to-1 film; while a line plays it stands still, the night is
// pushed back into a soft blur and the line is set over it. build-audio.mjs cuts the sound and writes timing.js.
// The voice counts down from five. A cream planet lies under the navy night like a horizon with the rocket on its
// launch pad; on every hit after a number the camera steps back, so more of the planet shows. After "One" the
// engine builds. On "liftoff" the rocket climbs, passes behind the planet and comes round the front: its trail draws
// the ring, and the camera has pulled back far enough to frame the whole mark, as on the brand guide's cover.
// The name rises under it, then the night drains down into the brand's navy wave band and the logo turns full colour.
import * as F from '../../engine/index.js';
import * as B from '../common/brand.js';
import TIMING from './timing.js';

const { tween, ease, lerp, clamp } = F;
const { W, H, C, text, kicker } = B;

// The countdown numerals. Brand type is Newsreader + Instrument Sans; this is the one extra face, for the count only.
export const NUMFONT = { family: 'Big Shoulders Display', weight: 800, size: 360 };

// Key times, from the voice and the music (seconds of this film; the music starts 1.6 s into the theme).
const T = {
  // count clock: the 5-to-1 cut of the theme (one number every 2 s, one bar taken out of the engine build)
  counts: [0.25, 2.2, 4.2, 6.1, 8.05],    // "Five" "Four" "Three" "Two" "One"
  hits: [1.15, 3.15, 5.05, 7.05],         // the hit after each of the first four: the camera steps back
  ignite: 8.85,                           // the hit after "One": the engine starts
  we: 10.31,                              // "We have"
  lift: 10.81,                            // "liftoff"
  park: 12.276,                           // the rocket lands in the logo, on a bar line
  swap: 12.86,                            // the brightest frame of the glow: night is swapped for paper
  word: 13.06, strap: 13.51, band: 14.076, sponsor: 14.226, end: 15.876, // band and end on bar lines
};
const NUM = ['5', '4', '3', '2', '1'];
const N = NUM.length;
const M = 128;

// ---------- the final logo: the stacked lockup, 470 px wide, its top at y = 128 ----------
const LOGO_W = 540, LOGO_X = 960 - LOGO_W / 2, LOGO_Y = 92, LK = LOGO_W / 1000; // screen px per mark unit
const PIX = LOGO_W / 1600;                                                       // screen px per pixel of the stacked file
const FINAL = { cx: LOGO_X + B.PC[0] * LK, cy: LOGO_Y + B.PC[1] * LK, s: LK };
const BAND_Y = 912;

// ---------- camera: where the planet is on screen. s = screen px per mark unit ----------
// one level per number: the planet's top edge and radius (it rises and curves more as the camera steps back)
const LEVELS = [{ top: 905, r: 4600 }, { top: 880, r: 2700 }, { top: 853, r: 1700 }, { top: 826, r: 1150 }, { top: 800, r: 820 }];
function countCam(t) {
  let lv = 0; T.hits.forEach((h) => { lv += tween(t, h, h + 1.1, ease.arriveLong); });
  const i = Math.min(LEVELS.length - 2, Math.floor(lv)), k = lv - i, a = LEVELS[i], b = LEVELS[Math.min(LEVELS.length - 1, i + 1)];
  let r = Math.exp(lerp(Math.log(a.r), Math.log(b.r), k)), top = lerp(a.top, b.top, k);
  // the engine build: the camera eases in a little, then holds its breath
  const push = 1 + 0.07 * tween(t, T.ignite, T.lift, ease.inOutSoft);
  r *= push; top = 540 + (top - 540) * push;
  return { cx: 960, cy: top + r, s: r / B.PR };
}
function cam(t) {
  const a = countCam(Math.min(t, T.lift));
  const p = tween(t, T.lift + 0.2, T.park, (x) => ease.arriveLong(x)); // the rocket lifts first, then the camera pulls back fast and settles long
  if (p <= 0) return a;
  const s = Math.exp(lerp(Math.log(a.s), Math.log(FINAL.s), p));
  // move the planet centre so that it travels on a straight line in screen space while the scale changes in log space
  const q = (Math.log(a.s) - Math.log(s)) / (Math.log(a.s) - Math.log(FINAL.s));
  return { cx: lerp(a.cx, FINAL.cx, q), cy: lerp(a.cy, FINAL.cy, q), s };
}
const toScreen = (c, u, v) => [c.cx + (u - B.PC[0]) * c.s, c.cy + (v - B.PC[1]) * c.s];

// ---------- the rocket's flight, in mark units ----------
// up off the pad, over to the right, down behind the planet, out at the ring's thin end, then along the ring
const PAD = [B.PC[0], B.PC[1] - B.PR];
const ASCENT = F.curve([PAD[0], PAD[1] - 8], [PAD[0], PAD[1] - 260], [800, -160], [760, 140], 40)
  .concat(F.curve([760, 140], [730, 420], [330, 470], [156, 266], 40).slice(1));
const ascLen = ASCENT.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ASCENT[i][0], p[1] - ASCENT[i][1]), 0);
const TOTAL = ascLen + B.RING_LEN;
// distance flown: slow off the pad, fast round the back, a long settle into the logo
const flown = (t) => { const p = tween(t, T.lift, T.park, ease.linear); return TOTAL * p * p * (3 - 2 * p); };
const behind = (d) => d < ascLen - 40 && (() => { const [x, y] = F.pointAt(ASCENT, d / ascLen); return Math.hypot(x - B.PC[0], y - B.PC[1]) < B.PR + 30 && y > 120; })();

// the rocket rises out of the planet with the count: its nose shows on "Five", and it stands clear on "One"
const RLEN = 278; // nose to tail, mark units
// a step up on every number, and a slow creep in between so it never stands still
const emerge = (t) => 0.08 + T.counts.reduce((e, c, i) => e + 0.16 * tween(t, c - 0.05, c + 0.75, ease.arriveLong) + 0.024 * tween(t, c + 0.75, i < N - 1 ? T.counts[i + 1] - 0.05 : T.ignite, ease.linear), 0);
// through the engine build it lifts a little off the ground, so the flame shows under it
const hover = (t) => 34 * tween(t, T.ignite + 0.2, T.lift, ease.inOutSoft);
function padTail(t, c) { const [px, py] = toScreen(c, PAD[0], PAD[1]); return [px, py + (1 - emerge(t)) * RLEN * rocketK(t) - hover(t)]; }
// the thrust shakes the camera: a tremor through the build, a hard kick at liftoff
const shakeAmt = (t) => 2.5 * tween(t, T.ignite + 0.6, T.lift) + 7 * tween(t, T.lift - 0.05, T.lift + 0.12) * (1 - tween(t, T.lift + 0.12, T.lift + 0.9, ease.arrive));
// rocket scale on screen (px per mark unit of the rocket picture): readable on the pad, the logo's own size at the end
const rocketK = (t) => lerp(1.0, LK, tween(t, T.lift + 0.2, T.park, ease.arriveLong));

function drawRocketFlight(ctx, t, c, layer) {
  if (t < T.lift) return;
  const d = flown(t);
  if (d >= ascLen) return; // on the ring: mark() draws it
  const isBehind = behind(d);
  if ((layer === 'back') !== isBehind) return;
  const p = d / ascLen, [u, v] = F.pointAt(ASCENT, p), [u2, v2] = F.pointAt(ASCENT, Math.min(1, p + 0.01)), [u0, v0] = F.pointAt(ASCENT, Math.max(0, p - 0.01));
  const [x, y] = toScreen(c, u, v), ang = Math.atan2((v2 - v0), (u2 - u0));
  // speed drives the look: the faster it goes, the longer the flame and the more it stretches along its path
  const sp = speed(t), k = rocketK(t);
  flame(ctx, x, y, ang, k, (flameLen(t) + sp * 0.045) * k, t);
  B.rocketFree(ctx, x, y, ang, k, { stretch: 1 + Math.min(0.3, sp / 9000) });
}
// the rocket's speed on screen, in px per second (from where it is now and a sixtieth of a second ago)
function flightPos(t) { const c = cam(t), d = Math.min(flown(t), ascLen - 1e-3); const [u, v] = F.pointAt(ASCENT, Math.max(0, d) / ascLen); return toScreen(c, u, v); }
function speed(t) { if (t <= T.lift) return 0; const a = flightPos(t), b = flightPos(t - 1 / 60); return Math.hypot(a[0] - b[0], a[1] - b[1]) * 60; }
// thin streaks rush past while the rocket climbs: they move against its direction, longer the faster it goes
function streaks(ctx, t) {
  const a = tween(t, T.lift + 0.05, T.lift + 0.3) * (1 - tween(t, T.lift + 0.7, T.lift + 1.1));
  if (a <= 0) return;
  const sp = speed(t), len = 40 + sp * 0.12;
  ctx.save(); ctx.strokeStyle = C.cream; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const h1 = F.hash(i * 3.1), h2 = F.hash(i * 7.7), x = 200 + h1 * 1520, y = ((h2 * (H + 400) + (t - T.lift) * (900 + h1 * 1400)) % (H + 400)) - 200;
    ctx.globalAlpha = a * (0.12 + 0.25 * h2); ctx.lineWidth = 1 + h1 * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - len * (0.5 + h2)); ctx.stroke();
  }
  ctx.restore();
}
// the climb leaves a thin cream vapour line that thins out behind the rocket
function vapour(ctx, t, c) {
  if (t < T.lift + 0.05) return;
  const d = Math.min(flown(t), ascLen), p = d / ascLen; if (p <= 0.01) return;
  const pts = ASCENT.map(([u, v]) => toScreen(c, u, v));
  const gone = tween(t, T.lift + 0.5, T.park + 0.3, ease.inOutSoft);
  F.drawOn(ctx, pts, p, { width: 3, color: C.cream, alpha: 0.55 * (1 - gone), from: Math.min(p, gone * 1.1) });
}

// ---------- night ----------
const STARS = (() => { const r = F.rng(7); return Array.from({ length: 90 }, () => ({ x: r.range(-0.6, 0.6), y: r.range(-0.9, 0.2), s: r.range(1, 2.4), a: r.range(0.18, 0.55), tw: r.range(0, 6) })); })();
function stars(ctx, t, c, alpha = 1) {
  // far away: they move at a third of the camera's scale change
  const k = Math.pow(c.s / LEVELS[0].r * B.PR, 0.33);
  ctx.save(); ctx.fillStyle = C.cream;
  for (const s of STARS) {
    const x = 960 + s.x * 2200 * k, y = 540 + s.y * 1400 * k;
    if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
    ctx.globalAlpha = alpha * s.a * (0.8 + 0.2 * Math.sin(t * 1.1 + s.tw));
    ctx.beginPath(); ctx.arc(x, y, s.s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// the engine: a flat flame from the rocket's tail. ang = the way the nose points; len in px.
function flame(ctx, x, y, ang, k, len, t) {
  if (len <= 1) return;
  const fl = len * (1 + 0.12 * Math.sin(t * 61) + 0.07 * Math.sin(t * 37 + 1));
  const w = 34 * k;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI); // +x now points out of the tail
  const drop = (L, wd, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -wd / 2); ctx.bezierCurveTo(L * 0.35, -wd * 0.62, L * 0.8, -wd * 0.12, L, 0); ctx.bezierCurveTo(L * 0.8, wd * 0.12, L * 0.35, wd * 0.62, 0, wd / 2); ctx.closePath(); ctx.fill(); };
  drop(fl, w, C.red); drop(fl * 0.62, w * 0.5, C.cream);
  ctx.restore();
}
// flame length through the count: none, a pilot light on ignition, growing through the build, long at liftoff
const flameLen = (t) => 26 * tween(t, T.ignite, T.ignite + 0.4, ease.arrive) + 50 * tween(t, T.ignite + 0.4, T.lift, ease.inOutSoft) + 90 * tween(t, T.lift - 0.05, T.lift + 0.35, ease.arrive) - 166 * tween(t, T.lift + 0.5, T.lift + 1.1, ease.inOutSoft);

function numerals(ctx, t) {
  T.counts.forEach((c0, i) => {
    const out = i < N - 1 ? T.counts[i + 1] - 0.18 : T.we - 0.1;
    const pin = tween(t, c0 - (i === 0 ? 1.2 : 0.12), c0 + 0.38, ease.expoOut), pout = tween(t, out, out + 0.28, ease.leave);
    if (pin <= 0 || pout >= 1) return;
    const c = countCam(Math.min(t, T.lift)), base = c.cy - B.PR * c.s - RLEN * 1.0 - 60; // just above the rocket's nose
    const up = LIFT.k; // 0..1 while a line plays
    const y = base + 40 * (1 - pin) - 60 * pout - LIFT_PX * up, sc = (1 + 0.14 * (1 - pin) + 0.08 * pout) * (1 - 0.3 * up);
    // each number arrives out of a blur and leaves into one
    F.layer(ctx, { blur: 26 * (1 - pin) + 22 * pout, alpha: pin * (1 - pout) }, (g) => {
      g.save(); g.translate(960, y - 140); g.scale(sc, sc); g.translate(-960, -(y - 140));
      text(g, NUM[i], 960, y, { size: NUMFONT.size, family: NUMFONT.family, weight: NUMFONT.weight, color: C.cream, align: 'center', track: 0 });
      g.restore();
    });
  });
}
function hud(ctx, t) {
  const a = tween(t, 0, 0.3) * (1 - tween(t, T.we, T.we + 0.5, ease.leave));
  if (a <= 0) return;
  kicker(ctx, 'Planet Normal', M, 112, { color: C.cream, alpha: a });
  kicker(ctx, 'T-minus', W - M - N * 44 - 22, 112, { color: C.cream, alpha: a, align: 'right' });
  for (let i = 0; i < N; i++) {
    const on = tween(t, T.counts[i] - 0.05, T.counts[i] + 0.1);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = F.rgba(F.mixColor('#4a5596', C.red, on));
    ctx.fillRect(W - M - (N - i) * 44 + 8, 101, 36, 6); ctx.restore();
  }
}

// draw the logo state of the night world: the vector mark (while the rocket flies the ring), then the exact reverse file
function nightLogo(ctx, t, c) {
  const d = flown(t);
  const ring = clamp((d - ascLen) / B.RING_LEN);
  const swap = tween(t, T.park - 0.02, T.park + 0.08);
  if (swap < 1) B.mark(ctx, c.cx, c.cy, c.s, { planetColor: C.cream, bg: C.navy, ring, rocketOn: ring > 0, planet: 1 });
  if (swap > 0) markPart(ctx, 'stackedRev', swap);
}
// the stacked logo file in parts: the mark (rows 0..960 of the file), "Planet" and "Normal" (each rises into place)
function markPart(ctx, im, alpha = 1) {
  const pic = F.picture(im);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(pic, 0, 0, 1600, 960, LOGO_X, LOGO_Y, 1600 * PIX, 960 * PIX); ctx.restore();
}
const WORDS = [[1000, 1330, T.word], [1330, 1644, T.word + 0.1]];
function words(ctx, t, im) {
  const pic = F.picture(im);
  for (const [y0, y1, t0] of WORDS) {
    const p = tween(t, t0, t0 + 0.6, ease.expoOut); if (p <= 0) continue;
    const top = LOGO_Y + y0 * PIX, h = (y1 - y0) * PIX;
    // each line rises a little out of a blur
    F.layer(ctx, { blur: 18 * (1 - p), alpha: p }, (g) => (g.imageSmoothingQuality = 'high', g.drawImage(pic, 0, y0, 1600, y1 - y0, LOGO_X, top + 34 * (1 - p), 1600 * PIX, h)));
  }
}

// the night: ink at the top, brand navy at the horizon, and a soft light rising off the planet's edge
function sky(ctx, t, c) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.ink); g.addColorStop(0.62, C.navy); g.addColorStop(1, '#1c2b80');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const [px, py] = toScreen(c, PAD[0], PAD[1]);
  // a pulse of light on every hit
  const pulse = Math.max(0, ...[...T.hits, T.ignite].map((h) => tween(t, h - 0.03, h + 0.05) * (1 - tween(t, h + 0.05, h + 0.9, ease.arrive))));
  const lift = t < T.lift ? 1 : 1 - tween(t, T.lift, T.park, ease.inOutSoft);
  F.haze(ctx, px, py + 60, 900, C.cream, (0.07 + 0.06 * pulse) * lift);
  // the engine lights the ground
  const eng = tween(t, T.ignite, T.lift, ease.inOutSoft) * (1 - tween(t, T.lift + 0.2, T.lift + 0.9));
  F.haze(ctx, px, py, 320, C.red, 0.35 * eng); F.haze(ctx, px, py, 140, C.cream, 0.25 * eng);
}
// the planet is a sphere while it is a horizon: lit from the upper left, a soft shade towards its edge.
// The shading fades to flat during the flight, because the planet becomes the (flat) logo.
function shade(ctx, c, a) {
  if (a <= 0.01) return;
  const r = B.PR * c.s, g = ctx.createRadialGradient(c.cx - r * 0.35, c.cy - r * 0.45, r * 0.1, c.cx, c.cy, r);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(21,34,107,0)'); g.addColorStop(1, `rgba(21,34,107,${0.16 * a})`);
  ctx.save(); ctx.beginPath(); ctx.arc(c.cx, c.cy, r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(c.cx - r, c.cy - r, 2 * r, 2 * r); ctx.restore();
  // a thin atmosphere just outside the edge
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(120,140,230,${0.18 * a})`;
  for (let i = 1; i <= 4; i++) { ctx.lineWidth = 6 * i; ctx.globalAlpha = 0.35 / i; ctx.beginPath(); ctx.arc(c.cx, c.cy, r + 3 * i, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
// the night world: everything before the swap
function night(ctx, t) {
  const c = cam(t), sh = shakeAmt(t);
  sky(ctx, t, c);
  ctx.save(); if (sh > 0.05) ctx.translate(sh * (F.noise(t * 40) - 0.5) * 2, sh * (F.noise(t * 40 + 9.3) - 0.5) * 2);
  stars(ctx, t, c, 1);
  streaks(ctx, t);
  hud(ctx, t);
  numerals(ctx, t);
  drawRocketFlight(ctx, t, c, 'back');
  // the planet: during the count it is a horizon; the rocket stands on its top
  if (t < T.lift) {
    const k = rocketK(t), [tx, ty] = padTail(t, c), vy = (padTail(t - 1 / 60, c)[1] - ty) * 60;
    flame(ctx, tx, ty, -Math.PI / 2, k, flameLen(t) * k, t);
    B.rocketFree(ctx, tx, ty, -Math.PI / 2, k, { stretch: 1 + Math.min(0.12, Math.max(0, vy) / 4000) });
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(c.cx, c.cy, B.PR * c.s, 0, Math.PI * 2); ctx.fill();
    shade(ctx, c, 1);
  } else {
    nightLogo(ctx, t, c);
    shade(ctx, c, 1 - tween(t, T.lift, T.park - 0.4, ease.inOutSoft));
    vapour(ctx, t, c);
    drawRocketFlight(ctx, t, c, 'front');
  }
  ctx.restore();
  F.dither(ctx, 2, Math.round(t * 60));
}

// ---------- day: the logo in full colour on paper ----------
const STRAP_WORDS = B.STRAP.split(' ');
function day(ctx, t) {
  ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
  // nothing stands still: a slow push from the swap to the end of the long hold
  const push = 1 + 0.025 * tween(t, T.swap, T.end, ease.inOutSoft) + 0.02 * tween(t, T.end, T.end + TAIL, ease.linear);
  ctx.save(); ctx.translate(960, 440); ctx.scale(push, push); ctx.translate(-960, -440);
  markPart(ctx, 'stacked'); words(ctx, t, 'stacked');
  // the strapline arrives word by word, each fading up from a pale tint to brand red
  ctx.save(); ctx.font = F.font(44, 600, 'Newsreader Display');
  const sp = ctx.measureText(' ').width, ws = STRAP_WORDS.map((w) => ctx.measureText(w).width), total = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  ctx.restore();
  let x = 960 - total / 2;
  STRAP_WORDS.forEach((w, i) => {
    const p = tween(t, T.strap + i * 0.085, T.strap + i * 0.085 + 0.45, ease.arrive);
    if (p > 0) text(ctx, w, x, 736 + 10 * (1 - p), { size: 44, serif: true, weight: 600, color: F.rgba(F.mixColor('#e9b8b6', C.red, p)), alpha: Math.min(1, p * 2) });
    x += ws[i] + sp;
  });
  ctx.restore();
  // the brand's navy wave band rises on the bar and carries the sponsor
  const bp = tween(t, T.band, T.band + 0.9, ease.arriveLong);
  if (bp > 0) {
    // a straight navy band rises from the bottom edge
    ctx.fillStyle = C.navy; ctx.fillRect(0, lerp(H, BAND_Y, bp), W, H);
    const sa = tween(t, T.sponsor, T.sponsor + 0.6, ease.expoOut);
    B.sponsor(ctx, 960, 994 + 18 * (1 - sa), { size: 30, logoH: 60, align: 'center', alpha: sa });
  }
}

// the turn, about 1.2 s: the planet glows until the whole frame is a cream wash; on the brightest frame night is
// swapped for paper, and the full-colour logo comes back sharp out of the wash
function countScene(ctx, t) {
  if (t < T.swap) {
    const g = tween(t, T.park + 0.05, T.swap, ease.leave);
    F.layer(ctx, { blur: 34 * g * g }, (c) => night(c, t));
    if (g > 0) {
      const c = cam(t);
      F.haze(ctx, c.cx, c.cy, B.PR * c.s * (1.4 + 4 * g), C.cream, 0.9 * g);
      ctx.fillStyle = F.rgba(C.cream, g ** 2.2); ctx.fillRect(0, 0, W, H);
    }
  } else {
    const r = 1 - tween(t, T.swap, T.swap + 0.7, ease.arrive);
    const sc = 1 + 0.05 * r;
    F.layer(ctx, { blur: 30 * r }, (c) => { c.save(); c.translate(960, 470); c.scale(sc, sc); c.translate(-960, -470); day(c, t); c.restore(); });
    if (r > 0) { ctx.fillStyle = F.rgba(C.cream, r ** 1.6); ctx.fillRect(0, 0, W, H); }
  }
}

// ---------- the two clocks ----------
// After the count cut ends, the hold runs on as long as the theme's tail (the sound fades into the episode).
const TAIL = TIMING.total - TIMING.countEnd;
// film time -> count clock, and the line playing now (if any)
function clock(t) {
  for (const p of TIMING.map) {
    if (p.kind === 'count' && t < p.start + (p.to - p.from)) return { tc: p.from + Math.max(0, t - p.start) };
    if (p.kind === 'line' && t < p.start + p.len) return { tc: p.at, line: TIMING.lines.find((l) => l.at === p.at), p };
  }
  return { tc: T.end + (t - TIMING.countEnd) };
}
// the line: set in the space between the number and the rocket's nose. The number rises and shrinks to make room;
// nothing is blurred. The speaker's name in red capitals, then the words in cream serif, each arriving as it is said.
const LIFT = { k: 0 };            // how far the number has moved up for a line (set per frame by scene)
const LIFT_PX = 150;
const LINE_W = 1180, LINE_SIZE = 50, LINE_LH = 62;
function wrap(ctx, words, size) {
  ctx.save(); ctx.font = F.font(size, 600, 'Newsreader Display');
  const sp = ctx.measureText(' ').width, rows = [[]]; let w = 0;
  for (const word of words) {
    const ww = ctx.measureText(word).width;
    if (w > 0 && w + sp + ww > LINE_W) { rows.push([]); w = 0; }
    rows[rows.length - 1].push({ word, w: ww }); w += (w > 0 ? sp : 0) + ww;
  }
  ctx.restore(); return { rows, sp };
}
function lineCard(ctx, t, line, p, tc) {
  const k = tween(t, p.start, p.start + 0.3, ease.expoOut) * (1 - tween(t, p.start + p.len - 0.2, p.start + p.len, ease.leave));
  if (k <= 0) return;
  const words = line.words, at = line.wordAt;
  const { rows, sp } = wrap(ctx, words, LINE_SIZE);
  // the gap: from just under the raised number down to just over the rocket's nose
  const c = countCam(Math.min(tc, T.lift)), nose = padTail(tc, c)[1] - RLEN * rocketK(tc);
  const bottom = nose - 46, h = rows.length * LINE_LH;
  const y0 = bottom - h + LINE_SIZE * 0.78;
  kicker(ctx, line.who, 960, y0 - LINE_SIZE - 8, { size: 30, color: '#ff4a4a', alpha: k, align: 'center' });
  let i = 0;
  rows.forEach((row, r) => {
    const rw = row.reduce((s2, x) => s2 + x.w, 0) + sp * (row.length - 1);
    let x = 960 - rw / 2;
    for (const { word, w } of row) {
      const a = tween(t, at[i] - 0.04, at[i] + 0.18, ease.arrive);
      if (a > 0) text(ctx, word, x, y0 + r * LINE_LH + 10 * (1 - a), { size: LINE_SIZE, serif: true, weight: 600, color: C.cream, alpha: k * a });
      x += w + sp; i++;
    }
  });
}
// 0..1: up while a line plays, back down as the count picks up again
function back(t) {
  let b = 0;
  for (const p of TIMING.map) if (p.kind === 'line') b = Math.max(b, tween(t, p.start - 0.05, p.start + 0.35, ease.inOutSoft) * (1 - tween(t, p.start + p.len - 0.3, p.start + p.len + 0.02, ease.inOutSoft)));
  return b;
}
function scene(ctx, t) {
  const { tc, line, p } = clock(t);
  LIFT.k = back(t);
  // the count clock stands still during a line; a slow push keeps the frame alive, and eases back as the count resumes
  const drift = 1 + (p ? 0.01 * (t - p.start) : 0) * LIFT.k;
  if (drift > 1.0001) { ctx.save(); ctx.translate(960, 760); ctx.scale(drift, drift); ctx.translate(-960, -760); countScene(ctx, tc); ctx.restore(); }
  else countScene(ctx, tc);
  if (line) lineCard(ctx, t, line, p, tc);
}

// count clock -> film time (for chapters and motion blur)
function toFilm(tc) {
  for (const p of TIMING.map) if (p.kind === 'count' && tc >= p.from && tc < p.to) return p.start + (tc - p.from);
  return TIMING.countEnd + (tc - T.end);
}
const at = (tc) => +toFilm(tc).toFixed(3);
const CH = [];
{ const names = ['Five', 'Four', 'Three', 'Two', 'One'];
  T.counts.forEach((c, i) => CH.push([names[i], at(c) - (i === 0 ? at(c) : 0.2), at(c) + 0.6]));
  TIMING.lines.forEach((l) => CH.push([l.who.split(' ')[0], l.start - 0.12, l.end + 0.1]));
  CH.push(['Engine', at(T.ignite), at(T.lift)], ['Liftoff', at(T.lift), at(T.park)], ['Glow', at(T.park), at(T.swap)], ['Name', at(T.swap), at(T.band)], ['Hold', at(T.band), TIMING.countEnd], ['Fade into the episode', TIMING.countEnd, TIMING.total]);
  CH.sort((a, b) => a[1] - b[1]); }

const film = F.defineFilm({
  title: 'Planet Normal intro v6', duration: TIMING.total, fps: 60, width: W, height: H, seed: 5,
  images: B.IMAGES, fonts: B.FONTS,
  chapters: CH,
  music: { path: 'music/intro.wav', gain: 1 },
  sound: { gain: 1 },
  cues: [],
  peaks: [...T.hits.map((h) => ({ from: at(h), to: at(h) + 0.9, samples: 8 })), ...T.counts.map((c) => ({ from: at(c) - 0.2, to: at(c) + 0.4, samples: 8 })), { from: at(T.lift) - 0.1, to: at(T.park), samples: 32 }, { from: at(T.swap) - 0.4, to: at(T.swap) + 0.7, samples: 10 }],
  scenes: [{ id: 'intro', from: 0, to: TIMING.total, draw: scene }],
});
export default film;
