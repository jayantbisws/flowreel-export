// "Time machine": Jensen Huang on why a GPU lets you see the future sooner. 1080x1920, 24 fps like the footage.
// One amber dot carries it: the dot of a question mark, now on a timeline, an electron, a life's work, a forecast, a car, a full stop.
// Every word lands when it is said (clip.js). The footage, the voice and the timings are made by ../../tools/prep.py.
import * as F from '../../engine/index.js';
import { FOOTAGE, WORDS, LEVEL, TALK_END, TOTAL } from './clip.js';
import { AMBER, HOT, ICE, molecule, electron, storm, forecast, city, carScreen, groundAt } from './worlds.js';
const { ease, tween, lerp, clamp, smooth, rgba, type: Ty } = F, W = 1080, H = 1920, M = 90, FAM = 'Helvetica', TAU = Math.PI * 2, FPS = FOOTAGE.fps;
Ty.setType({ family: FAM, weight: 700, track: -0.06, color: '#ffffff' });
const BIG = 150, CAP = 100, SMALL = 42, TINY = 32;

// ---------- key times ----------
const cut = (n) => FOOTAGE.spans[n].from / FPS; // camera changes: 0 Cleo, 1 wide, 2 Jensen, 3 Cleo, 4 wide, 5 wide, 6 Jensen, 7 Jensen, 8 Jensen, 9 Jensen
const T = { wide1: cut(1), close1: cut(2), lens: 12.5, cleo: cut(3), wide2: cut(4), close2: cut(6), join1: cut(7), join2: cut(8), open: 33.0, city: 37.5, close: 46.35, back: cut(9) };

