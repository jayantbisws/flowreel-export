// Claude Duet film: the interface pieces, drawn at true phone proportions inside a 1080 x 1920 frame.
// A notification 880 wide carries 36 px type, as a real phone does at that width. Nothing is scaled up for the film.
import * as F from '../../engine/index.js';
import { LOGO } from './logo.js';
import { LOOP, LOOP_WIDTH } from './loopline.js';

const { lerp, clamp, smooth, invLerp, rgba, mixColor } = F;
const TAU = Math.PI * 2;

// ---------- palette, read from claude.com ----------
export const C = {
  clay: '#d97757', clayDark: '#c46849', peach: '#ebc9b7', heather: '#cbcadb', cactus: '#bcd1ca', sky: '#6a9bcc', plum: '#827dbd', mineral: '#629987',
  ink: '#141413', ink2: '#3d3d3a', grey: '#87867f', grey2: '#b0aea5', line: '#e8e6dc',
  paper: '#faf9f5', paper2: '#f5f4ed', paper3: '#f0eee6', night: '#0d0c0b', night2: '#1a1918',
  bubble: '#ecebe6', chip: '#e6e4dd', link: '#2b5aa6', hand: '#f6dfae', handInk: '#8a5a12', spin: '#dbe6f4', spinInk: '#2c6fc0',
  alert: '#e0524a', on: '#2c84db',
};
export const SERIF = 'Serif', SANS = 'Sans';
export const FONTS = [
  { family: SERIF, weight: 400, path: '../../fonts/newsreader-400.woff2' },
  { family: SERIF, weight: 500, path: '../../fonts/newsreader-500.woff2' },
  { family: SANS, weight: 400, path: '../../fonts/instrument-sans-400.woff2' },
  { family: SANS, weight: 500, path: '../../fonts/instrument-sans-500.woff2' },
  { family: SANS, weight: 600, path: '../../fonts/instrument-sans-600.woff2' },
];

// ---------- text ----------
// Sans text with letter spacing (em). Canvas letterSpacing is not everywhere, so letters are placed one by one when tracked.
export function text(ctx, s, x, y, { size = 34, weight = 400, color = C.ink, alpha = 1, align = 'left', family = SANS, track = 0, baseline = 'middle', maxWidth = 0 } = {}) {
  if (alpha <= 0.003 || !s) return 0;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = F.font(size, weight, family); ctx.textBaseline = baseline; ctx.fillStyle = rgba(color);
  if (maxWidth) { // one line, cut with an ellipsis, like a real list row
    let t = s; while (t.length > 3 && ctx.measureText(t).width > maxWidth) t = t.slice(0, -2).trimEnd() + '…';
    s = t;
  }
  let w;
  if (!track) { ctx.textAlign = align; ctx.fillText(s, x, y); w = ctx.measureText(s).width; }
  else {
    const chars = [...s], ws = chars.map((ch) => ctx.measureText(ch).width), gap = track * size;
    w = ws.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
    let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    ctx.textAlign = 'left';
    chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ws[i] + gap; });
  }
  ctx.restore();
  return w;
}
export const measure = (ctx, s, { size = 34, weight = 400, family = SANS, track = 0 } = {}) => {
  ctx.save(); ctx.font = F.font(size, weight, family);
  const w = ctx.measureText(s).width + track * size * Math.max(0, [...s].length - 1);
  ctx.restore(); return w;
};

