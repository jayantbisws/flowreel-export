// The new stretch between the mail and the notch, on its own clock (film seconds):
//   chat: "what did i miss?"   the messages lift off the window in layers and fold into one answer
//   budget: "why am i broke?"  the sheet lies down, its numbers stand up as bars
//   flight: "works with 100+ apps."  over the sheet, through a sky of windows, to the eight we met
import * as F from '../../engine/index.js';
import { W, H, PI, TAU, Z, C, rr, grad, path, text, lift, tag, buddy, REST } from './kit.js';
import * as A from './apps.js';
import { SHEET, sheet, CHAT, chat, SAID, said, bubbleBox } from './pile.js';
import { EYE, turned, turnedFrame, sharp, floating, floor, lay } from './depth.js';
import { EXTRA } from './extras.js';
const { ease, tween, lerp, clamp, smooth, hash, noise, type: Ty } = F, CX = W / 2, CY = H / 2, P = A.PAD;
export const N = { cut: 26.15, gap: 10.83, turn: 25.96, flat: 26.78, lift: 27.12, fold: 28.0, answer: 28.24, lie: 28.5, bars: 29.18, over: 30.17, go: 31.5, land: 36.8 };

// ================= the chat =================
const CW = { x: CX, y: 43 * Z + CHAT.h * Z / 2 };
export const carousel = (t) => tween(t, N.turn, N.flat, ease.inOutSoft);
export function chatScene(c, t) {
  if (t < N.turn || t > 29.2) return; const p = carousel(t), up = tween(t, N.lift, N.lift + 0.62, ease.inOutSoft), away = tween(t, N.fold + 0.1, 28.95, ease.inOut), yaw = 1.15 * (1 - p) + (0.56 + 0.07 * (t - 27.7)) * up * (1 - 0.5 * away), x = CW.x + 1500 * (1 - p) - 190 * up, z = -700 * (1 - p) - 260 * up - 5200 * away ** 1.6, y = CW.y + 34 * up;
  const base = sharp('chat open', CHAT.w, CHAT.h, (o, q) => chat(o, q, false)), fade = 1 - smooth(clamp((away - 0.45) / 0.5)), s = Math.sin(yaw), k = Math.cos(yaw); if (fade <= 0) return;
  const put = (v, u, w, ww, hh, yy, a = 1) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; turned(c, v, x + u * k + w * s, y + yy, ww, hh, yaw, z - u * s + w * k); c.restore(); };
  if (Math.abs(yaw) < 0.003 && z > -1) { c.save(); c.translate(x - CHAT.w * Z / 2, y - CHAT.h * Z / 2); c.scale(Z, Z); A.kept(c, 'chat open', CHAT.w, CHAT.h, (o, q) => chat(o, q, false)); for (let i = 0; i < SAID.length; i++) said(c, i); c.restore(); return; }
  put(base, 0, 0, (CHAT.w + 2 * P) * Z, (CHAT.h + 2 * P) * Z, 0, fade);
  SAID.forEach((_, i) => { const b = bubbleBox(c, i), n = SAID.length, h = (90 + 92 * i) * tween(t, N.lift + 0.05 * i, N.lift + 0.5 + 0.05 * i, ease.arriveLong), f = tween(t, N.fold + 0.025 * (n - i), N.fold + 0.3 + 0.02 * (n - i), ease.inOut), u = (b.x + b.w / 2 - CHAT.w / 2) * Z, v = (b.y + b.h / 2 - CHAT.h / 2) * Z;
    const pic = sharp('said ' + i, b.w, b.h, (o) => { o.translate(-b.x, -b.y); said(o, i); }), sh = sharp('said shade ' + i, b.w, b.h, (o) => { o.filter = `blur(${7 * F.renderScale() * Z}px)`; o.fillStyle = 'rgba(0,10,30,0.5)'; rr(o, 27, 4, b.w - 31, 27, 13); o.fill(); o.filter = 'none'; });
    const lu = lerp(u, -40, f), lv = lerp(v, -20, f), g = 1 - 0.55 * f, ww = (b.w + 2 * P) * Z, hh = (b.h + 2 * P) * Z; put(sh, lu, 2, ww, hh, lv + h * 0.05, fade * clamp(h / 90) * 0.5 * (1 - f)); put(pic, lu, h, ww * g, hh * g, lv, (1 - smooth(clamp((f - 0.72) / 0.28)))); });
}
const PILL = { x: CX + 40, y: 470 };
export function answer(c, t) { // many messages, one sentence
  const p = tween(t, N.answer, N.answer + 0.26, ease.arrive), q = tween(t, 28.92, 29.16, ease.leave); if (p <= 0 || q >= 1) return; const s = 'test is tomorrow. bring a pen.', w = Ty.lay(c, s, 24).w + 40, z = lerp(0.5, 1, p) * (1 - 0.5 * q) * 1.5, g = 1 + 0.06 * Math.exp(-Math.max(0, t - N.answer - 0.1) * 12) * Math.sin(clamp((t - N.answer) * 24, 0, 20));
  c.save(); c.globalAlpha *= clamp(p * 2) * (1 - q); c.translate(PILL.x, PILL.y + 60 * q); c.scale(z * 1.5 * g, z * 1.5 * g); c.save(); lift(c, 0.32, 18, 7, z * 1.5); c.fillStyle = C.buddy; rr(c, -w / 2, -23, w, 46, 15); c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, -w / 2 + 1, -22, w - 2, 1.4, 1); c.fill(); Ty.letters(c, s, { x: 0, y: 8.6, size: 24, color: '#ffffff' }); c.restore();
}