// ---------- words ----------
// Each group: lines on screen, where, when it leaves. Words take their time from the voice, in order.
const groups = [
  { l: [["I've heard you say", CAP], ['that GPUs were a', CAP]], y: 1330, out: 2.4 },
  { l: [['time machine?', BIG]], y: 1440, out: 3.02, ask: 1 },
  { l: [['A GPU is like a', CAP], ['time machine,', BIG]], y: 1090, out: 5.45 },
  { l: [['because it lets you', CAP], ['see the future', CAP], ['sooner.', BIG]], y: 1060, out: 7.62 },
  { l: [['One of the most', CAP], ['amazing things', CAP]], y: 1340, out: 9.55 },
  { l: [["anybody's ever said", CAP], ['to me was a', CAP]], y: 1340, out: 12.48 },
  { l: [['quantum', CAP], ['chemistry', CAP], ['scientist.', CAP]], y: 1290, out: 15.1 },
  { l: [['He said, Jensen,', CAP]], y: 1440, out: 16.72 },
  { l: [["because of NVIDIA's", CAP], ['work,', CAP]], y: 1340, out: 18.45 },
  { l: [['I can do my', CAP], ["life's work", BIG], ['in my lifetime.', BIG]], y: 1080, out: 21.95 },
  { l: [["That's", CAP], ['time travel.', BIG]], y: 1290, out: 22.98 },
  { l: [['He was able to do', CAP], ['something that was', CAP]], y: 1262, out: 24.86 },
  { l: [['beyond his lifetime,', CAP]], y: 1364, out: 26.6 },
  { l: [['within his lifetime.', CAP]], y: 1364, out: 27.95 },
  { l: [['And this is because', CAP], ['we make applications', CAP]], y: 1262, out: 30.24 },
  { l: [['run so much', CAP], ['faster,', BIG]], y: 1220, out: 31.95 },
  { l: [['and you get to', CAP], ['see the future.', CAP]], y: 1340, out: 33.55 },
  { l: [["And so when you're", CAP], ['doing weather', CAP], ['prediction,', CAP]], y: 1150, out: 35.46 },
  { l: [["for example, you're", CAP], ['seeing the future.', CAP]], y: 1240, out: 37.45 },
  { l: [["When you're doing", CAP], ['a simulation,', CAP]], y: 1340, out: 39.98 },
  { l: [['a virtual city', CAP], ['with virtual traffic,', CAP]], y: 1340, out: 42.5 },
  { l: [["and we're simulating", CAP], ['our self-driving car', CAP]], y: 1340, out: 45.05 },
  { l: [['through that', CAP], ['virtual city,', CAP]], y: 1340, out: 46.6 },
  { l: [["we're doing", CAP], ['time travel', BIG]], y: 1290, out: 99, end: 1 },
];
const bare = (s) => s.toLowerCase().replace(/[^a-z']/g, ''), LEAD = [1, 1.12, 1.02];
{ let k = 0; for (const g of groups) g.words = g.l.map(([s]) => s.split(' ').map((w) => { while (k < WORDS.length && bare(WORDS[k][1]) !== bare(w)) k++; if (k >= WORDS.length) throw new Error(`"${w}" is not said where the film expects it`); return { w, t: WORDS[k++][0] }; })); groups[0].words[0][0].t = groups[0].words[0][1].t = -1; } // the first frame already has words
const rows = groups.map((g) => { let y = g.y, last = 0; return g.l.map(([, z]) => { y += last ? last === BIG || z === BIG ? z * 0.93 + (last === BIG ? 14 : 0) : z * 1.02 : 0; last = z; return y; }); });
const start = groups.map((g) => g.words[0][0].t);
groups.forEach((g, n) => { if (n < groups.length - 1) g.out = Math.min(g.out, start[n + 1] - 0.2); }); // a line is gone before the next one is said
// where the dot of the question mark and the last full stop sit
const widthOf = (c, s, z) => Ty.lay(c, s, z).w; let spots = null;
const spot = (c) => (spots ||= { ask: [M + widthOf(c, 'time machine?', BIG) - BIG * 0.3, rows[1][0] - BIG * 0.062], stop: [M + widthOf(c, 'time travel', BIG) + BIG * 0.05, rows.at(-1)[1] - BIG * 0.068] });
function captions(c, t) {
  groups.forEach((g, n) => {
    if (t < start[n] - 0.1 || t > g.out + 0.2) return; const gone = g.end ? 0 : tween(t, g.out, g.out + 0.17, ease.leave); if (gone >= 1) return;
    g.l.forEach(([s, z], i) => { const L = Ty.lay(c, s, z), y = rows[n][i]; let at = 0;
      for (const { w, t: w0 } of g.words[i]) { const p = tween(t, w0 - 0.07, w0 + 0.3, ease.expoOut), a = clamp(tween(t, w0 - 0.07, w0 + 0.07)) * (1 - gone); const x = M + L.xs[at]; at += w.length + 1; if (a <= 0.004) continue;
        c.save(); if (g.ask && w === 'machine?') { c.beginPath(); c.rect(0, y - z * 1.4, W, z * 1.22); c.rect(0, y - z * 0.3, spot(c).ask[0] - z * 0.2, z * 0.7); c.clip(); } // its dot is the amber one
        Ty.letters(c, w, { x, y: y + 26 * (1 - p) - 30 * gone, size: z, align: 'left', alpha: a }, () => ({ color: rgba(F.mixColor('#8fa3bd', '#ffffff', tween(t, w0, w0 + 0.22, smooth)), 1) })); c.restore(); } });
  });
}

// ---------- the footage: full frame, or a card with room under it ----------
const card = (t) => clamp(tween(t, T.wide1 - 0.2, T.wide1 + 0.42, ease.inOut) - tween(t, T.close1 - 0.34, T.close1 + 0.26, ease.inOut) + tween(t, T.wide2 - 0.2, T.wide2 + 0.42, ease.inOut) - tween(t, T.close2 - 0.34, T.close2 + 0.26, ease.inOut));
const CX = { cleo: 0.292, jensen: 0.54, wide: 0.5 };
const held = (t) => (t > 40 ? Math.max(t, T.back) : t);
function talk(c, t) {
  const at = held(Math.floor(F.frameTime(t) * FPS + 1e-3) / FPS), f = Math.floor(at * FPS + 1e-3); let s = FOOTAGE.spans[0], i = 0; FOOTAGE.spans.forEach((q, n) => { if (q.from <= f) { s = q; i = n; } });
  const k = card(t), since = t - s.from / FPS, w = lerp(W, 900, k), h = lerp(H, 506, k), y = lerp(H / 2, 600, k), r = 40 * smooth(clamp(k * 3));
  let view = 1, cx = CX[s.shot], cy = 0.5;
  if (s.shot === 'jensen') { view = [1, 1, 0.97, 1, 1, 1, 0.955, 0.885, 0.97, 0.95][i] - 0.005 * clamp(since, 0, 9); cx = i === 9 ? 0.505 : 0.535; cy = i === 7 ? 0.535 : 0.53; } // a step closer at a join hides it
  if (s.shot === 'cleo') { view = 1 - 0.008 * since; }
  if (s.shot === 'wide') { view = 1 - 0.012 * since; cx = lerp(0.72, 0.5, smooth(clamp(k * 1.4 - 0.2))); }
  if (k > 0.01) { F.blurLayer(c, 46, (o) => F.footage(o, 'talk', t, { x: W / 2, y: H / 2, w: W * 1.25, h: H * 1.25, at, cx: s.shot === 'wide' ? 0.5 : cx })); c.fillStyle = rgba('#060a12', 0.74 * k); c.fillRect(0, 0, W, H); }
  F.footage(c, 'talk', t, { x: W / 2, y, w, h, r, at, view, cx, cy, edge: 0.4 * k, shadow: 0.6 * k });
  const d = 1 - k; if (d > 0.01) { let g = c.createLinearGradient(0, 960, 0, H); g.addColorStop(0, 'rgba(6,10,18,0)'); g.addColorStop(0.28, rgba('#060a12', 0.56 * d)); g.addColorStop(0.6, rgba('#060a12', 0.8 * d)); g.addColorStop(1, rgba('#060a12', 0.94 * d)); c.fillStyle = g; c.fillRect(0, 960, W, 960); g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, rgba('#060a12', 0.4 * d)); g.addColorStop(1, 'rgba(6,10,18,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 340); }
}

// ---------- the dot ----------
const LINE = 1560, level = (t) => LEVEL[clamp(Math.floor(t * FPS), 0, LEVEL.length - 1)] || 0;
const LENS = { x: 800, y: 1330, r: 232 }, PANEL = { x: 540, y: 1530, w: 900, h: 220 }, X0 = 140, LIFE = 700;
const said = (t, a, b, x0, x1) => lerp(x0, x1, smooth(clamp((t - a) / (b - a))) * 0.35 + 0.65 * clamp((t - a) / (b - a)));
const work = (t) => { // how far the life's work reaches
  const a = lerp(X0, 520, tween(t, 23.3, 24.7, ease.inOutSoft)), b = lerp(a, 1240, tween(t, 24.8, 25.75, ease.inOut)), d = lerp(b, 610, tween(t, 26.62, 27.12, ease.inOut)); return d; };
const JOBS = 5, jobY = (i) => PANEL.y - 66 + i * 33, slow = (t) => 0.16 * tween(t, 29.3, 30.7, ease.linear), LAPS = [30.78, 31.1, 31.36, 31.58, 31.78];
const job = (t, i) => { const g = i * 0.028; if (t < LAPS[0] + g) return slow(t) * (0.7 + 0.5 * F.hash(i + 5)); let n = 0; while (n < LAPS.length - 1 && t >= LAPS[n + 1] + g) n++; const len = (LAPS[n + 1] ?? LAPS[n] + 0.22) - LAPS[n]; return tween(t, LAPS[n] + g, LAPS[n] + g + len * 0.82, ease.inOutSoft); };
const DAYX = (d) => 175 + d * 237, day = (t) => 3 * tween(t, 34.7, 37.0, ease.inOutSoft), SCRUB = 1555;
const CENTER = [872, 1290], REST = [872, 1290]; // beside the words, on his jacket, never on his face
const closing = (t) => { const p = tween(t, T.close, T.back + 0.1, ease.inOut), q = smooth(clamp((p - 0.2) / 0.6)), [x, y] = carScreen(Math.min(t, T.back)); return [lerp(x, REST[0], q), lerp(y, REST[1], q), p, lerp(x, REST[0], q) - x, lerp(y, REST[1], q) - y]; };
const keys = (c) => [ // [time it gets there, place, how long the trip takes]
  [0, () => spot(c).ask, 0], [3.62, () => [150, 1500], 0.75], [8.15, () => [M, LINE], 0.6], [8.35, (t) => [said(t, 8.1, 12.2, M, 905), LINE], 0.2], [12.95, (t) => electron(t, LENS.x, LENS.y, 112), 0.6], [15.5, () => [M, LINE], 0.6], [15.65, (t) => [said(t, 15.3, 18.35, M, 905), LINE], 0.15], [19.05, () => [M, 1610], 0.65], [19.1, (t) => [said(t, 18.9, 21.4, M, 990), 1610], 0.05],
  [22.95, () => [X0, PANEL.y + 34], 0.8], [23.2, (t) => [work(t), PANEL.y + 34], 0.2], [28.75, () => [X0, jobY(2)], 0.65], [28.9, (t) => [lerp(X0, 940, job(t, 2)), jobY(2)], 0.1], [32.7, () => CENTER, 0.75], [34.6, (t) => [DAYX(day(t)), SCRUB], 0.75], [39.3, (t) => groundAt(t), 1.5], [42.3, (t) => groundAt(t), 0.1], [42.9, (t) => carScreen(t), 0.4], [T.close + 0.01, (t) => closing(t), 0.01], [48.0, () => spot(c).stop, 0.75]];
function where(c, t) { const K = keys(c); let i = 0; while (i < K.length - 1 && t >= K[i + 1][0] - K[i + 1][2]) i++; const b = K[i]; if (!i || t >= b[0]) return b[1](t); const a = K[i - 1][1](t), e = b[1](t), p = ease.inOut(clamp((t - b[0] + b[2]) / b[2])), far = Math.hypot(e[0] - a[0], e[1] - a[1]), lift = Math.sin(p * Math.PI) * Math.min(90, far * 0.16); return [lerp(a[0], e[0], p), lerp(a[1], e[1], p) - lift]; }
const size = (t) => F.track([{ t: 0, v: 14.5 }, { t: 2.9, v: 14.5 }, { t: 3.5, v: 13 }, { t: 12.5, v: 13 }, { t: 13, v: 15 }, { t: 15, v: 13 }, { t: 32.2, v: 13 }, { t: 33, v: 24 }, { t: 34.4, v: 15 }, { t: 38, v: 15 }, { t: 39.3, v: 9 }, { t: 43, v: 5 }, { t: T.back, v: 6 }, { t: 47.4, v: 14 }])(t) ;
function theDot(c, t) {
  const [x, y] = where(c, t), riding = t < 2.5 || (t > 8.2 && t < 12.3) || (t > 15.5 && t < 18.4) || (t > 19 && t < 21.6), v = riding ? level(t) : 0, r = size(t) * (1 + 0.5 * v), show = t > 39.2 && t < T.close ? 1 - tween(t, 39.45, 39.8, smooth) : 1; if (show < 0.01) return;
  F.haze(c, x, y, r * 8.5, AMBER, (0.42 + 0.3 * v) * show); c.save(); c.globalAlpha = show; c.fillStyle = AMBER; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = rgba(HOT, 0.85); c.beginPath(); c.arc(x - r * 0.12, y - r * 0.16, r * 0.5, 0, TAU); c.fill(); c.restore();
}
const stroke = (c, x0, x1, y, w, col, a = 1) => { if (a < 0.01 || Math.abs(x1 - x0) < 0.5) return; c.save(); c.strokeStyle = rgba(col, a); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore(); };
const label = (c, s, x, y, { size: z = SMALL, a = 1, align = 'left', color = '#ffffff' } = {}) => { if (a > 0.01) Ty.letters(c, s, { x, y, size: z, align, alpha: a, color, track: z < 40 ? -0.04 : -0.06 }); };
// the line the dot rides while he speaks: where the dot has been, his voice stays as small bars
function voiceLine(c, t, a, b, x0, x1, y) {
  const on = windowed(t, a - 0.35, b + 0.35, 0.3, 0.3); if (on < 0.01) return; const n = Math.round((x1 - x0) / 13); stroke(c, x0, x1, y, 2.5, '#ffffff', 0.22 * on);
  for (let i = 0; i < n; i++) { const x = x0 + i * 13; let lo = a, hi = b; for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; said(m, a, b, x0, x1) < x ? (lo = m) : (hi = m); } if (lo > t - 0.03) break; const h = 5 + 46 * level(lo) * (0.7 + 0.3 * F.hash(i)) * tween(t, lo, lo + 0.2, ease.arrive); c.fillStyle = rgba(AMBER, (0.35 + 0.5 * clamp(1 - (t - lo) / 1.6)) * on); c.beginPath(); c.roundRect(x - 2.5, y - h / 2, 5, h, 2.5); c.fill(); }
}
const windowed = F.windowed;

// ---------- graphics on the footage ----------
function names(c, t) { const a = windowed(t, 3.75, 7.6, 0.35, 0.22); if (a < 0.01) return; const d = 20 * (1 - tween(t, 3.75, 4.2, ease.arrive)); label(c, 'Jensen Huang', 990, 264 + d, { a, align: 'right' }); label(c, 'Founder and CEO, NVIDIA', 990, 308 + d, { a: a * 0.72, align: 'right', size: TINY }); label(c, 'Cleo Abram', 90, 264 + d, { a }); label(c, 'Huge Conversations', 90, 308 + d, { a: a * 0.72, size: TINY }); }
// "see the future sooner": the future is a mark on the line, and it comes to us
function sooner(c, t) {
  const a = windowed(t, 3.5, 7.75, 0.4, 0.25); if (a < 0.01) return; const x0 = 150, far = lerp(990, 400, tween(t, 7.0, 7.45, ease.inOut)), y = 1500, end = lerp(x0, far, tween(t, 3.65, 4.6, ease.arrive));
  stroke(c, x0, end, y, 4, '#ffffff', 0.5 * a); const n = 14; for (let i = 1; i < n; i++) { const x = lerp(x0, far, i / n); if (x < end) stroke(c, x, x, y, 4, '#ffffff', 0); c.fillStyle = rgba('#ffffff', 0.5 * a); if (x < end) c.fillRect(x - 1.5, y - 10, 3, 20); }
  label(c, 'Now', x0, y + 74, { a: a * tween(t, 3.8, 4.2), align: 'center' }); const p = tween(t, 4.4, 4.9, ease.arrive); if (p > 0) { c.save(); c.globalAlpha = a * p; F.glass(c, { x: far, y, w: 64, h: 64, r: 32, tint: '#1a2436', fill: 0.35, frost: 8, shadow: 0.3 }); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.arc(far, y, 14, 0, TAU); c.stroke(); c.restore(); label(c, 'The future', clamp(far, 300, 900), y + 74, { a: a * p, align: 'center' }); }
}
function lens(c, t) {
  const p = tween(t, T.lens, T.lens + 0.6, ease.arriveLong) * (1 - tween(t, 14.95, 15.35, ease.leave)); if (p < 0.02) return; const r = LENS.r * p, { x, y } = LENS;
  F.refract(c, { x, y, w: r * 2, h: r * 2, r, frost: 20, bevel: r * 0.34, bend: r * 0.42, tint: '#0a1730', tintAmount: 0.5, rim: 0.9, sheen: 0.06, zoom: 0.1, shadow: 0.5, disperse: 0.2 });
  c.save(); c.beginPath(); c.arc(x, y, r - 2, 0, TAU); c.clip(); c.globalAlpha = smooth(clamp(p * 1.6 - 0.4)); molecule(c, t, x, y, 112 * p, tween(t, T.lens + 0.12, 14.0, ease.linear)); c.restore();
}
function panel(c, t) { // his lifetime, his work; then the same bar becomes many jobs
  const on = tween(t, 23.05, 23.55, ease.arriveLong) * (1 - tween(t, 31.95, 32.25, ease.leave)); if (on < 0.02) return; const { x, y, w, h } = PANEL, sw = tween(t, 28.1, 28.6, smooth);
  c.save(); c.globalAlpha = clamp(on * 1.4); F.glass(c, { x, y: y + 60 * (1 - on), w, h, r: 44, tint: '#101a2b', fill: 0.42, frost: 22, sheen: 0.09, shadow: 0.45 }); c.restore(); c.save(); c.translate(0, 60 * (1 - on)); const a = on * (1 - sw);
  if (a > 0.01) { const life = lerp(X0, LIFE, tween(t, 23.25, 24.0, ease.arrive)), fits = tween(t, 27.02, 27.25, smooth), over = smooth(clamp((work(t) - LIFE) / 200));
    label(c, 'His lifetime', X0, y - 56, { a: a * tween(t, 23.4, 23.8), size: TINY }); stroke(c, X0, life, y - 26, 14, '#ffffff', 0.92 * a); stroke(c, X0, work(t), y + 34, 14, AMBER, a); label(c, 'His life’s work', X0, y + 82, { a: a * tween(t, 23.6, 24.0), size: TINY });
    c.save(); c.setLineDash([3, 11]); stroke(c, life, life, 0, 0, '#fff', 0); c.strokeStyle = rgba(F.mixColor('#ffffff', AMBER, fits), (0.55 + 0.45 * Math.max(over, fits)) * a * tween(t, 24.0, 24.4)); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(LIFE, y - 26); c.lineTo(LIFE, y + 66); c.stroke(); c.restore(); }
  if (sw > 0.01) for (let i = 0; i < JOBS; i++) { const p = job(t, i), q = sw * on * clamp(tween(t, 28.15 + i * 0.05, 28.5 + i * 0.05)), yy = jobY(i), hot = t > LAPS[0]; stroke(c, X0, 940, yy, 10, '#ffffff', 0.15 * q); stroke(c, X0, lerp(X0, 940, Math.max(p, 0.012)), yy, 10, i === 2 || hot ? AMBER : '#ffffff', q * (i === 2 || hot ? 1 : 0.85)); }
  c.restore();
}
function weather(c, t) {
  const d = day(t), z = 1.04 + 0.03 * (t - 33), dive = tween(t, 37.35, 38.15, ease.leave); c.save(); const [ex, ey] = [420, 560]; c.translate(540, 900); const k = z * 40 ** (dive * 0.75); c.scale(k, k); c.translate(-lerp(540, ex, dive), -lerp(900, ey, dive)); storm(c, t, d, tween(t, 33.0, 33.8, smooth)); forecast(c, d, tween(t, 34.4, 36.9, ease.inOutSoft)); c.restore();
  const g = c.createLinearGradient(0, 1000, 0, H); g.addColorStop(0, 'rgba(6,14,28,0)'); g.addColorStop(0.28, 'rgba(6,14,28,0.72)'); g.addColorStop(1, 'rgba(6,14,28,0.95)'); c.save(); c.globalAlpha = 1 - dive; c.fillStyle = g; c.fillRect(0, 1000, W, H); c.restore();
  const on = tween(t, 33.95, 34.4, ease.arriveLong) * (1 - tween(t, 37.3, 37.6, ease.leave)); if (on < 0.02) return; c.save(); c.globalAlpha = on; c.translate(0, 50 * (1 - on)); F.glass(c, { x: 540, y: 1530, w: 900, h: 190, r: 44, tint: '#13233c', fill: 0.4, frost: 20, sheen: 0.09, shadow: 0.4 });
  stroke(c, DAYX(0), DAYX(3), SCRUB, 6, '#ffffff', 0.28); stroke(c, DAYX(0), DAYX(d), SCRUB, 6, AMBER, 1); ['Now', '+1 day', '+2 days', '+3 days'].forEach((s, i) => { const u = clamp(1 - Math.abs(d - i) * 1.6); c.fillStyle = rgba('#ffffff', 0.5 + 0.5 * u); c.beginPath(); c.arc(DAYX(i), SCRUB, 7, 0, TAU); c.fill(); label(c, s, DAYX(i), 1500, { align: 'center', a: 0.6 + 0.4 * u, size: TINY }); }); c.restore();
}
function town(c, t) {
  city(c, t, { grid: tween(t, 37.7, 39.5, ease.inOutSoft), rise: tween(t, 39.35, 42.0, ease.linear), cars: tween(t, 41.2, 42.4, smooth), self: tween(t, 42.6, 43.2, smooth) });
  const a = windowed(t, 43.9, 46.2, 0.4, 0.25); if (a > 0.01) { const [x, y] = carScreen(t), d = 24 * (1 - tween(t, 43.9, 44.4, ease.arrive)), bx = clamp(x + 250, 260, 830), by = y - 270 + d; c.save(); c.globalAlpha = a; stroke(c, 0, 0, 0, 0, '#fff', 0); c.strokeStyle = rgba('#ffffff', 0.7); c.lineWidth = 3; c.beginPath(); c.moveTo(x + 20, y - 40); c.lineTo(bx - 130, by + 44); c.stroke(); F.glass(c, { x: bx, y: by, w: 400, h: 92, r: 46, tint: '#1a2c48', fill: 0.42, frost: 18, sheen: 0.12, shadow: 0.4 }); c.restore(); label(c, 'Self-driving car', bx, by + 15, { a, align: 'center' }); }
}
// a circle that opens from the dot or closes onto it; its edge carries the dot's light
function hole(c, x, y, r, draw) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); draw(); c.restore(); const a = 1 - smooth(clamp((r - 500) / 900)); if (a > 0.01) { c.save(); c.strokeStyle = rgba(AMBER, 0.95 * a); c.lineWidth = 7; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = rgba(AMBER, 0.2 * a); c.lineWidth = 34; c.beginPath(); c.arc(x, y, r + 12, 0, TAU); c.stroke(); c.restore(); } }

