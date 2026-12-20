// Claude Duet: "Two lines, one rhythm". 40 s, 1080 x 1920, 30 fps. See ART-DIRECTION.md and beats.json.
// Your ink line is pulled apart by everything at once. Claude's line of light picks up the other part,
// the world turns to paper, the two lines play in step, and together they write the mark.
import * as F from '../../engine/index.js';
import * as U from './ui.js';
import * as L from './look.js';
import { LOGO } from './logo.js';
import { LOOP, LOOP_WIDTH } from './loopline.js';

const { ease, tween, lerp, clamp, smooth, noise, rgba } = F;
const { K } = L;
const W = 1080, H = 1920, CX = 540, CY = 960, TAU = Math.PI * 2;
let film;

// ---------- beats: accents of music/duet-cut.wav ----------
const T = {
  word1: 0.29, word2: 1.08, wordsOut: 3.3, rush: 7.53, knot: 10.55,
  stop: 14.47, spark: 14.85, hit: 15.4, flip: 17.48,
  rows: [18.48, 19.31, 19.91], calm: 21.09,
  lead: 22.31, plays: 24.75, other: 25.3, work: 25.98, ask: 27.24, ok: 27.88, clear: 28.34,
  loops: 30.5, settle: 31.4, coil: [31.2, 32.02, 32.59, 33.17, 33.8], blob: 32.6, tile: 34.47, irisEnd: 34.95,
  name: 35.82, line: 36.89, button: 37.51, end: 40,
};
const PINGS = [1.08, 1.57, 3.02, 3.62, 4.89, 6.73, 7.04, 7.53, 7.72, 7.92, 8.28, 8.59, 8.92, 10.55, 10.72, 10.88, 11.17, 11.8, 13.36, 13.7, 14.08];
const FLIPS = [7.04, 7.53, 7.92, 8.59, 8.92, 10.55, 11.17, 11.8, 13.36, 13.7, 14.08]; // switches flipping in the rush
const pingsBetween = (a, b) => PINGS.filter((p) => p > a && p <= b).length;

// =====================================================================================
// ACT 1: THE OLD RHYTHM (dark). Your line rides along, pings hang from it, it knots.
// =====================================================================================
// zones are set by x: calm loops, then messier and closer together
const zx = (x) => (x + 1500) / 7100;
const LONG = L.loopy([[-1500, 1190], [-700, 1175], [100, 1200], [900, 1160], [1700, 1215], [2500, 1150], [3300, 1225], [4100, 1150], [4800, 1210], [5600, 1190]], [
  { from: zx(-260), to: zx(1300), count: 4, size: 105, mess: 0, ramp: 12 }, // a loop is being written on the first frame
  { from: zx(1300), to: zx(3000), count: 6, size: 118, mess: 0.35, seed: 2, ramp: 10 },
  { from: zx(3000), to: zx(4400), count: 8, size: 132, mess: 0.6, zig: 30, seed: 5, ramp: 10 },
  { from: zx(4400), to: zx(5580), count: 13, size: 96, mess: 0.55, zig: 34, seed: 6, ramp: 10 },
], { seed: 3, tremor: 1.1 });
const KC = [5960, 1185], KZ = 1.24, KSY = 1100; // the knot's centre, the push-in, where the knot sits on screen
const KNOT = L.loopy([[5600, 1190], ...[[5850, 1120], [6050, 1230], [5900, 1330], [5760, 1180], [5950, 1040], [6150, 1150], [6050, 1330], [5850, 1270], [5980, 1120], [6120, 1200]].map(([x, y]) => [KC[0] + (x - KC[0]) * 0.72, KC[1] + (y - KC[1]) * 0.72])], [
  { from: 0.03, to: 0.98, count: 24, size: 66, mess: 1, zig: 46, zigCount: 60, seed: 4, ramp: 8 },
], { seed: 8, tremor: 1.4 });
const inkW = (u) => 21 + 7 * noise(u * 46, 4); // pen pressure along your line

const DLONG = L.keys([[0, 1520], [3.62, 2480], [7.53, 4400], [T.knot, LONG.len]]);
const headLong = (t) => clamp(DLONG(t) / LONG.len);
const headKnot = (t) => tween(t, T.knot, T.stop - 0.05, ease.linear);
const fAtX = (base, x) => { let lo = 0, hi = base.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (base[m][0] < x) lo = m + 1; else hi = m; } return lo / (base.length - 1); };

// The camera rides beside the pen head, brakes at the knot and pushes in. It freezes when the music stops.
function cam(t) {
  t = Math.min(t, T.stop);
  const hx = L.pointAt(LONG.base, headLong(t))[0], settle = smooth(tween(t, 10.35, 12.2));
  const z = lerp(1, KZ, ease.inOut(tween(t, T.knot, T.stop)));
  const shake = F.windowed(t, 7.3, 10.8, 0.4, 0.6) * 5;
  return { cx: lerp(hx - 60, KC[0], settle) + noise(t * 11, 3) * shake, cy: lerp(CY, KC[1] - (KSY - CY) / z, settle) + noise(t * 13, 5) * shake, z };
}
// world -> screen for a layer with parallax p (back 0.45, focus 1, front 1.8)
const scr = (c, x, y, p = 1) => { const zp = 1 + (c.z - 1) * p; return [CX + (x - c.cx * p) * zp, CY + (y - c.cy) * zp, zp]; };

