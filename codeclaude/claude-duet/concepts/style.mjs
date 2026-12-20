// Style frames for "Two lines, one rhythm": three full-size stills at the new bar (see ART-DIRECTION.md).
//   node concepts/style.mjs [--scale 1] [--only 2]  ->  concepts/style/1.jpg, 2.jpg, 3.jpg
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
globalThis.Path2D ??= Path2D;
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as F from '../engine/index.js';
import { addFace, faceName } from '../engine/draw.js';
import * as U from '../film/duet/ui.js';
import * as L from '../film/duet/look.js';

const here = dirname(fileURLToPath(import.meta.url)), film = { width: 1080, height: 1920 };
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const S = Number(arg('--scale', 1)), only = arg('--only', null);
F.setCanvasFactory((w, h) => createCanvas(w, h)); F.setRenderScale(S);
for (const f of U.FONTS) { GlobalFonts.registerFromPath(resolve(here, '../film/duet', f.path), faceName(f.family, f.weight)); addFace(f.family, f.weight); }
const { lerp, clamp, smooth } = F, { K } = L;

// The line in depth: thick and blurred in front, sharp in the focus plane, thin and soft far away.
function inDepth(ctx, pts, steps, opts) {
  for (const [from, to, blur, alpha = 1, color = opts.color] of steps) {
    if (blur > 0.4) F.blurLayer(ctx, blur, (c) => L.ink(c, pts, { ...opts, from, to, color, dry: 0 }), { alpha });
    else L.ink(ctx, pts, { ...opts, from, to, color, alpha });
  }
}

// ---------- 1. Everything, all at once (dark, about 0:09) ----------
function one(ctx) {
  F.setLight({ x: 1150, y: 2150, color: '#ffe9dc', power: 0.9 });
  L.night(ctx, film, 11);
  const line = L.loopy([[-160, 2100], [80, 1840], [300, 1560], [470, 1330], [640, 1110], [800, 900], [930, 700], [1040, 500], [1150, 320], [1260, 160]], [
    { from: 0.08, to: 0.2, count: 2, size: 80, mess: 0.3, seed: 2 },
    { from: 0.3, to: 0.65, count: 10, size: 92, mess: 1, seed: 4, ramp: 3, zig: 70, zigCount: 21 },
    { from: 0.72, to: 0.93, count: 5, size: 24, mess: 0.7, seed: 7 },
  ], { seed: 3, tremor: 1.3 });
  const wid = (u) => lerp(56, 7, smooth(clamp(u * 1.06)));

  // far: small, soft, dimmer
  F.blurLayer(ctx, 8, (c) => {
    L.ink(c, line, { from: 0.68, to: 1, width: wid, color: '#6f6c65' });
    L.note(c, { x: 840, y: 470, s: 0.46, rot: 0.05, app: 'bell', title: 'Reminder', body: 'Launch update: you said today.', time: 'now', glass: false, alpha: 0.55 });
    L.note(c, { x: 230, y: 560, s: 0.48, rot: -0.06, app: 'doc', title: 'Customer proposal', body: 'Ines left 4 comments.', time: '1h', glass: false, alpha: 0.5 });
    L.note(c, { x: 920, y: 1020, s: 0.44, rot: 0.08, app: 'receipt', title: 'Expense report', body: 'Missing 2 receipts.', time: '3h', glass: false, alpha: 0.5 });
    L.note(c, { x: 170, y: 1260, s: 0.46, rot: -0.03, app: 'mail', title: 'Vendor renewal', body: 'Please confirm by Friday.', time: '1d', glass: false, alpha: 0.45 });
  });
  F.blurLayer(ctx, 3.2, (c) => {
    L.ink(c, line, { from: 0.61, to: 0.7, width: wid, color: '#b3afa4' });
    L.note(c, { x: 330, y: 700, s: 0.62, rot: -0.05, app: 'calendar', title: 'Pricing review', body: 'Today at 10 am · 5 people', time: '9:41', glass: false, alpha: 0.85 });
  });
  L.switches(ctx, { x: 790, y: 640, s: 0.6, rot: 0.035, rows: [['Do Not Disturb', 0], ['Allow notifications', 1], ['Badges', 1]] });

  // focus: the knot, and the notes it is tangled in
  L.ink(ctx, line, { from: 0.205, to: 0.66, width: wid, dry: 0.55, seed: 3 });
  L.note(ctx, { x: 450, y: 890, s: 0.8, rot: -0.035, app: 'chat', title: '#launch', body: 'Tomas: is the pricing page ready for review?', time: 'now', count: 12, stack: 2 });
  L.note(ctx, { x: 640, y: 1600, s: 0.82, rot: 0.045, app: 'mail', title: 'Ines Okafor', body: 'Do you have time for a call this week?', time: '2m', count: 48, stack: 1 });

  // front: big and out of focus
  for (const [a, b, bl] of [[0.165, 0.215, 3], [0.12, 0.17, 7], [0.075, 0.125, 12], [0.035, 0.08, 18], [0, 0.04, 25]]) F.blurLayer(ctx, bl, (c) => L.ink(c, line, { from: a, to: b, width: wid }));
  F.blurLayer(ctx, 24, (c) => {
    L.note(c, { x: 1010, y: 1820, s: 1.4, rot: -0.07, bare: true, alpha: 0.95 });
  });

  U.line(ctx, 'Everything,', 90, 260, { size: 104, color: K.cream });
  U.line(ctx, 'all at once.', 90, 376, { size: 104, color: K.cream });
  L.lens(ctx, film, 11, { bloom: 0.2, threshold: 0.7, vig: 0.5 });
}

