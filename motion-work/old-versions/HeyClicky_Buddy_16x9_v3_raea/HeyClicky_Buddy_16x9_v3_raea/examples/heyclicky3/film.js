// HeyClicky, version 3: nine apps land on one lecture, a friend wakes up, runs through nine real windows, flies, and ends in the notch. 1920x1080, 60 fps.
// Two clocks: the old one (T) stops at 26.15 while the new stretch plays (fresh.js), then goes on 10.83 s later, with the same music under it.
// What you say stands below in big words; the buddy does it above, in a real window. Every change sits on the music.
import * as F from '../../engine/index.js';
import { W, H, PI, TAU, Z, C, rr, grad, radial, path, ring, lift, text, mixPt, hermite, words, page, land, smoothRidge, arrow, REST, buddy, tag, WIN, SL, slide, BACK, controls, lectureWindow } from './kit.js';
import * as A from './apps.js';
import { WINDOWS, show, CHAT, chat } from './pile.js';
import { hills, turnedFrame, floating } from './depth.js';
import * as X from './fresh.js';
const { N } = X, late = (t) => (t >= N.cut ? t + N.gap : t);
const { ease, tween, lerp, clamp, smooth, invLerp, hash, noise, type: Ty } = F;
const BIG = 400, TALK = 176, CAP = 100, { SW } = A, SH = H / Z;

// ---------- key times, all on the music ----------
const T = { click: 0.68, jam: 2.1, drop: 2.46, peek: 3.86, burst: 4.89, hey: 5.04, close: 5.5, fly: 6.1, seat: 6.72, lap: 6.74, lapEnd: 7.36, pen: 7.45, edge: 8.5, ride: 8.36, rideEnd: 9.56, lane: 9.72,
  play: 10.47, beatOut: 12.74, cal: 12.62, calOut: 14.94, mess: 15.06, tidy: 15.86, open: 17.5, circle: 18.2, whip: 19.12, web: 19.96, twist: 20.36, squeeze: 21.5, caret: 21.98, note: 22.02, mail: 24.16, letters: 24.62, all: 26.2, pour: 26.76, shell: 27.8, cards: [28.62, 28.8, 29.01], doit: 29.53, stamp: 30.09, shutShell: 30.62, push: 30.86, black: 31.56, shut: 32.04, eyes: 33.22, end: 34.95 };
const HITS = [T.click, 1.12, 1.42, 1.6, 1.74, 1.85, 1.94, 2.02, 2.09], PADS = [T.play, 10.88, 11.45, 11.98], BAR = 2.27, DAYS = [13.46, 13.76, 14.06, 14.32];

// ---------- the camera ----------
const camX = (t) => W * (tween(t, T.ride, T.rideEnd, ease.inOutSoft) + tween(t, T.whip, T.web, ease.inOutSoft)); // the screen slides sideways to its next space
const px = (x) => x * Z, WY = 43, left = (w) => (SW - w) / 2; // where a window stands, in points
const CIR = { x: px(left(WIN.w) + SL.cx), y: px(WY + WIN.bar + SL.cy), r: px(SL.R) }, X0 = px(left(WIN.w) + SL.x0), X1 = px(left(WIN.w) + SL.x1), LEN = X1 - X0;
const padAt = (k) => { const p = A.pad(0, k * 4); return { x: px(left(A.BEAT.w) + p.x + p.w / 2), y: px(WY + p.y + p.h / 2) }; }, dayAt = (k) => { const d = A.day(2 + k, 0); return { x: px(left(A.CAL.w) + d.x + A.CAL.cw / 2), y: px(WY + d.y + 25.5) }; };
const CL = { x: px(left(A.PDF.w) + A.CLAUSE.x + A.CLAUSE.w / 2), y: px(WY + A.CLAUSE.y - 3.6), rx: px(A.CLAUSE.w / 2 + 10), ry: px(9.6) }, FIG = { x: px(left(A.WEB.w) + A.WEB.fig.x + 100), y: px(WY + A.WEB.fig.y + 103) };
const MID = { wx: W / 2, wy: H / 2 }, look0 = F.track([
  { t: T.fly, v: { k: 1, ...MID } }, { t: T.lap + 0.2, v: { k: 1.36, wx: CIR.x + 130, wy: CIR.y + 30 }, ease: ease.inOutSoft }, { t: T.lapEnd, v: { k: 1.4, wx: CIR.x + 140, wy: CIR.y + 30 }, ease: ease.linear }, { t: T.pen + 0.7, v: { k: 1, ...MID }, ease: ease.inOutSoft },
  { t: 9.95, v: { k: 1, ...MID } }, { t: 10.7, v: { k: 1.16, wx: 1060, wy: 567 }, ease: ease.inOutSoft }, { t: 12.2, v: { k: 1.19, wx: 1120, wy: 574 }, ease: ease.linear }, { t: 12.85, v: { k: 1, ...MID }, ease: ease.inOutSoft },
  { t: 13.3, v: { k: 1, ...MID } }, { t: 14.1, v: { k: 1.1, wx: 800, wy: 571 }, ease: ease.inOutSoft }, { t: 14.8, v: { k: 1.12, wx: 780, wy: 576 }, ease: ease.linear }, { t: 15.2, v: { k: 1, ...MID }, ease: ease.inOutSoft },
  { t: 18.05, v: { k: 1, ...MID } }, { t: 18.62, v: { k: 1.5, wx: CL.x + 190, wy: CL.y + 50 }, ease: ease.inOutSoft }, { t: T.whip, v: { k: 1.56, wx: CL.x + 190, wy: CL.y + 50 }, ease: ease.linear }, { t: T.web, v: { k: 1, ...MID }, ease: ease.inOut },
  { t: T.shell, v: { k: 1, ...MID } }, { t: 28.5, v: { k: 1.1, wx: W / 2, wy: 400 }, ease: ease.inOutSoft }, { t: T.doit, v: { k: 1.12, wx: W / 2, wy: 400 }, ease: ease.linear }, { t: T.stamp, v: { k: 1.34, wx: W / 2, wy: 520 }, ease: ease.inOutSoft }, { t: 30.5, v: { k: 1.36, wx: W / 2, wy: 520 }, ease: ease.linear }, { t: T.push, v: { k: 1, ...MID }, ease: ease.inOutSoft }]);
const look = (t) => { const v = look0(t), k = v.k * Math.exp(Math.log(40) * tween(t, T.push, T.black, (u) => u * u * (1.6 - 0.6 * u))), wy = t > T.push ? px(17) : v.wy; return { k, wx: clamp(v.wx, W / 2 / k, W - W / 2 / k), wy: clamp(wy, H / 2 / k, H - H / 2 / k) }; };
const through = (c, t, depth = 1) => { const v = look(t), k = 1 + (Math.min(v.k, 6) - 1) * depth, K = depth === 1 ? v.k : k; c.translate(W / 2, H / 2); c.scale(K, K); const f = depth === 1 ? 1 : depth; c.translate(-(W / 2 + (v.wx - W / 2) * f), -(H / 2 + (v.wy - H / 2) * f)); };