// ================= the budget =================
const BARS = [['rent', 640, 640], ['food', 190, 160], ['phone', 18, 18], ['bus pass', 62, 62], ['books', 74, 50], ['printer ink', 41, 15], ['laundry', 24, 20], ['gifts', 49, 40]], TALL = 0.25; // spent, planned
const ground = (t) => { const a = tween(t, N.lie, N.bars + 0.1, ease.arriveLong), g = flown(t), f = tween(t, N.go - 0.1, N.go + 1.5, ease.inOut); return { tilt: lerp(lerp(1.42, 1.02, a), 1.3, f), turn: -0.62 + 0.2 * a + 0.055 * (t - N.bars) * a + 0.1 * f, x: CX - 60, y: lerp(lerp(1420, 590, a), 1480, f), k: Z * 1.04, z: lerp(-900, 0, a) + g * 1.5 }; };
export const sheetScene = (c, t) => { c.save(); budget(c, t); c.restore(); };
function budget(c, t) {
  if (t < N.lie || t > N.go + 1.7) return; const o = ground(t), at = floor(o), near = 1 - smooth(clamp((o.z - 700) / 900)); if (near <= 0.01) return; c.globalAlpha *= near; lay(c, sharp('pile sheet', SHEET.w, SHEET.h, sheet), SHEET.w + 2 * P, SHEET.h + 2 * P, o);
  const quad = (pts, col) => { if (pts.some((q) => q[3] > EYE - 160)) return; c.fillStyle = col; c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill(); c.lineWidth = 0.8; c.strokeStyle = col; c.stroke(); };
  const prism = (x0, x1, y0, y1, h0, h1, top, right, front) => { const p = (x, y, h) => at(x - SHEET.w / 2, y - SHEET.h / 2, h); quad([p(x1, y0, h0), p(x1, y1, h0), p(x1, y1, h1), p(x1, y0, h1)], right); quad([p(x0, y0, h0), p(x0, y1, h0), p(x0, y1, h1), p(x0, y0, h1)], right); quad([p(x0, y1, h0), p(x1, y1, h0), p(x1, y1, h1), p(x0, y1, h1)], front); quad([p(x0, y0, h1), p(x1, y0, h1), p(x1, y1, h1), p(x0, y1, h1)], top); };
  { const g = tween(t, N.bars, N.bars + 0.5, ease.arriveLong) * (1 - tween(t, N.go - 0.05, N.go + 0.6, ease.inOut)); if (g > 0) { c.save(); c.globalAlpha *= 0.12; c.fillStyle = '#0a1c3a'; c.beginPath(); BARS.forEach(([, spent], i) => { const y = 111 + 21 * (i + 1), h = spent * TALL * g, q = [[364, y + 18], [364, y + 3], [364 + h * 0.62, y + 3 - h * 0.1], [364 + h * 0.62, y + 18 - h * 0.1]].map(([u, v]) => at(u - SHEET.w / 2, v - SHEET.h / 2, 0)); if (q.some((e) => e[3] > EYE - 300)) return; q.forEach((e, k) => (k ? c.lineTo(e[0], e[1]) : c.moveTo(e[0], e[1]))); c.closePath(); }); c.fill(); c.restore(); } } // one soft light from the left
  BARS.forEach(([name, spent, plan], i) => { const y = 111 + 21 * (i + 1), t0 = N.bars - 0.04 + 0.045 * i, g = tween(t, t0, t0 + 0.5, ease.arriveLong) * (1 - tween(t, N.go - 0.05 + 0.02 * i, N.go + 0.6 + 0.02 * i, ease.inOut)) * (1 + 0.07 * Math.exp(-Math.max(0, t - t0 - 0.12) * 8) * Math.sin(clamp((t - t0) * 20, 0, 30))), e = tween(t, N.over + 0.03 * i, N.over + 0.3 + 0.03 * i, ease.arriveLong); if (g <= 0) return; const base = Math.min(spent, plan) * TALL * g, more = Math.max(0, spent - plan) * TALL * e * (1 - tween(t, N.go - 0.05, N.go + 0.5, ease.inOut)), Y0 = y + 3, Y1 = y + 18, p = at(330 - SHEET.w / 2, y + 10 - SHEET.h / 2, 0);
    prism(296, 364, Y0, Y1, 0, base, '#8dbcff', '#1f5fd0', '#3380ff'); if (more > 0.2) prism(296, 364, Y0, Y1, base, base + more, '#ffb3a8', '#d3452f', '#ff6a55');
    if ([0, 1, 5].includes(i)) { const q = at(330 - SHEET.w / 2, y + 10 - SHEET.h / 2, base + more), a = tween(t, t0 + 0.2, t0 + 0.45, smooth) * (1 - tween(t, N.go - 0.1, N.go + 0.25, smooth)); if (a > 0 && p[3] < EYE - 300) { const s = `${name} ${spent}`, size = 27; c.save(); c.globalAlpha *= a; c.font = F.font(size, 600); const w = c.measureText(s).width + 26, yy = q[1] - 40; lift(c, 0.22, 10, 3); c.fillStyle = '#ffffff'; rr(c, q[0] - w / 2, yy - 21, w, 42, 11); c.fill(); c.shadowColor = 'transparent'; text(c, s, q[0], yy + 1, size, { w: 600, a: 0.9 }); c.restore(); } } });
}
export const barTop = (t, i, up = 0) => { const [, spent, plan] = BARS[i], e = tween(t, N.over, N.over + 0.3, ease.arriveLong); return floor(ground(t))(330 - SHEET.w / 2, 121 + 21 * (i + 1) - SHEET.h / 2, (Math.min(spent, plan) + Math.max(0, spent - plan) * e) * TALL + up); };

