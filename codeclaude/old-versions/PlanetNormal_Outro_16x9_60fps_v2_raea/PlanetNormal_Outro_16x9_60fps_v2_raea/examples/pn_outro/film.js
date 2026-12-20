// Planet Normal: weekly OUTRO, "the rocket writes the card". 11.56 s, 1920x1080, 60 fps. Music only.
// Idea: the rocket leaves its logo and its trail writes where to follow the show: it underlines Substack,
// then YouTube, then puts an orbit round the empty slot where YouTube's subscribe button will sit.
// It flies out of the frame, comes back round the planet and parks in the logo on the bar line. Then the card holds.
// Music: the theme after "We have liftoff", 17.6 s to 29.16 s (a bar line), faded out.
import * as F from '../../engine/index.js';
import * as P from './logo.js';

const { tween, ease, lerp, clamp, smooth } = F;
const { W, H, C } = P;

// Set to true only to see where the subscribe button goes; the final render keeps it false.
const GUIDE = false;
// Change these two lines if the addresses change.
const SUBSTACK = 'planetnormal.co.uk';
const YOUTUBE = '@PlanetNormal'; // placeholder until the client confirms the handle

// bar lines of the music in this film: 0.76, 2.56, 4.36, 6.16, 7.96, 9.76
const T = { launch: 0.76, glideEnd: 2.2, line1: 2.56, orbit: 4.36, lap: 5.29, home: 6.16, strap: 4.36, sponsor: 4.65, end: 11.56 };
const U_END = 4.2;                 // the logo as it stands at the end of the original film
const COL = 1100, LOGO_X = -400, LIFT = -52;
const Y1 = 448, Y2 = 648;          // the two underlines
const SLOT = { x: COL + 210, y: 846, r: 96 };            // where YouTube's subscribe button goes (centre, radius)
const ORB = { x: SLOT.x, y: SLOT.y, rx: 250, ry: 112, rot: -0.2 };
const onOrb = (a) => [ORB.x + ORB.rx * Math.cos(a) * Math.cos(ORB.rot) - ORB.ry * Math.sin(a) * Math.sin(ORB.rot), ORB.y + ORB.rx * Math.cos(a) * Math.sin(ORB.rot) + ORB.ry * Math.sin(a) * Math.cos(ORB.rot)];

// ---------- the rocket's flight, in screen pixels ----------
// it starts where it sits on the logo (the logo is still centred when it leaves)
const PARK = P.rocketPose(U_END), START = P.toScreen(U_END, PARK.x, PARK.y), SCALE = PARK.k * P.rowAt(U_END).cam[0];
const dir = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const r0 = onOrb(0);
const loop = Array.from({ length: 97 }, (_, i) => onOrb((i / 96) * Math.PI * 2));
const quarter = Array.from({ length: 25 }, (_, i) => onOrb(Math.PI * 2 + (i / 24) * Math.PI * 1.5)).slice(1);
const SEGS = [
  // launch: up and to the right, then round into the first underline from the right
  { pts: F.curve(START, add(START, dir(P.NOSE, 330)), [1960, Y1], [COL + 700, Y1], 64), keep: false },
  { pts: F.segment([COL + 700, Y1], [COL - 16, Y1], 32), keep: true },                    // underline 1, right to left
  { pts: F.curve([COL - 16, Y1], [COL - 170, Y1], [COL - 170, Y2], [COL - 16, Y2], 48), keep: false }, // turn
  { pts: F.segment([COL - 16, Y2], [COL + 560, Y2], 32), keep: true },                    // underline 2
  { pts: F.curve([COL + 560, Y2], [COL + 760, Y2], [r0[0] + 30, r0[1] - 160], r0, 48), keep: false }, // down to the orbit
  { pts: loop, keep: true },                                                              // one full orbit round the slot
  { pts: [...quarter, ...F.curve(onOrb(Math.PI * 3.5), add(onOrb(Math.PI * 3.5), [380, -60]), [2050, 380], [2250, 120], 40)], keep: false }, // and away, off the right edge
];
const len = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
SEGS.forEach((s) => { s.len = len(s.pts); });
// timing: the launch speeds up, the first underline ends on the bar at 2.56, the orbit closes on the bar at 4.36
{
  const [A, B, Cc, D, E, Fo, G] = SEGS;
  const v1 = (2 * A.len + B.len) / (T.line1 - T.launch);
  A.t0 = T.launch; A.t1 = T.launch + (2 * A.len) / v1; A.ease = (p) => p * p;
  B.t0 = A.t1; B.t1 = T.line1;
  const v2 = (Cc.len + D.len + E.len + Fo.len) / (T.orbit - T.line1); let t = T.line1;
  for (const s of [Cc, D, E, Fo]) { s.t0 = t; s.t1 = t += s.len / v2; }
  G.t0 = T.orbit; G.t1 = T.orbit + 0.75; G.ease = (p) => p * (0.55 + 0.45 * p); // keeps its speed, then leaves faster
}
const progress = (s, t) => (s.ease || ease.linear)(clamp((t - s.t0) / (s.t1 - s.t0)));