// ---------- a window in its place: x, y, size, turn ----------
const put = (c, w, h, { dx = 0, dy = 0, s = 1, rot = 0, a = 1, x = SW / 2, y = WY + h / 2 } = {}, draw) => { if (a <= 0.01 || s <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(px(x) + dx, px(y) + dy); c.rotate(rot); c.scale(Z * s, Z * s); c.translate(-w / 2, -h / 2); draw(c); c.restore(); };
// what you say: five sound bars and big words over the darkened foot of the picture
function ask(c, t, s, t0, t1, voice = true) {
  if (t < t0 - 0.2 || t > t1 + 0.4) return; const k = tween(t, t0 - 0.2, t0 + 0.2, smooth) * (1 - tween(t, t1, t1 + 0.35, smooth)), w = Ty.lay(c, s, CAP).w, bars = voice ? 128 : 0, x = W / 2 - (w + bars) / 2, y = 1012;
  c.fillStyle = grad(c, 0, 862, 0, 1080, [[0, 'rgba(4,22,10,0)'], [0.4, `rgba(4,22,10,${0.5 * k})`], [1, `rgba(4,22,10,${0.68 * k})`]]); c.fillRect(0, 862, W, 218);
  if (voice) for (let i = 0; i < 5; i++) { const on = tween(t, t0 - 0.1 + i * 0.02, t0 + 0.12 + i * 0.02, ease.arrive) * (1 - tween(t, t1, t1 + 0.25, ease.leave)), quiet = 1 - 0.75 * tween(t, t0 + 0.5, t0 + 0.9, smooth), h = 13 + [0.45, 0.75, 1, 0.75, 0.45][i] * 78 * (0.35 + 0.65 * Math.abs(noise(t * 8, i + 3))) * quiet; c.fillStyle = F.rgba('#6fb0ff', on); rr(c, x + i * 20, y - 36 - h / 2 * on, 12, h * on, 6); c.fill(); }
  words(c, s, { x: x + bars, y, size: CAP, align: 'left', color: '#ffffff' }, t, t0, t1, 0.085);
}

// ================= 1. wait, what? / and this. and this. (on paper) =================
const chromeFill = (active) => (c) => { c.fillStyle = active ? '#e9e9eb' : '#f3f3f4'; c.fillRect(0, 0, WIN.w, WIN.h); };
const replay = (c, z, p, opt = {}) => lectureWindow(c, z, { active: opt.active ?? true, fill: chromeFill(opt.active ?? true), body: (o) => slide(o, 0.84 + 0.28 * p), bar: (o) => controls(o, { sec: 751 + 10 * p, ...opt }) });
const Z1 = 1.8, FRONT = WINDOWS[0], BTN = { x: FRONT.x + (BACK.x + 1.5 - WIN.w / 2) * Z1, y: FRONT.y + (BACK.y + 2.5 - WIN.h / 2) * Z1 }, EMPTY = { x: 930, y: 470 }, CLOSE = 7;
const pushIn = (t) => 1 + 0.07 * smooth(invLerp(0, T.jam, t));
const view = (t) => { const z = pushIn(Math.min(t, T.drop)), q = tween(t, T.drop + 0.1, T.drop + 1.2, ease.inOut), at = { x: W / 2 + (BTN.x - W / 2) * z, y: H / 2 + (BTN.y - H / 2) * z }; return { px: BTN.x, py: BTN.y, x: lerp(at.x, EMPTY.x, q), y: lerp(at.y, EMPTY.y, q) + 8 * shake(t) * (1 - q), k: z * (CLOSE / Z1 / z) ** q }; };
const into = (c, v) => { c.translate(v.x, v.y); c.scale(v.k, v.k); c.translate(-v.px, -v.py); };
const pulse = (list, t, w = 0.06) => list.reduce((s, at) => Math.max(s, Math.exp(-(((t - at) / w) ** 2))), 0);
const since = (t, i) => t - HITS[i - 1]; // seconds since window i hit the pile (1 to 9)
const shake = (t, w = 15) => HITS.reduce((n, at, i) => { const q = t - at; return q < 0 ? n : n + 0.6 * Math.exp(-q * w) * Math.sin(q * 40); }, 0);
const stepLen = (i) => Math.min(0.3, ((HITS[i + 1] ?? 99) - HITS[i]) * 0.96), depthAt = (t) => HITS.reduce((s, at, i) => s + tween(t, at - 0.03, at - 0.03 + stepLen(i), ease.arrive), 0);
const COLUMN = ['wait,', 'what?', ...HITS.map(() => 'and this.')], FADE = [1, 0.42, 0.2, 0.09, 0.035, 0, 0], LEAD = 172;
// a window falls past us onto the table: big and far from its shadow at first. It lands on the music, gives a little and lies still; what is under it is knocked
const FALL = 0.26;
function slap(t, i) {
  const w = WINDOWS[i], q = i ? since(t, i) : 9, p = clamp(1 + q / FALL), up = 1 - p ** 1.9, hit = q > 0 ? Math.exp(-q * 15) * Math.sin(q * 40) : 0; let x = w.x, y = w.y, rot = w.r, s = 1 + 0.5 * up - 0.03 * hit;
  if (i) { x += w.from[0] * up; y += w.from[1] * up; rot += (w.r > 0 ? 0.22 : -0.22) * up + 0.012 * hit; }
  for (let j = i + 1; j < WINDOWS.length; j++) { const u = since(t, j); if (u <= 0) break; const k = ease.arrive(clamp(u / 0.2)), n = Math.exp(-u * 13) * Math.sin(u * 40), h = hash(i * 13 + j * 7) - 0.5; x += 13 * h * k; y += 5 * k * (hash(i + j * 11) - 0.3) + 5 * n; rot += 0.012 * h * k - 0.009 * n * Math.sign(h); s -= 0.01 * n; }
  return { x, y, rot, s, up, there: !i || q > -FALL };
}
function pile(c, t) {
  const v = view(t); page(c, lerp(1, 0.75, tween(t, T.drop, T.drop + 1)), v); c.save(); into(c, v); const K = depthAt(t), now = HITS.filter((x) => t >= x - 0.03).length, top = HITS.filter((x) => t >= x).length, deep = (i) => clamp((t - T.drop - 0.028 * i) / 0.74), gone = (q) => smooth(clamp((q - 0.5) / 0.5)), SINK = { x: BTN.x + 10, y: BTN.y + 20 }; // the floor opens: the first to come is the first to go
  const base = lerp(620, 880, smooth(clamp(K))); // the words climb one line for every window
  for (let j = Math.max(0, now - 5); j <= now + 1; j++) { const d = K - (j - 1); if (d <= -0.99) continue; const e = Math.max(0, d), n = Math.min(5, Math.floor(e)), see = lerp(1, lerp(FADE[n], FADE[n + 1], e % 1), smooth(clamp(K))) * (d < 0 ? 1 + d : 1);
    Ty.letters(c, COLUMN[j], { x: 120, y: base - d * LEAD, size: TALK, align: 'left', alpha: see }, (i) => { const q = ease.leave(clamp((t - T.drop - 0.02 * i - 0.05 * hash(j + i)) / 0.55)); return { dy: q * 60, rot: q * 0.5 * (hash(i * 5 + j) - 0.5), a: (1 - q) ** 1.5 }; }); }
  for (let i = 0; i < WINDOWS.length; i++) { const w = WINDOWS[i], k = slap(t, i), q = deep(i); if (!k.there || q >= 1) continue; const z = 1 / (1 + 34 * q ** 2.2), spin = (hash(i * 7) - 0.5) * 1.3 * q ** 1.6, x = SINK.x + (k.x - SINK.x) * z + 60 * (hash(i * 3) - 0.5) * q * (1 - q), y = SINK.y + (k.y - SINK.y) * z;
    if (k.up > 0.02) { c.save(); c.globalAlpha *= 0.3 * (1 - k.up) ** 0.7; c.translate(w.x + 70 * k.up, w.y + 130 * k.up); c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = (30 + 110 * k.up) * F.renderScale(); c.shadowOffsetX = 6000 * F.renderScale(); c.fillStyle = '#000'; rr(c, -w.w * Z1 / 2 - 6000 / v.k * 1, -w.h * Z1 / 2, w.w * Z1, w.h * Z1, 18); c.fill(); c.restore(); }
    c.save(); c.globalAlpha *= 1 - gone(q); c.translate(x, y); c.rotate(k.rot + spin); c.scale(k.s * Z1 * z, k.s * Z1 * z); c.translate(-w.w / 2, -w.h / 2);
    if (i) show(c, w, i >= top); else replay(c, Z1 * v.k, 0.8 + 0.1 * Math.min(t, T.drop), { active: !top, playing: true }); c.restore(); }
  c.restore();
}
// the pointer wants to pause the lecture, then runs after every new window's close button and is always too late
const closer = (i) => { const w = WINDOWS[i], a = (16 - w.w / 2) * Z1, b = (w.bar / 2 - w.h / 2) * Z1; return { x: w.x + a * Math.cos(w.r) - b * Math.sin(w.r) - 3, y: w.y + a * Math.sin(w.r) + b * Math.cos(w.r) - 2 }; };
const chase = F.track([{ t: -0.7, v: { x: 1500, y: 985 } }, { t: 0.56, v: { x: BTN.x - 26 * Z1, y: BTN.y }, ease: ease.inOut }, { t: 0.78, v: { x: BTN.x - 26 * Z1, y: BTN.y } }, { t: 1.08, v: closer(1), ease: ease.inOut }, { t: 1.17, v: closer(1) }, { t: 1.4, v: closer(2), ease: ease.inOut }, { t: 1.45, v: closer(2) }, { t: 1.62, v: closer(3), ease: ease.inOut }, { t: 1.86, v: { x: closer(5).x + 60, y: closer(5).y + 80 }, ease: ease.inOut }, { t: 2.3, v: BTN, ease: ease.inOut }]);
const pointerEarly = (t) => { const v = view(t), p = chase(t), q = tween(t, T.drop, T.drop + 1.2, smooth); return { x: v.x + (p.x - BTN.x) * v.k, y: v.y + (p.y - BTN.y) * v.k - 5 * shake(t) * (1 - q) + 4 * noise(t * 0.6, 2) * q, z: Z1 * v.k }; };
const buddyEarly = (t) => { const p = pointerEarly(t), k = tween(t, T.peek, T.peek + 0.38, ease.arrive); return { x: p.x + lerp(3.5, 11.5, k) * p.z, y: p.y + lerp(8, 9.5, k) * p.z, z: p.z * lerp(0.4, 1, k), k }; };

// ================= 2. the burst, and the screen it opens =================
const HOME = { arrow: { x: 1095, y: 180 }, buddy: { x: 1312, y: 338 }, bars: { x: 1512, y: 338 } };
const settleZ = (t) => lerp(1.5, 1, tween(t, T.burst, T.burst + 1.5, ease.arriveLong));
const focus = F.track([{ t: T.fly + 0.1, v: { s: 0 } }, { t: T.fly + 0.9, v: { s: 0.6 }, ease: ease.inOutSoft }, { t: 14.9, v: { s: 0.6 } }, { t: 15.5, v: { s: 0.15 }, ease: ease.inOutSoft }, { t: 17.4, v: { s: 0.15 } }, { t: 18, v: { s: 0.6 }, ease: ease.inOutSoft }, { t: 37.5, v: { s: 0.6 } }, { t: 38.2, v: { s: 0.1 }, ease: ease.inOutSoft }, { t: 38.6, v: { s: 0.1 } }, { t: 39.2, v: { s: 0.6 }, ease: ease.inOutSoft }]); // on the film's clock
const sky = (c, t, clock = t) => { const z = settleZ(t); c.save(); through(c, t, 0.4); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); hills(c, camX(t) / W - 1, focus(clock).s, 1 + 0.1 * tween(clock, N.go, N.land, ease.inOutSoft)); c.restore(); };
function burst(c, t) {
  const p = tween(t, T.burst - 0.02, T.burst + 0.95, ease.arrive), r = 1330 * p, b = buddyEarly(T.burst); if (r < 1) return; if (p > 0.985) return sky(c, t);
  const edge = () => { c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, k = r * (1 + 0.035 * Math.sin(a * 3 + 1 + p * 2)); c.lineTo(b.x + Math.cos(a) * k, b.y + Math.sin(a) * k); } c.closePath(); };
  c.save(); c.shadowColor = 'rgba(30,110,235,0.6)'; c.shadowBlur = 110 * F.renderScale(); edge(); c.fillStyle = '#bcdde2'; c.fill(); c.restore(); c.save(); edge(); c.clip(); sky(c, t); c.restore(); c.save(); edge(); c.lineWidth = 26 * (1 - p) + 2; c.strokeStyle = `rgba(255,255,255,${0.9 * (1 - p * 0.8)})`; c.stroke(); c.restore();
}

