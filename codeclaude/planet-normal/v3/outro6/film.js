// Planet Normal: OUTRO v6, long version. 22.4 s, 1920x1080, 60 fps. Music only; music/leadin.wav goes under the sign-off just before it.
// The same night as the intro. The logo stands centred, then on the bar it re-sets itself from stacked to horizontal
// at the top left, and the card writes itself underneath: where to read, where to watch. On the right a thin orbit
// draws itself round the empty space where YouTube's subscribe button goes, and a red light keeps circling it.
// A cream planet rises at the bottom right like the intro's horizon. Then the card holds for YouTube's end screen.
import * as F from '../../engine/index.js';
import * as B from '../common/brand.js';

const { tween, ease, lerp, clamp } = F;
const { W, H, C, text, kicker } = B;

// Set to true only to see where the subscribe button goes; the render keeps it false.
const GUIDE = false;
const SUBSTACK = 'planetnormal.co.uk';
const YOUTUBE = '@PlanetNormal'; // placeholder until the client confirms the handle

// bar lines of the music: 0.766, 2.566, 4.366, 6.166, 7.966, 9.766
const T = { open: 0, reset: 0.766, resetEnd: 2.3, links: 2.566, orbit: 4.366, sponsor: 4.7, settle: 6.166, end: 22.4 }; // v6: the card holds 22 s (YouTube end screen up to 20 s), the theme rings on and fades
const M = 128;
const SLOT = { x: 1470, y: 470, r: 150 };                 // YouTube's subscribe element goes here (centre, radius)
const ORB = { rx: 270, ry: 104, rot: -0.36 };             // the orbit round it, at the brand ring's tilt
const HORIZON = { x: 1560, y: 2150, r: 1200 };            // the planet rising at the bottom right

// ---------- the logo, from the reverse stacked file, re-set from stacked to horizontal ----------
// stacked: 540 px wide, centred. horizontal: mark at the top left, the two words beside it.
const ST = { a: 540 / 1600, x: 960 - 270, y: 150 };
const HZ = { a: 0.2, x: M, y: 112, wa: 0.27 };
const LINES = [[1000, 1330], [1330, 1644]];
function logo(ctx, t) {
  const pic = F.picture('stackedRev');
  const p = tween(t, T.reset, T.reset + 1.2, ease.inOutSoft), q = tween(t, T.reset + 0.1, T.reset + 1.3, ease.inOutSoft), qy = tween(t, T.reset + 0.45, T.resetEnd + 0.2, ease.inOutSoft); // the mark clears the way, the words follow
  // the mark
  const a = lerp(ST.a, HZ.a, p), mx = lerp(ST.x, HZ.x, p), my = lerp(ST.y, HZ.y, p);
  ctx.drawImage(pic, 0, 0, 1600, 960, mx, my, 1600 * a, 960 * a);
  // the words: under the mark when stacked, to its right (centred on the planet) when horizontal
  const wa = lerp(ST.a, HZ.wa, qy), planetY = HZ.y + 449.5 * HZ.a, blockTop = planetY - (1644 - 1019) * HZ.wa / 2 - 1019 * HZ.wa;
  const wx = lerp(ST.x, HZ.x + 1600 * HZ.a - 74 * HZ.wa + 18, q), wy = lerp(ST.y, blockTop, qy);
  for (const [y0, y1] of LINES) ctx.drawImage(pic, 0, y0, 1600, y1 - y0, wx, wy + y0 * wa, 1600 * wa, (y1 - y0) * wa);
}

