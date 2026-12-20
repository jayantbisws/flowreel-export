// Key frames for three ROCK concepts. Every frame uses the real scanned rock, drawn on the graphics processor,
// with the flat drawn layer sorted in front of and behind it. One sheet per concept, six frames each.
//   node concepts.mjs   (from this folder)
import { createCanvas, loadImage, GlobalFonts } from '../../../flowreel/node_modules/@napi-rs/canvas/index.js';
import { writeFileSync } from 'node:fs';
import { createRock, ATLAS, MAX_DECALS } from '../film/rock/worlds/rock-gpu.mjs';
import * as P from '../film/rock/pose.js';
import { W, H, C, say, note, pin, ribbon, FACES, sticker } from '../film/rock/look.js';

GlobalFonts.registerFromPath('../film/rock/fonts/NimbusSans-Bold.otf', 'Helvetica');
GlobalFonts.registerFromPath('../film/rock/fonts/NimbusSans-Regular.otf', 'Helvetica');
const K = 0.36, w = Math.round(W * K), h = Math.round(H * K);
const R = await createRock({ W: w, H: h, loadImage, createCanvas });
const TEXTS = ['2 a.m.\nidea:\ndogs nap', 'pitch\ndeck\nv9', 'call\nmom', 'name it\nROCK?', 'hook:\n"why\nnot"', 'buy\nmilk', 'the\nbig one', 'launch\nfriday'];
const atlas = createCanvas(ATLAS, ATLAS * MAX_DECALS), ax = atlas.getContext('2d');
TEXTS.forEach((t, i) => note(ax, ATLAS / 2, ATLAS / 2 + i * ATLAS, 444 * ATLAS / 480, { text: t }));
R.setAtlas(atlas);

const pose = (yaw, { tilt = 0.38, roll = -0.12, p = [0, 0, 0], s = 1.3 } = {}) => P.pose({ R: P.mul3(P.rotX(tilt), P.mul3(P.rotZ(roll), P.rotY(yaw))), p, s });
async function rockLayer(ps, decals = [], blur = 0) {
  const samples = blur ? [-1, -0.5, 0, 0.5, 1].map((k) => ({ pose: { ...ps, R: P.mul3(ps.R, P.rotY(k * blur)) }, decals })) : [{ pose: ps, decals }];
  const px = await R.render(samples), cv = createCanvas(w, h), x = cv.getContext('2d'), id = x.createImageData(w, h); id.data.set(px); x.putImageData(id, 0, 0); return cv;
}
const ALL = (spin = 0) => [sticker(FACES.top, { size: 0.5, du: -0.1, spin: 0.2, layer: 0 }), sticker(FACES.top, { size: 0.42, du: 0.42, dv: 0.15, spin: -0.25, layer: 3 }), sticker(FACES.front, { size: 0.42, layer: 1, spin: 0.1 }),
  sticker(FACES.right, { size: 0.4, layer: 2, spin: -0.12 }), sticker(FACES.back, { size: 0.42, layer: 4 }), sticker(FACES.left, { size: 0.42, layer: 5, spin: 0.2 }), sticker(FACES.top, { size: 0.4, du: -0.5, dv: -0.25, spin: 0.5, layer: 6 })];
// a note flying in 3D, sorted against the rock
const flyer = (wp, rock, size, o = {}) => { const q = P.project(wp, W, H); return { back: rock ? P.behind(rock, wp) : false, draw: (c) => note(c, q.x, q.y, size * q.k / 300, o) }; };
const streaks = (c, x, y, dx, dy, n = 3, len = 60, col = C.ink) => { c.save(); c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 26; c.beginPath(); c.moveTo(x - dy * o / 100 - dx * 0.2, y + dx * o / 100 - dy * 0.2); c.lineTo(x - dy * o / 100 - dx * (0.2 + len / 100), y + dx * o / 100 - dy * (0.2 + len / 100)); c.stroke(); } c.restore(); };
const crash = (c, x, y, s, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = C.white; c.strokeStyle = C.ink; c.lineWidth = 9; c.beginPath(); c.roundRect(-150, -90, 300, 180, 22); c.fill(); c.stroke();
  c.fillStyle = C.red; c.beginPath(); c.roundRect(-150, -90, 300, 46, [22, 22, 0, 0]); c.fill(); c.stroke(); say(c, 'Not saved', -120, 28, 46, { col: C.ink }); say(c, '×', 118, -54, 44, { col: C.white, align: 'center', base: 'middle' }); c.restore(); };
const button = (c, x, y, text) => { c.save(); c.font = `bold 52px Helvetica`; c.letterSpacing = '-3.1px'; const tw = c.measureText(text).width + 90; c.fillStyle = C.ink; c.beginPath(); c.roundRect(x - tw / 2, y - 46, tw, 92, 46); c.fill(); c.restore(); say(c, text, x, y + 18, 52, { col: C.white, align: 'center' }); };
const paper = (c, col = C.paper) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };

