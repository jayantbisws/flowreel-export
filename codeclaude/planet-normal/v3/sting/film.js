// Planet Normal: STING, 4.6 s, 1920x1080, 60 fps. Goes between parts of the episode (before and after the guest).
// One move, the intro in miniature: on the engine hit a cream planet appears in the night, the rocket flies once round
// it and its trail draws the ring, the logo locks and the name rises, then the camera rushes through the planet and
// the night closes behind it, ready to cut back into the conversation. Sound: the engine hit from the countdown
// (no voice) running into the ringing chord after liftoff.
import * as F from '../../engine/index.js';
import * as B from '../common/brand.js';

const { tween, ease, lerp } = F;
const { W, H, C } = B;

// key times (s). hit: the engine hit in the music, 0.23 s into the cut
const T = { hit: 0.23, ring: 0.3, lock: 1.55, word: 1.6, out: 3.55, gone: 4.25, end: 4.6 };

// the logo at rest: the reverse stacked file, 500 px wide, centred
const LOGO_W = 500, LOGO_X = 960 - LOGO_W / 2, LOGO_Y = 230, LK = LOGO_W / 1000, PIX = LOGO_W / 1600;
const PCX = LOGO_X + B.PC[0] * LK, PCY = LOGO_Y + B.PC[1] * LK;

const STARS = (() => { const r = F.rng(21); return Array.from({ length: 90 }, () => ({ x: r.range(-1, 1), y: r.range(-1, 1), s: r.range(0.9, 2.3), a: r.range(0.15, 0.5), tw: r.range(0, 6), d: r.range(0.3, 1) })); })();
function sky(ctx, t, z) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, C.ink); g.addColorStop(0.62, C.navy); g.addColorStop(1, '#1c2b80');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.fillStyle = C.cream;
  for (const s of STARS) {
    const k = 1 + (z - 1) * s.d; // nearer stars rush past faster
    const x = 960 + s.x * 1100 * k, y = 540 + s.y * 640 * k;
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    ctx.globalAlpha = s.a * (0.75 + 0.25 * Math.sin(t * 1.3 + s.tw)); ctx.beginPath(); ctx.arc(x, y, s.s * Math.min(3, k), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function scene(ctx, t) {
  // the camera: a slow push through the hold, then it rushes into the planet
  const rush = tween(t, T.out, T.gone, ease.leave);
  const z = 1 + 0.04 * tween(t, 0, T.out, ease.inOutSoft) + 9 * rush * rush;
  sky(ctx, t, 1 + 0.5 * tween(t, 0, T.out) + 6 * rush);
  // a soft light on the hit
  const pulse = tween(t, T.hit - 0.03, T.hit + 0.05) * (1 - tween(t, T.hit + 0.05, T.hit + 0.9, ease.arrive));
  F.haze(ctx, PCX, PCY, 700, C.cream, 0.05 + 0.08 * pulse);

  F.layer(ctx, { blur: 30 * rush }, (g) => {
    g.save(); g.translate(PCX, PCY); g.scale(z, z); g.translate(-PCX, -PCY);
    // the planet comes out of a point on the hit
    const planet = tween(t, T.hit - 0.12, T.hit + 0.35, ease.expoOut);
    const ring = tween(t, T.ring, T.lock, ease.inOutSoft);
    const swap = tween(t, T.lock - 0.02, T.lock + 0.08);
    if (swap < 1) B.mark(g, PCX, PCY, LK, { planetColor: C.cream, bg: C.navy, planet, ring, rocketOn: ring > 0 && ring < 1 });
    if (swap > 0) { const pic = F.picture('stackedRev'); g.save(); g.globalAlpha *= swap; g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, 1600, 960, LOGO_X, LOGO_Y, 1600 * PIX, 960 * PIX); g.restore(); }
    // the name rises under the mark, a line at a time
    const pic = F.picture('stackedRev');
    [[1000, 1330, T.word], [1330, 1644, T.word + 0.1]].forEach(([y0, y1, t0]) => {
      const p = tween(t, t0, t0 + 0.6, ease.expoOut); if (p <= 0) return;
      F.layer(g, { blur: 16 * (1 - p), alpha: p }, (h) => { h.imageSmoothingQuality = 'high'; h.drawImage(pic, 0, y0, 1600, y1 - y0, LOGO_X, LOGO_Y + y0 * PIX + 30 * (1 - p), 1600 * PIX, (y1 - y0) * PIX); });
    });
    g.restore();
  });
  // the night closes behind the rush: the last frames are clean navy, so the cut back to the studio is clean
  const close = tween(t, T.gone - 0.35, T.gone, ease.inOutSoft);
  if (close > 0) { ctx.fillStyle = F.rgba(C.navy, close); ctx.fillRect(0, 0, W, H); }
  // and the first frames come out of navy too
  const open = 1 - tween(t, 0, 0.18, ease.arrive);
  if (open > 0) { ctx.fillStyle = F.rgba(C.navy, open); ctx.fillRect(0, 0, W, H); }
  F.dither(ctx, 2, Math.round(t * 60));
}

const film = F.defineFilm({
  title: 'Planet Normal sting', duration: T.end, fps: 60, width: W, height: H, seed: 8,
  images: B.IMAGES, fonts: B.FONTS,
  chapters: [['Hit', 0, T.ring], ['Ring', T.ring, T.lock], ['Name', T.lock, T.out], ['Rush', T.out, T.end]],
  music: { path: 'music/sting.wav', gain: 1 },
  sound: { gain: 1 },
  cues: [],
  peaks: [{ from: T.ring, to: T.lock + 0.1, samples: 16 }, { from: T.out, to: T.gone, samples: 40 }],
  scenes: [{ id: 'sting', from: 0, to: T.end, draw: scene }],
});
export default film;
