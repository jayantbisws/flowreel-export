// Three concepts for the Claude Duet film, five key frames each, drawn with the film's own pieces.
//   node concepts/frames.mjs [--scale 0.5]   ->  concepts/A.jpg, B.jpg, C.jpg and concepts/frames/*.png
import { createCanvas, GlobalFonts, Path2D } from '@napi-rs/canvas';
globalThis.Path2D ??= Path2D;
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as F from '../engine/index.js';
import { addFace, faceName } from '../engine/draw.js';
import * as U from '../film/duet/ui.js';

const here = dirname(fileURLToPath(import.meta.url)), film = { width: 1080, height: 1920 };
const scale = Number(process.argv[process.argv.indexOf('--scale') + 1]) || 0.5;
F.setCanvasFactory((w, h) => createCanvas(w, h)); F.setRenderScale(scale);
for (const f of U.FONTS) {
  GlobalFonts.registerFromPath(resolve(here, '../film/duet', f.path), faceName(f.family, f.weight)); addFace(f.family, f.weight);
}
const { C, SERIF } = U, { lerp, clamp, smooth } = F, CX = 540;

// ---------- worlds ----------
function dark(ctx, { glow = 1, cool = 0, frame = 0 } = {}) {
  F.setLight({ x: 980, y: 2100 });
  F.stage(ctx, film, { base: '#0b0a09', light: '#2b211b', lx: 0.96, ly: 1.02, reach: 1.05, amount: glow });
  F.haze(ctx, 1080, 1980, 1000, C.clay, 0.16 * glow * (1 - cool));
  F.haze(ctx, 0, 2000, 900, C.heather, 0.07 * glow);
  F.grain(ctx, 0.07, frame);
}
function paper(ctx, { bloom = 0, bx = 840, by = 300, frame = 0 } = {}) {
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, 1080, 1920);
  if (bloom > 0) cloud(ctx, bx, by, 760, bloom);
  F.grain(ctx, 0.035, frame);
}
// Soft clouded colour in Claude's tones, the chapter mark: drawn as overlapping blurred blobs.
function cloud(ctx, x, y, r, a) {
  F.blurLayer(ctx, r * 0.22, (c) => {
    [[C.peach, 0, 0, 1], [C.clay, -0.32, 0.2, 0.62], [C.heather, 0.36, -0.12, 0.7], [C.cactus, 0.1, 0.42, 0.5]].forEach(([col, dx, dy, k]) => {
      const g = c.createRadialGradient(x + dx * r, y + dy * r, 0, x + dx * r, y + dy * r, r * k);
      g.addColorStop(0, F.rgba(col, 0.85 * a)); g.addColorStop(1, F.rgba(col, 0));
      c.fillStyle = g; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    });
  });
}
const say = (ctx, l1, l2, y, o = {}) => { U.line(ctx, l1, 90, y, { size: 104, ...o }); if (l2) U.line(ctx, l2, 90, y + 118, { size: 104, ...o }); };