// Notifications that land on the line and hang from it.
// Each one lands on an accent, beside the pen, in one of four lanes, and hangs from the line by a thread.
const LANE = { A: 520, B: 800, C: 1590, D: 1790 };
const FN = [
  [1.08, 'B', 40, 'mail', 'Legal', 'Two questions on the renewal before we sign.', '2m', { count: 3, rot: -0.03 }],
  [1.57, 'C', 220, 'chat', '#launch', 'Tomas: is the pricing page ready for review?', 'now', { count: 12, climb: 6, rot: 0.035 }],
  [2.39, 'D', -100, 'calendar', 'Pricing review', 'Today at 10 am · 5 people', '9:41', { rot: 0.03 }],
  [3.02, 'B', 200, 'chat', 'Sam', 'Can we move the offsite? Two people can’t come.', '4m', { rot: -0.04 }],
  [3.62, 'C', 40, 'doc', 'Q3 plan', 'Sam edited 3 sections.', '20m', { rot: 0.03 }],
  [4.89, 'D', 160, 'mail', 'Ines Okafor', 'Do you have time for a call this week?', '12m', { count: 48, climb: 4, stack: 1, rot: 0.04 }],
  [5.36, 'C', 330, 'card', 'Payment failed', 'Update the card on your workspace plan.', '1h', { rot: -0.03 }],
  [7.04, 'A', 60, 'doc', 'Customer proposal', 'Ines left 4 comments.', '1h', { rot: -0.05 }],
  [7.53, 'D', 160, 'receipt', 'Expense report', 'Missing 2 receipts.', '3h', { rot: 0.05, stack: 1 }],
  [7.72, 'B', 260, 'bell', 'Reminder', 'Launch update: you said today.', 'now', { rot: 0.06, stack: 2 }],
  [7.92, 'C', -60, 'chat', '#design', 'Maya: the new logo files are in.', 'now', { count: 7, climb: 3, rot: 0.05 }],
  [8.28, 'A', 200, 'mail', 'Vendor renewal', 'Please confirm by Friday.', '1d', { count: 2, climb: 3, rot: -0.05 }],
  [8.59, 'D', 0, 'mail', 'Recruiting', '3 candidates waiting for feedback.', '2h', { rot: -0.04, stack: 1 }],
  [8.98, 'B', 120, 'bell', 'Standup', 'Starts in 5 minutes.', 'now', { rot: 0.05 }],
  [9.29, 'C', 260, 'calendar', 'Board prep', 'Moved to 11:00.', 'now', { rot: -0.03 }],
  [9.62, 'A', 60, 'chat', 'Tomas', 'Any update on pricing?', 'now', { rot: 0.04 }],
  [9.94, 'D', 200, 'card', 'Card declined', 'Your ads account is paused.', 'now', { rot: -0.05 }],
].map(([t, lane, dx, app, title, body, time, o]) => {
  const a = L.pointAt(LONG, DLONG(t) / LONG.len), y = LANE[lane];
  return { t, app, title, body, time, ...o, side: y < 1190 ? -1 : 1, ax: a[0], ay: a[1], x: a[0] + dx, y, s: 0.9 };
});
const atHead = (t, dx, y, s) => { const a = L.pointAt(LONG, DLONG(t) / LONG.len); return { t, ax: a[0], ay: a[1], x: a[0] + dx, y, s, side: y < 1190 ? -1 : 1 }; };
const SWITCH = atHead(6.73, -40, 1660, 0.8);
// the to-do list grows on the fast run of notes; y is its top edge
const TODO = { ...atHead(4.95, 150, 300, 0.88), rot: -0.025, items: ['Reply to Legal', 'Send the pricing deck', 'Book the offsite venue', 'Expense report', 'Review the proposal', 'Hiring feedback'], beats: [5.05, 5.36, 5.5, 5.65, 5.81, 5.96] };
// Pings that crowd in around the knot, placed on screen as it looks when everything stops.
const KN = [
  [10.55, 300, 520, -700, 300, 'chat', '#pricing', '9 new messages', { count: 9, climb: 9, rot: -0.04 }],
  [10.72, 820, 690, 1800, 500, 'calendar', 'Board prep', 'Moved again: 11:30.', { rot: 0.05 }],
  [10.88, 250, 1570, -700, 1700, 'mail', 'Legal', 'Following up on the renewal.', { count: 4, climb: 5, rot: 0.03 }],
  [11.17, 800, 1500, 1800, 1700, 'chat', 'Tomas', 'Any update on pricing?', { rot: -0.035 }],
  [11.8, 560, 330, 600, -300, 'bell', 'Reminder', 'Offsite headcount due today.', { stack: 1, rot: 0.02 }],
  [13.36, 330, 1770, -700, 2000, 'receipt', 'Expense report', 'Last reminder: due today.', { rot: 0.04 }],
  [13.7, 790, 1780, 1800, 2100, 'mail', 'Ines Okafor', 'Following up on my last email.', { count: 2, rot: -0.03 }],
  [14.08, 470, 700, -500, 900, 'chat', '#launch', '@you is this shipping today?', { count: 31, rot: 0.03 }],
].map(([t, x, y, fx, fy, app, title, body, o]) => ({ t, x, y, fx, fy, app, title, body, time: 'now', ...o, s: 0.8 }));
const rb = F.rng(21), BACK_TITLES = [['Pricing review', 'Today at 10 am'], ['#design', '5 new messages'], ['Payroll', 'Approve by Friday'], ['Q3 plan', 'Sam edited the doc'], ['Standup', 'Starts in 5 min'], ['Invoice 0147', 'Overdue'], ['Recruiting', '3 new candidates'], ['#general', '14 new messages']];
const BACK = Array.from({ length: 31 }, (_, i) => { // the first few are already there on frame one, so the ride reads from the start
  const t = -1.2 + i * 0.42 + rb.range(-0.15, 0.15), [title, body] = BACK_TITLES[i % BACK_TITLES.length];
  // the upper lane stays clear of the opening words
  return { t, x: rb.range(-420, 420), y: i % 2 ? rb.range(500, 780) : rb.range(1480, 1880), s: rb.range(0.5, 0.62), rot: rb.range(-0.08, 0.08), app: rb.pick(Object.keys(L.APPS)), title, body };
}).map((b) => ({ ...b, bx: cam(b.t).cx * 0.45 + b.x }));
const FRONT = [[4.4, 1820, -0.04], [5.5, 210, 0.06], [6.9, 1790, -0.05], [7.6, 160, 0.07], [8.1, 1700, 0.08], [9.0, 1760, -0.07], [9.5, 230, 0.05]].map(([t, y, rot]) => ({ t, y, rot, fx: cam(t).cx * 1.8 }));
// the middle distance: calendar blocks that clash, and more pings, a little soft
const BLOCKS = [[5.65, 280, 420, 'Pricing review', '10:00 – 10:30'], [5.81, 420, 470, 'Customer call', '10:15 – 11:00'], [7.72, 300, 1450, 'Board prep', '11:00 – 12:00'], [8.59, 760, 1850, 'Pricing review', '10:00 – 10:30'], [9.29, 640, 400, 'Offsite planning', '10:00 – 11:30']].map(([t, x, y, title, when]) => ({ t, y, title, when, bx: cam(t).cx * 0.75 + (x - CX) }));