// ================= 3. the lecture: circle, wave, and away =================
const RING0 = { ...HOME.bars, r: 54 }, LINE = 6.6;
const bars = (c, t) => { const come = tween(t, T.burst + 0.22, T.burst + 0.55, ease.arrive), q = tween(t, T.close, T.close + 0.4, ease.inOut), arcs = tween(t, T.close + 0.28, T.fly - 0.02, ease.inOut), o = HOME.bars; if (come <= 0) return;
  for (let i = 0; i < 5; i++) { const h = lerp(118 * [0.4, 0.7, 1, 0.7, 0.4][i] * (0.45 + 0.55 * Math.abs(noise(t * 5.5, i + 4))) * come + 15, 15, q), a = -PI / 2 + i * TAU / 5 + (t - T.close) * 5 * q, x = lerp(o.x + (i - 2) * 29, o.x + Math.cos(a) * RING0.r, q), y = lerp(o.y, o.y + Math.sin(a) * RING0.r, q); c.save(); c.globalAlpha *= clamp(come * 2); c.fillStyle = C.buddy; rr(c, x - 7.5, y - h / 2, 15, h, 7.5); c.fill(); c.restore(); if (arcs > 0) ring(c, o.x, o.y, RING0.r, lerp(15, 12, arcs), C.buddy, { from: a, to: a + arcs * TAU / 5 }); } };
const flight = (t) => { const p = tween(t, T.fly, T.seat, ease.inOut); return { x: lerp(RING0.x, CIR.x, p), y: lerp(RING0.y, CIR.y, p) - 130 * Math.sin(PI * p), r: lerp(RING0.r, CIR.r, tween(t, T.fly + 0.1, T.seat + 0.06, ease.inOut)), w: lerp(12, LINE, p) }; };
// the line leaves the diagram, runs over the hills and lies down as a recording in the next app
const LN = A.BEAT.lane, L0 = W + px(left(A.BEAT.w) + LN.x), L1 = L0 + px(LN.w), LY = px(WY + LN.y + 44), LA = px(27), PER = (L1 - L0) / 6;
const penX = (t) => (t < T.edge ? hermite(t, T.pen, T.edge, X0, 300, X1, 1000) : hermite(t, T.edge, T.lane, X1, 1000, L1, 1000));
const turns = (() => { const n = 400, a = [0]; for (let i = 1; i <= n; i++) { const X = X0 + (L1 - X0) * (i - 0.5) / n; a[i] = a[i - 1] + (L1 - X0) / n / lerp(LEN, PER, smooth(invLerp(X1 + 100, L0 - 60, X))); } return (X) => { const f = clamp((X - X0) / (L1 - X0)) * n, i = Math.min(n - 1, Math.floor(f)); return lerp(a[i], a[i + 1], f - i); }; })();
const lineY = (X) => { const far = smooth(invLerp(X1 + 60, L0 - 40, X)); return lerp(CIR.y, LY, far) - lerp(CIR.r, LA, far) * Math.sin(turns(X) * TAU); };
const lapAngle = (t) => TAU * tween(t, T.lap, T.lapEnd + 0.06, ease.inOutSoft), LAP = CIR.r + 9 * Z;
let soft = new Map(); const blurred = () => { const s = F.renderScale(); if (!soft.has(s)) { const v = F.scratch('soft' + s, 96, 54), o = v.getContext('2d'); o.imageSmoothingQuality = 'high'; o.filter = 'blur(2px)'; o.drawImage(F.picture('land'), -2, -2, 100, 58); o.filter = 'none'; soft.set(s, v); } return soft.get(s); };
const glassFill = (o) => { o.save(); o.scale(1 / Z, 1 / Z); o.drawImage(blurred(), -px(left(WIN.w)), -px(WY), W, H); o.restore(); o.fillStyle = 'rgba(250,251,250,0.62)'; o.fillRect(0, 0, WIN.w, WIN.h); };
const lectureNow = (c, z, clear) => lectureWindow(c, z, { fill: glassFill, body: (o) => slide(o, 1.12, clear), bar: (o) => controls(o, { sec: 761, playing: false }) });
function lecture(c, t) {
  const f = flight(t), open = tween(t, T.fly + 0.06, T.seat + 0.06, ease.arriveLong); if (open <= 0.001) return; const k = lerp(0.1, 1, open);
  c.save(); c.globalAlpha *= clamp(open * 3); c.translate(lerp(f.x, CIR.x, open), lerp(f.y, CIR.y, open)); c.scale(k * Z, k * Z); c.translate(-SL.cx, -WIN.bar - SL.cy); lectureNow(c, Z * k * look(t).k, tween(t, T.seat, T.lap + 0.5, ease.inOutSoft)); c.restore();
}
function ringAndWave(c, t) { // in world units: the camera's sideways move is already in
  const f = flight(t), off = tween(t, T.pen - 0.2, T.pen + 0.1, smooth), a = lapAngle(t); ring(c, f.x, f.y, f.r, f.w, C.buddy); if (t > T.lap) ring(c, CIR.x, CIR.y, LAP, 2.8, C.buddy, { from: -a, to: 0, dash: [8, 7], a: 1 - off });
  tag(c, CIR.x, CIR.y + LAP + 17 * Z, Z, 'right here!', tween(t, T.lap, T.lap + 0.26, ease.arrive) * (1 - tween(t, T.pen - 0.05, T.pen + 0.16, ease.leave)));
  if (t < T.pen) return; const X = penX(t), th = Math.min(turns(X), 1.6) * TAU, inside = 1 - smooth(invLerp(T.edge - 0.15, T.edge + 0.2, t)), qx = CIR.x + CIR.r * Math.cos(th), qy = CIR.y - CIR.r * Math.sin(th);
  if (inside > 0) { path(c, [[CIR.x, CIR.y], [qx, qy]], 3, C.line, { a: inside }); path(c, [[qx, qy], [X, qy]], 2, 'rgba(0,0,0,0.45)', { dash: [7, 6], a: inside }); }
  if (t > LAID) return; const from = lerp(X0, L0, tween(t, T.lane - 0.5, LAID - 0.02, ease.inOut)), pts = []; for (let x = from; x < X; x += 7) pts.push([x, lineY(x)]); pts.push([X, lineY(X)]); path(c, pts, lerp(LINE, px(1.6), tween(t, T.edge, T.lane, smooth)), C.buddy);
}

// ================= 4. the beat =================
const LAID = 9.96;
const clip = (t) => (o) => { const p = tween(t, T.lane - 0.12, LAID + 0.1, ease.arrive), L = LN; if (p <= 0) return; const x0 = L.x, y0 = L.y + 4, h = 76; o.save(); o.globalAlpha *= p; o.fillStyle = 'rgba(51,128,255,0.2)'; rr(o, x0, y0, L.w, h, 5); o.fill(); o.lineWidth = 0.8; o.strokeStyle = 'rgba(110,165,255,0.8)'; o.stroke(); o.save(); rr(o, x0, y0, L.w, h, 5); o.clip(); o.fillStyle = C.buddy; o.fillRect(x0, y0, L.w, 11); o.restore(); text(o, 'circle, unrolled.wav', x0 + 6, y0 + 5.8, 7.5, { col: '#fff', w: 600, align: 'left' }); o.restore();
  if (t > LAID) { const pts = []; for (let i = 0; i <= 260; i++) { const X = lerp(L0, L1, i / 260); pts.push([lerp(L.x, L.x + L.w, i / 260), lineY(X) / Z - WY]); } o.save(); rr(o, x0, y0 + 11, L.w, h - 11, 0); o.clip(); path(o, pts, 1.6, '#8dbcff'); o.restore(); } };
function beat(c, t) {
  const q = tween(t, T.beatOut, T.beatOut + 0.42, ease.leave), lit = PADS.reduce((s, at) => s + tween(t, at, at + 0.08), 0), press = PADS.findIndex((at) => Math.abs(t - at) < 0.05);
  put(c, A.BEAT.w, A.BEAT.h, { s: 1 - 0.16 * q, dy: -60 * q, a: 1 - smooth(q) }, (o) => A.beats(o, { lit, press, play: t < T.play ? -1 : clamp((t - T.play) / BAR, 0, 0.999), gone: tween(t, T.beatOut - 0.1, T.beatOut), clip: clip(t) }));
  PADS.forEach((at, k) => { const p = padAt(k), from = k ? PADS[k - 1] + 0.1 : 10.02, a = tween(t, from, from + 0.2, ease.arrive) * (1 - tween(t, at + 0.02, at + 0.25)); if (a > 0) { const g = lerp(1.5, 1, tween(t, from, from + 0.24, ease.arrive)) + 0.5 * tween(t, at, at + 0.25, ease.arrive), s = px(29) * g; c.save(); c.globalAlpha *= a; rr(c, p.x - s / 2, p.y - s / 2, s, s, px(7) * g); c.lineWidth = px(1.8); c.strokeStyle = '#8dbcff'; c.stroke(); c.restore(); } });
}
// the four steps leave the beat and become four mondays
const stepAt = (k, t) => { const p = tween(t, DAYS[k] - 0.62, DAYS[k], ease.inOut), a = padAt(k), b = dayAt(k), flat = tween(t, DAYS[k] - 0.3, DAYS[k], smooth); return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) - 190 * Math.sin(PI * p), w: lerp(px(22), px(A.CAL.cw - 6), flat), h: lerp(px(23), px(13), flat), r: lerp(px(4), px(3), flat), g: 1 + 0.9 * Math.sin(PI * p), p }; };
const steps = (c, t) => { if (t < T.beatOut - 0.1 || t > T.calOut + 0.6) return; for (let k = 3; k >= 0; k--) { const s = stepAt(k, t); if (s.p >= 1) continue; c.save(); c.translate(s.x, s.y); c.rotate(0.5 * Math.sin(PI * s.p) * (k % 2 ? 1 : -1)); c.scale(s.g, s.g); lift(c, 0.35 * Math.sin(PI * s.p), 18, 10); c.fillStyle = C.buddy; rr(c, -s.w / 2, -s.h / 2, s.w, s.h, s.r); c.fill(); c.restore(); } };

// ================= 5. the calendar =================
const calState = (o, t) => { A.calendar(o); DAYS.forEach((at, k) => { if (t < at) return; const d = A.day(2 + k, 0), g = 1 + 0.35 * Math.exp(-(t - at) * 12); o.save(); o.translate(d.x + 35, d.y + 25.5); o.scale(g, g); o.translate(-d.x - 35, -d.y - 25.5); A.event(o, d.x, d.y, A.CAL.cw, 'quiz me', [C.buddy, '#ffffff']); o.restore(); }); };
const calendar = (c, t) => { const p = tween(t, T.cal, T.cal + 0.55, ease.arriveLong), q = tween(t, T.calOut, T.calOut + 0.34, ease.leaveHard); put(c, A.CAL.w, A.CAL.h, { dy: 1150 * (1 - p) - 1150 * q, rot: 0.05 * (1 - p) }, (o) => calState(o, t)); };