// A sentence that arrives word by word, each word fading from pale to full (the spoken-line move).
// progress 0..1 over the sentence. Serif, sentence case, on the margin.
export function line(ctx, s, x, y, { size = 92, weight = 400, color = C.paper, pale = null, progress = 1, alpha = 1, family = SERIF, track = -0.02, align = 'left', lift = 0.12 } = {}) {
  if (alpha <= 0.003 || progress <= 0) return;
  const words = s.split(' '), n = words.length, sp = measure(ctx, ' ', { size, family });
  const ws = words.map((w) => measure(ctx, w, { size, weight, family, track }));
  const total = ws.reduce((a, b) => a + b, 0) + sp * (n - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const spy = F.type && F.type.spy;
  if (spy && spy.on) { // let the type check see the titles (the words in the app windows are screens, not titles)
    const m = ctx.getTransform();
    spy.rows.push({ s, size: size * Math.hypot(m.a, m.b), x0: m.a * cx + m.e, x1: m.a * (cx + total) + m.e, y: m.d * y + m.f, upright: Math.abs(m.b) < 1e-3, alpha: ctx.globalAlpha * alpha * (progress >= 1 ? 1 : 0), color });
  }
  words.forEach((w, i) => {
    const k = clamp(progress * (n + 1.2) - i, 0, 1.2) / 1.2; // each word settles over about one word-slot
    if (k > 0) {
      const col = pale ? mixColor(pale, color, smooth(clamp(k * 1.4))) : color;
      text(ctx, w, cx, y + (1 - F.ease.arrive(k)) * size * lift, { size, weight, family, track, color: col, alpha: alpha * clamp(k * 3), baseline: 'alphabetic' });
    }
    cx += ws[i] + sp;
  });
}

// ---------- the two lines ----------
// A hand-drawn stroke: round caps, the same weight as the Duet mark's line at the given scale.
export function stroke(ctx, pts, { width = 7, color = C.paper, alpha = 1, from = 0, to = 1, glow = 0, glowColor = null } = {}) {
  if (alpha <= 0.003 || to <= from) return null;
  if (glow > 0) F.drawOn(ctx, pts, to, { from, width: width * 4, color: glowColor || color, alpha: alpha * 0.08 * glow });
  return F.drawOn(ctx, pts, to, { from, width, color, alpha });
}
// Points of a line that runs across the frame and wobbles: calm = a slow wave, mess = a frantic scribble.
export function wave(t, { x0 = -60, x1 = 1140, y = 960, amp = 14, freq = 1.4, speed = 1, mess = 0, seed = 0, n = 140 } = {}) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(x0, x1, u);
    let dy = Math.sin(u * TAU * freq - t * speed * TAU * 0.5 + seed) * amp;
    if (mess > 0) {
      dy += mess * (F.noise(u * 9 + t * 3.1, seed + 1) * 140 + F.noise(u * 31 - t * 6, seed + 2) * 46);
      const jx = mess * F.noise(u * 17 + t * 4, seed + 3) * 40;
      pts.push([x + jx, y + dy]);
    } else pts.push([x, y + dy]);
  }
  return pts;
}

