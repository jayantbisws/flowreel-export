// The imagined Rosaville app: four tall screens, far apart, so the camera only ever sees one.
// Each screen says one thing. Card style, colours and wording come from rosaville.ai.
import * as F from '../../engine/index.js';

const { ease, tween, lerp, clamp, smooth, invLerp } = F;
export const C = { paper: '#fffafb', ink: '#14081e', magenta: '#961e68', mid: '#b8327f', pink: '#d668a8', soft: '#f6e7ef', rose: '#e6c3d6', muted: '#6e6875', line: 'rgba(20,8,30,0.08)', linen: '#f3f0ec' };
const B = 60 / 138; // one beat of the music
export const mix = (a, b, p) => F.rgba(F.mixColor(a, b, clamp(p))); // a colour the canvas accepts directly
// quick, with a small overshoot: for things that land on a beat
export const spring = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.2 * p) * Math.cos(8.4 * p) * (1 - p));
export const pop = (t, t0, d = 0.5) => spring(invLerp(t0, t0 + d, t));
const text = (c, s, x, y, size, o = {}) => F.label(c, s, x, y, { size, weight: 500, align: 'left', color: C.ink, ...o });

// the site's card: white, a hairline, a wide soft ink shadow
export function sheet(c, x, y, w, h, { r = 34, alpha = 1, shadow = 1, fill = '#ffffff', line = C.line } = {}) {
  if (alpha <= 0.003) return;
  c.save();
  c.globalAlpha *= alpha;
  if (shadow > 0) { const S = F.renderScale(); c.shadowColor = `rgba(20,8,30,${0.2 * shadow})`; c.shadowBlur = 80 * S; c.shadowOffsetY = 34 * S; }
  F.rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill();
  c.shadowColor = 'transparent';
  if (line) { c.lineWidth = 2; c.strokeStyle = line; c.stroke(); }
  c.restore();
}
// scale something around its own centre while it lands
export function around(c, x, y, s, fn, rot = 0) { if (s <= 0.01) return; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); c.translate(-x, -y); fn(); c.restore(); }
export function button(c, s, x, y, w, h, { press = 0, size = 34, r = 24 } = {}) {
  around(c, x, y, 1 - 0.06 * press, () => {
    F.rr(c, x - w / 2, y - h / 2, w, h, r); c.fillStyle = mix(C.ink, C.magenta, press); c.fill();
    const tw = F.measure(c, s, { size, weight: 600 }), k = size / 34, ax = x - 18 * k + tw / 2 + 24 * k;
    F.label(c, s, x - 18 * k, y + 1, { size, weight: 600 });
    c.lineWidth = 3.4 * k; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#ffffff';
    c.beginPath(); c.moveTo(ax, y); c.lineTo(ax + 22 * k, y); c.moveTo(ax + 13 * k, y - 9 * k); c.lineTo(ax + 22 * k, y); c.lineTo(ax + 13 * k, y + 9 * k); c.stroke();
  });
}
export function cursor(c, x, y, { s = 1, press = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  if (press > 0 && press < 1) { c.save(); c.globalAlpha *= (1 - press) * alpha; c.lineWidth = 5; c.strokeStyle = C.magenta; c.beginPath(); c.arc(x, y, 20 + 70 * ease.arrive(press), 0, 7); c.stroke(); c.restore(); }
  const k = s * (1 - 0.14 * Math.sin(Math.PI * clamp(press * 1.6))), S = F.renderScale();
  c.save();
  c.globalAlpha *= alpha; c.translate(x, y); c.scale(k, k);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 62); c.lineTo(15, 48); c.lineTo(26, 73); c.lineTo(38, 68); c.lineTo(27, 43); c.lineTo(47, 42); c.closePath();
  c.shadowColor = 'rgba(20,8,30,0.35)'; c.shadowBlur = 18 * S; c.shadowOffsetY = 8 * S;
  c.fillStyle = C.ink; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#ffffff'; c.stroke();
  c.restore();
}
const big = (c, s, x, y, k, { size = 56, fill = '#ffffff', color = C.ink } = {}) => around(c, x, y, k, () => { const w = F.measure(c, s, { size, weight: 700 }) + size * 1.15; F.pill(c, { x, y, w, h: size * 1.7, fill }); F.label(c, s, x, y + 2, { size, weight: 700, color }); });