// ================= 6. the desktop =================
const FN = 23, slot = (i) => { const n = i >= 9 ? i + 1 : i; return { x: 78 + (n % 6) * 112 + 26 * (hash(i + 4) - 0.5), y: 78 + Math.floor(n / 6) * 80 + 22 * (hash(i * 3 + 1) - 0.5) }; }, LEASE = { x: 78 + 3 * 112, y: 78 + 80 }, folderAt = (k) => ({ x: 806, y: 84 + k * 82 }), flyAt = (i) => T.tidy + 0.034 * ((i * 7) % FN);
function desktop(c, t) {
  c.save(); c.scale(Z, Z); const show = (k) => tween(t, T.mess - 0.02 + k * 0.05, T.mess + 0.3 + k * 0.05, ease.arriveLong), drop = (i) => { const u = (t - T.mess - 0.16 * hash(i + 9)) / 0.4; return u <= 0 ? -1 : u >= 1 ? 0 : -((1 - u) ** 2) * (1 - 0.12 * Math.sin(u * 9)); };
  A.FOLDERS.forEach((s, k) => { const f = folderAt(k), a = show(k), open = Array.from({ length: FN }, (_, i) => i).filter((i) => A.GOES[A.FILES[i][0]] === k).reduce((m, i) => Math.max(m, Math.exp(-(((t - flyAt(i) - 0.36) / 0.1) ** 2))), 0); c.save(); c.globalAlpha *= a; c.translate(f.x, f.y); A.folder(c, 0, 0, 1 + 0.1 * open, open); A.named(c, s); c.restore(); });
  const order = Array.from({ length: FN }, (_, i) => i).sort((a, b) => flyAt(b) - flyAt(a)); for (const i of order) { const s = slot(i), d = drop(i), p = tween(t, flyAt(i), flyAt(i) + 0.42, ease.inOut), f = folderAt(A.GOES[A.FILES[i][0]]); if (d <= -1 || p >= 1) continue; c.save(); c.globalAlpha *= 1 - smooth(invLerp(0.86, 1, p)); c.translate(lerp(s.x, f.x, p), lerp(s.y, f.y, p) + d * 520 - 46 * Math.sin(PI * p)); const k = lerp(1, 0.34, p ** 2) * (1 + 0.12 * Math.sin(PI * p)); c.rotate(0.35 * Math.sin(PI * p)); c.scale(k, k); c.translate(-55, -34); A.icon(c, i); c.restore(); }
  const d = drop(40), sel = t > OPENS[0] - 0.02; if (d > -1) { c.save(); c.translate(LEASE.x, LEASE.y + d * 520); if (sel) { c.fillStyle = 'rgba(0,0,0,0.28)'; rr(c, -28, -27, 56, 54, 6); c.fill(); c.fillStyle = '#0f6fe8'; rr(c, -26, 25.5, 52, 15, 4); c.fill(); } c.translate(-55, -34); A.lease(c); c.restore(); } c.restore();
}

// ================= 7. the lease =================
const OPENS = [17.28, 17.43];
const lease = (c, t) => { const p = tween(t, T.open, T.open + 0.42, ease.arriveLong); if (p <= 0) return; put(c, A.PDF.w, A.PDF.h, { x: lerp(LEASE.x, SW / 2, p), y: lerp(LEASE.y, WY + A.PDF.h / 2, p), s: lerp(0.06, 1, p), a: clamp(p * 4) }, (o) => A.pdf(o)); };
const circled = (t) => TAU * 1.04 * tween(t, T.circle, T.circle + 0.5, ease.inOutSoft), START = -2.5;
const hoop = (t) => { const p = tween(t, T.whip, T.web, ease.inOut), up = tween(t, T.twist - 0.1, T.twist + 0.5, ease.inOut); return { x: lerp(CL.x + W, FIG.x + 2 * W, p), y: lerp(CL.y, FIG.y, p) - 90 * Math.sin(PI * p), rx: lerp(lerp(CL.rx, px(52), p), px(120), up), ry: lerp(lerp(CL.ry, px(112), p), px(22), up), a: 1 - tween(t, T.twist + 0.15, T.twist + 0.6, smooth) }; };
const pen = (c, t) => { const h = hoop(t), a = circled(t); if (a <= 0 || h.a <= 0) return; const pts = []; for (let i = 0; i <= 80; i++) { const u = START + a * i / 80, w = 1 + 0.035 * Math.sin(u * 2 + i / 40) + 0.05 * (i / 80); pts.push([h.x + Math.cos(u) * h.rx * w, h.y + Math.sin(u) * h.ry * w]); } path(c, pts, px(2), C.buddy, { a: h.a }); tag(c, CL.x + W, CL.y + CL.ry + px(24.5), Z, 'it renews by itself. say no before 1 march.', tween(t, T.circle + 0.34, T.circle + 0.62, ease.arrive) * (1 - tween(t, T.whip - 0.02, T.whip + 0.16, ease.leave))); };

// ================= 8. the double helix =================
const web = (c, t) => { const q = tween(t, T.squeeze + 0.22, T.squeeze + 0.62, ease.leave); put(c, A.WEB.w, A.WEB.h, { s: 1 - 0.14 * q, dy: 40 * q, a: 1 - smooth(q) }, (o) => A.web(o, 1 - tween(t, T.twist - 0.02, T.twist))); };
const CARET = { x: px(left(A.NOTE.w) + A.NOTE.ex + 1.5), y: px(WY + A.NOTE.ey) };
function helix(c, t) {
  if (t < T.twist - 0.02 || t > T.caret + 0.06) return;
  const out = tween(t, T.twist, T.twist + 0.75, ease.arriveLong), tw = tween(t, T.twist, T.twist + 0.72, ease.arrive), sq = tween(t, T.squeeze, T.caret, ease.inOut), spin = 4.6 * (t - T.twist) * smooth(clamp((t - T.twist) / 0.3)), cx = lerp(lerp(FIG.x, 1230, out), CARET.x, sq), cy = lerp(lerp(FIG.y, 560, out), CARET.y, sq), half = lerp(lerp(px(91), 452, out), px(10), sq), R = lerp(lerp(px(30.5), 148, out), 0, ease.inOut(clamp(sq * 1.3))), tilt = 0.3 * out * (1 - sq), N = 23, turn = 1.9 * PI * tw, at = (u, side) => { const a = u * turn + spin + (side ? PI : 0), x = Math.cos(a) * R, z = Math.sin(a) * R, p = 1500 / (1500 - z), y = u * half; return { x: cx + (x * Math.cos(tilt) - y * Math.sin(tilt)) * p, y: cy + (x * Math.sin(tilt) + y * Math.cos(tilt)) * p, z, p }; };
  const parts = [], thick = lerp(lerp(px(5), 25, out), px(1.6), sq), shade = (col, z) => F.rgba(F.mixColor(F.mixColor(col, '#10203a', clamp(0.42 * (0.5 - z / (2 * R + 1)) * out)), '#ffffff', clamp(0.2 * (z / (R + 1)) * out, 0, 0.2)));
  for (let i = 0; i < N; i++) { const u = -0.94 + 1.88 * i / (N - 1); if (i % 2 === 1 && out < 0.15) continue; const a = at(u, 0), b = at(u, 1), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, k = Math.floor(hash(i / 2 + 3) * 4), g = clamp(i % 2 ? (out - 0.15) * 3 : 1) * (1 - clamp(sq * 2)); [[a, k], [b, [1, 0, 3, 2][k]]].forEach(([e, n]) => parts.push({ z: e.z / 2, draw: () => { path(c, [[m.x, m.y], [e.x, e.y]], lerp(px(5), 17, out) * e.p, shade(A.BASES[n], e.z / 2), { a: g }); } })); }
  for (const side of [0, 1]) { const M = 150; let p = at(-1, side); for (let i = 1; i <= M; i++) { const n = at(-1 + 2 * i / M, side), q = p; parts.push({ z: (q.z + n.z) / 2 + 2, draw: () => { const col = F.mixColor(F.mixColor('#5b6472', side ? C.buddy : '#eef3fb', out), '#e0a100', smooth(clamp(sq * 1.6 - 0.6))), w = thick * n.p, ex = (n.x - q.x) * 0.12, ey = (n.y - q.y) * 0.12; path(c, [[q.x - ex, q.y - ey], [n.x + ex, n.y + ey]], w, shade(col, n.z)); } }); if (out > 0.3 && sq < 0.5) parts.push({ z: (q.z + n.z) / 2 + 26, draw: () => { const w = thick * n.p; path(c, [[q.x - w * 0.2, q.y - w * 0.14], [n.x - w * 0.2, n.y - w * 0.14]], w * 0.2, F.rgba(F.mixColor(side ? C.buddy : '#dfe6f0', '#ffffff', clamp((0.25 + 0.3 * (n.z / (R + 1))) * out * (1 - 2 * sq))))); } }); p = n; } }
  c.save(); c.globalAlpha *= 0.3 * out * (1 - sq); c.filter = `blur(${26 * F.renderScale()}px)`; c.strokeStyle = '#001428'; c.lineWidth = 230; c.beginPath(); c.moveTo(cx + 60 + Math.sin(tilt) * half * 0.8, cy + 60 - half * 0.8); c.lineTo(cx + 60 - Math.sin(tilt) * half * 0.8, cy + 60 + half * 0.8); c.stroke(); c.filter = 'none'; c.restore();
  parts.sort((a, b) => a.z - b.z).forEach((p) => p.draw());
}

