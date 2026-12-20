// Planet Normal: weekly INTRO, "the countdown". 18.9 s, 1920x1080, 60 fps.
// Idea: the voice counts down from five; with every number an orbit falls into the planet, until one red orbit is left.
// It tilts into the brand ring while its red dot speeds up, and on "liftoff" the dot becomes the rocket:
// the planet's cream pours out into the frame (night turns to day), and the rocket flies the lap that draws the logo.
// Music: the show's theme from 1.6 s ("Five" is spoken at 0.25 s of this film) to 20.5 s.
import * as F from '../../engine/index.js';
import * as P from './logo.js';

const { tween, ease, lerp, clamp, smooth, invLerp } = F;
const { W, H, C } = P;

// Key times, read from the voice and the music (seconds of this film).
const T = {
  counts: [0.25, 3.5, 5.9, 8.4, 10.65],  // "Five", "Four", "Three", "Two", "One"
  hits: [1.3, 4.5, 6.8, 9.4],            // the hit after each of the first four numbers: an orbit falls in
  ignite: 11.5,                          // the hit after "One": the last orbit turns red, the engine builds
  sink: 14.4,                            // "We have": the number sinks away
  lift: 15.15,                           // "lift-off": the dot becomes the rocket, night turns to day
  flipEnd: 15.9,
  strap: 17.35, sponsor: 17.7, end: 18.9,
};
const NUM = ['5', '4', '3', '2', '1'];
const R0 = 263;                      // the planet's radius when the logo takes over (from the original film)
const CX = 960, CY = 540;
// the orbits, in planet radii, outermost falls first
const RINGS = [1.45, 1.75, 2.05, 2.35, 2.65];
const SPEED = RINGS.map((r) => 0.55 / r ** 1.5);   // inner orbits run faster

// camera: a slow drift while counting, then a push in through the engine build, landing on the logo's own framing
function zoom(t) {
  const drift = lerp(0.56, 0.6, tween(t, 0, T.ignite, ease.inOutSoft));
  return lerp(drift, 1, tween(t, T.ignite, T.lift, ease.inOut));
}

// ---------- night: the countdown ----------
const STARS = (() => { const r = F.rng(21); return Array.from({ length: 70 }, () => ({ x: r.range(-200, 2120), y: r.range(-120, 1200), s: r.range(0.8, 2.2), a: r.range(0.15, 0.5), tw: r.range(0, 6) })); })();