// ---------- the mess, shared by A and C ----------
const R = F.rng(5);
const NOTES = [
  ['mail', 'Legal', 'Two questions on the renewal before we sign.', '2m', 3],
  ['chat', '#launch', 'Tomas: is the pricing page ready for review?', 'now', 12],
  ['calendar', 'Pricing review', 'Today at 10 am · 5 attendees', '9:41', 0],
  ['chat', 'Sam', 'Can we move the offsite? Two people can’t come.', '4m', 0],
  ['mail', 'Ines Okafor', 'Do you have time for a call this week?', '12m', 48],
  ['doc', 'Customer proposal', 'Ines left 4 comments.', '1h', 0],
  ['bell', 'Reminder', 'Launch update: you said today.', 'now', 0],
  ['card', 'Expense report', 'Missing 2 receipts.', '3h', 0],
  ['chat', '#pricing', '9 new messages', 'now', 9],
  ['mail', 'Vendor renewal', 'Please confirm by Friday.', '1d', 0],
];
const HANG = NOTES.map((n, i) => ({ n, x: R.range(160, 920), y: 560 + i * 118 + R.range(-30, 30), rot: R.range(-0.2, 0.2), s: R.range(0.62, 0.82), from: R.range(0.05, 0.95) }));
function mess(ctx, t, { amount = 1, y = 300, blur = 0, alpha = 1, threads = true } = {}) {
  const pts = U.wave(t, { y, amp: 10, mess: amount, seed: 2 });
  const body = (c) => {
    if (threads) HANG.forEach((h) => { const a = F.pointAt(pts, h.from); U.stroke(c, [a, [h.x, h.y - 70 * h.s]], { width: 2, color: '#ffffff', alpha: 0.22 * alpha }); });
    [[180, 1430, C.sky, 'Pricing review', '10:00 – 11:00'], [430, 1500, C.plum, '1:1 with Ines', '10:30 – 11:00'], [300, 1580, C.mineral, 'Offsite planning', '10:15 – 12:00']].forEach(([x, yy, col, ti, w], i) => U.block(c, { x, y: yy, w: 400, h: 140, color: col, title: ti, when: w, rot: (i - 1) * 0.06, alpha }));
    HANG.forEach((h, i) => U.notif(c, { x: h.x, y: h.y, w: 880, app: h.n[0], title: h.n[1], body: h.n[2], time: h.n[3], count: h.n[4], rot: h.rot, s: h.s, alpha }));
    [[860, 1460, 1], [940, 1560, 0], [790, 1640, 1], [960, 1700, 0.4], [150, 1760, 1]].forEach(([x, yy, on], i) => U.toggle(c, x, yy, on, { s: 1.1, rot: (i % 2 ? 0.12 : -0.08), alpha }));
    U.stroke(c, pts, { width: 7, color: C.paper, alpha });
  };
  if (blur > 0) F.blurLayer(ctx, blur, body); else body(ctx);
}

// ---------- concept A: two lines, one rhythm ----------
const A = [
  ['0:01', 'A statement, and your line keeping time', (ctx) => {
    dark(ctx, { glow: 0.7 });
    const pts = U.wave(0.4, { y: 860, amp: 22, freq: 1.6 });
    U.stroke(ctx, pts, { width: 7, color: C.paper });
    F.glowDot(ctx, ...F.pointAt(pts, 0.62), 7, '#ffffff', 0.8, 4);
    say(ctx, 'Work has', 'a rhythm.', 1240, { color: C.paper });
  }],
  ['0:10', 'The old rhythm: everything hangs off your line', (ctx) => {
    dark(ctx);
    F.blurLayer(ctx, 16, (c) => { U.notif(c, { x: 120, y: 1840, app: 'mail', title: 'Legal', body: 'Following up on this.', rot: -0.2, s: 1.2 }); U.notif(c, { x: 1060, y: 240, app: 'chat', title: '#general', body: '31 new', rot: 0.16, s: 1.15 }); }, { alpha: 0.8 });
    mess(ctx, 4.2, { amount: 1, y: 470 });
    U.badge(ctx, 860, 700, 48, { size: 56 });
    U.line(ctx, 'Lately, it plays you.', 90, 180, { size: 76, color: C.paper });
  }],
  ['0:16', 'The break. Claude comes in first, with its own line', (ctx) => {
    dark(ctx, { glow: 0.55 });
    mess(ctx, 5.0, { amount: 0.35, y: 330, blur: 9, alpha: 0.35 });
    const mine = U.wave(5, { y: 860, amp: 6, freq: 1.2 });
    U.stroke(ctx, mine, { width: 7, color: C.paper });
    const claude = U.wave(5, { y: 940, amp: 6, freq: 1.2, seed: Math.PI, x0: 780, x1: -60 });
    U.stroke(ctx, claude, { width: 7, color: C.clay, to: 0.7, glow: 1 });
    F.orb(ctx, { x: 820, y: 940, r: 46, colors: [C.clay, C.peach, C.heather], t: 2, lit: 1, glow: 0.8 });
    say(ctx, 'Claude comes', 'to you first.', 1320, { color: C.paper });
  }],
  ['0:26', 'The new rhythm: two lines, everything in order', (ctx) => {
    paper(ctx, { bloom: 0.55, bx: 980, by: 120 });
    const mine = U.wave(8, { y: 470, amp: 16, freq: 1.4 }), claude = U.wave(8, { y: 540, amp: 16, freq: 1.4, seed: 0.9 });
    U.stroke(ctx, mine, { width: 7, color: C.ink }); U.stroke(ctx, claude, { width: 7, color: C.clay });
    const rows = [['Prep the 10 am pricing review', 'Ready for review · The pre-read and who is in the room', 'done', 'now'], ['Reply to the vendor renewal', 'Needs input · Send the reply as drafted?', 'hand', '1h'], ['Update the customer proposal', 'Working · The timeline now has two phases', 'spin', 'now']];
    rows.forEach((_, i) => { const at = F.pointAt(claude, 0.2 + i * 0.3); U.stroke(ctx, [at, [at[0], 760 + i * 176]], { width: 2, color: C.clay, alpha: 0.5 }); ctx.beginPath(); ctx.arc(at[0], at[1], 7, 0, Math.PI * 2); ctx.fillStyle = C.clay; ctx.fill(); });
    rows.forEach(([ti, sub, k, tm], i) => U.task(ctx, { x: CX, y: 760 + i * 176, title: ti, sub, kind: k, time: tm, t: 1 }));
    U.said(ctx, ['You told Tomas it would go out today.', 'I drafted the launch update.'], 100, 1300, { w: 880 });
    say(ctx, 'It catches', 'what slips.', 1680, { color: C.ink, pale: C.grey2 });
  }],
  ['0:38', 'The two lines braid into the mark. One line, one button', (ctx) => {
    paper(ctx, { bloom: 0.35, bx: 540, by: 880 });
    const k = 0.92, H = 162 * k, total = H + U.LOCKUP.gap * H + U.WORD_W * U.LOCKUP.word * H, x0 = CX - total / 2;
    U.mark(ctx, x0 + H / 2, 880, H);
    U.wordmark(ctx, x0 + H + U.LOCKUP.gap * H, 880 + 2, U.LOCKUP.word * H);
    U.line(ctx, 'Work has a new rhythm.', CX, 1100, { size: 60, color: C.ink2, align: 'center' });
    U.button(ctx, 'Try Claude Duet', CX, 1270);
  }],
];