// ================= 9. dictation =================
const ROWS = [[22.2, 22.52], [22.56, 22.84], [22.9, 23.18], [23.22, 23.5], [23.54, 23.86]], rowsAt = (t) => ROWS.map(([a, b]) => tween(t, a, b));
const notes = (c, t) => { const p = tween(t, T.note - 0.1, T.note + 0.34, ease.arrive), q = tween(t, T.mail - 0.02, T.mail + 0.3, ease.arrive); if (p <= 0 || t > T.mail + 0.45) return; c.save(); if (p < 1) { c.beginPath(); c.rect(CARET.x - 1500 * p, 0, 3000 * p, H); c.clip(); } put(c, A.NOTE.w, A.NOTE.h, { s: 1 - 0.1 * q, dy: 14 * q, a: 1 - tween(t, T.mail + 0.12, T.mail + 0.4, smooth) }, (o) => A.notes(o, rowsAt(t))); c.restore(); };

// ================= 10. the mail =================
const LET = [{ x: 178, y: 150, r: -0.02 }, { x: 448, y: 286, r: 0 }, { x: 706, y: 152, r: 0.02 }], AG = [C.buddy, '#8f5bff', '#ff8a3d'], LT = [0, 0.1, 0.2].map((d) => T.letters + d), wrote = (t, n) => tween(t, LT[n] + 0.26, 25.62 + n * 0.12);
const sentAt = [25.9, 26.02, 26.14], letterAt = (t, n) => { const p = tween(t, LT[n], LT[n] + 0.36, ease.arriveLong), q = tween(t, sentAt[n], sentAt[n] + 0.36, ease.leave), L = LET[n]; return { x: lerp(436, L.x, p), y: lerp(215, L.y, p) - 420 * q, s: lerp(0.3, 1, p) * (1 - 0.3 * q), rot: L.r * p + 0.12 * q * (n - 1), a: clamp(p * 3) * (1 - smooth(clamp(q * 1.2 - 0.2))) }; };
const mail = (c, t) => { const p = tween(t, T.mail - 0.34, T.mail, (u) => u ** 1.7), n = Math.max(0, t - T.mail), give = Math.exp(-n * 13) * Math.sin(n * 34); if (p <= 0 || t > T.all) return; put(c, A.MAIL.w, A.MAIL.h, { s: lerp(1.22, 1, p) - 0.018 * give, dy: -1120 * (1 - p), rot: 0.1 * (1 - p) }, (o) => A.mail(o, sentAt.map((at) => tween(t, at, at + 0.15))));
  const dim = tween(t, T.letters, T.letters + 0.4, smooth) * (1 - tween(t, 25.95, 26.2, smooth)); if (dim > 0) { c.fillStyle = `rgba(0,0,0,${0.16 * dim})`; c.fillRect(0, 0, W, H); } };
const letters = (c, t) => { for (let n = 0; n < 3; n++) { const L = letterAt(t, n); if (t > LT[n]) put(c, A.LETTER.w, A.LETTER.h, { ...L }, (o) => A.letter(o, n, wrote(t, n), pulse([sentAt[n] - 0.06], t, 0.05), AG[n])); } };
const agent = (c, x, y, z, col, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(z, z); c.fillStyle = radial(c, 0, 0, 20, [[0, F.rgba(col, 0.5)], [0.5, F.rgba(col, 0.15)], [1, F.rgba(col, 0)]]); c.fillRect(-21, -21, 42, 42); c.rotate(REST); c.beginPath(); for (let i = 0; i < 3; i++) c.lineTo(Math.cos(-PI / 2 + i * TAU / 3) * 7.2, Math.sin(-PI / 2 + i * TAU / 3) * 7.2); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = c.fillStyle = grad(c, 0, -8.8, 0, 5.8, [[0, F.rgba(F.mixColor(col, '#ffffff', 0.45))], [0.42, F.rgba(col)], [1, F.rgba(F.mixColor(col, '#000000', 0.16))]]); c.stroke(); c.fill(); c.restore(); };
const agentAt = (t, n) => { const L = LET[n], w = A.writeAt(n, wrote(t, n)), go = tween(t, 24.42, LT[n] + 0.3, ease.inOut), back = tween(t, sentAt[n] - 0.04, 26.6, ease.inOut), to = { x: px(L.x - 134 + w.x + 14), y: px(L.y - 95 + w.y + 13) }; return { x: lerp(lerp(SPLIT.x, to.x, go), HOST.x, back), y: lerp(lerp(SPLIT.y, to.y, go), HOST.y, back) - 120 * Math.sin(PI * go) }; };
const SPLIT = { x: px(598), y: px(170) }, HOST = { x: 1263, y: 128 };

// ================= 11. everything goes home =================
const HOUSE = [['lecture', WIN, (o, z) => lectureNow(o, z, 0)], ['beat', A.BEAT, (o) => A.beats(o, { lit: 4, clip: clip(99) })], ['calendar', A.CAL, (o) => calState(o, 99)], ['lease', A.PDF, (o) => A.pdf(o)], ['web', A.WEB, (o) => A.web(o)], ['notes', A.NOTE, (o) => A.notes(o, [1, 1, 1, 1, 1])], ['mail', A.MAIL, (o) => A.mail(o, [1, 1, 1])], ['chat', CHAT, (o, z) => chat(o, z)]], EIGHT = HOUSE.map(([key, b, draw]) => ({ key: 'home ' + key, w: b.w, h: b.h, draw }));
const POUR = [1, 2, 5, 6, 0, 3, 4, 7].reduce((m, w, i) => { m[w] = T.pour + i * 0.09; return m; }, []), GULP = 0.46;
function genie(c, v, w, h, x, y, s, p) { // the sheet bends into the notch, its top edge first
  const P = A.PAD, fw = (w + 2 * P) * s, fh = (h + 2 * P) * s, top = y - fh / 2, n = p > 0 ? 240 : 1, yy = (u) => lerp(top + u * fh, 14, ease.inOutSoft(clamp(p * 1.75 - u * 0.75))), side = (u) => smooth(clamp(p * 1.9 - u * 0.5)); const m = c.getTransform(), snap = (v) => (n > 1 ? (Math.round(m.d * v + m.f) - m.f) / m.d : v); c.imageSmoothingQuality = 'high'; // strips meet on whole pixels: an overlap would stripe the soft shadow
  for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a = snap(yy(u0)), b = snap(yy(u1)), k = side(u0), hw = lerp(fw / 2, 58 * (fw / w) * 1.1, k), cx = lerp(x, SW / 2, side(u0)); if (b - a < 0.004) continue; c.drawImage(v, 0, u0 * v.height, v.width, v.height / n, cx - hw, a, hw * 2, b - a); }
}
const shots = new Map(), shot = (c, i) => { const [key, b, draw] = HOUSE[i], id = key + F.renderScale(); if (!shots.has(id)) shots.set(id, A.kept(F.scratch('nowhere', 4, 4).getContext('2d'), 'shot ' + key, b.w, b.h, draw, 0.62)); return shots.get(id); };
function home(c, t) {
  if (t < N.cut || t > T.shell + 0.3) return; c.save(); c.scale(Z, Z);
  for (const i of [0, 3, 4, 7, 1, 2, 5, 6]) { const [, b] = HOUSE[i], p = tween(t, POUR[i], POUR[i] + GULP), g = X.gridAt(t + N.gap, i); if (p >= 1) continue; if (p <= 0) { c.save(); c.scale(1 / Z, 1 / Z); floating(c, EIGHT[i], g.x, g.y, g.s); c.restore(); } else genie(c, shot(c, i), b.w, b.h, g.x / Z, g.y / Z, g.s, p); }
  c.restore();
}

// ================= 12. the notch =================
const SHELL = { w: 470, h: 104 };
const notchSize = (t) => { const talk = tween(t, 22.02, 22.3, ease.arriveLong) * (1 - tween(t, 23.96, 24.2, ease.inOut)), open = tween(t, T.shell, T.shell + 0.42, ease.arriveLong) * (1 - tween(t, T.shutShell, T.shutShell + 0.3, ease.inOut)), gulp = POUR.reduce((s, at) => s + Math.exp(-(((t - at - GULP) / 0.07) ** 2)), 0); return { w: lerp(A.NOTCH.w + 168 * talk + 12 * gulp, SHELL.w, open), h: lerp(A.NOTCH.h + 3.5 * Math.min(1.4, gulp), SHELL.h, open), r: lerp(10, 24, open), talk, open }; };
function bar(c, t, name = null) { // the menu bar and the notch, part of the screen
  const p = tween(t, T.burst + 0.3, T.burst + 0.75, ease.arriveLong); if (p <= 0) return; c.save(); c.scale(Z, Z); c.translate(0, -36 * (1 - p));
  const apps = [[0, 'Player', ['File', 'Edit', 'View', 'Window', 'Help']], [9.0, 'Beats', ['File', 'Edit', 'Track', 'Mix', 'Help']], [12.8, 'Calendar', ['File', 'Edit', 'View', 'Help']], [15.1, 'Desktop', ['File', 'Edit', 'View', 'Go', 'Help']], [17.55, 'Reader', ['File', 'Edit', 'View', 'Go', 'Help']], [19.6, 'Browser', ['File', 'Edit', 'View', 'History']], [22.0, 'Notes', ['File', 'Edit', 'Format', 'Help']], [24.1, 'Mail', ['File', 'Edit', 'Message']], [26.3, 'Desktop', ['File', 'Edit', 'View', 'Go', 'Help']]], now = apps.filter(([at]) => Math.round(t * 60) >= Math.round(at * 60)).at(-1); A.menuBar(c, name ? name[0] : now[1], name ? name[1] : now[2]);
  const n = notchSize(t); if (n.open > 0.01) { c.save(); lift(c, 0.5 * n.open, 40, 16, Z); A.notch(c, n.w, n.h, n.r); c.restore(); } A.notch(c, n.w, n.h, n.r);
  if (n.talk > 0.5) { const a = (n.talk - 0.5) * 2, x = SW / 2 - n.w / 2; F.icon(c, 'mic', x + 17, 16, 14, { color: '#57e389', alpha: a, width: 2 }); text(c, 'Dictating', x + 28, 16.4, 12, { col: '#fff', w: 600, align: 'left', a }); for (let i = 0; i < 5; i++) { const h = 3 + 13 * Math.abs(noise(t * 9, i + 2)); c.fillStyle = F.rgba('#57e389', a); rr(c, SW / 2 + n.w / 2 - 42 + i * 6, 16 - h / 2, 3, h, 1.5); c.fill(); } }
  if (n.open > 0.6) { const a = tween(t, T.shell + 0.16, T.shell + 0.4, smooth) * (1 - tween(t, T.shutShell - 0.1, T.shutShell + 0.06)); text(c, 'MONDAY', SW / 2 + 20, 46, 10.5, { col: '#8dbcff', w: 700, a }); text(c, '3 things i can take off your plate', SW / 2 + 20, 70, 22, { col: '#fff', w: 600, a }); }
  c.restore();
}
const CARD = { w: 178, h: 192 }, CARDS = [['mail', 'reply to the', 'landlord', '4 min', 0, 238, 0.015], ['calendar', 'a quiz for', 'tomorrow', '6 min', -202, 232, -0.085], ['doc', 'a name for', 'your new beat', '2 min', 202, 232, 0.08]], ORDER = [1, 0, 2];
const cardAt = (t, i) => { const [, , , , dx, y, r] = CARDS[i], at = T.cards[ORDER.indexOf(i)], u = t - at + 0.36, p = tween(u, 0, 0.36, ease.leave), b = Math.exp(-Math.max(0, t - at) * 13) * Math.sin(Math.max(0, t - at) * 34), back = tween(t, T.shutShell - 0.16, T.shutShell + 0.16, ease.leave); let s = { x: SW / 2 + lerp(dx * 0.3, dx, p), y: lerp(40, y, p) + 7 * b, rot: lerp(-r * 9, r, p) + 0.03 * b, s: lerp(0.35, 1, ease.arrive(p)), a: clamp(p * 5) };
  if (i) { const q = tween(t, T.doit + 0.1, T.doit + 0.55, ease.leave); s = { ...s, y: s.y + 420 * q, x: s.x + Math.sign(dx) * 110 * q, rot: s.rot + Math.sign(dx) * 0.5 * q }; } else { const q = tween(t, T.doit + 0.1, T.stamp - 0.1, ease.inOut); s = { ...s, y: lerp(lerp(s.y, 236, q), 20, back), rot: s.rot * (1 - q), s: s.s * lerp(1, 0.2, back) }; } return s; };