const appear = (t, t0) => tween(t, t0 - 0.06, t0 + 0.3, ease.arrive); // pops start at 60 % of their size, no overshoot
const onFrame = (t) => Math.floor(Math.min(t, T.stop) * 30 + 1e-6) / 30; // counters change once per frame, never inside the motion blur
const countOf = (n, t) => { if (!n.count) return 0; const c = n.count + (n.climb || 0) * pingsBetween(n.t, onFrame(t)); return c > 99 ? '99+' : c; };
// where a hanging note is on screen (frozen after the stop)
function focusNote(n, t) {
  const c = cam(t), k = appear(t, n.t), [x, y, z] = scr(c, n.x, n.y + (1 - k) * n.side * 70);
  const [ax, ay] = scr(c, n.ax, n.ay);
  return { x, y, s: n.s * z * lerp(0.6, 1, k), a: clamp(k * 2.5), ax, ay, rot: n.rot * k };
}
function knotNote(n, t) {
  const k = appear(t, n.t), zr = cam(t).z / KZ, kx = CX, ky = KSY;
  const x = lerp(n.fx, n.x, k), y = lerp(n.fy, n.y, k);
  return { x: kx + (x - kx) * zr, y: ky + (y - ky) * zr, s: n.s * zr * lerp(0.6, 1, k), a: clamp(k * 2.5), rot: n.rot };
}
const onScreen = (p, m = 500) => p.x > -m && p.x < W + m && p.y > -m && p.y < H + m;

// the old rhythm, drawn up to the stop. light: Claude's ribbon, for the panes it passes (screen points), or null.
function oldWorld(ctx, t, { lineFn = null, ribbonBehind = null, ribbonFront = null, light = null, key = 1 } = {}) {
  const tf = Math.min(t, T.stop), c = cam(tf);
  F.setLight({ x: 1150, y: 2150, color: '#ffe9dc', power: 0.85 * key });
  L.night(ctx, film, Math.round(t * 30), { key, warmAt: light ? [CX, KSY] : null, warm: light ? light.warm : 0 });

  // far: small and soft, slower than the camera
  F.blurLayer(ctx, 6, (b) => BACK.forEach((n) => {
    const k = appear(tf, n.t); if (k <= 0) return;
    const zb = 1 + (c.z - 1) * 0.45, x = CX + (n.bx - c.cx * 0.45) * zb, y = CY + (n.y - CY) * zb;
    if (x < -500 || x > W + 500) return;
    L.note(b, { x, y, s: n.s * zb * lerp(0.6, 1, k), rot: n.rot, app: n.app, title: n.title, body: n.body, glass: false, alpha: 0.72 * clamp(k * 2) });
  }));
  F.blurLayer(ctx, 2.5, (b) => BLOCKS.forEach((n) => {
    const k = appear(tf, n.t); if (k <= 0) return;
    const zb = 1 + (c.z - 1) * 0.75, x = CX + (n.bx - c.cx * 0.75) * zb;
    b.save(); b.translate(x, CY + (n.y - CY) * zb); b.scale(zb * lerp(0.6, 1, k), zb * lerp(0.6, 1, k)); b.globalAlpha *= clamp(k * 2) * 0.9;
    U.block(b, { x: 0, y: 0, w: 420, h: 150, color: '#8a7fc4', title: n.title, when: n.when }); b.restore();
  }));
  if (ribbonBehind) ribbonBehind(ctx);

  // every pane that hangs from your line: notes, the switches, the to-do list. h: its height; top: y is its top edge.
  const shown = TODO.beats.reduce((a, b) => a + tween(tf, b - 0.04, b + 0.26, ease.linear), 0);
  const panes = [
    ...FN.map((n) => ({ n, h: 172, draw: (p) => L.note(ctx, { ...n, x: p.x, y: p.y, s: p.s, rot: p.rot, alpha: p.a, count: countOf(n, tf) }) })),
    { n: { ...SWITCH, rot: 0.035 }, h: 356, draw: (p) => { // the switches flip on accents of the rush
      const on = (r, base) => { let v = base; FLIPS.forEach((f, i) => { if (i % 3 === r) v = lerp(v, 1 - Math.round(v), smooth(tween(tf, f, f + 0.14))); }); return v; };
      L.switches(ctx, { x: p.x, y: p.y, s: p.s, rot: p.rot, alpha: p.a, rows: [['Do Not Disturb', on(0, 0)], ['Allow notifications', on(1, 1)], ['Badges', on(2, 1)]] });
    } },
    { n: TODO, top: true, h: 108 + shown * 92 + 16, draw: (p) => L.todo(ctx, { x: p.x, y: p.y, s: p.s, rot: p.rot, items: TODO.items, shown, left: 12 + TODO.beats.filter((b) => onFrame(tf) >= b - 0.04).length, alpha: p.a }) },
  ].sort((a, b) => a.n.t - b.n.t).map((q) => ({ ...q, p: focusNote(q.n, tf) })).filter(({ p, h }) => p.a > 0 && onScreen(p, 300 + h));
  ctx.save(); // the threads, drawn out as each pane arrives
  panes.forEach(({ n, p, h, top }) => {
    const ey = top ? p.y + h * p.s : p.y - n.side * (h / 2) * p.s, k = appear(tf, n.t);
    ctx.strokeStyle = rgba(K.cream, 0.32 * p.a); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.ax, p.ay); ctx.lineTo(lerp(p.ax, p.x, k), lerp(p.ay, ey, k)); ctx.stroke();
    ctx.fillStyle = rgba(K.cream, 0.85 * p.a); ctx.beginPath(); ctx.arc(p.ax, p.ay, 5.5, 0, TAU); ctx.fill();
  });
  ctx.restore();

  // your line
  if (lineFn) lineFn(ctx);
  else {
    ctx.save(); ctx.translate(CX, CY); ctx.scale(c.z, c.z); ctx.translate(-c.cx, -c.cy);
    const f0 = fAtX(LONG.base, c.cx - CX / c.z - 260);
    L.ink(ctx, LONG, { from: L.arcOf(LONG, f0), to: L.arcOf(LONG, headLong(tf)), width: inkW, dry: 0.5, seed: 3 });
    if (tf > T.knot) L.ink(ctx, KNOT, { from: 0, to: L.arcOf(KNOT, headKnot(tf)), width: 17, dry: 0.5, seed: 9 });
    ctx.restore();
  }
  if (ribbonFront) ribbonFront(ctx);

  // the panes: sharp, glass, counts climbing; lit in clay when Claude's line passes
  const lit = (p, w, h) => { if (light) L.claylit(ctx, { x: p.x, y: p.y, w, h, s: p.s, rot: p.rot }, ...light.at(p)); };
  panes.forEach(({ p, h, top, draw }) => { draw(p); lit(top ? { ...p, y: p.y + (h / 2) * p.s } : p, 880, h); });
  KN.forEach((n) => { const p = knotNote(n, tf); if (p.a <= 0) return; L.note(ctx, { ...n, x: p.x, y: p.y, s: p.s, rot: p.rot, alpha: p.a, count: countOf(n, tf) }); lit(p, 880, 172 + (n.stack ? 22 : 0)); });

  // near: big panes whip past, out of focus
  F.blurLayer(ctx, 24, (b) => FRONT.forEach((n) => {
    const zf = 1 + (c.z - 1) * 1.8, x = CX + (n.fx - c.cx * 1.8) * zf;
    if (x < -900 || x > W + 900) return;
    L.note(b, { x, y: n.y, s: 1.5 * zf, rot: n.rot, bare: true, alpha: 0.9 });
  }));

  // the opening statement
  const out = tween(t, T.wordsOut, T.wordsOut + 0.6, ease.leave);
  if (out < 1) {
    U.line(ctx, 'Everything,', 90, 260 - out * 40, { size: 104, color: K.cream, pale: '#4a4843', progress: 1, alpha: 1 - out }); // already there on the first frame: it is the thumbnail
    U.line(ctx, 'all at once.', 90, 376 - out * 40, { size: 104, color: K.cream, pale: '#4a4843', progress: tween(t, T.word2 - 0.1, T.word2 + 0.55), alpha: 1 - out });
  }
}

