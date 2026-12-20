// Style frames: single full-size stills that set the bar for the film (see ../../../ART-DIRECTION.md).
//   node style/frames.mjs [name ...]   (from the film folder) -> style/<name>.png
import { createCanvas, loadImage, GlobalFonts } from '../../../../../flowreel/node_modules/@napi-rs/canvas/index.js';
import { writeFileSync } from 'node:fs';
import { createRock, ATLAS, MAX_DECALS } from '../worlds/rock-gpu.mjs';
import * as P from '../pose.js';
import { W, H, M, C, SIZE, say, paper, grainTile, grain, contactShadow, note, inkLine, speed, spark, FACES, sticker, facing } from '../look.js';

const here = new URL('.', import.meta.url).pathname;
GlobalFonts.registerFromPath(here + '../fonts/NimbusSans-Bold.otf', 'Helvetica');
const R = await createRock({ W, H, loadImage, createCanvas }), gt = grainTile(createCanvas, 3), paperGrain = grainTile(createCanvas, 11, 200);
const NOTES = ['2 a.m.\nidea: a\nfilm about\na rock', 'pitch\ndeck v9', 'call mom\nback', 'launch\nfriday', 'the big\none', 'hook:\n“why not”', 'buy milk', 'name it\nROCK?'];
const atlas = createCanvas(ATLAS, ATLAS * MAX_DECALS), ax = atlas.getContext('2d');
NOTES.forEach((t, i) => note(ax, ATLAS / 2, ATLAS / 2 + i * ATLAS, 430, { text: t, flat: true, curl: 0.18, grainTile: paperGrain }));
R.setAtlas(atlas);

const pose = ({ yaw, tilt = 0.3, roll = 0, p = [0, 0, 0], s = 1.3 }) => P.pose({ R: P.mul3(P.rotX(tilt), P.mul3(P.rotZ(roll), P.rotY(yaw))), p, s });
async function stone(ps, decals = []) {
  const px = await R.render([{ pose: ps, decals }]), cv = createCanvas(W, H), x = cv.getContext('2d'), id = x.createImageData(W, H); id.data.set(px); x.putImageData(id, 0, 0);
  let floor = 0, sx = 0, n = 0; for (let y = H - 1; y >= 0 && !floor; y--) for (let xx = 0; xx < W; xx += 2) if (px[(y * W + xx) * 4 + 3] > 128) { floor = y; break; }
  for (let xx = 0; xx < W; xx++) if (px[(floor * W + xx) * 4 + 3] > 128) { sx += xx; n++; }
  return { cv, floor, cx: n ? sx / n : W / 2 };
}
// a lasso round the stone: a tilted ring, then a tail that leads off to (tx, ty) on the screen
const lasso = (ps, { rx = 1.6, rz = 0.95, tiltX = 0.42, rollZ = -0.18, start = 0, turns = 1.08, tail = null, dy = 0 } = {}) => { const out = [];
  for (let i = 0; i <= 220; i++) { const u = i / 220, a = start + u * turns * Math.PI * 2, k = 1 + 0.035 * Math.sin(5 * a);
    out.push(P.apply3(P.mul3(P.rotZ(rollZ), P.rotX(tiltX)), [rx * k * Math.cos(a), 0.05 * Math.sin(3 * a), rz * k * Math.sin(a)]).map((v, j) => v + ps.p[j] + (j === 1 ? dy : 0))); }
  if (tail) { const l = out[out.length - 1], d = P.project(l, W, H).d, end = P.unproject(tail[0], tail[1], d - 0.3, W, H); for (let i = 1; i <= 40; i++) { const u = i / 40, e = u * u * (3 - 2 * u); out.push(l.map((v, k) => v + (end[k] - v) * e + (k === 1 ? 0.25 * Math.sin(u * Math.PI) : 0))); } }
  return out; };

// a smooth path through 3D points (Catmull-Rom); points are given relative to the stone's centre
const spline = (ps, ctrl, per = 40) => { const P3 = ctrl.map((q) => q.map((v, k) => v + ps.p[k])), out = [];
  for (let i = 0; i < P3.length - 1; i++) { const a = P3[Math.max(0, i - 1)], b = P3[i], c = P3[i + 1], d = P3[Math.min(P3.length - 1, i + 2)];
    for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3))); } }
  out.push(P3[P3.length - 1]); return out; };