// ---------- night, as in the intro ----------
const STARS = (() => { const r = F.rng(11); return Array.from({ length: 80 }, () => ({ x: r.range(0, W), y: r.range(0, H * 0.85), s: r.range(0.9, 2.2), a: r.range(0.15, 0.5), tw: r.range(0, 6), d: r.range(0.3, 1) })); })();
function sky(ctx, t, push) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.ink); g.addColorStop(0.62, C.navy); g.addColorStop(1, '#1c2b80');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.fillStyle = C.cream;
  for (const s of STARS) {
    const k = 1 + (push - 1) * s.d * 2; // nearer stars drift more
    const x = 960 + (s.x - 960) * k, y = 540 + (s.y - 540) * k;
    ctx.globalAlpha = s.a * (0.75 + 0.25 * Math.sin(t * 1.2 + s.tw)); ctx.beginPath(); ctx.arc(x, y, s.s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function horizon(ctx, t) {
  const rise = tween(t, T.reset + 0.3, T.resetEnd + 0.6, ease.arriveLong);
  if (rise <= 0) return;
  const cx = HORIZON.x, cy = HORIZON.y + 260 * (1 - rise), r = HORIZON.r;
  F.haze(ctx, cx, cy - r + 40, 900, C.cream, 0.09 * rise);
  ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.1, cx, cy, r);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(21,34,107,0)'); g.addColorStop(1, 'rgba(21,34,107,0.16)');
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(120,140,230,0.18)';
  for (let i = 1; i <= 4; i++) { ctx.lineWidth = 6 * i; ctx.globalAlpha = 0.35 / i; ctx.beginPath(); ctx.arc(cx, cy, r + 3 * i, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

// ---------- the card ----------
function riseBlur(ctx, t, t0, fn) {
  const p = tween(t, t0, t0 + 0.6, ease.expoOut); if (p <= 0) return;
  F.layer(ctx, { blur: 16 * (1 - p), alpha: p }, (g) => { g.save(); g.translate(0, 26 * (1 - p)); fn(g); g.restore(); });
}
const COLY = 470; // first link's label
function card(ctx, t) {
  // a hairline draws across under the logo, then the links rise under it
  const lp = tween(t, T.resetEnd - 0.3, T.links + 0.2, ease.arriveLong);
  if (lp > 0) { ctx.fillStyle = F.rgba(C.cream, 0.28); ctx.fillRect(M, 372, 760 * lp, 2); }
  riseBlur(ctx, t, T.links, (g) => kicker(g, 'Read and watch it on Substack', M, COLY, { color: F.rgba(C.cream, 0.66) }));
  riseBlur(ctx, t, T.links + 0.1, (g) => text(g, SUBSTACK, M, COLY + 84, { size: 68, serif: true, color: C.cream }));
  riseBlur(ctx, t, T.links + 0.45, (g) => kicker(g, 'Watch it on YouTube', M, COLY + 190, { color: F.rgba(C.cream, 0.66) }));
  riseBlur(ctx, t, T.links + 0.55, (g) => text(g, YOUTUBE, M, COLY + 274, { size: 68, serif: true, color: C.cream }));
  const sa = tween(t, T.sponsor, T.sponsor + 0.6, ease.expoOut);
  if (sa > 0) B.sponsor(ctx, M, 968 + 16 * (1 - sa), { size: 30, logoH: 60, alpha: sa });
}

// the orbit round the subscribe space draws itself on the bar, led by a red light that then keeps circling
const onOrb = (a) => [SLOT.x + ORB.rx * Math.cos(a) * Math.cos(ORB.rot) - ORB.ry * Math.sin(a) * Math.sin(ORB.rot), SLOT.y + ORB.rx * Math.cos(a) * Math.sin(ORB.rot) + ORB.ry * Math.sin(a) * Math.cos(ORB.rot)];
const A0 = Math.PI * 0.85;
const lightAngle = (t) => { const d = tween(t, T.orbit, T.orbit + 1.4, ease.inOutSoft); return A0 + d * Math.PI * 2 + 0.55 * Math.max(0, t - T.orbit - 1.4); };
function orbit(ctx, t, front) {
  const d = tween(t, T.orbit, T.orbit + 1.4, ease.inOutSoft); if (d <= 0) return;
  // back half (behind the slot) is fainter, as if the ring passes behind the button
  ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = F.rgba(C.cream, front ? 0.55 : 0.22);
  const n = 160, end = d * n;
  ctx.beginPath(); let pen = false;
  for (let i = 0; i <= end; i++) {
    const a = A0 + (i / n) * Math.PI * 2, isFront = Math.sin(a) > 0;
    const [x, y] = onOrb(a);
    if (isFront === front) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false;
  }
  ctx.stroke(); ctx.restore();
  const a = lightAngle(t);
  if ((Math.sin(a) > 0) === front) { const [x, y] = onOrb(a); F.glowDot(ctx, x, y, 5, C.red, 1, 4); }
}

function scene(ctx, t) {
  const push = 1 + 0.02 * tween(t, T.settle, T.end, ease.inOutSoft);
  sky(ctx, t, push);
  ctx.save(); ctx.translate(960, 540); ctx.scale(push, push); ctx.translate(-960, -540);
  horizon(ctx, t);
  orbit(ctx, t, false);
  if (GUIDE) { ctx.save(); ctx.setLineDash([10, 9]); ctx.lineWidth = 2; ctx.strokeStyle = '#9aa0b4'; ctx.beginPath(); ctx.arc(SLOT.x, SLOT.y, SLOT.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); text(ctx, 'subscribe button', SLOT.x, SLOT.y + 8, { size: 20, color: '#9aa0b4', align: 'center', weight: 400 }); }
  orbit(ctx, t, true);
  // the opening: the logo comes out of a blur, as the intro's logo did
  const o = tween(t, -0.4, 0.6, ease.arrive); // already mostly sharp on the first frame (the thumbnail)
  F.layer(ctx, { blur: 24 * (1 - o), alpha: o }, (g) => logo(g, t));
  card(ctx, t);
  ctx.restore();
  F.dither(ctx, 2, Math.round(t * 60));
}

// v6b: the sound starts 9.4 s before the card. The picture fades up slowly from black onto the logo while the
// theme swells under the hosts' last words, then the outro plays exactly as before.
const LEAD = 9.4;
function lead(ctx, t) {
  if (t >= LEAD) return scene(ctx, t - LEAD);
  const s = 1.06 - 0.06 * ease.inOutSoft(t / LEAD);
  ctx.save(); ctx.translate(960, 540); ctx.scale(s, s); ctx.translate(-960, -540); scene(ctx, 0); ctx.restore();
  ctx.fillStyle = `rgba(0,0,0,${1 - tween(t, 1.5, LEAD - 0.1, ease.inOutSoft)})`; ctx.fillRect(0, 0, W, H);
}
const film = F.defineFilm({
  title: 'Planet Normal outro', duration: T.end + LEAD, fps: 60, width: W, height: H, seed: 6,
  images: B.IMAGES, fonts: B.FONTS,
  chapters: [['Lead-in', 0, LEAD], ['Logo', LEAD, LEAD + T.reset], ['Links', LEAD + T.links, LEAD + T.orbit], ['Hold', LEAD + T.settle, LEAD + T.end]],
  music: { path: 'music/outro_lead.wav', gain: 1 },
  sound: { gain: 1 },
  cues: [],
  peaks: [{ from: LEAD + T.reset, to: LEAD + T.resetEnd + 0.2, samples: 12 }, { from: LEAD + T.orbit, to: LEAD + T.orbit + 1.4, samples: 8 }],
  scenes: [{ id: 'outro', from: 0, to: T.end + LEAD, draw: lead }],
});
export default film;