// =====================================================================================
// THE HANDOFF: silence, a point of light, Claude's ribbon goes round the knot and through it.
// =====================================================================================
const freezeCam = cam(T.stop);
const toScreen = ([x, y]) => [CX + (x - freezeCam.cx) * freezeCam.z, CY + (y - freezeCam.cy) * freezeCam.z];
const SPARK = [930, 1720];
const RIB = L.spline([SPARK, [760, 1640], [520, 1560], [260, 1430], [100, 1190], [150, 880], [420, 700], [760, 740], [930, 960], [820, 1190], [570, 1190], [400, 990], [350, 730], [390, 470], [470, 250], [560, -260]], 50);
const RIB_TO = L.keys([[T.hit, 0], [15.95, 0.5], [16.95, 0.83], [T.flip, 0.9], [T.flip + 0.1, 0.9]]);
const RIB_STYLE = { width: 42, seed: 5, fade: 380, turn: 0.8 };

// what the dark line looks like when it stops, on screen: the end of the long line, then the knot
const N_INK = 3200, N_CLAY = 1600;
let SRC_INK = null;
function srcInk() {
  if (SRC_INK) return SRC_INK;
  const f0 = fAtX(LONG.base, freezeCam.cx - CX / freezeCam.z - 260), i0 = Math.floor(f0 * (LONG.length - 1));
  SRC_INK = L.resample([...LONG.slice(i0), ...KNOT].map(toScreen), N_INK);
  return SRC_INK;
}

// =====================================================================================
// ACT 2: THE NEW RHYTHM (paper). The two lines in step, the tasks, then the mark.
// =====================================================================================
const KM = 1000 / 162, M = { x: 3900, y: 1464 }; // the mark on paper: the icon is 1000 px
const markPt = ([u, v]) => [M.x + (u - 81) * KM, M.y + (v - 81) * KM];
const LOOPW = LOOP.map(markPt), BLOBC = markPt([81.9, 81.65]);
const calmInk = L.loopy([[-220, 1600], [600, 1592], [1400, 1604], [2200, 1594], [3000, 1602], [LOOPW[0][0] - 12, LOOPW[0][1]]], [{ from: 0.012, to: 0.985, count: 11, size: 128, mess: 0, ramp: 40, seed: 2 }], { seed: 3, tremor: 0.5 });
const INK = [...calmInk, ...LOOPW];
const SPIRAL = L.spiral(BLOBC[0], BLOBC[1] + 10, 470, 30, -2.3, Math.PI / 2, 500); // starts under the mark, heading right, so the line flows straight in
// Claude answers: a loop below the line in each gap between yours, like a second voice
const CLAY_CPS = [[-194, 1640], [626, 1634], [1426, 1644], [2226, 1636], [3026, 1642], [3530, 1790], SPIRAL[0]];
const SLOT = (0.985 - 0.012) * calmInk.len / 11, CLAY_BASE = L.loopy(CLAY_CPS, [], { seed: 5 }).len, cFrom = (0.012 * calmInk.len + SLOT / 2 - 26) / CLAY_BASE;
const calmClay = L.loopy(CLAY_CPS, [{ from: cFrom, to: cFrom + 10 * SLOT / CLAY_BASE, count: 10, size: 128, mess: 0, ramp: 40, seed: 2, side: -1 }], { seed: 5 });
const CLAY = [...calmClay, ...SPIRAL];
const CLAY_LEN = CLAY.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - CLAY[i - 1][0], p[1] - CLAY[i - 1][1]) : 0), 0);
const uMark = L.arcOf(INK, (calmInk.length - 1) / (INK.length - 1));
const inkWidth = (u) => lerp(22, LOOP_WIDTH * KM, smooth(clamp((u - uMark + 0.012) / 0.012)));

