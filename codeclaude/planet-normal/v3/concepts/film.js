// Three concepts as key frames, 1 s per frame: A = 0..8, B = 8..16, C = 16..24.
import * as F from '../../engine/index.js';
import * as B from '../common/brand.js';
const { C, W, H, text, kicker } = B;

const M = 128; // margin
const NUM = ['5', '4', '3', '2', '1'];
const fill = (ctx, c) => { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); };
const rule = (ctx, x, y, w, c = C.navy, t = 2) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, t); };
const slot = (ctx, x, y, r) => { ctx.save(); ctx.setLineDash([10, 10]); ctx.lineWidth = 2; ctx.strokeStyle = '#9aa0b4'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); text(ctx, 'subscribe', x, y + 8, { size: 20, color: '#9aa0b4', align: 'center', weight: 400 }); };
const dotted = (ctx, x, y, k, from, to, color) => { for (let s = from; s < to; s += 26) { const p = B.ringPoint(s); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + (p.x - B.PC[0]) * k, y + (p.y - B.PC[1]) * k, 3.2, 0, Math.PI * 2); ctx.fill(); } };
const caption = (ctx, s) => text(ctx, s, W - M, H - 52, { size: 22, color: '#8a8fa3', align: 'right', weight: 400 });

// ---------- A: "The flight plan" (paper) ----------
// The count lays out the launch: planet, flight path, rocket. On "liftoff" the rocket flies the path and its trail becomes the ring.
function A(ctx, i) {
  fill(ctx, C.cream);
  const mx = 1210, my = 520, k = 1.05;
  if (i < 5) {
    kicker(ctx, 'Planet Normal', M, 150);
    text(ctx, NUM[i], M - 12, 860, { size: 620, serif: true, color: C.navy });
    const parts = ['the planet', 'the flight path', 'the rocket', 'fuelled', 'ignition'];
    kicker(ctx, `T-minus ${5 - i}  ·  ${parts[i]}`, M, 930, { color: C.navy, size: 22 });
    if (i >= 1) dotted(ctx, mx, my, k, 0, B.RING_LEN, i >= 3 ? C.red : '#b9bccb');
    B.mark(ctx, mx, my, k, { ring: 0, rocketOn: false, planet: 1 });
    if (i >= 2) { const p = B.ringPoint(4); B.rocket(ctx, mx + (p.x - B.PC[0]) * k, my + (p.y - B.PC[1]) * k, p.ang, 0.55 * k); }
    if (i === 4) for (let j = 0; j < 3; j++) { const p = B.ringPoint(0); ctx.fillStyle = C.red; ctx.globalAlpha = 0.5 - j * 0.15; ctx.beginPath(); ctx.arc(mx + (p.x - B.PC[0]) * k - 18 - j * 14, my + (p.y - B.PC[1]) * k + 8 + j * 6, 5 - j, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  } else if (i === 5) {
    kicker(ctx, 'We have liftoff', M, 150);
    B.mark(ctx, 960, 470, 1.15, { ring: 0.62 });
  } else if (i === 6) {
    B.logoImage(ctx, 'horizontal', 960, 470, 1180);
    text(ctx, B.STRAP, 960, 720, { size: 46, serif: true, weight: 600, color: C.red, align: 'center' });
    B.sponsor(ctx, 960, 820, { color: C.navy, size: 26, logoH: 56, align: 'center' });
  } else {
    B.logoImage(ctx, 'stacked', 440, 400, 470);
    text(ctx, B.STRAP, 440, 700, { size: 34, serif: true, weight: 600, color: C.red, align: 'center' });
    rule(ctx, 860, 190, 2, C.red, 0); ctx.fillStyle = C.navy; ctx.fillRect(860, 200, 2, 520);
    kicker(ctx, 'Read on Substack', 940, 290); text(ctx, 'planetnormal.co.uk', 940, 372, { size: 74, serif: true });
    kicker(ctx, 'Watch on YouTube', 940, 500); text(ctx, '@PlanetNormal', 940, 582, { size: 74, serif: true });
    B.band(ctx, 880, { amp: 20 });
    B.sponsor(ctx, M, 975, { size: 30, logoH: 62 });
    slot(ctx, 1640, 720, 110);
  }
  caption(ctx, ['Five: the planet', 'Four: the flight path', 'Three: the rocket rolls out', 'Two: path goes live', 'One: ignition', 'Liftoff: the trail draws the ring', 'Logo lands', 'Outro: end card on paper, navy wave band'][i]);
}

// ---------- B: "Back on track" (navy night to paper day) ----------
// The planet rises like a horizon one step per number; the rocket waits on top. Liftoff: it circles the planet, the trail
// draws the ring, and the night turns to paper.
function Bc(ctx, i) {
  if (i < 5) {
    fill(ctx, C.navy);
    const r = 1500 - i * 230, cy = H + r - 210 - i * 40; // camera pulls back: the horizon curves more each count
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(960, cy, r, 0, Math.PI * 2); ctx.fill();
    text(ctx, NUM[i], 960, 560, { size: 400, serif: true, color: C.cream, align: 'center' });
    const top = cy - r; B.rocket(ctx, 960, top - 20, -Math.PI / 2, 0.55);
    kicker(ctx, 'Planet Normal', 960, 120, { color: C.cream, align: 'center' });
    for (let j = 0; j < 5; j++) { ctx.fillStyle = j <= i ? C.red : 'rgba(247,241,230,0.25)'; ctx.fillRect(960 - 110 + j * 46, 150, 34, 4); }
  } else if (i === 5) {
    fill(ctx, C.navy);
    B.mark(ctx, 960, 560, 1.15, { ring: 0.7, planetColor: C.cream, bg: C.navy });
    text(ctx, 'We have liftoff', 960, 150, { size: 30, color: C.cream, align: 'center', track: 0.16 });
  } else if (i === 6) {
    fill(ctx, C.cream);
    B.logoImage(ctx, 'stacked', 960, 450, 560);
    text(ctx, B.STRAP, 960, 790, { size: 44, serif: true, weight: 600, color: C.red, align: 'center' });
    B.band(ctx, 930, { amp: 16 }); B.sponsor(ctx, 960, 1005, { size: 26, logoH: 54, align: 'center' });
  } else {
    fill(ctx, C.navy);
    B.mark(ctx, 330, 330, 0.48, { planetColor: C.cream, bg: C.navy });
    text(ctx, 'Planet', 610, 330, { size: 120, serif: true, color: C.cream }); text(ctx, 'Normal', 610, 450, { size: 120, serif: true, color: C.cream });
    kicker(ctx, 'Substack', M, 640); text(ctx, 'planetnormal.co.uk', M, 718, { size: 70, serif: true, color: C.cream });
    kicker(ctx, 'YouTube', M, 830); text(ctx, '@PlanetNormal', M, 908, { size: 70, serif: true, color: C.cream });
    B.sponsor(ctx, M, 1000, { size: 24, logoH: 48 });
    slot(ctx, 1480, 700, 130);
  }
  caption(ctx, ['Five: the planet rises like a horizon', 'Four: the camera pulls back', 'Three', 'Two', 'One: the rocket on the pad', 'Liftoff: it circles, the trail draws the ring', 'Night turns to paper: logo + band', 'Outro: reverse end card on navy'][i]);
}

// ---------- C: "The front page" (paper, newspaper) ----------
// The countdown is set as a broadsheet front page, headline by headline; on liftoff the rocket tears out of the
// headline and the page becomes the masthead.
function Cc(ctx, i) {
  fill(ctx, C.cream);
  const mast = (big) => { rule(ctx, M, 118, W - 2 * M, C.navy, 3); rule(ctx, M, 126, W - 2 * M, C.navy, 1); kicker(ctx, 'Planet Normal  ·  The weekly', M, 100, { color: C.navy, size: 20 }); kicker(ctx, 'News and views from beyond the bubble', W - M, 100, { align: 'right', size: 20 }); };
  if (i < 5) {
    mast();
    kicker(ctx, 'Countdown', M, 210);
    text(ctx, NUM[i], M - 14, 820, { size: 700, serif: true, color: C.navy });
    const heads = ['Britain, as it is', 'Something has to give', 'The bubble, examined', 'Normal people, heard', 'Back on track'];
    text(ctx, heads[i], 760, 430, { size: 96, serif: true, color: C.navy });
    rule(ctx, 760, 480, 1030, C.navy, 1);
    for (let l = 0; l < 6; l++) rule(ctx, 760, 540 + l * 46, l === 5 ? 520 : 1030, '#d3cdbf', 14);
    if (i === 4) B.rocket(ctx, 470, 300, -0.9, 0.8);
  } else if (i === 5) {
    mast(); B.mark(ctx, 960, 560, 1.1, { ring: 0.7 });
  } else if (i === 6) {
    B.logoImage(ctx, 'wordmark', 960, 430, 1100);
    rule(ctx, 560, 700, 800, C.navy, 2); text(ctx, B.STRAP, 960, 780, { size: 46, serif: true, weight: 600, color: C.red, align: 'center' });
    B.sponsor(ctx, 960, 870, { color: C.navy, size: 26, logoH: 56, align: 'center' });
  } else {
    B.logoImage(ctx, 'horizontal', 640, 230, 900);
    rule(ctx, M, 380, W - 2 * M, C.navy, 3); rule(ctx, M, 388, W - 2 * M, C.navy, 1);
    kicker(ctx, 'Read', M, 480); text(ctx, 'planetnormal.co.uk', M, 570, { size: 80, serif: true });
    kicker(ctx, 'Watch', M, 680); text(ctx, '@PlanetNormal', M, 770, { size: 80, serif: true });
    ctx.fillStyle = C.navy; ctx.fillRect(1100, 440, 1, 360);
    slot(ctx, 1460, 620, 120);
    B.band(ctx, 930, { amp: 14 }); B.sponsor(ctx, M, 1005, { size: 26, logoH: 54 });
  }
  caption(ctx, ['Five: headline one', 'Four: the page turns over', 'Three', 'Two', 'One: the rocket in the headline', 'Liftoff: it tears out and draws the ring', 'The page becomes the masthead', 'Outro: front-page end card'][i]);
}

const film = F.defineFilm({
  title: 'Planet Normal concepts', duration: 24, fps: 60, width: W, height: H, seed: 1,
  images: B.IMAGES, fonts: B.FONTS,
  scenes: [{ id: 'k', from: 0, to: 24, draw: (ctx, t) => { const n = Math.floor(t); (n < 8 ? A : n < 16 ? Bc : Cc)(ctx, n % 8); } }],
});
export default film;