async function frame({ rock, decals, blur, back = [], front = [], under, over }) {
  const cv = createCanvas(w, h), c = cv.getContext('2d'); c.scale(K, K); paper(c); under?.(c);
  back.forEach((f) => (f.draw ? f.draw(c) : f(c, 'back')));
  if (rock) c.drawImage(await rockLayer(rock, decals, blur), 0, 0, W, H);
  front.forEach((f) => (f.draw ? f.draw(c) : f(c, 'front')));
  over?.(c); return cv;
}
const sorted = (items) => ({ back: items.filter((i) => i.back).map((i) => ({ draw: i.draw, back: true })), front: items.filter((i) => !i.back).map((i) => ({ draw: i.draw })) });

// ---------------- A. Everything else blows away ----------------
const ring = (rock, n, rad, phase, { lift = 0, wob = 0.2, torn = [], scatter = 0, sizes = 1 } = {}) => Array.from({ length: n }, (_, i) => {
  const a = phase + i / n * 2 * Math.PI, r = rad * (1 + scatter * ((i * 37) % 7) / 7), y = lift + wob * Math.sin(3 * a + i);
  const wp = P.apply3(P.rotX(0.32), [r * Math.cos(a), y, r * Math.sin(a)]);
  return flyer(wp, rock, 150 * sizes, { rot: a * 0.7 + i, text: torn.includes(i) ? '' : TEXTS[i % 8], torn: torn.includes(i) ? 0.45 : 0 }); });
const A = [
  ['0:00', 'The rock already spinning. Lime notes whirl round it in a ring, half of them passing behind it.', 'The ring speeds up', async () => { const r = pose(2.6); return frame({ rock: r, blur: 0.25, ...sorted(ring(r, 9, 1.75, 0.3)) }); }],
  ['0:03', 'Chaos everywhere else: notes tear, "Not saved" pop-ups, ideas fly off the frame.', 'Sound and picture cut out together', async () => { const r = pose(3.3, { p: [0, 0.2, -0.4] }); const it = ring(r, 10, 2.2, 1.1, { torn: [1, 4, 7], scatter: 0.6 });
    return frame({ rock: r, blur: 0.6, ...sorted(it), over: (c) => { crash(c, 270, 300, 1.05, -0.12); crash(c, 820, 1050, 0.9, 0.18); streaks(c, 960, 210, 120, -40, 3, 90); say(c, 'Ideas don’t\nwait.', 90, 1170, 82, { lead: 0.95 }); } }); }],
  ['0:07', 'A beat of silence. The paper is empty, one note drifts down alone.', 'A shadow grows from the top', async () => frame({ over: (c) => { note(c, 560, 640, 200, { rot: 0.35, text: TEXTS[0] }); streaks(c, 560, 500, 0, -60, 2, 50, C.grey); } })],
  ['0:08', 'THE PEAK. The rock slams down into the middle; every note in the air snaps onto its faces at once.', 'The rock settles with a bounce', async () => { const r = pose(3.9, { p: [0, -0.05, 0], s: 1.45 });
    return frame({ rock: r, decals: ALL(), over: (c) => { for (const [x, y, dx, dy] of [[220, 420, -40, -120], [880, 430, 40, -120], [180, 900, -120, 30], [900, 920, 120, 30]]) streaks(c, x, y, dx, dy, 3, 70, C.red); } }); }],
  ['0:12', 'The rock turns slowly, covered in the notes. Every one is still there, still readable.', 'The camera steps back', async () => { const r = pose(4.5, { s: 1.4, p: [0, 0.1, 0] }); return frame({ rock: r, decals: ALL(), over: (c) => say(c, 'Notes that\ndon’t move.', 90, 1150, 92, { lead: 0.95 }) }); }],
  ['0:18', 'End: the rock small and still, name, line, button.', 'Hold', async () => { const r = pose(5.0, { s: 0.85, p: [0, 0.55, 0] }); return frame({ rock: r, decals: ALL(), over: (c) => { say(c, 'ROCK', W / 2, 1010, 210, { align: 'center' }); say(c, 'Notes that don’t move.', W / 2, 1090, 48, { align: 'center', weight: 'normal' }); button(c, W / 2, 1210, 'Try ROCK'); } }); }],
];