// ---------- concept B: the score ----------
const staff = (y, { gap = 38, mess = 0, t = 0, color = C.paper, alpha = 1, width = 2.2, x0 = -60, x1 = 1140 } = {}) => {
  const lines = [];
  for (let i = 0; i < 5; i++) lines.push(U.wave(t, { y: y + i * gap, amp: 3 + mess * 30, freq: 1, mess: mess * 0.35, seed: i * 0.7, x0, x1 }));
  return (ctx) => lines.forEach((p) => U.stroke(ctx, p, { width, color, alpha }));
};
const chip = (ctx, x, y, label, { app = 'mail', dark: dk = true, rot = 0, alpha = 1, w = null } = {}) => {
  const ww = w ?? U.measure(ctx, label, { size: 30, weight: 500 }) + 104;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20 * F.renderScale(); ctx.shadowOffsetY = 8 * F.renderScale();
  F.rr(ctx, -ww / 2, -34, ww, 68, 34); ctx.fillStyle = dk ? '#262523' : '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent';
  const col = { mail: '#c4677f', chat: '#3f7f6e', calendar: '#6a4c9c', doc: '#4a6fa5', bell: '#b0603e' }[app];
  ctx.beginPath(); ctx.arc(-ww / 2 + 36, 0, 20, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
  F.icon(ctx, app, -ww / 2 + 36, 0, 22, { color: '#fff', width: 2.2 });
  U.text(ctx, label, -ww / 2 + 68, 1, { size: 30, weight: 500, color: dk ? '#f0eee6' : C.ink });
  ctx.restore();
};
const LABELS = [['Reply?', 'mail'], ['Due today', 'bell'], ['12 new', 'chat'], ['Move 1:1?', 'calendar'], ['4 comments', 'doc'], ['Sign by Fri', 'mail'], ['Call?', 'chat'], ['Prep', 'calendar'], ['Follow up', 'mail'], ['Receipts', 'doc'], ['9 new', 'chat'], ['Renewal', 'mail']];
const B = [
  ['0:01', 'Your day drawn as a score: five lines, keeping time', (ctx) => {
    dark(ctx, { glow: 0.7 });
    staff(820)(ctx);
    [[300, 858, 'Reply?', 'mail'], [640, 820, 'Prep', 'calendar']].forEach(([x, y, l, a]) => chip(ctx, x, y, l, { app: a }));
    say(ctx, 'Your day', 'has a score.', 1240, { color: C.paper });
  }],
  ['0:10', 'Too many notes: the staff buckles under them', (ctx) => {
    dark(ctx);
    staff(820, { mess: 1, t: 4 })(ctx);
    const r = F.rng(9);
    for (let i = 0; i < 34; i++) { const [l, a] = LABELS[i % LABELS.length]; chip(ctx, r.range(80, 1000), 600 + r.range(0, 560), l, { app: a, rot: r.range(-0.3, 0.3) }); }
    U.toggle(ctx, 880, 1300, 1, { s: 1.1 }); U.toggle(ctx, 220, 1340, 0, { s: 1.1, rot: 0.2 }); U.badge(ctx, 760, 560, 48, { size: 56 });
    U.line(ctx, 'Too many notes.', 90, 1600, { size: 92, color: C.paper });
  }],
  ['0:16', 'Claude takes the second part: a clay staff, joined by a brace', (ctx) => {
    dark(ctx, { glow: 0.6 });
    staff(640, { mess: 0.25, t: 5 })(ctx);
    staff(1020, { color: C.clay, x0: 120 })(ctx);
    ctx.save(); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.moveTo(96, 640); ctx.bezierCurveTo(60, 700, 110, 830, 70, 880); ctx.bezierCurveTo(110, 930, 60, 1060, 96, 1172); ctx.stroke(); ctx.restore();
    [[380, 700, 960], [600, 680, 1090], [820, 720, 1050]].forEach(([x, y0, y1], i) => { U.stroke(ctx, F.curve([x, y0 + 40], [x, y0 + 200], [x + 60, y1 - 200], [x + 60, y1 - 40]), { width: 2, color: C.clay, alpha: 0.6 }); chip(ctx, x + 60, y1, LABELS[i][0], { app: LABELS[i][1] }); });
    say(ctx, 'Claude takes', 'the other part.', 1380, { color: C.paper });
  }],
  ['0:26', 'Two staves on paper. Each bar holds one finished task', (ctx) => {
    paper(ctx, { bloom: 0.5, bx: 980, by: 140 });
    staff(520, { color: C.ink, width: 2 })(ctx); staff(900, { color: C.clay, width: 2 })(ctx);
    [90, 380, 700, 990].forEach((x) => { ctx.fillStyle = C.ink; ctx.fillRect(x, 520, 3, 152 + 228); });
    [[235, 600, 'Brief', 'doc'], [540, 560, 'Prep done', 'calendar'], [845, 610, 'Replied', 'mail'], [235, 980, 'Draft ready', 'bell'], [540, 940, 'Ines: Thu 3pm', 'calendar'], [845, 990, 'Filed', 'doc']].forEach(([x, y, l, a]) => chip(ctx, x, y, l, { app: a, dark: false }));
    say(ctx, 'Two parts.', 'One piece.', 1400, { color: C.ink, pale: C.grey2 });
  }],
  ['0:38', 'Ten lines run together into the one line of the mark', (ctx) => {
    paper(ctx, { bloom: 0.35, bx: 540, by: 880 });
    for (let i = 0; i < 10; i++) { const y = 700 + i * 36, pts = F.curve([-40, y], [220, y], [260, 880], [330, 900]); U.stroke(ctx, pts, { width: 2, color: i < 5 ? C.ink : C.clay, alpha: 0.5 }); }
    const k = 0.92, H = 162 * k, total = H + U.LOCKUP.gap * H + U.WORD_W * U.LOCKUP.word * H, x0 = CX - total / 2;
    U.mark(ctx, x0 + H / 2, 880, H); U.wordmark(ctx, x0 + H + U.LOCKUP.gap * H, 882, U.LOCKUP.word * H);
    U.line(ctx, 'Work has a new rhythm.', CX, 1100, { size: 60, color: C.ink2, align: 'center' });
    U.button(ctx, 'Try Claude Duet', CX, 1270);
  }],
];

// ---------- concept C: the knot ----------
const knot = (t, { n = 26, r = 330, x = CX, y = 860, seed = 3 } = {}) => {
  const pts = [], rr = F.rng(seed);
  const turns = Array.from({ length: n }, () => [rr.range(0, Math.PI * 2), rr.range(0.25, 1)]);
  for (let i = 0; i <= n * 18; i++) {
    const u = i / 18, k = Math.floor(u), f = u - k, [a0, d0] = turns[k % n], [a1, d1] = turns[(k + 1) % n];
    const a = lerp(a0, a1 + (a1 < a0 ? Math.PI * 2 : 0), smooth(f)) + t * 0.6, d = lerp(d0, d1, smooth(f)) * r;
    pts.push([x + Math.cos(a) * d + Math.sin(u * 2.3) * 40, y + Math.sin(a * 1.13) * d * 1.05]);
  }
  return pts;
};
const C_ = [
  ['0:01', 'One thread: your day, already looping', (ctx) => {
    dark(ctx, { glow: 0.7 });
    U.stroke(ctx, knot(0, { n: 4, r: 220 }), { width: 7, color: C.paper });
    say(ctx, 'It starts', 'with one thread.', 1300, { color: C.paper });
  }],
  ['0:10', 'Everything snags in it and it spins tighter', (ctx) => {
    dark(ctx);
    U.stroke(ctx, knot(1.4, { n: 30, r: 360 }), { width: 6, color: C.paper, alpha: 0.9 });
    HANG.slice(0, 7).forEach((h, i) => U.notif(ctx, { x: CX + Math.cos(i * 2.4) * 300, y: 860 + Math.sin(i * 2.4) * 360, app: h.n[0], title: h.n[1], body: h.n[2], time: h.n[3], rot: h.rot * 2, s: 0.6, count: h.n[4] }));
    U.toggle(ctx, 300, 1050, 1, { s: 1.1, rot: 0.3 }); U.toggle(ctx, 760, 640, 0, { s: 1.1, rot: -0.4 });
    U.stroke(ctx, knot(1.4, { n: 30, r: 360, seed: 8 }), { width: 6, color: C.paper, alpha: 0.85 });
    U.line(ctx, 'Everything snags.', 90, 1600, { size: 92, color: C.paper });
  }],
  ['0:16', 'Claude finds the loose end and pulls', (ctx) => {
    dark(ctx, { glow: 0.6 });
    const k = knot(1.6, { n: 30, r: 330 });
    U.stroke(ctx, k, { width: 6, color: C.paper, alpha: 0.8 });
    const end = k[k.length - 1];
    U.stroke(ctx, F.curve([1140, 1300], [900, 1300], [end[0] + 200, end[1] + 100], end), { width: 7, color: C.clay, glow: 1 });
    F.orb(ctx, { x: end[0], y: end[1], r: 22, colors: [C.clay, C.peach, C.heather], t: 2, glow: 0.8 });
    say(ctx, 'Claude finds', 'the loose end.', 1440, { color: C.paper });
  }],
  ['0:26', 'Pulled straight, the thread becomes the Tasks list', (ctx) => {
    paper(ctx, { bloom: 0.5, bx: 980, by: 140 });
    U.stroke(ctx, [[150, -40], [150, 1960]], { width: 7, color: C.ink });
    U.stroke(ctx, [[180, -40], [180, 1960]], { width: 7, color: C.clay });
    [['Prep the 10 am pricing review', 'Ready for review · The pre-read and who is in the room', 'done'], ['Reply to the vendor renewal', 'Needs input · Send the reply as drafted?', 'hand'], ['Update the customer proposal', 'Working · The timeline now has two phases', 'spin'], ['Draft the launch update', 'You told Tomas it would go out today.', 'hand']].forEach(([ti, sub, kd], i) => { const y = 420 + i * 190; ctx.beginPath(); ctx.arc(180, y, 12, 0, Math.PI * 2); ctx.fillStyle = C.clay; ctx.fill(); U.task(ctx, { x: 620, y, w: 800, title: ti, sub, kind: kd, start: i === 3, t: 1 }); });
    U.line(ctx, 'Every thread,', 250, 1400, { size: 104, color: C.ink }); U.line(ctx, 'in order.', 250, 1518, { size: 104, color: C.ink });
  }],
  ['0:38', 'The thread curls twice: the mark', (ctx) => {
    paper(ctx, { bloom: 0.35, bx: 540, by: 880 });
    const k = 0.92, H = 162 * k, total = H + U.LOCKUP.gap * H + U.WORD_W * U.LOCKUP.word * H, x0 = CX - total / 2;
    U.stroke(ctx, [[x0 + H * 0.1, 880 + H * 0.12], [-40, 900]], { width: 7 * k, color: C.ink, alpha: 0.9 });
    U.mark(ctx, x0 + H / 2, 880, H); U.wordmark(ctx, x0 + H + U.LOCKUP.gap * H, 882, U.LOCKUP.word * H);
    U.line(ctx, 'Work has a new rhythm.', CX, 1100, { size: 60, color: C.ink2, align: 'center' });
    U.button(ctx, 'Try Claude Duet', CX, 1270);
  }],
];

// ---------- sheets ----------
const CONCEPTS = [
  ['A', 'Two lines, one rhythm', 'Your line keeps time until everything hangs off it and it frays; Claude’s orange line comes in first, takes the other part, and the two braid into the Duet mark.', 'Carrier: your line (paper, then ink) and Claude’s line (clay)', A],
  ['B', 'The score', 'Your day is a five-line score crammed with too many notes; Claude adds a second staff and takes half of them, until two parts play as one piece.', 'Carrier: the staff lines, which run together into the mark’s one line', B],
  ['C', 'The knot', 'Your day is one thread that snags everything and spins into a knot; Claude finds the loose end and pulls it straight into an ordered list.', 'Carrier: the thread, pulled straight, then curled twice into the mark', C_],
];
const fw = Math.round(1080 * scale), fh = Math.round(1920 * scale);
mkdirSync(resolve(here, 'frames'), { recursive: true });
for (const [id, name, idea, carrier, frames] of CONCEPTS) {
  const pad = 40, head = 250, cap = 120, sheet = createCanvas(pad + frames.length * (fw + pad), head + fh + cap + pad), s = sheet.getContext('2d');
  s.fillStyle = '#0f0e0d'; s.fillRect(0, 0, sheet.width, sheet.height);
  U.text(s, `${id}.  ${name}`, pad, 78, { size: 64, family: SERIF, color: C.paper, track: -0.02 });
  const lines = F.wrap(s, idea, sheet.width - pad * 2, { size: 30, family: 'Sans', weight: 400 });
  lines.forEach((l, i) => U.text(s, l.words.map((w) => w.text).join(' '), pad, 140 + i * 40, { size: 30, color: '#d8d6ce' }));
  U.text(s, carrier, pad, 140 + lines.length * 40 + 6, { size: 26, color: C.clay });
  frames.forEach(([tc, note, draw], i) => {
    const c = createCanvas(fw, fh), ctx = c.getContext('2d');
    ctx.setTransform(scale, 0, 0, scale, 0, 0); draw(ctx);
    writeFileSync(resolve(here, 'frames', `${id}${i + 1}.png`), c.toBuffer('image/png'));
    const x = pad + i * (fw + pad);
    s.save(); F.rr(s, x, head, fw, fh, 18); s.clip(); s.drawImage(c, x, head); s.restore();
    U.text(s, tc, x, head + fh + 34, { size: 26, weight: 600, color: C.paper });
    F.wrap(s, note, fw, { size: 24, family: 'Sans', weight: 400 }).forEach((l, j) => U.text(s, l.words.map((w) => w.text).join(' '), x, head + fh + 70 + j * 32, { size: 24, color: '#a9a79f' }));
  });
  writeFileSync(resolve(here, `${id}.jpg`), sheet.toBuffer('image/jpeg', 88));
  console.log(`concept ${id}: ${sheet.width}x${sheet.height}`);
}