function sky(ctx, t, z) {
  const g = ctx.createRadialGradient(CX, CY, 60, CX, CY, 1250);
  g.addColorStop(0, '#1A2A7A'); g.addColorStop(0.45, C.navy); g.addColorStop(1, C.ink);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // far stars move at half the camera's speed
  const k = 1 + (z / 0.56 - 1) * 0.5;
  ctx.save(); ctx.fillStyle = C.cream;
  for (const s of STARS) {
    const x = CX + (s.x - CX) * k, y = CY + (s.y - CY) * k, a = s.a * (0.75 + 0.25 * Math.sin(t * 1.3 + s.tw));
    ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, s.s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// orbit i as an ellipse on screen: radius, squash and tilt (the last one tilts into the brand ring)
function orbitShape(i, t, z) {
  let rr = RINGS[i] * R0 * z, sq = 1, rot = 0;
  if (i === 0) { const k = tween(t, T.ignite + 0.3, T.lift, ease.inOutSoft); rr = lerp(rr, 1.5 * R0 * z, k); sq = lerp(1, 0.36, k); rot = lerp(0, -0.33, k); }
  if (i > 0) { const h = T.hits[RINGS.length - 1 - i], p = tween(t, h, h + 0.55, ease.leaveHard); rr *= lerp(1, 0.62, p); }
  return { rx: rr, ry: rr * sq, rot, cy: CY + (i === 0 ? 20 * tween(t, T.ignite + 0.3, T.lift, ease.inOutSoft) : 0) };
}
const onOrbit = (o, a) => [CX + o.rx * Math.cos(a) * Math.cos(o.rot) - o.ry * Math.sin(a) * Math.sin(o.rot), o.cy + o.rx * Math.cos(a) * Math.sin(o.rot) + o.ry * Math.sin(a) * Math.cos(o.rot)];

// the red dot's angle: it speeds up through the engine build and reaches the far left of its orbit at lift-off,
// exactly where the rocket appears in the original lap. Angle falls: it runs left, then under the planet.
const accel = (t) => { const g = Math.max(0, t - T.ignite); return 0.9 * t + 0.32 * g * g * g; };
const dotAngle = (i, t) => (i === 0 ? Math.PI + (accel(T.lift) - accel(t)) : 0.7 + i * 1.9 - SPEED[i] * t * 6);

function orbitAlpha(i, t) {
  if (i === 0) return 1;
  const h = T.hits[RINGS.length - 1 - i];
  return 1 - tween(t, h + 0.05, h + 0.5, ease.leave);
}
function orbitColour(i, t) { return i === 0 ? F.mixColor(C.cream, C.red, tween(t, T.ignite, T.ignite + 0.45, ease.arrive)) : C.cream; }

// draw one orbit's back half (behind the planet) or front half (in front of it)
function orbit(ctx, i, t, z, front) {
  const a = orbitAlpha(i, t); if (a <= 0.003) return;
  const o = orbitShape(i, t, z), red = i === 0 ? tween(t, T.ignite, T.ignite + 0.45) : 0;
  ctx.save();
  ctx.globalAlpha = a * lerp(0.46, 0.95, red);
  ctx.strokeStyle = F.rgba(orbitColour(i, t)); ctx.lineWidth = lerp(2, 3.4, red);
  ctx.beginPath(); ctx.ellipse(CX, o.cy, o.rx, o.ry, o.rot, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke();
  ctx.restore();
  // the satellite on this orbit; on the red orbit it is the rocket's spark, with a tail that grows with speed
  const ang = dotAngle(i, t), [x, y] = onOrbit(o, ang), isFront = Math.sin(ang) > 0;
  if (isFront !== front) return;
  const fade = i === 0 ? 1 - tween(t, T.lift + 0.02, T.lift + 0.2) : a;
  if (i === 0 && red > 0) { // tail: the last stretch of the orbit it just ran
    const speed = 0.9 + 0.96 * Math.max(0, t - T.ignite) ** 2, len = clamp(0.08 + speed * 0.06, 0.08, 1.4);
    const pts = []; for (let k = 0; k <= 24; k++) pts.push(onOrbit(o, ang + len * (1 - k / 24)));
    F.drawOn(ctx, pts, 1, { width: 4.5 * z, color: C.red, alpha: 0.9 * fade });
  }
  ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = F.rgba(i === 0 ? F.mixColor(C.cream, C.red, red) : C.cream);
  ctx.beginPath(); ctx.arc(x, y, (i === 0 ? lerp(4, 9, red) : 3.5) * z / 0.56, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// the number inside the planet: it rolls up out of the disc as the next one rolls in
function numeral(ctx, t, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, r - 1, 0, Math.PI * 2); ctx.clip();
  const size = r * 1.55;
  T.counts.forEach((c, i) => {
    const out = i < 4 ? T.counts[i + 1] : T.sink;
    const pin = tween(t, c + 0.04, c + 0.5, ease.expoOut), pout = tween(t, out - 0.12, out + 0.1, ease.leave); // the old number clears before the new one rolls in
    if (pin <= 0 || pout >= 1) return;
    const dy = size * 0.95 * (1 - pin) - size * 0.95 * pout * (i < 4 ? 1 : -1);
    F.label(ctx, NUM[i], CX, CY + size * 0.33 + dy, { size, weight: 800, family: 'Newsreader', color: C.navy, baseline: 'alphabetic' });
  });
  ctx.restore();
}

function night(ctx, t) {
  const z = zoom(t), r = R0 * z;
  sky(ctx, t, z);
  // a warm glow gathers behind the planet as the engine builds
  const heat = tween(t, T.ignite, T.lift, ease.inOutSoft);
  F.haze(ctx, CX, CY, r * 2.4, C.red, 0.28 * heat);
  // a soft flash on every hit
  const flash = Math.max(0, ...[...T.hits, T.ignite].map((h) => tween(t, h - 0.02, h + 0.06) * (1 - tween(t, h + 0.06, h + 0.7, ease.arrive))));
  F.haze(ctx, CX, CY, r * 2.0, C.cream, 0.18 * flash);
  for (let i = RINGS.length - 1; i >= 0; i--) orbit(ctx, i, t, z, false);
  // the planet: paper cream with a faint shade, like the reverse mark
  const g = ctx.createRadialGradient(CX - r * 0.35, CY - r * 0.4, r * 0.1, CX, CY, r);
  g.addColorStop(0, '#FBF7EE'); g.addColorStop(1, '#E9E1D0');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, r, 0, Math.PI * 2); ctx.fill();
  numeral(ctx, t, r);
  for (let i = RINGS.length - 1; i >= 0; i--) orbit(ctx, i, t, z, true);
  // the name, small, so the first frame already says whose show this is
  const na = (1 - tween(t, T.sink - 0.4, T.sink + 0.4)) * tween(t, 0, 0.5);
  F.type.setType({ family: 'Instrument Sans', weight: 600, track: 0.32, color: C.cream });
  F.type.letters(ctx, 'PLANET NORMAL', { x: CX, y: 128, size: 30, color: C.cream, alpha: 0.85 * na });
}

// ---------- day: the logo ----------
const uAt = (t) => { const u = 1 + (t - T.lift); return u < 3.4 ? u : 3.4 + (u - 3.4) * 0.35; };
function day(ctx, t) {
  P.paper(ctx);
  const lift = -52 * tween(t, 16.6, 17.9, ease.arriveLong);
  P.logo(ctx, uAt(t), { y: lift });
  P.riseText(ctx, 'News and Views from beyond the bubble', W / 2, 888 + lift * 0.4, t, T.strap, { size: 46, weight: 600, color: C.red });
  P.sponsor(ctx, W / 2, 978 + lift * 0.3, t, T.sponsor, { size: 26, logoH: 56 });
}

let film;
function scene(ctx, t) {
  if (t < T.lift) night(ctx, t);
  else if (t < T.flipEnd) {
    night(ctx, t);
    // the planet's cream pours out from its edge and becomes the paper; inside it, the planet is already navy
    F.iris(ctx, film, tween(t, T.lift, T.flipEnd, ease.arrive), { x: CX, y: CY, r0: R0, soft: 0.22, dissolve: 0.5, frame: Math.round(t * 60) }, (c) => day(c, t));
  } else day(ctx, t);
  P.grain(ctx, t);
}

film = F.defineFilm({
  title: 'Planet Normal intro', duration: T.end, fps: 60, width: W, height: H, seed: 3,
  images: P.IMAGES, fonts: P.FONTS,
  chapters: [['Five', 0, T.counts[1]], ['Four', T.counts[1], T.counts[2]], ['Three', T.counts[2], T.counts[3]], ['Two', T.counts[3], T.counts[4]], ['One', T.counts[4], T.ignite], ['Engine', T.ignite, T.lift], ['Liftoff', T.lift, 16.4], ['Name', 16.4, T.end]],
  music: { path: 'music/PN_Intro_music.wav', gain: 1 },
  sound: { gain: 1 },
  cues: [],
  peaks: [...T.hits.map((h) => ({ from: h, to: h + 0.55, samples: 8 })), { from: 13.5, to: T.lift, samples: 16 }, { from: T.lift, to: 16.3, samples: 14 }, { from: 16.3, to: 17.2, samples: 10 }],
  scenes: [{ id: 'intro', from: 0, to: T.end, draw: scene }],
});
export default film;