// ---------- 2. The handoff (dark, about 0:16) ----------
function two(ctx) {
  F.setLight({ x: 1150, y: 2150, color: '#ffe9dc', power: 0.8 });
  L.night(ctx, film, 23, { key: 0.7, warmAt: [560, 1100], warm: 1 });
  const knot = L.loopy([[-220, 1580], [150, 1340], [420, 1180], [620, 1050], [860, 870], [1100, 700], [1320, 560]], [
    { from: 0.27, to: 0.67, count: 8, size: 96, mess: 0.95, seed: 4 },
  ], { seed: 3, tremor: 1.1 });
  const light = L.spline([[1340, 2060], [1010, 1730], [650, 1560], [300, 1450], [110, 1190], [160, 880], [420, 700], [760, 740], [930, 960], [820, 1190], [570, 1190], [400, 990], [350, 730], [390, 470]], 50);

  F.blurLayer(ctx, 8, (c) => {
    L.note(c, { x: 820, y: 300, s: 0.5, rot: 0.06, app: 'calendar', title: 'Pricing review', body: 'Today at 10 am · 5 people', time: '9:41', glass: false, alpha: 0.5 });
    L.note(c, { x: 240, y: 1820, s: 0.5, rot: -0.05, app: 'doc', title: 'Customer proposal', body: 'Ines left 4 comments.', time: '1h', glass: false, alpha: 0.45 });
  });
  // Claude's light arrives behind your line, goes round it, then comes through it
  const R = { width: 36, seed: 5, fade: 1 };
  L.ribbon(ctx, light, { ...R, parts: 'glow' });
  L.ribbon(ctx, light, { ...R, to: 0.56, round: false, parts: 'body' });
  L.ink(ctx, knot, { width: (u) => lerp(30, 16, u), dry: 0.55, seed: 3 });
  const head = L.ribbon(ctx, light, { ...R, from: 0.555, parts: 'body head' });

  // the panes it passes catch its light
  const A = { x: 650, y: 330, s: 0.78, rot: -0.04, w: 880, h: 172 }, B = { x: 690, y: 1735, s: 0.86, rot: 0.03, w: 880, h: 172 };
  L.note(ctx, { ...A, app: 'mail', title: 'Legal', body: 'Two questions on the renewal before we sign.', time: '2m', count: 3 });
  L.claylit(ctx, A, head, 1);
  L.note(ctx, { ...B, app: 'chat', title: 'Sam', body: 'Can we move the offsite? Two people can’t come.', time: '4m' });
  L.claylit(ctx, B, L.along(light, 0.08), 0.9);

  F.blurLayer(ctx, 24, (c) => L.note(c, { x: 1230, y: 1240, s: 1.35, rot: 0.1, bare: true, alpha: 0.8 }));
  L.lens(ctx, film, 23, { bloom: 0.38, threshold: 0.55, vig: 0.55 });
}