const PX = L.keys([[T.calm, 0], [T.calm + 0.05, 0], [T.clear, 2350], [T.settle, M.x - CX], [T.settle + 0.1, M.x - CX]]);
const QY = L.keys([[T.clear, 0], [T.clear + 0.2, 0], [T.settle, M.y - CY], [T.settle + 0.1, M.y - CY]]);
const iAtX = (path, n, x) => fAtX(path.base, x) * (n - 1); // index along a loopy line where its base reaches x
// the pens keep their place on screen (x 880 and 906) until each reaches the mark, then the ink writes its loop and the clay coils
const reach = (x) => T.clear + (x - PX(T.clear)) / 330;
const tInk = reach(calmInk.base[calmInk.base.length - 1][0] - 880), tClay = reach(SPIRAL[0][0] - 906);
const HI = L.keys([[T.calm, iAtX(calmInk, calmInk.length, 880)], [T.clear, iAtX(calmInk, calmInk.length, PX(T.clear) + 880)], [tInk, calmInk.length - 1], [32.3, INK.length - 1], [32.4, INK.length - 1]]);
const c0 = calmClay.length - 1, nS = SPIRAL.length;
const HC = L.keys([[T.calm, iAtX(calmClay, calmClay.length, 906)], [T.clear, iAtX(calmClay, calmClay.length, PX(T.clear) + 906)], [tClay, c0], [30.6, c0 + nS * 0.22], [T.coil[1], c0 + nS * 0.45], [T.coil[2], c0 + nS * 0.62], [T.coil[3], c0 + nS * 0.8], [T.coil[4], c0 + nS - 1], [T.coil[4] + 0.1, c0 + nS - 1]]);
const tail = (t) => smooth(tween(t, 31.6, 34.0)); // once the mark is written, both lines' tails draw in after them
const inkTo = (t) => L.arcOf(INK, HI(t) / (INK.length - 1)), clayTo = (t) => L.arcOf(CLAY, HC(t) / (CLAY.length - 1));
let TGT = null;
function targets() { // the calm lines as they stand when the untangling ends, cut at the pen heads
  if (TGT) return TGT;
  const ci = Math.round(HI(T.calm)), cc = Math.round(HC(T.calm));
  TGT = { ink: L.resample(INK.slice(0, ci + 1), N_INK), clay: L.resample(CLAY.slice(0, cc + 1), N_CLAY), rib: L.resample(RIB.slice(0, Math.round(RIB_TO(T.flip) * (RIB.length - 1)) + 1), N_CLAY) };
  return TGT;
}
const untangle = (t) => t < T.flip ? 0.16 * smooth(tween(t, 16.1, T.flip)) : lerp(0.16, 1, 1 - (1 - tween(t, T.flip, T.calm, ease.linear)) ** 5); // loosens fast, settles slowly

// Duet's tasks: what the pile turned into
const ROWS = [
  { y: 800, title: 'Venue contract', sub: 'One clause needs your OK.', sub2: 'Approved. Reply sent.', kind: 'hand', time: 'now', action: 'Approve', apps: ['mail'] },
  { y: 972, title: 'Offsite agenda', sub: 'Adding both speakers’ bios.', sub2: 'Both bios added.', kind: 'spin', time: '2m', apps: ['calendar', 'chat'] },
  { y: 1144, title: 'Expense report', sub: 'Filed. Nothing missing.', kind: 'done', time: '9:12', apps: ['doc', 'receipt', 'bell', 'card'] },
];
const lift = (t, i) => ease.leave(tween(t, T.clear + i * 0.06, T.clear + 0.55 + i * 0.06));
// When the work is done each row folds into its tick, which drops onto Claude's line and rides it home into the mark.
const FOLD = [28.5, 28.62, 28.74];
const fold = (t, i) => tween(t, FOLD[i], FOLD[i] + 0.42, ease.linear);
function ticks(ctx, t, P, Q) {
  const [tx, ty] = L.ROW_TICK(900);
  ROWS.forEach((r, i) => {
    const t0 = FOLD[i] + 0.42; if (t < t0) return;
    const fly = ease.inOut(tween(t, t0, t0 + 0.75)), home = tween(t, 33.7 + i * 0.1, 34.05 + i * 0.1, ease.leave);
    if (home >= 1) return;
    const u = Math.max(0, clayTo(t) - (70 + 80 * (2 - i)) / CLAY_LEN), [lx, ly] = L.along(CLAY, u);
    const x = lerp(CX + tx + P, lx, fly), y = lerp(r.y + ty + Q, ly, fly) - Math.sin(Math.PI * fly) * 90;
    L.tick(ctx, x, y, { s: lerp(1, 0.8, fly) * (1 - home), alpha: 1 - home });
  });
}
// every pane that was on screen when the music stopped, where it was
let FROZEN = null;
function frozen() {
  if (FROZEN) return FROZEN;
  FROZEN = [...FN.map((n) => ({ n, p: focusNote(n, T.stop) })), ...KN.map((n) => ({ n, p: knotNote(n, T.stop) }))].filter(({ p }) => p.a > 0.5 && onScreen(p, 200))
    .map(({ n, p }, i) => ({ n, p, r: ROWS.findIndex((r) => r.apps.includes(n.app)), i }));
  return FROZEN;
}