// ---------------- B. The pin ----------------
const wall = (c, broken) => { c.save(); c.strokeStyle = C.ink; c.lineWidth = 9; c.fillStyle = C.white; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { const dx = broken ? (x - 1) * 40 * (y + 1) / 3 : 0, dy = broken ? y * y * 18 : 0, rot = broken ? (x - 1) * 0.12 * y : 0;
  c.save(); c.translate(250 + x * 200 + (y % 2) * 100 + dx, 330 + y * 120 + dy); c.rotate(rot); c.beginPath(); c.rect(-95, -55, 190, 110); c.fill(); c.stroke(); c.restore(); } c.restore(); };
const phone = (c) => { c.save(); c.translate(540, 600); c.rotate(-0.1); c.fillStyle = C.white; c.strokeStyle = C.ink; c.lineWidth = 11; c.beginPath(); c.roundRect(-170, -320, 340, 640, 50); c.fill(); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(-60, -200); c.lineTo(10, -60); c.lineTo(-40, 40); c.lineTo(60, 180); c.moveTo(10, -60); c.lineTo(120, -20); c.stroke(); c.restore(); };
const cloud = (c) => { c.save(); c.fillStyle = C.white; c.strokeStyle = C.ink; c.lineWidth = 10; c.beginPath(); for (const [x, y, r] of [[400, 520, 120], [560, 460, 160], [720, 530, 120], [560, 590, 120]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); c.stroke(); c.restore(); };
const B = [
  ['0:00', 'A red pin pins a lime note to a drawn brick wall. Tap.', 'The wall falls apart under it', async () => frame({ over: (c) => { wall(c, false); note(c, 540, 450, 260, { rot: -0.05, text: TEXTS[0] }); pin(c, 540, 360, 150); } })],
  ['0:02', 'The wall crumbles; the note falls with it.', 'Whip to the next try', async () => frame({ over: (c) => { wall(c, true); note(c, 600, 900, 240, { rot: 0.5, text: TEXTS[0] }); pin(c, 760, 760, 130, { rot: 1.2 }); streaks(c, 600, 760, 0, -80, 3, 60); } })],
  ['0:04', 'Pinned to a drawn phone: the screen cracks. Then a cloud: the note drops straight through.', 'Faster each time', async () => frame({ over: (c) => { phone(c); note(c, 560, 520, 230, { rot: 0.2, text: TEXTS[1], torn: 0.35 }); crash(c, 700, 1080, 0.8, 0.12); say(c, 'Ideas slip.', 90, 1240, 82); } })],
  ['0:08', 'THE PEAK. The real rock drops in. The pin hits it: tok. The note stays.', 'Then everything flies at it', async () => { const r = pose(3.4, { s: 1.45 }), d = [sticker(FACES.front, { size: 0.5, layer: 0 })];
    return frame({ rock: r, decals: d, over: (c) => { const q = P.project(P.toWorld(r, FACES.front.c), W, H); pin(c, q.x + 10, q.y - 40, 150, { rot: -0.4 }); for (const [x, y, dx, dy] of [[300, 330, -80, -80], [800, 330, 80, -80]]) streaks(c, x, y, dx, dy, 3, 60, C.red); } }); }],
  ['0:12', 'Dozens of pins and notes rain onto the rock. Every one sticks.', 'The camera steps back', async () => { const r = pose(4.2, { s: 1.35 }); return frame({ rock: r, decals: ALL(), over: (c) => { for (const [x, y, ro] of [[300, 340, -0.6], [760, 300, 0.3], [880, 700, 0.9]]) pin(c, x, y, 110, { rot: ro }); say(c, 'Notes that\ndon’t move.', 90, 1150, 92, { lead: 0.95 }); } }); }],
  ['0:18', 'End: name, line, button.', 'Hold', async () => { const r = pose(5.0, { s: 0.85, p: [0, 0.55, 0] }); return frame({ rock: r, decals: ALL(), over: (c) => { say(c, 'ROCK', W / 2, 1010, 210, { align: 'center' }); say(c, 'Notes that don’t move.', W / 2, 1090, 48, { align: 'center', weight: 'normal' }); button(c, W / 2, 1210, 'Try ROCK'); } }); }],
];

// ---------------- C. Stone in the stream ----------------
// notes flow down the paper like a feed; where the rock sits, the flow parts round it, in front and behind
const stream = (rock, phase, n, { split = 0, speed = 1, torn = [], spread = 0.9, size = 140, thin = 1 } = {}) => Array.from({ length: n }, (_, i) => {
  if ((i * 53) % 100 >= thin * 100) return null;
  const lane = ((i * 0.618) % 1) * 2 - 1, y = 3.2 - (((i / n) * 6.4 + phase * speed) % 6.4), x0 = lane * spread * 1.6, z0 = ((i * 0.37) % 1) * 1.6 - 0.8;
  const near = Math.exp(-((y - (rock?.p[1] ?? 0)) ** 2) / 0.9) * split, side = x0 >= 0 ? 1 : -1, x = x0 + side * near * 1.0, z = z0 + (Math.abs(x0) < 0.6 ? Math.sign(z0 || 1) * near * 1.1 : 0);
  return flyer([x, y, z], rock, size, { rot: lane * 0.9 + i, text: torn.includes(i) ? '' : TEXTS[i % 8], torn: torn.includes(i) ? 0.5 : 0 }); }).filter(Boolean);
const Cc = [
  ['0:00', 'A fast stream of lime notes pours down the paper like a feed. The rock is already above, turning.', 'The stream speeds up', async () => { const r = pose(2.9, { p: [0, 2.6, 0], s: 1.2 }); return frame({ rock: r, blur: 0.25, ...sorted(stream(null, 0.4, 26)) }); }],
  ['0:03', 'Faster. Notes tear and slide out of the frame. "Not saved."', 'Sound and picture thin out', async () => frame({ ...sorted(stream(null, 1.9, 34, { torn: [2, 5, 9, 14, 21], spread: 1.05 })), over: (c) => { crash(c, 300, 820, 1.0, -0.1); say(c, 'Ideas come\nfast.', 90, 1170, 82, { lead: 0.95 }); } })],
  ['0:07', 'A beat of silence: the stream thins to a trickle.', 'The rock drops', async () => frame({ ...sorted(stream(null, 2.7, 30, { thin: 0.25 })) })],
  ['0:08', 'THE PEAK. The rock drops into the stream. The flow parts round it, in front and behind; the notes that hit it stick.', 'The stream drains away', async () => { const r = pose(3.6, { s: 1.35 }); return frame({ rock: r, decals: ALL().slice(0, 4), ...sorted(stream(r, 3.1, 34, { split: 1 })), over: (c) => { for (const [x, y, dx, dy] of [[180, 620, -110, 0], [900, 620, 110, 0]]) streaks(c, x, y, dx, dy, 3, 60, C.red); } }); }],
  ['0:12', 'The stream is gone. The rock stays, covered in every note that reached it.', 'The camera steps back', async () => { const r = pose(4.4, { s: 1.4 }); return frame({ rock: r, decals: ALL(), over: (c) => say(c, 'Notes that\ndon’t move.', 90, 1150, 92, { lead: 0.95 }) }); }],
  ['0:18', 'End: name, line, button. One last note slides past and sticks.', 'Hold', async () => { const r = pose(5.0, { s: 0.85, p: [0, 0.55, 0] }); return frame({ rock: r, decals: ALL(), over: (c) => { say(c, 'ROCK', W / 2, 1010, 210, { align: 'center' }); say(c, 'Notes that don’t move.', W / 2, 1090, 48, { align: 'center', weight: 'normal' }); button(c, W / 2, 1210, 'Try ROCK'); } }); }],
];

async function sheet(id, title, line, frames, out) {
  const pad = 28, capH = 190, cols = 3, rows = 2, SW = pad + cols * (w + pad), SH = 190 + rows * (h + capH + pad), s = createCanvas(SW, SH), c = s.getContext('2d');
  c.fillStyle = '#111'; c.fillRect(0, 0, SW, SH); say(c, `${id}. ${title}`, pad, 70, 46, { col: '#fff' }); say(c, line, pad, 128, 26, { col: '#bbb', weight: 'normal' });
  for (let i = 0; i < frames.length; i++) {
    const [t, what, link, fn] = frames[i], x = pad + (i % cols) * (w + pad), y = 170 + Math.floor(i / cols) * (h + capH + pad);
    c.drawImage(await fn(), x, y); say(c, t, x, y + h + 34, 22, { col: C.lime });
    const words = what.split(' '); let ln = '', ly = y + h + 64; c.font = '19px Helvetica';
    for (const wd of words) { if (c.measureText(ln + wd).width > w - 10) { say(c, ln, x, ly, 19, { col: '#eee', weight: 'normal' }); ln = ''; ly += 24; } ln += wd + ' '; } say(c, ln, x, ly, 19, { col: '#eee', weight: 'normal' });
    say(c, '→ ' + link, x, ly + 32, 18, { col: '#999', weight: 'normal' });
  }
  writeFileSync(out, s.toBuffer('image/jpeg', 90)); console.log('wrote', out);
}
await sheet('A', 'Everything else blows away', 'Notes whirl round the rock and get lost everywhere else, until the rock lands and every note snaps onto it.', A, 'A-blows-away.jpg');
await sheet('B', 'The pin', 'A red pin tries to pin an idea to drawn things that all fail, until it hits the real rock: tok. It stays.', B, 'B-the-pin.jpg');
await sheet('C', 'Stone in the stream', 'Ideas pour past like a feed; the rock drops into the stream, the flow parts round it, and what hits it stays.', Cc, 'C-stone-in-the-stream.jpg');
process.exit(0);