// ---------- 3. One rhythm (paper, about 0:28) ----------
function three(ctx) {
  F.setLight({ x: 200, y: -300, color: '#ffffff', power: 1 });
  L.paper(ctx, film, 31);
  L.cloud(ctx, 930, 330, 640, 0.5);
  L.cloud(ctx, 80, 1800, 520, 0.28, [[K.heather, 0, 0, 1], [K.cactus, 0.4, -0.2, 0.6]]);

  U.line(ctx, 'You lead.', 90, 300, { size: 104, color: K.ink });
  U.line(ctx, 'Claude plays', 90, 416, { size: 104, color: K.ink });
  U.line(ctx, 'the other part.', 90, 532, { size: 104, color: K.ink });

  U.task(ctx, { x: 540, y: 800, w: 900, title: 'Venue contract', sub: 'One clause needs your OK.', kind: 'hand', time: 'now' });
  U.task(ctx, { x: 540, y: 972, w: 900, title: 'Offsite agenda', sub: 'Adding both speakers’ bios.', kind: 'spin', time: '2m', t: 0.3 });
  U.task(ctx, { x: 540, y: 1144, w: 900, title: 'Expense report', sub: 'Filed. Nothing missing.', kind: 'done', time: '9:12' });

  // one rhythm: the same loops, written together, a hand's width apart
  const base = [[-140, 1640], [260, 1610], [640, 1590], [1000, 1560], [1240, 1530]];
  const zone = { from: 0.27, to: 0.75, count: 2, size: 150, mess: 0, ramp: 4 };
  const yours = L.loopy(base, [zone], { seed: 3, tremor: 0.5 });
  // Claude's line comes in from near the camera (big, out of focus) and falls into step beside yours
  const claude = L.loopy([[-420, 2200], [-120, 1830], [200, 1690], [666, 1648], [1026, 1618], [1266, 1588]], [{ ...zone, from: 0.39, to: 0.8 }], { seed: 5 });
  const cw = (u) => lerp(3.2, 1, smooth(clamp(u / 0.26)));
  for (const [a, b, bl] of [[0, 0.07, 18], [0.06, 0.12, 10], [0.11, 0.17, 5], [0.16, 0.22, 2]]) F.blurLayer(ctx, bl, (c) => L.ribbon(c, claude, { from: a, to: b, width: 30, depth: cw, solid: true, fade: 1, seed: 6, turn: 0.8, round: false }));
  L.ribbon(ctx, claude, { from: 0.21, width: 30, depth: cw, solid: true, fade: 1, seed: 6, turn: 0.8 });
  L.ink(ctx, yours, { width: 22, color: K.ink, pressure: 0.15, seed: 8 });
  L.lens(ctx, film, 31, { bloom: 0, vig: 0.1, vigColor: '#5a4a3a' });
}

const out = resolve(here, 'style'); mkdirSync(out, { recursive: true });
for (const [n, fn] of [['1', one], ['2', two], ['3', three]]) {
  if (only && only !== n) continue;
  const t0 = Date.now(), c = createCanvas(Math.round(film.width * S), Math.round(film.height * S)), ctx = c.getContext('2d');
  ctx.setTransform(S, 0, 0, S, 0, 0);
  fn(ctx);
  writeFileSync(resolve(out, `${n}.jpg`), c.toBuffer('image/jpeg', 93));
  console.log(`frame ${n}: ${Date.now() - t0} ms`);
}