// ---------- the four screens: centre positions in the world ----------
export const SW = 940, SH = 1290;
export const LIB = { x: 0, y: 0 }, INS = { x: 1900, y: 0 }, COH = { x: 1900, y: 2300 }, IDEA = { x: 0, y: 2300 };
const TABS = ['image', 'chart', 'user', 'spark'];
function frame(c, p, title, tab, mark) { // the window: mark and title on top, four tabs below
  const L = p.x - SW / 2, T = p.y - SH / 2;
  sheet(c, L, T, SW, SH, { r: 64, shadow: 1.5 });
  c.drawImage(mark, L + 48, T + 46, 58, 56); text(c, title, L + 128, T + 76, 42, { weight: 600 });
  const w = F.measure(c, 'Example', { size: 28, weight: 500 }) + 44; F.pill(c, { x: L + SW - 48 - w / 2, y: T + 75, w, h: 52, fill: C.linen }); F.label(c, 'Example', L + SW - 48 - w / 2, T + 76, { size: 28, weight: 500, color: C.muted });
  TABS.forEach((ic, i) => { const x = p.x + (i - 1.5) * 200, y = T + SH - 74, on = i === tab; if (on) F.pill(c, { x, y, w: 132, h: 80, fill: C.ink }); F.icon(c, ic, x, y, 46, { color: on ? '#ffffff' : '#a59fae', width: 2.1 }); });
}

// Post library: four posts. [post, label, score]
export const POSTS = [['month', 'Format', '0.9×'], ['question', 'Hook', '2.1×'], ['sleep', 'Topic', '1.4×'], ['lock', 'Style', '0.7×']];
export const BEST = 1;
export const tile = (i) => ({ x: LIB.x + (i % 2 ? 1 : -1) * 213, y: LIB.y - SH / 2 + 132 + 252 + Math.floor(i / 2) * 510, w: 390, h: 487 });
function library(c, t, T, mark) {
  frame(c, LIB, 'Post library', 0, mark);
  POSTS.forEach(([pic, lab, score], i) => {
    if (i === BEST && t >= T.lift) return; // the winner has left the screen
    const p = tile(i), k = pop(t, T.app + 0.14 + i * B / 2, 0.6), on = T.lib + i * B / 2, num = T.score + i * B / 4, best = i === BEST, lose = best ? 0 : tween(t, T.lift - 0.3, T.lift, smooth);
    const hit = Math.sin(Math.PI * clamp((t - on) / 0.3)) + (best ? Math.sin(Math.PI * clamp((t - num) / 0.34)) : 0);
    around(c, p.x, p.y, (0.3 + 0.7 * k) * (1 + 0.06 * hit), () => {
      F.photo(c, pic, { ...p, r: 34, alpha: clamp(k * 2), shadow: 0, edge: 0, dim: 0.55 * lose, dimColor: '#ffffff' });
      big(c, lab, p.x, p.y + p.h / 2 - 66, pop(t, on, 0.4) * (1 - tween(t, num - 0.08, num + 0.04)), { size: 42, fill: C.magenta, color: '#ffffff' });
      big(c, score, p.x, p.y + p.h / 2 - 78, pop(t, num, 0.45), { size: 62, fill: best ? C.magenta : C.ink, color: '#ffffff' });
    }, (1 - k) * (i % 2 ? 0.3 : -0.3));
  });
}

// Insights: one number, two columns
function insights(c, t, T, mark) {
  const t0 = T.ins, L = INS.x - SW / 2 + 64, top = INS.y - SH / 2, base = INS.y + SH / 2 - 250;
  frame(c, INS, 'Insights', 1, mark);
  const n = tween(t, t0 + B, t0 + B * 3, ease.arrive), s = 1 + 0.12 * Math.sin(Math.PI * clamp((t - t0 - B * 3 + 0.1) / 0.3));
  around(c, L + 250, top + 300, s, () => text(c, `${lerp(1, 1.6, n).toFixed(1)}×`, L - 8, top + 300, 250, { weight: 700, color: C.magenta }));
  text(c, 'your typical post', L, top + 466, 62, { weight: 600, alpha: tween(t, t0 + B, t0 + B * 1.8) });
  [['Typical', 1, C.rose, C.ink], ['Question hook', 1.6, C.magenta, C.magenta]].forEach(([name, v, col, ink], i) => {
    const w = 380, x = L + w / 2 + i * (w + 52), g = pop(t, t0 + 0.25 + i * B, 0.75) * (i ? lerp(1 / 1.6, 1, tween(t, t0 + B * 1.2, t0 + B * 3, ease.arrive)) : 1), h = Math.max(20, 236 * v * g * (1 + 0.012 * Math.sin(t * 5 + i)));
    F.rr(c, x - w / 2, base - h, w, h, 34); c.fillStyle = col; c.fill();
    text(c, name, x, base + 46, 40, { weight: 600, align: 'center', color: ink });
  });
  text(c, '14 posts, confidence: medium', INS.x, base + 106, 32, { weight: 400, align: 'center', color: C.muted });
}