// ---------- the mark ----------
// The real logo, in its own units (icon box 162 x 162). x, y: centre of the icon; size: icon height.
export function mark(ctx, x, y, size, { tile = 1, blob = 1, loop = 1, alpha = 1, loopColor = C.ink, tileColor = '#fafaf8', blobColor = C.clay } = {}) {
  if (alpha <= 0.003) return;
  const k = size / 162;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x - 81 * k, y - 81 * k); ctx.scale(k, k);
  if (tile > 0.003) { ctx.save(); ctx.globalAlpha *= tile; ctx.shadowColor = 'rgba(20,20,19,0.16)'; ctx.shadowBlur = 40 * k * F.renderScale(); ctx.shadowOffsetY = 14 * k * F.renderScale(); ctx.fillStyle = rgba(tileColor); ctx.fill(path(LOGO.tile)); ctx.restore(); }
  if (blob > 0.003) { ctx.save(); ctx.globalAlpha *= blob; ctx.fillStyle = rgba(blobColor); ctx.fill(path(LOGO.blob)); ctx.restore(); }
  if (loop > 0.003) { ctx.save(); ctx.globalAlpha *= loop; ctx.fillStyle = rgba(loopColor); ctx.fill(path(LOGO.loop), 'evenodd'); ctx.restore(); }
  ctx.restore();
}
// The mark's line as a stroke that can draw on (progress 0..1), in frame units: x, y centre of the icon box, size its height.
export function loopStroke(ctx, x, y, size, { progress = 1, from = 0, color = C.ink, alpha = 1, width = 1 } = {}) {
  const k = size / 162, pts = LOOP.map(([u, v]) => [x + (u - 81) * k, y + (v - 81) * k]);
  return stroke(ctx, pts, { to: progress, from, color, alpha, width: LOOP_WIDTH * k * width });
}
export const loopPoints = (x, y, size) => { const k = size / 162; return LOOP.map(([u, v]) => [x + (u - 81) * k, y + (v - 81) * k]); };
// The wordmark "Claude Duet". h: its height from the top of the "l" to the baseline. Left edge at x, centred on y.
// Measured in the logo file: the word spans x 213.8 to 865.8 and y 36 to 122.5.
export function wordmark(ctx, x, y, h, { color = C.ink, alpha = 1, reveal = 1 } = {}) {
  if (alpha <= 0.003 || reveal <= 0) return;
  const k = h / 86.5;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x - 213.8 * k, y - 79.25 * k); ctx.scale(k, k);
  if (reveal < 1) { ctx.beginPath(); ctx.rect(205, 0, 670 * reveal, 162); ctx.clip(); }
  ctx.fillStyle = rgba(color); ctx.fill(path(LOGO.word));
  ctx.restore();
}
export const WORD_W = 652 / 86.5; // wordmark width per unit of height
// In the logo, the icon (162 high) and the word (86.5 high) are 52 units apart.
export const LOCKUP = { gap: 52.3 / 162, word: 86.5 / 162 };
const cache = new Map();
const path = (d) => { let p = cache.get(d); if (!p) { p = new Path2D(d); cache.set(d, p); } return p; };

