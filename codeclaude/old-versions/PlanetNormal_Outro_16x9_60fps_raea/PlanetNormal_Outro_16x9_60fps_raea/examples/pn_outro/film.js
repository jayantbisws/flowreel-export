// Planet Normal: weekly OUTRO sting. 11.8 s, 1920x1080, 60 fps.
// The same opening as the intro (planet lights, rocket draws the ring). On the tune's climax the logo glides left
// and the end card builds beside it: Substack, YouTube, the sponsor, and an empty slot for YouTube's subscribe button.
// Music: the theme's opening (1.6 to 4.0 s), joined on a bar line to its climax and ending (12.93 to 22.4 s).
import * as F from '../../engine/index.js';
import * as P from './logo.js';

const { tween, ease, lerp } = F;
const { W, H, C } = P;

// Set to false before the final render: the dashed circle only shows where the subscribe button will sit.
const GUIDE = false;
// Change these two lines if the addresses change.
const SUBSTACK = 'planetnormal.co.uk';
const YOUTUBE = '@PlanetNormal'; // placeholder until the client confirms the handle

const T = {
  ring: 1.0,       // the rocket starts its lap
  join: 2.4,       // the music jumps on a bar line to the climax phrase
  word: 2.55,      // "Planet Normal" rises on the hit
  shift: 3.3,      // the climax: the logo glides left
  shiftEnd: 4.5,
  line: 4.05,      // a red hairline draws down between logo and card, once the logo has passed it
  sub: 3.8,        // Substack
  yt: 4.1,         // YouTube
  strap: 4.4,      // strapline under the logo
  sponsor: 4.75,   // sponsor under the strapline
  slot: 5.2,       // subscribe slot (guide only)
  end: 11.83,
};

// the original timeline, slowed while the music turns the corner, then one to one, then a slow hold
const u = (t) => (t < 2.0 ? t : t < 2.45 ? 2.0 + (t - 2.0) * 0.33 : Math.min(2.1485 + (t - 2.45), 3.6) + Math.max(0, t - 2.45 - 1.4515) * 0.35);

const COL = 1100, LOGO_X = -400, LIFT = -52;

function card(ctx, t) {
  // hairline between logo and card
  const lp = tween(t, T.line, T.line + 0.7, ease.arriveLong);
  if (lp > 0) { ctx.save(); ctx.fillStyle = F.rgba(C.red, 0.55); ctx.fillRect(1000, 300, 2, 480 * lp); ctx.restore(); }
  const lab = { size: 30, weight: 600, family: 'Instrument Sans', color: C.red, align: 'left', track: 0.14 };
  const val = { size: 68, weight: 800, family: 'Newsreader', color: C.navy, align: 'left' };
  P.riseText(ctx, 'SUBSTACK', COL, 336, t, T.sub, lab);
  P.riseText(ctx, SUBSTACK, COL, 418, t, T.sub + 0.08, val);
  P.riseText(ctx, 'YOUTUBE', COL, 516, t, T.yt, lab);
  P.riseText(ctx, YOUTUBE, COL, 598, t, T.yt + 0.08, val);
  if (GUIDE) { // storyboard only: where YouTube's subscribe button goes
    const a = tween(t, T.slot, T.slot + 0.5);
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a * 0.7; ctx.setLineDash([10, 9]); ctx.lineWidth = 2; ctx.strokeStyle = '#8a8f9e';
      ctx.beginPath(); ctx.arc(COL + 115, 790, 115, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      F.label(ctx, 'subscribe button', COL + 115, 790, { size: 22, weight: 400, family: 'Instrument Sans', color: '#8a8f9e', alpha: a * 0.8 });
    }
  }
}

function scene(ctx, t) {
  P.paper(ctx);
  const s = tween(t, T.shift, T.shiftEnd, ease.inOutSoft);
  const lift = LIFT * tween(t, T.shift - 0.3, T.shiftEnd, ease.arriveLong);
  const push = 1 + 0.02 * tween(t, T.shift, T.end, ease.inOutSoft);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
  const lx = LOGO_X * s;
  // the planet's glow breathes once on the swell in the ring-out (5.9 s)
  const swell = tween(t, 5.75, 5.95, ease.arrive) * (1 - tween(t, 5.95, 7.0, ease.inOutSoft));
  P.logo(ctx, u(t), { x: lx, y: lift, glowGain: 1 + 0.4 * swell });
  P.riseText(ctx, 'News and Views from beyond the bubble', W / 2 + LOGO_X, 888 + LIFT * 0.4, t, T.strap, { size: 40, weight: 600, color: C.red });
  P.sponsor(ctx, W / 2 + LOGO_X, 975 + LIFT * 0.3, t, T.sponsor, { size: 24, logoH: 52 });
  card(ctx, t);
  ctx.restore();
  P.fadeIn(ctx, t);
  P.grain(ctx, t);
}

const film = F.defineFilm({
  title: 'Planet Normal outro', duration: T.end, fps: 60, width: W, height: H, seed: 4,
  images: P.IMAGES, fonts: P.FONTS,
  chapters: [['Light', 0, T.ring], ['Ring', T.ring, T.join], ['Name', T.join, T.shift], ['End card', T.shift, T.slot + 0.5], ['Hold', T.slot + 0.5, T.end]],
  music: { path: 'music/PN_Outro_music.wav', gain: 1 },
  sound: { gain: 1 },
  cues: [],
  peaks: [{ from: T.ring, to: 2.0, samples: 12 }, { from: T.word, to: T.word + 0.8, samples: 10 }, { from: T.shift + 0.3, to: T.shiftEnd - 0.2, samples: 8 }],
  scenes: [{ id: 'outro', from: 0, to: T.end, draw: scene }],
});
export default film;
