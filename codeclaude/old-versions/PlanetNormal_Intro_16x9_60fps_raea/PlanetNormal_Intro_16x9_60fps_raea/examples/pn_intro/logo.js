// Planet Normal: the logo build shared by the intro and the outro.
// It replays the original outro's baked timeline (30 rows a second) and blends between rows, so it runs smoothly at 60 fps.
// u is time on that original timeline, in seconds (0 to 5.8). Each film maps its own clock onto u.
import * as F from '../../engine/index.js';
import data from './timeline.js';

export const W = 1920, H = 1080;
export const C = { red: '#D11F2E', navy: '#15226B', cream: '#F7F1E6', ink: '#0D1433', paper: '#F5F1E6' };
const ROWS = data.timeline, { W0, H0, SPLIT_Y, LINE_Y, markFrames, rocketSize } = data;

// pictures every film lists
export const IMAGES = {
  bg: 'media/bg.jpg', haze: 'media/haze.png', glow: 'media/glow.png', rocket: 'media/rocket.png',
  word1: 'media/word1.png', word2: 'media/word2.png', grain: 'media/grain.png', critic: 'media/critic.png',
  ...Object.fromEntries(Array.from({ length: markFrames }, (_, i) => [`m${i}`, `media/mark/m_${String(i).padStart(3, '0')}.png`])),
};
export const FONTS = [
  { family: 'Newsreader', weight: 800, path: 'fonts/Newsreader-Display-ExtraBold.ttf' },
  { family: 'Newsreader', weight: 600, path: 'fonts/Newsreader-Display-SemiBold.ttf' },
  { family: 'Instrument Sans', weight: 600, path: 'fonts/InstrumentSans-SemiBold.ttf' },
  { family: 'Instrument Sans', weight: 400, path: 'fonts/InstrumentSans-Regular.ttf' },
];

const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => F.lerp(v, b[i], k)) : F.lerp(a, b, k));
// one row of the original timeline at any time u, blended between its two neighbours
export function rowAt(u) {
  const x = F.clamp(u * 30, 0, ROWS.length - 1), i = Math.floor(x), j = Math.min(ROWS.length - 1, i + 1), k = x - i, a = ROWS[i], b = ROWS[j];
  const r = {};
  for (const key of ['cam', 'z', 'planet', 'glow', 'haze', 'w1', 'w2', 'fade']) r[key] = mix(a[key], b[key], k);
  const ra = a.rocket, rb = b.rocket;
  r.rocket = !ra && !rb ? null : !ra ? { m: rb.m, o: rb.o * k } : !rb ? { m: ra.m, o: ra.o * (1 - k) } : { m: mix(ra.m, rb.m, k), o: F.lerp(ra.o, rb.o, k) };
  r.mark = F.clamp(u * 30, 0, markFrames - 1);
  return r;
}

const img = (name) => F.picture(name);
function disc(ctx, name, x, y, r, alpha) { if (alpha <= 0.002) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(img(name), x - r, y - r, 2 * r, 2 * r); ctx.restore(); }

// Paper and its fixed texture. Drawn once, under everything.
export function paper(ctx) { ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H); ctx.drawImage(img('bg'), 0, 0, W, H); }

// The logo as it stands at time u. `group` moves the whole logo: { x, y, k } is an offset and a scale about the frame centre.
export function logo(ctx, u, { x = 0, y = 0, k = 1, glowGain = 1 } = {}) {
  const r = rowAt(u), [s, tx, ty] = r.cam, [px, py, pr] = r.planet, [gx, gy, gr, go] = r.glow;
  ctx.save();
  ctx.translate(W / 2 + x, H / 2 + y); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2);
  disc(ctx, 'haze', px, py, pr * 3.4, r.haze); // soft colour behind the planet
  disc(ctx, 'glow', gx, gy, gr * (512 / 456), go * glowGain);
  // cream disc under the planet, so the ring's slot reads as paper, not glow
  ctx.beginPath(); ctx.arc(px, py, pr + 0.6, 0, Math.PI * 2); ctx.fillStyle = '#F7F4EA'; ctx.fill();
  // planet and ring: blend the two baked pictures either side of this moment
  const camT = () => { ctx.translate(tx, ty); ctx.scale(s, s); };
  ctx.save(); camT();
  const m0 = Math.floor(r.mark), m1 = Math.min(markFrames - 1, m0 + 1), mk = r.mark - m0;
  ctx.drawImage(img(`m${m0}`), 0, 0, W0, SPLIT_Y);
  if (mk > 0.001 && m1 !== m0) { ctx.globalAlpha = mk; ctx.drawImage(img(`m${m1}`), 0, 0, W0, SPLIT_Y); ctx.globalAlpha = 1; }
  ctx.restore();
  // the rocket, placed by its matrix; it stays on the logo after its lap
  if (r.rocket && r.rocket.o > 0.002) { ctx.save(); ctx.globalAlpha *= r.rocket.o; ctx.transform(...r.rocket.m); ctx.drawImage(img('rocket'), 0, 0, rocketSize[0], rocketSize[1]); ctx.restore(); }
  // the two words rise, each inside its own clip box
  for (const [name, top, h, off] of [['word1', SPLIT_Y, LINE_Y - SPLIT_Y, r.w1], ['word2', LINE_Y, H0 - LINE_Y, r.w2]]) {
    ctx.save(); camT(); ctx.translate(0, top);
    ctx.beginPath(); ctx.rect(0, 0, W0, h); ctx.clip();
    ctx.drawImage(img(name), 0, off, W0, h);
    ctx.restore();
  }
  ctx.restore();
  return r;
}

// fade up from paper at the very start
export function fadeIn(ctx, u) { const a = rowAt(u).fade; if (a > 0.002) { ctx.fillStyle = F.rgba(C.paper, a); ctx.fillRect(0, 0, W, H); } }

// film grain, a new position every frame of a 60 fps film
export function grain(ctx, t) {
  const f = Math.round(t * 60), gx = Math.floor(F.hash(f) * 256), gy = Math.floor(F.hash(f + 999) * 256);
  ctx.drawImage(img('grain'), -gx, -gy, 2176, 1336);
}

// a line of type that rises into place inside its own clip box (the brand's calm move)
export function riseText(ctx, text, x, y, t, t0, { size, weight = 600, family = 'Newsreader', color = C.navy, align = 'center', track = 0, alpha = 1, gap = 0.012 }) {
  F.type.setType({ family, weight, track, color });
  F.type.rise(ctx, text, { x, y, size, align, color, alpha }, t, t0, 99, gap);
}

// "Sponsored by" + The Critic's logo, centred on x, rising as one line
export function sponsor(ctx, x, y, t, t0, { size = 26, logoH = 58 } = {}) {
  const p = F.tween(t, t0, t0 + 0.6, F.ease.expoOut), a = F.smooth(F.clamp(p * 1.6));
  if (a <= 0) return;
  const label = 'Sponsored by', lw = F.measure(ctx, label, { size, weight: 600, family: 'Instrument Sans' }), cw = logoH * (793 / 237), gap = 18, total = lw + gap + cw, x0 = x - total / 2, dy = 26 * (1 - p);
  ctx.save(); ctx.globalAlpha *= a;
  F.label(ctx, label, x0, y + dy + 4, { size, weight: 600, family: 'Instrument Sans', color: C.navy, align: 'left' });
  ctx.drawImage(img('critic'), x0 + lw + gap, y + dy - logoH * 0.62, cw, logoH);
  ctx.restore();
}