// ---------- the old rhythm: notifications, toggles, badges, blocks (dark mode) ----------
const APPS = {
  mail: { color: '#c4677f', icon: 'mail' }, calendar: { color: '#6a4c9c', icon: 'calendar' }, chat: { color: '#3f7f6e', icon: 'chat' },
  doc: { color: '#4a6fa5', icon: 'doc' }, bell: { color: '#b0603e', icon: 'bell' }, card: { color: '#5e5d59', icon: 'card' },
};
// A notification as a phone shows it in dark mode. x, y: centre. w: 880 is a phone's width at this frame size.
export function notif(ctx, { x, y, w = 880, app = 'mail', title = '', body = '', time = 'now', alpha = 1, rot = 0, s = 1, count = 0, light = 0 }) {
  if (alpha <= 0.003) return;
  const h = 168, A = APPS[app] || APPS.mail;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  F.card(ctx, { x: 0, y: 0, w, h, r: 44, fill: mixColor('#252422', A.color, 0.06 + 0.1 * light), edge: 0.16 + 0.1 * light, lift: 0.06, alpha, see: 0 });
  ctx.globalAlpha *= alpha;
  const L = -w / 2 + 32;
  F.rr(ctx, L, -36, 72, 72, 18); ctx.fillStyle = rgba(A.color); ctx.fill();
  F.icon(ctx, A.icon, L + 36, 0, 40, { color: '#ffffff', width: 2.1 });
  text(ctx, title, L + 100, -22, { size: 34, weight: 600, color: '#f5f4ed', maxWidth: w - 300 });
  text(ctx, time, w / 2 - 34, -22, { size: 28, color: '#8f8d86', align: 'right' });
  text(ctx, body, L + 100, 24, { size: 32, color: '#c9c7be', maxWidth: w - 170 });
  if (count) badge(ctx, L + 68, -34, count, { size: 40 });
  ctx.restore();
}
export function badge(ctx, x, y, n, { size = 44, alpha = 1 } = {}) {
  if (alpha <= 0.003) return;
  const s = String(n), w = Math.max(size, measure(ctx, s, { size: size * 0.62, weight: 600 }) + size * 0.55);
  F.pill(ctx, { x, y, w, h: size, fill: C.alert, alpha });
  text(ctx, s, x, y + 1, { size: size * 0.62, weight: 600, color: '#ffffff', align: 'center', alpha });
}
// A switch. on 0..1 slides the knob and fills the track.
export function toggle(ctx, x, y, on, { s = 1, alpha = 1, onColor = C.on, offColor = '#3a3936', rot = 0 } = {}) {
  if (alpha <= 0.003) return;
  const w = 110 * s, h = 66 * s, p = smooth(clamp(on));
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  F.pill(ctx, { x: 0, y: 0, w, h, fill: mixColor(offColor, onColor, p), alpha });
  ctx.save(); ctx.globalAlpha *= alpha; ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 8 * s * F.renderScale(); ctx.shadowOffsetY = 3 * s * F.renderScale();
  ctx.beginPath(); ctx.arc(lerp(-w / 2 + h / 2, w / 2 - h / 2, p), 0, h / 2 - 5 * s, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  ctx.restore();
}
// A calendar event block, the kind that overlaps two others.
export function block(ctx, { x, y, w = 420, h = 150, color = C.plum, title = '', when = '', alpha = 1, rot = 0 }) {
  if (alpha <= 0.003) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30 * F.renderScale(); ctx.shadowOffsetY = 12 * F.renderScale();
  F.rr(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = rgba(mixColor('#1d1c1a', color, 0.45)); ctx.fill();
  ctx.shadowColor = 'transparent';
  F.rr(ctx, -w / 2, -h / 2, 10, h, 5); ctx.fillStyle = rgba(color); ctx.fill();
  text(ctx, title, -w / 2 + 34, -h / 2 + 44, { size: 32, weight: 600, color: '#f5f4ed', maxWidth: w - 60 });
  text(ctx, when, -w / 2 + 34, -h / 2 + 88, { size: 28, color: '#d8d6ce', maxWidth: w - 60 });
  ctx.restore();
}

// ---------- the new rhythm: Duet's own interface (light) ----------
// Status square beside a task: hand = needs input, spin = working, done = ready.
export function status(ctx, x, y, kind, { s = 1, alpha = 1, t = 0 } = {}) {
  if (alpha <= 0.003) return;
  const z = 44 * s;
  ctx.save(); ctx.globalAlpha *= alpha;
  const bg = kind === 'hand' ? C.hand : kind === 'spin' ? C.spin : C.chip;
  F.rr(ctx, x - z / 2, y - z / 2, z, z, 11 * s); ctx.fillStyle = rgba(bg); ctx.fill();
  if (kind === 'hand') F.icon(ctx, 'M8 13V6.5a1.3 1.3 0 0 1 2.6 0V11 M10.6 10V5a1.3 1.3 0 0 1 2.6 0v5 M13.2 10V5.8a1.3 1.3 0 0 1 2.6 0V11 M15.8 11V8a1.3 1.3 0 0 1 2.6 0v5.5a6 6 0 0 1-6 6h-.6a6 6 0 0 1-5-2.8L5 14a1.3 1.3 0 0 1 2.2-1.4L8 13.6', x, y, z * 0.62, { color: C.handInk, width: 1.9 });
  else if (kind === 'spin') { ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round'; ctx.strokeStyle = C.spinInk; ctx.beginPath(); ctx.arc(x, y, z * 0.22, t * 5, t * 5 + TAU * 0.72); ctx.stroke(); }
  else F.icon(ctx, 'check', x, y, z * 0.56, { color: '#6b6a64', width: 2.4 });
  ctx.restore();
}
// One row of the Tasks tab: a white card with status, title, the line under it and a time.
export function task(ctx, { x, y, w = 880, title, sub, kind = 'hand', time = 'now', alpha = 1, s = 1, t = 0, accent = 0, start = false }) {
  if (alpha <= 0.003) return;
  const h = 150;
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  ctx.shadowColor = 'rgba(40,30,20,0.10)'; ctx.shadowBlur = 36 * F.renderScale(); ctx.shadowOffsetY = 12 * F.renderScale();
  F.rr(ctx, -w / 2, -h / 2, w, h, 32); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.shadowColor = 'transparent';
  if (accent > 0) { ctx.lineWidth = 3; ctx.strokeStyle = rgba(C.clay, accent); F.rr(ctx, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, 31); ctx.stroke(); }
  const L = -w / 2 + 36;
  status(ctx, L + 22, -20, kind, { t });
  text(ctx, title, L + 70, -20, { size: 34, weight: 500, color: C.ink, maxWidth: w - 250 });
  text(ctx, sub, L + 70, 26, { size: 29, color: C.grey, maxWidth: w - (start ? 260 : 150) });
  if (start) { F.pill(ctx, { x: w / 2 - 98, y: 4, w: 128, h: 60, fill: C.ink }); text(ctx, 'Start', w / 2 - 98, 5, { size: 28, weight: 500, color: C.paper, align: 'center' }); }
  else text(ctx, time, w / 2 - 34, -20, { size: 28, color: C.grey2, align: 'right' });
  ctx.restore();
}
// A grey message bubble from Duet. lines: the text broken by hand, so it reads like the app. x: left edge, y: top.
export function said(ctx, lines, x, y, { w = 860, size = 38, alpha = 1, reveal = 1, fill = C.bubble } = {}) {
  if (alpha <= 0.003) return 0;
  const lh = size * 1.36, h = lines.length * lh + 64;
  ctx.save(); ctx.globalAlpha *= alpha;
  F.rr(ctx, x, y, w, h, 40); ctx.fillStyle = rgba(fill); ctx.fill();
  const n = lines.length;
  lines.forEach((l, i) => text(ctx, l, x + 40, y + 32 + lh * (i + 0.5), { size, color: C.ink, alpha: clamp(reveal * (n + 1) - i) }));
  ctx.restore();
  return h;
}
// The app's header: menu, Claude's dot in its circle, the person's initials.
export function header(ctx, cx, y, { alpha = 1, dot = 1, wave = 0, t = 0 } = {}) {
  if (alpha <= 0.003) return;
  const circle = (x, r) => { ctx.save(); ctx.shadowColor = 'rgba(40,30,20,0.10)'; ctx.shadowBlur = 24 * F.renderScale(); ctx.shadowOffsetY = 6 * F.renderScale(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = '#fbfbf9'; ctx.fill(); ctx.restore(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(20,20,19,0.08)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); };
  ctx.save(); ctx.globalAlpha *= alpha;
  circle(cx - 380, 52); circle(cx, 84); circle(cx + 380, 52);
  [-12, 0, 12].forEach((o, i) => { ctx.fillStyle = C.ink; ctx.fillRect(cx - 380 - 20, y + o - 1.5, i === 2 ? 22 : i === 1 ? 34 : 40, 3); });
  ctx.beginPath(); ctx.arc(cx, y, 34 * dot, 0, TAU); ctx.fillStyle = C.clay; ctx.fill();
  text(ctx, 'MR', cx + 380, y + 1, { size: 32, weight: 600, align: 'center' });
  ctx.restore();
}
// Button in the site's style: ink pill, paper label.
export function button(ctx, label, x, y, { alpha = 1, grow = 1, dark = true } = {}) {
  if (alpha <= 0.003) return;
  const w = measure(ctx, label, { size: 38, weight: 500 }) + 104;
  F.pill(ctx, { x, y, w: lerp(w * 0.6, w, grow), h: 108, fill: dark ? C.ink : C.paper, alpha });
  text(ctx, label, x, y + 1, { size: 38, weight: 500, color: dark ? C.paper : C.ink, align: 'center', alpha: alpha * smooth(invLerp(0.4, 1, grow)) });
}