const FRAMES = {
  // 1. The stone, a note already stuck to it, the next one on its way, its path a loop round the stone
  async hero() {
    const ps = pose({ yaw: 4.75, tilt: 0.26, roll: 0.04, p: [0.02, -0.42, 0], s: 0.98 }), f = facing(ps);
    const st = await stone(ps, [sticker(FACES[f], { size: 0.5, du: -0.05, dv: 0.02, spin: 0.06, layer: 0 })]);
    // the next note's path: it swings round the stone (behind it, then in front) on its way in
    const NX = 838, NY = 470, nw = P.unproject(NX - 52, NY + 52, 5.8, W, H).map((v, k) => v - ps.p[k]);
    const line = inkLine(spline(ps, [nw, [1.05, 0.15, 0.1], [0.95, -0.05, -0.75], [0.0, 0.05, -1.15], [-0.95, -0.02, -0.7], [-1.12, -0.12, 0.15], [-0.6, -0.3, 0.95], [0.25, -0.36, 1.05], [0.8, -0.22, 0.7]]), ps, { width: 6, boil: 1, amp: 1.3 });
    const cv = createCanvas(W, H), c = cv.getContext('2d'); paper(c);
    contactShadow(c, st.cv, st.floor, { createCanvas, cx: st.cx });
    line(c, 'back'); c.drawImage(st.cv, 0, 0); line(c, 'front');
    speed(c, 955, 285, -0.75, { len: 52, gap: 20, boil: 2 });
    note(c, 838, 400, 220, { rot: 0.2, text: NOTES[1], curl: 0.55, grainTile: paperGrain });
    say(c, 'Notes that\ndon’t move.', M, M + SIZE.title * 0.72, SIZE.title, { lead: 0.98 });
    grain(c, gt, 0.55); return cv;
  },
  // 2. Chaos: macro crop, notes tearing past in depth, ink scribbles, the stone untouched
  async chaos() {
    const ps = pose({ yaw: 2.6, tilt: 0.3, roll: -0.16, p: [0.38, -0.08, 0], s: 1.05 });
    const st = await stone(ps, []);
    // [screen x, y, distance from camera, size, turn, torn, curl, blur]: near ones big and soft, far ones small
    const fly = [[170, 250, 3.4, 330, -0.42, 0, 0.6, 9], [905, 190, 7.6, 190, 0.35, 0.42, 0, 0], [250, 760, 5.2, 230, 0.18, 0, 0.35, 0], [700, 1020, 3.1, 360, -0.2, 0.5, 0, 12], [880, 560, 8.4, 150, -0.7, 0, 0.5, 1.5], [520, 330, 9.0, 130, 0.9, 0.35, 0, 2]];
    const items = fly.map(([x, y, d, sz, rot, torn, curl, bl], i) => { const w = P.unproject(x, y, d, W, H); return { back: P.behind(ps, w), d, draw: (c) => {
      c.save(); if (bl) c.filter = `blur(${bl}px)`; note(c, x, y, sz * 6.2 / d / 1.4, { rot, text: torn ? '' : NOTES[(i + 2) % 8], torn, curl, grainTile: paperGrain }); c.restore();
      if (!bl) speed(c, x - Math.cos(rot - 2.2) * sz * 0.55, y - Math.sin(rot - 2.2) * sz * 0.55, rot - 2.2, { len: 54, gap: 20, boil: i }); } }; }).sort((a, b) => b.d - a.d);
    const cv = createCanvas(W, H), c = cv.getContext('2d'); paper(c); contactShadow(c, st.cv, st.floor, { createCanvas, cx: st.cx, lift: 0.35 });
    items.filter((i) => i.back).forEach((i) => i.draw(c)); c.drawImage(st.cv, 0, 0); items.filter((i) => !i.back).forEach((i) => i.draw(c));
    spark(c, 640, 210, 40, { rot: 0.3 }); spark(c, 120, 600, 30, { rot: 0.1 });
    say(c, 'Ideas don’t\nwait.', M, H - M - SIZE.title * 0.98 + 20, SIZE.title, { lead: 0.98 });
    grain(c, gt, 0.55); return cv;
  },
  // 3. End: the stone resting, covered in notes, name, line, button
  async end() {
    const ps = pose({ yaw: 4.6, tilt: 0.3, roll: 0.03, p: [0, 0.4, 0], s: 0.96 }), f = facing(ps);
    const decals = [[-0.26, 0.04, 0.3, 0.1, 0], [0.08, 0.12, 0.27, -0.14, 4], [-0.07, -0.2, 0.26, 0.2, 2]].map(([du, dv, size, spin, layer]) => sticker(FACES[f], { du, dv, size, spin, layer }));
    const st = await stone(ps, decals);
    const cv = createCanvas(W, H), c = cv.getContext('2d'); paper(c); contactShadow(c, st.cv, st.floor, { createCanvas, cx: st.cx }); c.drawImage(st.cv, 0, 0);
    say(c, 'ROCK', W / 2, 1030, SIZE.display, { align: 'center' });
    say(c, 'Notes that don’t move.', W / 2, 1098, SIZE.small + 6, { align: 'center' });
    c.save(); c.font = `bold ${SIZE.small + 4}px Helvetica`; c.letterSpacing = '-2px'; const tw = c.measureText('Try ROCK').width + 84; c.fillStyle = C.red; c.beginPath(); c.roundRect(W / 2 - tw / 2, 1150, tw, 76, 38); c.fill(); c.restore();
    say(c, 'Try ROCK', W / 2, 1200, SIZE.small + 4, { align: 'center', col: C.white });
    grain(c, gt, 0.55); return cv;
  },
};
for (const name of (process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(FRAMES))) { const cv = await FRAMES[name](); writeFileSync(here + name + '.png', cv.toBuffer('image/png')); console.log('wrote style/' + name + '.png'); }
process.exit(0);