function paperWorld(ctx, t) {
  const frame = Math.round(t * 30);
  F.setLight({ x: 200, y: -300, color: '#ffffff', power: 1 });
  L.paper(ctx, film, frame);
  const gone = tween(t, T.tile, T.tile + 0.3);
  L.cloud(ctx, 930, 330 - lift(t, 0) * 200, 640, 0.5 * (1 - gone) * tween(t, T.flip, T.flip + 1.2));
  L.cloud(ctx, 80, 1800, 520, 0.26 * (1 - gone), [[K.heather, 0, 0, 1], [K.cactus, 0.4, -0.2, 0.6]]);
  paperLines(ctx, t);

  // the panes from the dark fold down into the three tasks
  frozen().forEach(({ n, p, r, i }) => {
    const t0 = T.flip + 0.1 + i * 0.05, t1 = T.rows[r] + 0.05, k = ease.inOut(tween(t, t0, t1));
    if (k >= 1) return;
    L.paperNote(ctx, { ...n, x: lerp(p.x, CX, k), y: lerp(p.y, ROWS[r].y, k), s: lerp(p.s, 0.9, k), rot: lerp(p.rot, 0, k), count: 0, alpha: 1 - smooth(tween(k, 0.6, 1)) });
  });
  ROWS.forEach((r, i) => {
    const k = tween(t, T.rows[i] - 0.06, T.rows[i] + 0.3, ease.arrive);
    if (k <= 0) return;
    const done = i === 1 ? tween(t, T.work, T.work + 0.35) : i === 0 ? tween(t, T.ok + 0.05, T.ok + 0.45) : 1;
    L.row(ctx, { ...r, x: CX, y: r.y, s: lerp(0.6, 1, k), alpha: clamp(k * 2.5), t, done, fold: fold(t, i), show: i === 0 ? tween(t, T.ask, T.ask + 0.3) : 0, press: tween(t, T.ok - 0.06, T.ok + 0.12), tap: tween(t, T.ok - 0.08, T.ok + 0.5, ease.linear) });
  });

  // words
  const say = (s, y, t0, i) => { const up = lift(t, i); if (up < 1) U.line(ctx, s, 90, y - up * 160, { size: 104, color: K.ink, pale: '#d9d3c4', progress: tween(t, t0 - 0.1, t0 + 0.5), alpha: 1 - up }); };
  say('You lead.', 300, T.lead, 0); say('Claude plays', 416, T.plays, 0); say('the other part.', 532, T.other, 1);
}
// the two lines on paper, behind the interface
function paperLines(ctx, t) {
  const P = PX(t), Q = QY(t);
  ctx.save(); ctx.translate(-P, -Q);
  if (t < T.calm) {
    const k = untangle(t), G = targets();
    L.ribbon(ctx, L.blend(G.rib, G.clay, ease.inOut(tween(t, T.flip, T.calm))), { width: 30, solid: true, fade: 1, seed: 6, turn: 0.8, phase: t * 1.2 });
    L.ink(ctx, L.blend(srcInk(), G.ink, k), { width: lerp(20 * KZ, 22, k), color: K.ink, pressure: 0.15, seed: 8 });
  } else {
    const coilFade = 1 - smooth(tween(t, 33.5, 34.3));
    if (coilFade > 0) L.ribbon(ctx, CLAY, { from: L.arcOf(CLAY, c0 / (CLAY.length - 1)) * tail(t), to: clayTo(t), width: 30, solid: true, fade: 1, seed: 6, turn: 0.8, phase: t * 1.2, alpha: coilFade, depth: (u) => lerp(1, 0.75, smooth(clamp((u - 0.8) / 0.2))) });
    ticks(ctx, t, P, Q);
    blobArt(ctx, BLOBC, KM, t, smooth(tween(t, T.blob, 34.3)));
    const clean = smooth(tween(t, 33.85, 34.4)); // your hand-drawn loop settles into the mark's own line
    if (t < 34.45) L.ink(ctx, INK, { from: uMark * tail(t), to: inkTo(t), width: inkWidth, color: K.ink, pressure: 0.15, seed: 8 });
    U.mark(ctx, M.x, M.y, 1000, { tile: 0, blob: 0, loop: clean, loopColor: K.ink });
  }
  ctx.restore();
}
// Claude's colour gathered into the blob of the mark: clay with a slow cloud moving inside.
function blobArt(ctx, [bx, by], k, t, a) {
  if (a <= 0.003) return;
  ctx.save();
  ctx.translate(bx, by); const g = lerp(0.88, 1, F.ease.arrive(a)); ctx.scale(g, g); ctx.translate(-bx, -by);
  ctx.translate(M.x - 81 * k, M.y - 81 * k); ctx.scale(k, k);
  const p = new Path2D(LOGO.blob);
  ctx.globalAlpha *= a; ctx.fillStyle = K.clay; ctx.fill(p);
  ctx.clip(p);
  const u = t * 0.25;
  [[K.peach, 60 + 18 * Math.sin(u), 55 + 12 * Math.cos(u * 1.3), 46, 0.55], [K.clayDark, 110 + 10 * Math.cos(u), 120 + 8 * Math.sin(u * 0.8), 52, 0.5]].forEach(([c, x, y, r, al]) => {
    const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, al)); gr.addColorStop(1, rgba(c, 0)); ctx.fillStyle = gr; ctx.fillRect(0, 0, 162, 162);
  });
  ctx.restore();
}

