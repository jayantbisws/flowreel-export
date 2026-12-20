// Planet Normal: weekly INTRO sting. 6.7 s, 1920x1080, 60 fps.
// One shot: the planet lights on the first hit, the rocket flies its lap and draws the ring,
// "Planet Normal" rises, then the strapline and the sponsor land on the next two phrases of the tune.
// The music is the show's theme, 1.6 s to 8.3 s, so the first hit sits at 0.4 s, exactly as in the original outro.
import * as F from '../../engine/index.js';
import * as P from './logo.js';

const { tween, ease } = F;
const { W, H, C } = P;

// key times, on the tune (seconds from the start of this film)
const T = {
  hit: 0.4,        // first big hit: the planet lights
  ring: 1.0,       // the rocket starts its lap
  word: 2.05,      // the camera pulls back, "Planet Normal" rises
  lift: 2.9,       // the logo lifts a little to make room underneath
  strap: 3.45,     // strapline, on the phrase at 3.55
  sponsor: 4.36,   // sponsor line, on the hit at 4.46
  end: 6.7,
};

function scene(ctx, t) {
  P.paper(ctx);
  // the logo runs on the original timeline one to one, then holds with a slow push
  const u = Math.min(t, 3.6) + Math.max(0, t - 3.6) * 0.35;
  const lift = -52 * tween(t, T.lift, T.lift + 1.3, ease.arriveLong);
  const push = 1 + 0.025 * tween(t, T.lift, T.end, ease.inOutSoft);
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);
  P.logo(ctx, u, { y: lift });
  P.riseText(ctx, 'News and Views from beyond the bubble', W / 2, 888 + lift * 0.4, t, T.strap, { size: 46, weight: 600, color: C.red });
  P.sponsor(ctx, W / 2, 978 + lift * 0.3, t, T.sponsor, { size: 26, logoH: 56 });
  ctx.restore();
  P.fadeIn(ctx, t);
  P.grain(ctx, t);
}

const film = F.defineFilm({
  title: 'Planet Normal intro', duration: T.end, fps: 60, width: W, height: H, seed: 3,
  images: P.IMAGES, fonts: P.FONTS,
  chapters: [['Light', 0, T.ring], ['Ring', T.ring, T.word], ['Name', T.word, T.strap], ['Strapline', T.strap, T.sponsor], ['Sponsor', T.sponsor, T.end]],
  music: { path: 'music/PN_Intro_music.wav', gain: 1 },
  sound: { gain: 1 },
  cues: [],
  peaks: [{ from: T.ring, to: T.word - 0.1, samples: 12 }, { from: T.word, to: T.word + 0.9, samples: 10 }],
  scenes: [{ id: 'intro', from: 0, to: T.end, draw: scene }],
});
export default film;