// Cohort: three accounts race, then the table puts itself in order
const ROWS = [['Your account', 12.4, 0, 1], ['Cohort account A', 18.9, 1, 0], ['Cohort account B', 9.7, 2, 2]];
function cohort(c, t, T, mark) {
  const t0 = T.coh, L = COH.x - SW / 2, top = COH.y - SH / 2;
  frame(c, COH, 'Cohort', 2, mark);
  const swap = tween(t, t0 + B * 3, t0 + B * 3.9, ease.inOut), run = tween(t, t0 + 0.15, t0 + B * 3, ease.arrive);
  [2, 1, 0].forEach((i) => {
    const [name, v, from, to] = ROWS[i], me = i === 0, y = top + 318 + lerp(from, to, swap) * 296, lift = me ? Math.sin(Math.PI * swap) : 0, off = (1 - pop(t, t0 + i * B / 2 - 0.1, 0.6)) * 400;
    around(c, COH.x, y, 1 + 0.05 * lift, () => {
      c.save(); c.translate(off, 0);
      sheet(c, L + 44, y - 130, SW - 88, 260, { r: 44, shadow: lift * 1.4, fill: me ? C.soft : '#fbf8fa', line: null });
      text(c, name, L + 92, y - 48, 44, { weight: 600, color: me ? C.magenta : C.ink });
      text(c, `${(v * run).toFixed(1)}k`, L + SW - 92, y - 46, 80, { weight: 700, color: me ? C.magenta : C.ink, align: 'right' });
      F.rr(c, L + 92, y + 36, Math.max(40, (SW - 184) * (v / 18.9) * run), 40, 20); c.fillStyle = me ? C.magenta : C.rose; c.fill();
      c.restore();
    });
  });
  text(c, 'Median views, 30 days', COH.x, top + SH - 176, 32, { weight: 400, color: C.muted, align: 'center' });
}

// Idea: the recommendation, the post it could become, one button
export const OPEN = { x: IDEA.x, y: IDEA.y + SH / 2 - 216 };
export const PREVIEW = { x: IDEA.x, y: IDEA.y + 66, w: 416, h: 520 };
function idea(c, t, T, mark) {
  const t0 = T.idea, L = IDEA.x - SW / 2 + 56, top = IDEA.y - SH / 2;
  frame(c, IDEA, 'What to film next', 3, mark);
  ['Film a 20-second how-to', 'with a question hook'].forEach((s, i) => {
    const p = tween(t, t0 + i * B / 2 + 0.1, t0 + i * B / 2 + 0.6, ease.arriveLong), y = top + 218 + i * 84;
    c.save(); c.beginPath(); c.rect(L - 10, y - 46, SW, 92); c.clip(); text(c, s, L, y + (1 - p) * 92, 68, { weight: 600 }); c.restore();
  });
  button(c, 'Open brief', OPEN.x, OPEN.y, SW - 112, 124, { press: Math.sin(Math.PI * clamp((t - T.brief + 0.1) / 0.3)), size: 46, r: 32 });
  const k = pop(t, t0 + B * 1.5, 0.75);
  if (k > 0 && t < T.brief) around(c, PREVIEW.x, PREVIEW.y, k, () => F.photo(c, 'thousand', { ...PREVIEW, r: 36, shadow: 0.4, edge: 0 }), 0.5 * (1 - k) + previewTurn(t));
}
export const previewTurn = (t) => -0.045 + 0.03 * Math.sin(t * 2.4);

export function app(c, t, T, mark, near) {
  [[LIB, library], [INS, insights], [COH, cohort], [IDEA, idea]].forEach(([p, draw]) => { if (Math.hypot(p.x - near.x, p.y - near.y) * near.z < 2400) draw(c, t, T, mark); });
}