// =====================================================================================
// THE END: the paper was the icon's tile. It lands on the dark page; the name opens beside it.
// =====================================================================================
const LOCK = (() => { const I = 168, h = I * U.LOCKUP.word, gap = I * U.LOCKUP.gap, w = I + gap + U.WORD_W * h, x0 = CX - w / 2; return { I, h, iconX: x0 + I / 2, wordX: x0 + I + gap, y: 860 }; })();
function endScene(ctx, t) {
  const e = ease.arrive(tween(t, T.tile, T.irisEnd));
  if (t < T.irisEnd) { // the dark closes in to the tile
    const s = lerp(2600, 1000, e), r = lerp(0, 36.45 * KM, e);
    ctx.save();
    // the dark page, with the tile cut out of it
    const x = CX - s / 2, y = CY - s / 2;
    ctx.beginPath(); ctx.rect(-10, -10, W + 20, H + 20);
    ctx.moveTo(x + r, y); ctx.arcTo(x + s, y, x + s, y + s, r); ctx.arcTo(x + s, y + s, x, y + s, r); ctx.arcTo(x, y + s, x, y, r); ctx.arcTo(x, y, x + s, y, r); ctx.closePath();
    ctx.clip('evenodd');
    L.night(ctx, film, Math.round(t * 30), { key: 0.55, cool: 0.8 });
    ctx.restore();
    return;
  }
  F.setLight({ x: 1150, y: 2150, color: '#ffe9dc', power: 0.6 });
  L.night(ctx, film, Math.round(t * 30), { key: 0.55, cool: 0.8 });
  const m = ease.inOut(tween(t, T.name, T.name + 0.62)), push = lerp(1, 1.03, smooth(tween(t, T.line, T.end)));
  ctx.save(); ctx.translate(CX, CY); ctx.scale(push, push); ctx.translate(-CX, -CY);
  const big = 1000 * lerp(1, 0.94, smooth(tween(t, T.irisEnd, T.name + 0.25, ease.linear))); // the landed tile keeps settling back, never waits
  const size = lerp(big, LOCK.I, m), x = lerp(CX, LOCK.iconX, m), y = lerp(CY, LOCK.y, m);
  U.mark(ctx, x, y, size, { blob: 0, loop: 0, tileColor: K.paper });
  const fibre = 1 - smooth(tween(t, T.name, T.name + 0.5)); // the paper's grain, fading as it becomes the icon
  if (fibre > 0) { ctx.save(); ctx.translate(x - 81 * size / 162, y - 81 * size / 162); ctx.scale(size / 162, size / 162); ctx.clip(new Path2D(LOGO.tile)); ctx.scale(162 / size, 162 / size); ctx.translate(-(x - 81 * size / 162), -(y - 81 * size / 162)); ctx.globalAlpha *= fibre; L.paper(ctx, film, Math.round(t * 30)); ctx.restore(); }
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 1000, size / 1000); ctx.translate(-M.x, -M.y); // the mark's world, placed on the tile
  blobArt(ctx, BLOBC, KM, t, 1);
  ctx.restore();
  U.mark(ctx, x, y, size, { tile: 0, blob: 0 });
  const wr = tween(t, T.name + 0.42, T.name + 1.05, ease.arrive); // the name opens once the icon has nearly landed
  U.wordmark(ctx, LOCK.wordX, LOCK.y, LOCK.h, { color: K.paper, reveal: wr, alpha: clamp(wr * 3) });
  U.line(ctx, 'Work has a new rhythm.', CX, 1030, { size: 60, color: K.cream, pale: '#4a4843', align: 'center', progress: tween(t, T.line, T.line + 0.7) });
  const b = tween(t, T.button, T.button + 0.45, ease.arrive);
  U.button(ctx, 'Try Claude Duet', CX, 1210, { alpha: clamp(b * 3), grow: b, dark: false });
  ctx.restore();
}

// =====================================================================================
// the scenes
// =====================================================================================
const gather = (t) => smooth(tween(t, T.stop + 0.12, T.hit, ease.linear));
function darkScene(ctx, t) {
  if (t < T.stop) return oldWorld(ctx, t);
  // after the stop: the line is drawn on screen from its frozen shape, the ribbon arrives
  const to = RIB_TO(t), started = t >= T.hit, head = started ? L.along(RIB, to) : SPARK;
  const pts = started ? RIB.filter((_, i) => i % 24 === 0 && i / (RIB.length - 1) <= to) : [];
  const near = (p) => { let best = null, d = 1e9; for (const q of pts) { const dd = Math.hypot(q[0] - p.x, q[1] - p.y); if (dd < d) { d = dd; best = q; } } return best ? [best, clamp(1.15 - d / 650) * tween(t, T.hit, T.hit + 0.4)] : [[0, 0], 0]; };
  const split = 0.5, part = (ctx2, a, b, parts) => started && b > a && L.ribbon(ctx2, RIB, { ...RIB_STYLE, from: a, to: b, phase: 0.6 + t * 1.2, round: b >= to, parts });
  oldWorld(ctx, t, {
    key: 1 - 0.8 * gather(t),
    light: started ? { at: near, warm: tween(t, T.hit, T.hit + 1) } : null,
    ribbonBehind: (c) => { part(c, 0, to, 'glow'); part(c, 0, Math.min(to, split), 'body'); },
    lineFn: untangle(t) > 0 ? (c) => L.ink(c, L.blend(srcInk(), targets().ink, untangle(t)), { width: 20 * KZ, dry: 0.5 * (1 - untangle(t)), seed: 8 }) : null,
    ribbonFront: (c) => { if (to > split) part(c, split - 0.004, to, 'glow body head'); }, // in front of the knot the light glows over your ink
  });
  // in the silence the room's warm light, low in the corner, gathers into one hot point: Claude's line starts there
  const e = ease.inOut(gather(t)), out = tween(t, T.hit, T.hit + 0.25);
  if (e > 0 && out < 1) {
    const x = lerp(1130, SPARK[0], e), y = lerp(2010, SPARK[1], e), R = lerp(820, 130, e) * (1 + 0.06 * noise(t * 17, 2)), a = 1 - out;
    F.layer(ctx, { blur: lerp(30, 6, e), composite: 'screen' }, (c) => {
      const g = c.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, rgba(K.core, lerp(0.1, 0.95, e) * a)); g.addColorStop(0.22, rgba(K.clay, lerp(0.12, 0.5, e) * a)); g.addColorStop(1, rgba(K.clay, 0));
      c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
    });
  }
  flood(ctx, t, head);
}
// the light blooms until it fills the frame: the brightest frame, then paper
function flood(ctx, t, from = [CX, KSY]) {
  const up = Math.pow(smooth(tween(t, 16.95, T.flip)), 1.6), down = ease.arrive(tween(t, T.flip, T.flip + 0.7));
  const a = t < T.flip ? up : 1 - down;
  if (a <= 0.003) return;
  const [x, y] = t < T.flip ? [lerp(from[0], CX, up), lerp(from[1], KSY, up)] : [CX, KSY], r = lerp(120, 2600, t < T.flip ? up : 1);
  ctx.save();
  if (t < T.flip) ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba('#fffaf6', a)); g.addColorStop(0.35, rgba(K.core, a * 0.95)); g.addColorStop(0.7, rgba(K.peach, a * 0.8)); g.addColorStop(1, rgba(K.peach, a * 0.6 * up));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function brightScene(ctx, t) {
  paperWorld(ctx, t);
  flood(ctx, t);
}