const cardBase = (i) => (c, z) => { const [ic, a, b, mins] = CARDS[i], { w, h } = CARD; c.save(); lift(c, 0.4, 26, 12, z); c.fillStyle = '#fff'; rr(c, 0, 0, w, h, 11); c.fill(); c.restore(); c.save(); rr(c, 0, 0, w, h, 11); c.clip(); c.fillStyle = 'rgba(0,0,0,0.09)'; for (let y = 34; y < h; y += 8) for (let x = 6; x < w; x += 8) { c.beginPath(); c.arc(x, y, 0.6, 0, TAU); c.fill(); } c.fillStyle = '#ececef'; c.fillRect(0, 0, w, 27); c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(0, 26.5, w, 0.5); c.restore(); F.icon(c, ic, 16, 13.5, 14, { color: '#4a4a50' }); F.icon(c, 'clock', w - 46, 13.5, 11, { color: '#77777d' }); text(c, mins, w - 37, 13.8, 10, { a: 0.6, align: 'left' }); text(c, a, 14, 47, 17, { w: 700, align: 'left', a: 0.92 }); text(c, b, 14, 67, 17, { w: 700, align: 'left', a: 0.92 }); };
// little drawings that finish themselves after the card has landed
const DOODLE = [[[[46, 92], [132, 92], [132, 148], [46, 148], [46, 92]], [[46, 92], [89, 124], [132, 92]], [[112, 166], [140, 160], [152, 138]]], [Array.from({ length: 40 }, (_, i) => [52 + 24 * Math.cos(i / 39 * TAU), 122 - 24 * Math.sin(i / 39 * TAU)]), Array.from({ length: 50 }, (_, i) => [84 + i * 1.5, 122 - 22 * Math.sin(i / 49 * TAU * 1.25)])], [[[60, 150], [60, 100], [112, 90], [112, 140]], Array.from({ length: 20 }, (_, i) => [51 + 9 * Math.cos(i / 19 * TAU), 150 + 6.5 * Math.sin(i / 19 * TAU)]), Array.from({ length: 20 }, (_, i) => [103 + 9 * Math.cos(i / 19 * TAU), 140 + 6.5 * Math.sin(i / 19 * TAU)])]];
const doodle = (c, i, p) => DOODLE[i].forEach((l, k) => { const q = clamp(p * DOODLE[i].length - k); if (q <= 0) return; const n = 40, pts = []; for (let j = 0; j <= n * q; j++) { const [x, y] = F.pointAt(l, j / n); pts.push([x + 0.9 * noise(j * 0.3, i * 7 + k), y + 0.9 * noise(j * 0.3, i * 7 + k + 50)]); } path(c, pts, 2.4, C.buddy); });
const BUT = { y: 360, x: [SW / 2 - 74, SW / 2 + 4, SW / 2 + 68] };
function morning(c, t) {
  if (t < T.shell || t > T.shutShell + 0.3) return; const dim = tween(t, T.shell, T.shell + 0.5, smooth) * (1 - tween(t, T.shutShell, T.shutShell + 0.3, smooth)); c.fillStyle = `rgba(3,12,22,${0.42 * dim})`; c.fillRect(0, 0, W, H); c.save(); c.scale(Z, Z);
  for (const i of [1, 2, 0]) { const at = T.cards[ORDER.indexOf(i)], s = cardAt(t, i); if (t < at - 0.36 || s.a <= 0 || s.s < 0.22) continue; c.save(); c.globalAlpha *= s.a; c.translate(s.x, s.y); c.rotate(s.rot); c.scale(s.s, s.s); c.translate(-CARD.w / 2, -CARD.h / 2); A.kept(c, 'card' + i, CARD.w, CARD.h, cardBase(i)); doodle(c, i, tween(t, at + 0.05, at + 0.5, ease.inOutSoft)); if (!i && t > T.stamp - 0.09) { const p = tween(t, T.stamp - 0.09, T.stamp, ease.leave), g = lerp(2.1, 1, p); c.save(); c.globalAlpha *= p; c.translate(CARD.w / 2 + 14, 128); c.rotate(-0.16); c.scale(g, g); c.fillStyle = 'rgba(255,255,255,0.86)'; rr(c, -56, -21, 112, 42, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#0f5fe0'; c.stroke(); text(c, 'ON IT', 0, 1, 29, { col: '#0f5fe0', w: 700 }); c.restore(); } c.restore(); }
  const b = tween(t, T.cards[2] + 0.02, T.cards[2] + 0.3, ease.arrive) * (1 - tween(t, T.doit + 0.12, T.doit + 0.34, smooth)), d = pulse([T.doit], t, 0.06); if (b > 0) { c.save(); c.globalAlpha *= b; c.translate(0, 10 * (1 - b)); c.save(); c.translate(BUT.x[0], BUT.y); c.scale(1 - 0.06 * d, 1 - 0.06 * d); lift(c, 0.35, 8, 3, Z); c.fillStyle = grad(c, 0, -14, 0, 14, [[0, '#edf4ff'], [0.18, '#d6e7ff'], [0.5, '#a2c7ff'], [0.8, '#99cbf8'], [1, '#a2d2f7']]); rr(c, -37, -14, 74, 28, 14); c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 0.8; c.strokeStyle = '#221898'; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.55)'; rr(c, -30, -12.4, 60, 10, 6); c.fill(); text(c, 'Do it', 0, 0.4, 13, { w: 700, col: '#0b1c4d' }); if (d > 0.2) { c.fillStyle = `rgba(10,40,120,${0.25 * d})`; rr(c, -37, -14, 74, 28, 14); c.fill(); } c.restore(); rr(c, BUT.x[1] - 33, BUT.y - 14, 66, 28, 14); c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke(); text(c, 'Adjust', BUT.x[1], BUT.y + 0.4, 13, { w: 600, col: '#fff' }); text(c, 'Nah', BUT.x[2], BUT.y + 0.4, 13, { w: 600, col: '#fff', a: 0.72 }); c.restore(); } c.restore();
}

// ================= 13. the face =================
const LOGO = { open: [[[9.5, 12.4], [14.5, 6.5], [24.3, 23.3], [33.4, 23.3]], [[27.1, 12.4], [32.86, 6.5], [38.4, 12.4]]], shut: [[[9.5, 9.5], [14.5, 9.5], [24.3, 23.3], [33.4, 23.3]], [[27.1, 9.5], [32.86, 9.5], [38.4, 9.5]]] }, S = 14, logoPt = ([u, v]) => [W / 2 + (u - 24) * S, H / 2 - 10 + (v - 15) * S], EYE = { x: logoPt([32.86, 0])[0], y: logoPt([0, 10.4])[1] }, MOUTH = LOGO.open[0].map(logoPt), DRAWN = [31.3, 31.82];
function face(c, t) {
  if (t < T.black - 0.02) return; const blink = tween(t, T.shut - 0.07, T.shut + 0.06, smooth) * (1 - tween(t, T.eyes - 0.02, T.eyes + 0.14, smooth)), flood = tween(t, T.eyes, T.eyes + 0.66, (u) => u ** 2), z = 1 + 0.02 * tween(t, T.shut, T.end, ease.linear);
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); const p = tween(t, ...DRAWN, ease.inOutSoft), e = tween(t, 31.74, 31.92, ease.arrive), L = [0, 1].map((k) => LOGO.open[k].map((a, i) => logoPt(mixPt(a, LOGO.shut[k][i], blink))));
  const draw = (w, col) => { if (p < 1) { const pts = []; for (let i = 0; i <= 60 * p; i++) pts.push(F.pointAt(L[0], i / 60)); path(c, pts, w, col); } else path(c, L[0], w, col); if (e > 0) path(c, L[1].map((q) => mixPt([EYE.x, EYE.y], q, e)), w * lerp(0.7, 1, e), col, { a: clamp(e * 2) }); };
  if (flood < 1) { const w = 3 * S + 2600 * flood; draw(w, flood > 0 ? C.page : '#ffffff'); if (w > 12.2 * S) { c.fillStyle = C.page; c.beginPath(); [L[1][0], L[1][1], L[1][2], L[0][3], L[0][2]].forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.fill(); } } c.restore(); // the light closes over the gap under the eye
  if (flood >= 1) page(c, 0.8 * tween(t, T.eyes + 0.5, T.eyes + 1, smooth)); if (flood > 0) { c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2); const ink = 3 * S * tween(t, T.eyes + 0.18, T.eyes + 0.5, ease.arrive); if (ink > 2) draw(ink, C.ink); c.restore(); }
}

// ================= where the two friends are =================
// a list of moves: from, to (seconds), x, y and how high the path bows
const along = (t, start, moves) => { let a = start, v = { ...start, v: 0 }; for (const [t0, t1, x, y, bow = 0] of moves) { if (t < t0) break; const p = tween(t, t0, t1, ease.inOut); v = { x: lerp(a.x, x, p), y: lerp(a.y, y, p) - bow * Math.sin(PI * p), v: Math.sin(PI * p) }; a = { x, y }; } return v; };
const tip = (p, dx = -2, dy = 1) => [p.x + px(dx), p.y + px(dy)], near = (p, dx, dy) => [p.x + px(dx), p.y + px(dy)], leaseTip = [px(LEASE.x + 5), px(LEASE.y + 4)];
const CLICKED = [...PADS, ...OPENS, T.doit], zoomOut = (t) => lerp(CLOSE, Z, tween(t, T.fly - 0.1, T.fly + 0.45, ease.inOutSoft));
function pointerAt(t) {
  if (t < T.burst) return pointerEarly(t); const a = pointerEarly(T.burst), still = (k) => F.drift(t, 5, 5, 0.3).x * k;
  if (t < T.fly) { const p = tween(t, T.burst, T.burst + 0.8, ease.arriveLong), d = F.drift(t, 5, 7, 0.3); return { x: lerp(a.x, HOME.arrow.x + d.x, p), y: lerp(a.y, HOME.arrow.y + d.y, p), z: CLOSE }; }
  const d = F.drift(T.fly, 5, 7, 0.3), m = along(t, { x: HOME.arrow.x + d.x, y: HOME.arrow.y + d.y }, [[T.fly, T.lap + 0.1, 430, 800, -160], [T.ride, 9.8, ...near(padAt(0), 60, 60)], [10.05, 10.43, ...tip(padAt(0))], [10.52, 10.85, ...tip(padAt(1)), 14], [10.95, 11.4, ...tip(padAt(2)), 14], [11.52, 11.94, ...tip(padAt(3)), 14], [12.4, 13.1, 1490, 800], [15.0, 15.6, 1180, 800], [16.5, 17.2, ...leaseTip, 60], [17.7, 18.2, 1270, 800], [T.whip, 20.0, 760, 790], [21.7, 22.3, 1560, 800], [24.2, 24.8, 1000, 830], [26.2, 26.8, 1440, 800], [28.6, 29.42, px(BUT.x[0] + 8), px(BUT.y + 3), 40], [29.75, 30.3, 1280, 760], [30.75, DRAWN[0], MOUTH[0][0], MOUTH[0][1], 60]]);
  if (t > DRAWN[0]) { const q = F.pointAt(MOUTH, tween(t, ...DRAWN, ease.inOutSoft)); return { x: q[0], y: q[1], z: lerp(4.5, 0, tween(t, DRAWN[1] - 0.16, DRAWN[1] + 0.06, smooth)) }; }
  return { x: m.x + still(1 - m.v), y: m.y, z: lerp(zoomOut(t), 4.5, tween(t, T.push - 0.1, DRAWN[0], ease.inOutSoft)) * (1 - 0.12 * pulse(CLICKED, t, 0.045)) };
}
const tangent = (t) => Math.atan2(lineY(penX(t) + 6) - lineY(penX(t) - 6), 12) + PI / 2;
const turn = (a, b, k) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return a + d * k; };
function buddyAt(t) {
  if (t < T.burst) { const b = buddyEarly(t); return { ...b, rot: REST + PI / 2 + 0.6, glow: 0.35 * b.k }; } const d = F.drift(t, 1, 5, 0.35), d0 = F.drift(T.fly, 1, 8, 0.35), start = { x: CIR.x + LAP, y: CIR.y };
  if (t < T.fly) { const b = buddyEarly(T.burst), p = tween(t, T.burst, T.burst + 0.75, ease.arriveLong), e = F.drift(t, 1, 8, 0.35); return { x: lerp(b.x, HOME.buddy.x + e.x, p), y: lerp(b.y, HOME.buddy.y + e.y, p) - 90 * Math.sin(PI * p), z: CLOSE * (1 + 0.35 * Math.sin(PI * tween(t, T.burst, T.burst + 0.6, ease.arrive))), rot: turn(REST + PI / 2 + 0.6, REST, p) - TAU * (1 - p), glow: 0.6 }; }
  if (t < T.lap) { const p = tween(t, T.fly + 0.02, T.lap, ease.inOut); return { x: lerp(HOME.buddy.x + d0.x, start.x, p), y: lerp(HOME.buddy.y + d0.y, start.y, p) - 140 * Math.sin(PI * p), z: zoomOut(t) * (1 + 0.3 * Math.sin(PI * p)), rot: turn(REST, 0, p), glow: 0.55 }; }
  if (t < T.pen) { const a = -lapAngle(t), q = tween(t, T.lapEnd, T.pen, ease.inOut); return { x: lerp(CIR.x + Math.cos(a) * LAP, X0, q), y: CIR.y + Math.sin(a) * LAP * (1 - q), z: Z, rot: a + tangent(T.pen) * q, glow: 0.55 }; }
  if (t < T.lane) { const X = penX(t); return { x: X - camX(t), y: lineY(X), z: Z, rot: tangent(t), glow: 0.55 }; }
  const E = { x: L1 - W, y: lineY(L1) }, pad = (k) => near(padAt(k), 23, -21), dy = (k) => near(dayAt(k), 45, -4), fin = near({ x: CL.x + Math.cos(START) * CL.rx, y: CL.y + Math.sin(START) * CL.ry }, 0, 0);
  let m = along(t, E, [[9.74, 10.06, ...pad(0), 40], [10.56, 10.8, ...pad(1), 20], [11.0, 11.3, ...pad(2), 20], [11.56, 11.86, ...pad(3), 20], [12.5, DAYS[0], ...dy(0), 120], [DAYS[0] + 0.04, DAYS[1], ...dy(1), 24], [DAYS[1] + 0.04, DAYS[2], ...dy(2), 24], [DAYS[2] + 0.04, DAYS[3], ...dy(3), 24], [14.9, 15.5, 1560, 480, 80], [17.3, T.circle, ...fin, 60]]), spin = 0;
  if (t > T.tidy - 0.25 && t < 17.25) { const k = smooth(invLerp(T.tidy - 0.25, T.tidy + 0.1, t)) * (1 - smooth(invLerp(16.95, 17.25, t))), a = (t - T.tidy) * 8; m = { x: m.x - 210 * k + 190 * Math.cos(a) * k, y: m.y + 150 * Math.sin(a) * k, v: 0 }; spin = a * k; } // it sweeps the files along
  if (t > T.circle && t < T.twist) { const h = hoop(t), u = START + circled(t); m = { x: h.x - camX(t) + Math.cos(u) * h.rx * 1.06, y: h.y + Math.sin(u) * h.ry * 1.06, v: 0 }; }
  if (t >= T.twist) { const h = hoop(T.twist), u = START + circled(T.twist), row = (i) => [px(left(A.NOTE.w) + 193), px(WY + A.NOTE.ey + i * A.NOTE.lead)]; m = along(t, { x: h.x - 2 * W + Math.cos(u) * h.rx * 1.06, y: h.y + Math.sin(u) * h.ry * 1.06 }, [[T.twist, T.twist + 0.6, 1480, 300, 60], [T.squeeze, T.caret, ...row(0), 60], [22.5, 22.62, ...row(1)], [22.84, 22.96, ...row(2)], [23.18, 23.28, ...row(3)], [23.5, 23.6, ...row(4)], [23.9, 24.36, SPLIT.x, SPLIT.y, 60], [24.4, 24.5, HOST.x, HOST.y], [T.shell - 0.1, T.shell + 0.36, px(SW / 2 - 196), px(60), -30], [30.5, 31.1, 1180, 480, 60], [31.2, 31.8, EYE.x, EYE.y, 120]]); if (t > 24.42 && t < N.cut) m = { ...agentAt(t, 0), v: 0 }; }
  const big = tween(t, 30.6, 31.2, ease.inOutSoft); return { x: m.x + d.x * (1 - m.v) * 0.6, y: m.y + d.y * (1 - m.v) * 0.6, z: lerp(Z * (t > T.shell && t < 30.7 ? 1.25 : 1), 9, big) * (1 + 0.2 * m.v), rot: REST + 0.5 * m.v + spin + TAU * tween(t, 31.2, 31.8, ease.inOut), glow: 0.5 };
}