function trail(ctx, t) {
  for (const s of SEGS) {
    const p = progress(s, t); if (p <= 0) continue;
    if (s.keep) {
      const orbit = s === SEGS[5];
      F.drawOn(ctx, s.pts, p, { width: orbit ? 2.4 : 3, color: C.red, alpha: orbit ? 0.6 : 0.9 });
    } else { // the connecting strokes are only smoke: they thin out once the rocket has passed
      const gone = tween(t, s.t1, s.t1 + 0.7, ease.arrive);
      F.drawOn(ctx, s.pts, p, { width: 3, color: C.red, alpha: 0.75 * (1 - gone), from: clamp(gone * 1.05) });
    }
  }
}
function flyingRocket(ctx, t) {
  for (const s of SEGS) {
    if (t < s.t0 || t >= s.t1) continue;
    const p = progress(s, t), [x, y] = F.pointAt(s.pts, p), [x2, y2] = F.pointAt(s.pts, Math.min(1, p + 0.004)), [x0, y0] = F.pointAt(s.pts, Math.max(0, p - 0.004));
    const a = Math.atan2(y2 - y0, x2 - x0);
    P.rocketAt(ctx, x, y, SCALE, a - P.NOSE);
    return;
  }
}
// a small red light keeps running round the orbit once the card is still
function orbitLight(ctx, t) {
  const a = tween(t, T.home, T.home + 0.6);
  if (a <= 0) return;
  const [x, y] = onOrb(0.4 + (t - T.home) * 0.55);
  F.glowDot(ctx, x, y, 4.5, C.red, 0.9 * a, 3);
}

function card(ctx, t) {
  // the divider draws down once the logo has passed it
  const lp = tween(t, T.glideEnd - 0.2, T.glideEnd + 0.6, ease.arriveLong);
  if (lp > 0) { ctx.save(); ctx.fillStyle = F.rgba(C.red, 0.5); ctx.fillRect(1000, 300, 2, 560 * lp); ctx.restore(); }
  const lab = { size: 30, weight: 600, family: 'Instrument Sans', color: C.red, align: 'left', track: 0.14 };
  const val = { size: 68, weight: 800, family: 'Newsreader', color: C.navy, align: 'left' };
  const [, B, , D] = SEGS;
  P.riseText(ctx, 'SUBSTACK', COL, Y1 - 96, t, B.t0 + 0.12, lab);
  P.riseText(ctx, SUBSTACK, COL, Y1 - 24, t, B.t0 + 0.22, val);
  P.riseText(ctx, 'YOUTUBE', COL, Y2 - 96, t, D.t0 + 0.05, lab);
  P.riseText(ctx, YOUTUBE, COL, Y2 - 24, t, D.t0 + 0.15, val);
  if (GUIDE) { ctx.save(); ctx.setLineDash([10, 9]); ctx.lineWidth = 2; ctx.strokeStyle = '#8a8f9e'; ctx.beginPath(); ctx.arc(SLOT.x, SLOT.y, SLOT.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); F.label(ctx, 'subscribe button', SLOT.x, SLOT.y, { size: 20, weight: 400, family: 'Instrument Sans', color: '#8a8f9e' }); }
}

function scene(ctx, t) {
  P.paper(ctx);
  const g = tween(t, T.launch, T.glideEnd, ease.inOutSoft);
  const lift = LIFT * tween(t, T.launch, T.glideEnd + 0.3, ease.arriveLong);
  const push = 1 + 0.018 * tween(t, T.home, T.end, ease.inOutSoft);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
  // the rocket sits on the logo until it leaves, and again after its lap home
  const rocketU = t < T.launch ? U_END : t < T.lap ? null : Math.min(1.0 + (t - T.lap), U_END);
  const swell = tween(t, 4.55, 4.7, ease.arrive) * (1 - tween(t, 4.7, 5.6, ease.inOutSoft)); // the planet breathes on the hit at 4.65
  P.logo(ctx, U_END, { x: LOGO_X * g, y: lift, rocketU, glowGain: 1 + 0.35 * swell });
  P.riseText(ctx, 'News and Views from beyond the bubble', W / 2 + LOGO_X, 888 + LIFT * 0.4, t, T.strap, { size: 40, weight: 600, color: C.red });
  P.sponsor(ctx, W / 2 + LOGO_X, 975 + LIFT * 0.3, t, T.sponsor, { size: 24, logoH: 52 });
  card(ctx, t);
  trail(ctx, t);
  orbitLight(ctx, t);
  flyingRocket(ctx, t);
  ctx.restore();
  // fade up from paper at the very start
  const f = 1 - tween(t, 0, 0.3, ease.arrive); if (f > 0) { ctx.fillStyle = F.rgba(C.paper, f); ctx.fillRect(0, 0, W, H); }
  P.grain(ctx, t);
}

const film = F.defineFilm({
  title: 'Planet Normal outro', duration: T.end, fps: 60, width: W, height: H, seed: 4,
  images: P.IMAGES, fonts: P.FONTS,
  chapters: [['Logo', 0, T.launch], ['Launch', T.launch, SEGS[1].t0], ['Substack', SEGS[1].t0, SEGS[3].t0], ['YouTube', SEGS[3].t0, SEGS[5].t0], ['Orbit', SEGS[5].t0, T.orbit + 0.75], ['Home', T.orbit + 0.75, T.home + 0.4], ['Hold', T.home + 0.4, T.end]],
  music: { path: 'music/PN_Outro_music.wav', gain: 1 },
  sound: { gain: 1 },
  cues: [],
  peaks: [{ from: T.launch, to: T.orbit + 0.8, samples: 16 }, { from: T.lap, to: T.home, samples: 14 }],
  scenes: [{ id: 'outro', from: 0, to: T.end, draw: scene }],
});
export default film;