const POPS = [...FN, ...KN, SWITCH].map((n) => n.t); // every moment a new pane lands
const CHAPTERS = [['Tempo', 0, 3.62], ['Pile-up', 3.62, 7.53], ['Rush', 7.53, 10.55], ['Knot', 10.55, 14.47], ['Handoff', 14.47, 17.48], ['Untangle', 17.48, 21.09], ['Lead', 21.09, 24.75], ['Other part', 24.75, 28.34], ['Gather', 28.34, 31.9], ['Mark', 31.9, 35.45], ['Logo', 35.45, 40]];

film = F.defineFilm({
  title: 'Claude Duet', duration: T.end, fps: 30, seed: 11, width: W, height: H,
  fonts: U.FONTS,
  music: { path: '../../music/duet-cut.wav', gain: 0.85 },
  chapters: CHAPTERS,
  peaks: [
    { from: 0, to: 5, samples: 6 }, { from: 5, to: 10.6, samples: 10 }, { from: 10.6, to: T.stop, samples: 8 },
    { from: T.hit - 0.02, to: 16.0, samples: 24 }, { from: 16.0, to: 17.2, samples: 10 }, { from: 17.2, to: T.calm, samples: 10 },
    { from: T.calm, to: T.clear, samples: 6 }, { from: T.clear, to: 32.4, samples: 10 }, { from: 32.4, to: 34.4, samples: 6 },
    { from: T.tile - 0.05, to: T.irisEnd + 0.05, samples: 32 }, { from: T.name, to: T.name + 0.7, samples: 16 },
  ],
  scenes: [
    { id: 'dark', from: 0, to: T.flip, draw: darkScene },
    { id: 'paper', from: T.flip, to: T.irisEnd, draw: brightScene },
    { id: 'end', from: T.tile, to: T.end, draw: endScene },
  ],
  post: (ctx, t) => {
    const S = F.renderScale(); ctx.setTransform(S, 0, 0, S, 0, 0);
    const paper = t >= T.flip && t < T.irisEnd;
    L.lens(ctx, film, Math.round(t * 30), paper ? { bloom: 0, vig: 0.1, vigColor: '#5a4a3a' } : { bloom: t > T.tile ? 0.12 : 0.24, threshold: 0.6, vig: 0.5 });
  },
  cues: [
    { t: 0.12, type: 'whoosh', gain: 0.35 },
    ...FN.map((n) => ({ t: n.t + 0.02, type: 'pop', gain: 0.5, pan: clamp((60 + n.dx) / 700, -0.5, 0.5) })), { t: 6.75, type: 'pop', gain: 0.5 },
    ...FLIPS.filter((f) => { const p = focusNote({ ...SWITCH, rot: 0 }, f); return p.x > -150 && p.x < W + 150; }).map((f, i) => ({ t: f + 0.07, type: 'tap', gain: 0.45, pan: 0.3 * Math.sin(i * 1.7) })), // only while the switches are in view
    ...FRONT.map((n) => ({ t: n.t + 0.15, type: 'whoosh', gain: 0.55 })), // heard just after each near pane passes the middle
    ...KN.map((n, i) => ({ t: n.t + 0.03, type: 'pop', gain: 0.6, pan: n.fx < 0 ? -0.5 : 0.5 })),
    ...PINGS.filter((p) => p > 4.5 && !POPS.some((q) => Math.abs(q - p) < 0.08)).map((p) => ({ t: p + 0.04, type: 'tick', gain: 0.3 })), // counters climbing, only where no new pane pops
    ...TODO.beats.filter((b) => !POPS.some((q) => Math.abs(q - b) < 0.05)).map((b) => ({ t: b + 0.02, type: 'tick', gain: 0.35, pan: 0.2 })), // to-do rows
    // the silence: the warm light gathers, rises into the re-entry, and the line of light rushes in
    { t: 15.08, type: 'shimmer', gain: 0.4, pan: 0.4 }, { t: T.hit - 0.02, type: 'rise', gain: 0.5 }, { t: T.hit + 0.18, type: 'whoosh', gain: 1.1 }, { t: 16.2, type: 'shimmer', gain: 0.45 },
    { t: T.flip - 0.08, type: 'whoosh', gain: 0.6 }, { t: T.flip, type: 'chime', gain: 0.9 },
    ...T.rows.map((r) => ({ t: r + 0.05, type: 'tap', gain: 0.8 })),
    ...[T.lead, T.plays, T.other].map((w) => ({ t: w + 0.1, type: 'tap', gain: 0.25 })), // words arrive quietly
    { t: T.work + 0.05, type: 'pop', gain: 0.7 }, // the spinner turns into a tick
    { t: T.ask + 0.05, type: 'pop', gain: 0.4 }, { t: T.ok - 0.01, type: 'tap', gain: 0.9 }, { t: T.ok + 0.3, type: 'pop', gain: 0.6 }, // Approve appears, your tap, done
    { t: T.clear + 0.25, type: 'whoosh', gain: 0.5 },
    ...FOLD.map((f, i) => ({ t: f + 0.38, type: 'pop', gain: 0.4, pan: -0.3 })), // rows fold into ticks
    ...FOLD.map((f) => ({ t: f + 1.17, type: 'tick', gain: 0.35 })), // and land on Claude's line
    ...T.coil.slice(1, 4).map((c) => ({ t: c, type: 'tick', gain: 0.5 })),
    { t: 33.0, type: 'shimmer', gain: 0.35 }, ...[33.9, 34.0, 34.1].map((h) => ({ t: h, type: 'tick', gain: 0.3 })), // the blob fills, the ticks go home
    { t: T.tile - 0.05, type: 'whoosh', gain: 0.6 }, { t: T.tile + 0.02, type: 'thud', gain: 1.3 },
    { t: T.name + 0.1, type: 'chime', gain: 1.0 }, { t: T.line + 0.1, type: 'tap', gain: 0.25 }, { t: T.button + 0.1, type: 'pop', gain: 0.7 },
  ],
  sound: { gain: 1 },
});
export default film;
// for the diagrams page (tools/diagrams.mjs): the camera and the beats
export const DIAG = { T, cam, PX, QY, PINGS };