const scenes = [
  { id: 'talk', from: 0, to: 33.9, draw(c, t) { talk(c, t); names(c, t); sooner(c, t); voiceLine(c, t, 8.1, 12.2, M, 905, LINE); voiceLine(c, t, 15.3, 18.35, M, 905, LINE); voiceLine(c, t, 18.9, 21.4, M, 990, 1610); lens(c, t); panel(c, t); } },
  { id: 'future', from: T.open, to: 38.2, draw(c, t) { const p = tween(t, T.open, T.open + 0.85, ease.inOutSoft); if (p >= 1) weather(c, t); else hole(c, ...CENTER, 22 * (1500 / 22) ** p, () => weather(c, t)); } },
  { id: 'city', from: 37.6, to: T.close, draw(c, t) { const p = tween(t, 37.65, 38.15, smooth); if (p >= 1) town(c, t); else F.layer(c, { alpha: p }, (o) => town(o, t)); } },
  { id: 'back', from: T.close, to: TOTAL + 1, draw(c, t) { talk(c, t); const [x, y, p, dx, dy] = closing(t); if (p < 1) hole(c, x, y, 1700 * (8 / 1700) ** p, () => { c.translate(dx, dy); town(c, t); });
    const e = tween(t, 48.2, 49.1, smooth); if (e > 0) { c.fillStyle = rgba('#060a12', 0.34 * e); c.fillRect(0, 0, W, H); label(c, 'Jensen Huang with Cleo Abram', M, 1590, { a: e }); label(c, 'From Huge Conversations, January 2025', M, 1640, { a: e * 0.72, size: TINY }); } } },
];
const cue = (t, type, gain = 1, pan = 0) => ({ t, type, gain: gain * 2, pan }); // doubled: sound.gain below turns the bed and the cues down together
export default F.defineFilm({
  title: 'Jensen Huang: time machine', width: W, height: H, fps: FPS, duration: TOTAL, seed: 7,
  footage: { talk: FOOTAGE },
  fonts: [[700, 'Bold']].map(([weight, n]) => ({ family: FAM, weight, path: `fonts/NimbusSans-${n}.otf`, installed: 'Helvetica' })),
  chapters: [['A time machine?', 0, T.wide1], ['The future, sooner', T.wide1, T.close1], ['The scientist', T.close1, T.wide2], ["A life's work", T.wide2, T.close2], ['Beyond, then within', T.close2, T.join1], ['So much faster', T.join1, T.open], ['Weather', T.open, T.city], ['Virtual city', T.city, T.close], ['Time travel', T.close, TOTAL]],
  scenes, overlay(c, t) { captions(c, t); theDot(c, t); },
  peaks: [{ from: T.wide1 - 0.2, to: 3.75, samples: 14 }, { from: 6.95, to: 8.2, samples: 12 }, { from: 12.4, to: 13.1, samples: 10 }, { from: 14.9, to: 15.6, samples: 10 }, { from: T.wide2 - 0.2, to: 19.1, samples: 14 }, { from: T.close2 - 0.34, to: 22.95, samples: 14 }, { from: 24.8, to: 25.8, samples: 12 }, { from: 26.6, to: 27.2, samples: 14 }, { from: 30.7, to: 33.5, samples: 12 }, { from: 33.5, to: 33.9, samples: 36 }, { from: 37.3, to: 38.3, samples: 14 }, { from: 43.0, to: 46.4, samples: 8 }, { from: 46.4, to: 46.85, samples: 44 }, { from: 46.85, to: 48.1, samples: 8 }],
  music: { path: 'voice.wav', gain: 1 }, // the voice is the main track; the quiet bed below is made by the engine
  sound: { bed: true, bpm: 80, root: 45, gain: 0.135, chords: [[0, 7, 12, 16, 19], [-4, 3, 8, 12, 15], [-7, 0, 5, 9, 12], [-5, 2, 7, 11, 14]] },
  cues: [cue(2.55, 'pop', 1), cue(3.2, 'whoosh', 0.7), cue(4.6, 'tick', 1.4, 0.4), cue(7.3, 'whoosh', 0.8), cue(7.48, 'tap', 1.6), cue(12.75, 'rise', 1), cue(13.0, 'shimmer', 1), cue(15.2, 'pop', 0.8, 0.4), cue(18.7, 'whoosh', 0.7), cue(21.3, 'chime', 0.9), cue(22.2, 'whoosh', 0.6), cue(23.3, 'pop', 0.8), cue(25.5, 'whoosh', 0.9, 0.6), cue(27.05, 'thud', 1.1), cue(27.1, 'tap', 1.6),
    ...LAPS.map((t, i) => cue(t + 0.12, 'tap', 1.1 + i * 0.1, i % 2 ? 0.3 : -0.3)), cue(31.8, 'rise', 1), cue(33.45, 'whoosh', 1.3), cue(33.5, 'thud', 1), ...[34.75, 35.5, 36.1, 36.95].map((t) => cue(t, 'tick', 1.8)), cue(37.95, 'whoosh', 1.2), ...[40.15, 40.4, 40.65, 40.95, 41.3].map((t, i) => cue(t, 'tap', 0.9, (i - 2) * 0.25)), cue(43.0, 'pop', 1), cue(44.1, 'tick', 1.5, 0.4), cue(46.75, 'whoosh', 1.1), cue(47.98, 'thud', 1.1), cue(48.02, 'chime', 1.2)],
  post(c, t) { F.grain(c, 0.045, Math.round(t * FPS)); F.dither(c, 1.6, Math.round(t * FPS)); },
});