// ================= the flight =================
const LONG = 8600, go = (u) => { u = clamp(u); return u * u * u * (u * (6 * u - 15) + 10); };
export const flown = (t) => LONG * (0.35 * go((t - N.go) / (N.land - N.go)) + 0.65 * tween(t, N.go, N.land, ease.inOutSoft)); // how far the camera has come
const sway = (t) => { const a = smooth(clamp((t - N.go) / 1)) * (1 - smooth(clamp((t - N.land + 1.6) / 1.6))); return { x: 260 * Math.sin((t - N.go) * 1.25) * a, y: 90 * Math.sin((t - N.go) * 1.9 + 0.6) * a }; };
// where the extra apps hang: side, height, how far from the start, size, turn
const HANG = [[-900, -190, 3900, 1.15], [960, 120, 4500, 1.1], [-820, 240, 5300, 1], [760, -330, 5900, 1.1], [-560, -420, 6700, 1], [1080, 330, 7300, 1.1], [-1180, 60, 7900, 1.1], [640, 420, 8600, 1], [-380, 520, 9100, 0.9], [1300, -160, 9600, 1.2]];
const SKY = HANG.map(([x, y, z, s], i) => ({ ...(i < EXTRA.length ? EXTRA[i] : { key: 'letter ' + (i - 7), w: A.LETTER.w, h: A.LETTER.h, draw: (o) => A.letter(o, i - 7, 1, 0, C.buddy) }), x, y, z, s }));
const soft = (d, f) => (d > f ? Math.min(9, 13 * (1 - f / d)) : Math.min(46, 30 * (f / d - 1)));
// the eight: two rows of four. Their places at the end of the flight are fixed, their distances are not the same
export const GRID = (i) => ({ x: A.SW / 2 + ((i % 4) - 1.5) * 213, y: i < 4 ? 136 : 288, s: 0.325, d: EYE + [500, 0, 900, 250, 150, 800, 100, 600][i] });
export function gridAt(t, i) { const g = GRID(i), o = sway(t), d = g.d + LONG - flown(t), X = (g.x * Z - CX) * g.d / EYE, Y = (g.y * Z - CY) * g.d / EYE, f = 1.2 * (t - N.land), calm = tween(t, N.land - 1, N.land, smooth); return { x: CX + (X - o.x) * EYE / d, y: CY + (Y - o.y) * EYE / d + 3 * Math.sin(f + i * 1.7) * calm * (1 - tween(t, N.land + 0.5, N.land + 0.9, smooth)), s: g.s * g.d / d, d }; }
export function flight(c, t, eight) { // eight: what the windows are, drawn by the film
  if (t < N.go || t > N.cut + N.gap) return; const o = sway(t), seen = smooth(clamp((t - N.go) / 0.7)), focus = lerp(5200, EYE, tween(t, N.go, N.land, ease.inOutSoft)), all = [];
  eight.forEach((w, i) => { const g = gridAt(t, i); all.push({ d: g.d, draw: () => floating(c, w, g.x, g.y, g.s, { a: seen, blur: 24 * (1 - seen) + soft(g.d, focus) * (1 - tween(t, N.land - 1.1, N.land - 0.2, smooth)) }) }); });
  SKY.forEach((w) => { const d = w.z - flown(t) + 600; if (d < 260) return; const p = EYE / d; all.push({ d, draw: () => floating(c, w, CX + (w.x - o.x) * p, CY + (w.y - o.y) * p, w.s * p, { a: seen * clamp((d - 260) / 500), blur: 24 * (1 - seen) + soft(d, focus), yaw: clamp(-w.x / 4200, -0.3, 0.3) * clamp((d - 900) / 900) }) }); });
  all.sort((a, b) => b.d - a.d).forEach((x) => x.draw());
}
// the blue friend flies ahead and leaves a line in the air: the line stays where it was drawn, so it comes towards us
const ahead = (t) => { const u = t - N.go, k = smooth(clamp(u / 0.9)) * (1 - smooth(clamp((t - N.land + 1.2) / 1.2))); return { x: CX + 380 * Math.sin(u * 1.75) * k, y: 450 + 170 * Math.sin(u * 2.6 + 0.4) * k }; };
export function ribbon(c, t) {
  if (t < N.go + 0.3 || t > N.land + 0.2) return; const pts = [], D0 = 3000, live = smooth(clamp((t - N.go - 0.3) / 0.5)) * (1 - smooth(clamp((t - N.land + 0.9) / 0.9))); if (live <= 0) return;
  for (let i = 0; i <= 46; i++) { const u = t - i * 0.02; if (u < N.go + 0.25) break; const b = friend(u), d = D0 - (flown(t) - flown(u)) * 0.8; if (d < 420) break; const o = sway(t), q = sway(u); pts.push([CX + (b.x - CX + (q.x - o.x) * 0.4) * D0 / d, CY + (b.y - CY + (q.y - o.y) * 0.4) * D0 / d, 9 * D0 / d, i / 46]); }
  c.save(); c.lineCap = 'round'; for (let i = pts.length - 1; i > 0; i--) { const [x0, y0, w, f] = pts[i], [x1, y1] = pts[i - 1]; path(c, [[x0, y0], [x1, y1]], w, C.buddy, { a: 1 }); if (f > 1) break; } c.restore();
}