// ================= the film =================
const onScreen = (t) => t > T.burst - 0.02 && t < T.black;
function fresh(c, t) { // the new stretch, on the film's clock
  const q = X.carousel(t), hold = N.cut - 0.001; sky(c, hold, t); if (t < N.flat) turnedFrame(c, -1.15 * q, W / 2 - 1560 * q, -700 * q, (o) => mail(o, Math.min(t, T.all - 0.001))); X.chatScene(c, t); if (t < 26.7) letters(c, t); X.flight(c, t, EIGHT); X.sheetScene(c, t); X.ribbon(c, t); X.answer(c, t); X.notes(c, t); bar(c, hold, X.app(t));
  X.SAY.forEach((s) => ask(c, t, ...s)); for (const n of [1, 2]) if (t < 26.62) { const a = agentAt(t, n); agent(c, a.x, a.y, Z, AG[n], 1 - tween(t, 26.5, 26.62)); } const b = t < 26.6 ? { ...agentAt(t, 0), z: Z, rot: REST, glow: 0.5 } : X.friend(t), p = X.pointer(t); buddy(c, b.x, b.y, b.z, b); arrow(c, p.x, p.y, p.z);
}
function screen(c, t) { // everything that happens on the Mac's screen, seen by one camera
  if (!onScreen(t)) return; const cam = camX(t), space = (n, fn) => { const off = n - cam / W; if (Math.abs(off) >= 1) return; if (t > T.whip && t < T.web) return turnedFrame(c, 0.95 * off, W / 2 + 1.02 * W * off, -520 * Math.sin(PI * Math.abs(off)), (o) => fn(o, t)); c.save(); c.translate(n * W - cam, 0); fn(c, t); c.restore(); };
  if (t < T.burst + 1) burst(c, t); else sky(c, t, late(t));
  c.save(); if (t > T.fly) through(c, t);
  if (t < T.fly) { words(c, 'hey.', { x: 130, y: 416, size: BIG, align: 'left' }, t, T.hey, T.fly - 0.3); bars(c, t); }
  if (t > T.fly) { space(0, lecture); }
  if (t > T.ride && t < T.web) space(1, (c, t) => { if (t > T.mess - 0.05) desktop(c, t); if (t < T.beatOut + 0.45) beat(c, t); if (t > T.cal && t < T.calOut + 0.4) calendar(c, t); steps(c, t); if (t > T.open) lease(c, t); });
  if (t > T.whip && t < N.cut) space(2, (c, t) => { if (t < 22.4) web(c, t); if (t > T.note - 0.1 && t < T.mail + 0.55) notes(c, t); helix(c, t); mail(c, t); });
  if (t > T.fly && cam < 1.6 * W) { c.save(); c.translate(-cam, 0); if (t < LAID) ringAndWave(c, t); c.restore(); } if (t > T.circle) { c.save(); c.translate(-cam, 0); pen(c, t); c.restore(); }
  home(c, t); if (t > T.letters && t < N.cut) letters(c, t); morning(c, t); c.restore(); c.save(); if (t > T.fly) through(c, t); bar(c, t); c.restore();
}
const friends = (c, t) => { const b = buddyAt(t), p = pointerAt(t), gone = tween(t, 31.74, 31.86, smooth); c.save(); if (t > T.fly && t < T.push) through(c, t); if (t > 24.42 && t < N.cut) for (const n of [1, 2]) { const q = agentAt(t, n); agent(c, q.x, q.y, Z, AG[n], 1 - tween(t, 26.5, 26.62)); } if (t > T.peek) buddy(c, b.x, b.y, b.z, { rot: b.rot, glow: b.glow, a: 1 - gone }); if (t < DRAWN[1] + 0.06) arrow(c, p.x, p.y, p.z); c.restore(); };
const images = { land: 'assets/land.jpg' }; for (let i = 0; i < 6; i++) images['photo' + i] = `assets/photo${i}.jpg`;
const SAY = [['a wave is a circle, unrolled.', 7.5, 9.1, false], ['help me make a beat.', 9.4, 11.0], ['quiz me every monday.', 12.86, 14.2], ['clean this up.', 15.22, 16.4], ['what am i signing?', 17.5, 18.36], ['show me in 3d.', 19.62, 20.95], ['talk in 117 languages.', 22.1, 23.86], ['answer these.', 24.22, 25.5], ['it all lives in the notch.', 26.5, 27.95, false]];
export default F.defineFilm({
  title: 'HeyClicky: buddy, version 3', duration: T.end + N.gap, fps: 60, seed: 7, width: W, height: H, images,
  fonts: [['TeX', 400, 'MathJax_Main-Regular.otf'], ['TeX Italic', 400, 'MathJax_Math-Italic.otf'], ['Paper', 400, 'LiberationSerif-Regular.ttf'], ['Paper', 700, 'LiberationSerif-Bold.ttf'], ['World', 400, 'DroidSansFallbackFull.ttf'], ['World2', 400, 'DejaVuSans.ttf']].map(([family, weight, f]) => ({ family, weight, path: 'assets/' + f })),
  chapters: [['pile', 0, T.drop], ['silence', T.drop, T.burst], ['hey.', T.burst, T.fly], ['lecture', T.fly, 9.0], ['beat', 9.0, T.beatOut], ['calendar', T.beatOut, 15.0], ['desktop', 15.0, T.open], ['lease', T.open, 19.58], ['3d', 19.58, 21.9], ['notes', 21.9, 24.1], ['mail', 24.1, N.cut], ['chat', N.cut, N.lie], ['budget', N.lie, N.go], ['flight', N.go, N.cut + N.gap], ...[['home', N.cut, T.shell], ['notch', T.shell, 31], ['logo', 31, T.end]].map(([n, a, b]) => [n, a + N.gap, b + N.gap])],
  music: { path: 'assets/music.wav', gain: 0.92 },
  cues: [...X.CUES, ...[...HITS.flatMap((t, i) => [{ t, type: 'tap', gain: i < 4 ? 0.62 : 0.46, pan: 0.1 + 0.2 * (i % 2) }, { t: t + 0.005, type: 'thud', gain: i < 4 ? 0.24 : 0.13, pan: 0.2 }]), { t: T.drop + 0.12, type: 'whoosh', gain: 0.3 }, { t: 2.95, type: 'thud', gain: 0.4 }, { t: T.peek + 0.1, type: 'pop', gain: 0.4, pan: 0.1 }, { t: T.burst + 0.12, type: 'whoosh', gain: 0.5 }, { t: T.fly + 0.3, type: 'whoosh', gain: 0.28, pan: -0.2 }, { t: T.lap + 0.06, type: 'pop', gain: 0.5, pan: -0.3 }, { t: 7.95, type: 'rise', gain: 0.32, pan: 0.2 }, { t: 9.0, type: 'whoosh', gain: 0.4, pan: 0.3 },
    ...PADS.map((t, i) => ({ t, type: 'tap', gain: 0.8, pan: -0.2 + 0.15 * i })), { t: T.cal + 0.2, type: 'whoosh', gain: 0.3 }, ...DAYS.map((t) => ({ t, type: 'pop', gain: 0.45, pan: -0.3 })), { t: T.calOut + 0.2, type: 'whoosh', gain: 0.4 }, { t: 15.46, type: 'thud', gain: 0.2 }, ...Array.from({ length: 11 }, (_, i) => ({ t: T.tidy + 0.36 + i * 0.068, type: 'tick', gain: 1.3, pan: 0.4 })), ...OPENS.map((t) => ({ t, type: 'tap', gain: 0.7 })), { t: T.circle + 0.4, type: 'pop', gain: 0.35 }, { t: 19.58, type: 'whoosh', gain: 0.45, pan: 0.3 }, { t: T.twist + 0.15, type: 'rise', gain: 0.4 }, { t: T.caret, type: 'tick', gain: 1.4 },
    ...ROWS.flatMap(([a, b]) => [0, 0.2, 0.4, 0.6, 0.8].map((k) => ({ t: lerp(a, b, k), type: 'type', gain: 1.9 }))), { t: T.mail, type: 'thud', gain: 0.32 }, ...Array.from({ length: 13 }, (_, i) => ({ t: 25.0 + i * 0.05, type: 'type', gain: 1.5, pan: [-0.4, 0, 0.4][i % 3] })), ...LT.map((t, i) => ({ t: t + 0.1, type: 'pop', gain: 0.3, pan: i * 0.4 - 0.4 })), ...sentAt.map((t, i) => ({ t: t + 0.1, type: 'whoosh', gain: 0.18, pan: i * 0.4 - 0.4 })), ...POUR.map((t) => ({ t: t + GULP, type: 'pop', gain: 0.3 })), { t: T.shell + 0.1, type: 'rise', gain: 0.35 }, ...T.cards.map((t, i) => ({ t, type: 'tap', gain: 0.65, pan: [-0.4, 0, 0.4][i] })), { t: T.doit, type: 'tap', gain: 0.85 }, { t: T.stamp, type: 'thud', gain: 0.4 }, { t: 31.3, type: 'whoosh', gain: 0.35 }, { t: 31.86, type: 'pop', gain: 0.3, pan: 0.2 }, { t: T.eyes + 0.02, type: 'shimmer', gain: 1.1 }].map((q) => ({ ...q, t: q.t > 26.25 ? q.t + N.gap : q.t }))].sort((a, b) => a.t - b.t),
  peaks: [...X.PEAKS, ...[{ from: 0.46, to: 2.3, samples: 24 }, { from: T.drop, to: 3.5, samples: 16 }, { from: T.burst, to: 5.5, samples: 14 }, { from: T.fly, to: T.lap + 0.1, samples: 14 }, { from: T.ride, to: T.rideEnd, samples: 22 }, { from: T.cal, to: 13.2, samples: 26 }, { from: T.calOut, to: 15.6, samples: 36 }, { from: T.tidy, to: 17.2, samples: 12 }, { from: T.open, to: 17.9, samples: 14 }, { from: T.whip, to: T.web, samples: 56 }, { from: T.mail - 0.34, to: 24.7, samples: 22 }, { from: 25.88, to: N.turn, samples: 14 }, { from: 26.5, to: T.shell + 0.4, samples: 30 }, { from: T.cards[0] - 0.36, to: 29.1, samples: 14 }, { from: T.shutShell, to: T.black, samples: 28 }].map((q) => (q.from >= 26 ? { ...q, from: q.from + N.gap, to: q.to + N.gap } : q))],
  scenes: [
    { id: 'pile', from: 0, to: 3.4, draw: pile }, { id: 'empty', from: 3.4, to: T.burst + 1, draw: (c, t) => page(c, 0.75, view(t)) }, { id: 'screen', from: T.burst - 0.02, to: N.cut, draw: screen }, { id: 'say', from: T.fly, to: N.cut, draw: (c, t) => SAY.forEach((s) => ask(c, t, ...s)) }, { id: 'friends', from: 0, to: N.cut, draw: friends },
    { id: 'fresh', from: N.cut, to: N.cut + N.gap, draw: fresh },
    ...[['screen late', N.cut, T.black, screen], ['face', T.black - 0.02, T.end + 1, face], ['say late', N.cut, T.push, (c, t) => SAY.forEach((s) => ask(c, t, ...s))], ['friends late', N.cut, T.black + 1, friends]].map(([id, from, to, draw]) => ({ id, from: from + N.gap, to: to + N.gap, draw: (c, t) => draw(c, t - N.gap) })),
  ],
  post: (c, t) => F.dither(c, 1.6, Math.round(t * 60)),
});