// ================= where the friends are =================
export const HOST = { x: 1263, y: 128 };
const glide = (t, start, moves) => { let a = start, v = { ...start, v: 0 }; for (const [t0, t1, to, bow = 0] of moves) { if (t < t0) break; const p = tween(t, t0, t1, ease.inOut), b = typeof to === 'function' ? to(t) : to; v = { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) - bow * Math.sin(PI * p), v: Math.sin(PI * p) }; a = b; } return v; };
const inWin = (x, y) => ({ x: CW.x + (x - CHAT.w / 2) * Z, y: CW.y + (y - CHAT.h / 2) * Z }), onBar = (i, dx, dy, up = 0) => (t) => { const p = barTop(t, i, up); return { x: p[0] + dx, y: p[1] + dy }; };
export function friend(t) { const m = glide(t, HOST, [[26.62, 27.02, inWin(168, 116), 40], [27.06, 27.4, { x: 1330, y: 250 }, 50], [27.42, 27.94, { x: 1440, y: 660 }, -20], [27.95, 28.24, { x: PILL.x - 395, y: PILL.y - 92 }, 80], [28.85, 29.2, onBar(5, 40, -110), 90], [29.3, 29.8, onBar(0, 150, -26), 120], [N.over + 0.5, 30.95, onBar(5, 120, -70), 60], [N.go - 0.08, N.go + 0.75, ahead, 60], [N.land - 0.95, N.land + 0.1, HOST, 20]]), d = F.drift(t, 1, 5, 0.35), b = t > N.go + 0.2 && t < N.land ? 0.9 * Math.cos((t - N.go) * 1.75) * 0.6 : 0; return { x: m.x + d.x * 0.6 * (1 - m.v), y: m.y + d.y * 0.6 * (1 - m.v), z: Z * (1 + 0.3 * m.v) * (1 + 0.35 * smooth(clamp((t - N.go) / 0.8)) * (1 - smooth(clamp((t - N.land + 0.8) / 0.8)))), rot: REST + 0.5 * m.v + b, glow: 0.5 }; }
export const notes = (c, t) => { const p = barTop(t, 5); tag(c, p[0] + 250, p[1] - 128, 2.9, 'rent. and printer ink.', tween(t, 30.72, 30.98, ease.arrive) * (1 - tween(t, N.go - 0.02, N.go + 0.2, ease.leave))); };
export const pointer = (t) => { const d = F.drift(t, 5, 5, 0.3).x; return { x: 1000 + d + 560 * tween(t, 27, 27.6, ease.inOut) * (1 - tween(t, 35.6, 36.5, ease.inOut)), y: 830 - 30 * tween(t, 27, 27.6, ease.inOut) * (1 - tween(t, 35.6, 36.5, ease.inOut)), z: Z }; };
export const SAY = [['what did i miss?', 26.34, 27.75], ['why am i broke?', 28.72, 30.25], ['works with 100+ apps.', 32.5, 35.3, false]];
export const app = (t) => (t < 26.4 ? ['Mail', ['File', 'Edit', 'Message']] : t < 28.8 ? ['Chat', ['File', 'Edit', 'View', 'Window']] : t < 32 ? ['Budget', ['File', 'Edit', 'Insert', 'Data']] : ['Desktop', ['File', 'Edit', 'View', 'Go', 'Help']]);
export const CUES = [{ t: 26.3, type: 'whoosh', gain: 0.3, pan: 0.2 }, ...SAID.map((_, i) => ({ t: N.lift + 0.12 + i * 0.05, type: 'tick', gain: 1.2, pan: 0.2 })), { t: N.fold + 0.12, type: 'whoosh', gain: 0.22 }, { t: N.answer + 0.05, type: 'pop', gain: 0.55 }, { t: 28.75, type: 'whoosh', gain: 0.3 }, { t: N.bars, type: 'thud', gain: 0.4 }, ...BARS.map((_, i) => ({ t: N.bars + 0.05 + i * 0.045, type: 'tap', gain: 0.34, pan: -0.3 + 0.08 * i })), { t: N.over + 0.05, type: 'pop', gain: 0.45 }, { t: 30.8, type: 'pop', gain: 0.45, pan: 0.2 }, { t: N.go + 0.5, type: 'whoosh', gain: 0.5 }, ...[33.0, 33.7, 34.3, 34.9].map((t, i) => ({ t, type: 'whoosh', gain: 0.26, pan: i % 2 ? 0.6 : -0.6 })), { t: N.land - 0.1, type: 'chime', gain: 0.22 }];
export const PEAKS = [{ from: N.turn, to: N.flat, samples: 26 }, { from: N.lift, to: 28.5, samples: 10 }, { from: 28.5, to: 29.6, samples: 16 }, { from: N.go, to: N.land, samples: 12 }];
