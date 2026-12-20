// One still that proves the trick: the real scanned rock, a drawn note stuck on one of its faces,
// and a flat drawn cable whose path is 3D, so it goes behind the rock and comes back in front.
//   node proof.mjs [--yaw 0.6] [--out sheets/proof.png] [--scale 0.5]
import { createCanvas, loadImage, GlobalFonts } from '../../../../flowreel/node_modules/@napi-rs/canvas/index.js';
import { writeFileSync } from 'node:fs';
import { createRock, ATLAS, MAX_DECALS } from './worlds/rock-gpu.mjs';
import * as P from './pose.js';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const S = +arg('scale', 0.5), W = Math.round(1080 * S), H = Math.round(1350 * S), yaw = +arg('yaw', 0.75), out = arg('out', 'sheets/proof.png');
GlobalFonts.registerFromPath('fonts/NimbusSans-Bold.otf', 'Helvetica'); // same widths as Helvetica Bold; the Mac uses its own
const INK = '#17161c', PAPER = '#e9e7e3', NOTE = '#ffd84a', CABLE = '#f2551d';

// the note, drawn flat into its row of the atlas
const atlas = createCanvas(ATLAS, ATLAS * MAX_DECALS), a = atlas.getContext('2d');
const note = (row, text) => { a.save(); a.translate(0, row * ATLAS); const m = 34, r = 30;
  a.fillStyle = '#ffffff'; a.beginPath(); a.roundRect(m - 18, m - 18, ATLAS - 2 * m + 36, ATLAS - 2 * m + 36, r + 14); a.fill(); // die-cut border
  a.fillStyle = NOTE; a.strokeStyle = INK; a.lineWidth = 12; a.beginPath(); a.roundRect(m, m, ATLAS - 2 * m, ATLAS - 2 * m, r); a.fill(); a.stroke();
  a.fillStyle = INK; a.font = 'bold 92px Helvetica'; a.letterSpacing = `${-0.06 * 92}px`; a.textBaseline = 'top'; text.split('\n').forEach((l, i) => a.fillText(l, 78, 86 + i * 96)); a.restore(); };
note(0, '2 a.m.\nidea:\ndogs\nnapping');

const R = await createRock({ W, H, loadImage, createCanvas }); R.setAtlas(atlas);
const pose = P.pose({ R: P.mul3(P.rotX(0.38), P.mul3(P.rotZ(-0.18), P.rotY(yaw))), p: [0, -0.05, 0], s: 1.3 });
const face = { n: [-0.683, 0.185, 0.707], c: [-0.412, 0.003, 0.507] }; // a big flat side, from faces.mjs
const nn = face.n, ref = Math.abs(nn[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], rr = [ref[1] * nn[2] - ref[2] * nn[1], ref[2] * nn[0] - ref[0] * nn[2], ref[0] * nn[1] - ref[1] * nn[0]], rl = Math.hypot(...rr);
const right = rr.map((v) => v / rl), tilt = P.axisAngle(nn, 0.12), rt = P.apply3(tilt, right);
const decals = [{ c: face.c, size: 0.62, n: nn, r: rt, aspect: 1, layer: 0, alpha: 1 }];
const px = await R.render([{ pose, decals }]);

// the cable: a loop round the rock on a tilted ring, then off to the right
const cable = []; for (let i = 0; i <= 260; i++) { const u = i / 260, ang = Math.PI + u * 2 * Math.PI * 1.12, rad = 1.32;
  let w = [rad * Math.cos(ang), 0.1 - 0.25 * u, rad * Math.sin(ang)]; w = P.apply3(P.mul3(P.rotZ(-0.22), P.rotX(0.3)), w); cable.push(w); }
for (let i = 1; i <= 40; i++) { const l = cable[cable.length - 1]; cable.push([l[0] + 0.09, l[1] - 0.06 + 0.002 * i, l[2] + 0.02]); }
const pts = cable.map((w) => ({ ...P.project(w, W, H), back: P.behind(pose, w) }));
const runs = (back) => { const r = []; let cur = null; pts.forEach((q, i) => { if (q.back === back) { if (!cur) { cur = []; if (i) cur.push(pts[i - 1]); r.push(cur); } cur.push(q); } else if (cur) { cur.push(q); cur = null; } }); return r; };
const drawCable = (c, list) => { const lw = 17 * S * 2;
  for (const [w, col, dash] of [[lw + 10 * S * 2, INK, null], [lw, CABLE, null], [3 * S * 2, INK, [12 * S * 2, 11 * S * 2]]]) for (const run of list) {
    c.save(); c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; if (dash) c.setLineDash(dash); c.beginPath(); run.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); c.restore(); } };

const cv = createCanvas(W, H), c = cv.getContext('2d');
c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
drawCable(c, runs(true));
const rock = createCanvas(W, H); rock.getContext('2d').putImageData(new (rock.getContext('2d').createImageData(W, H).constructor)(px, W, H), 0, 0); c.drawImage(rock, 0, 0);
drawCable(c, runs(false));
c.fillStyle = INK; c.font = `bold ${64 * S * 2}px Helvetica`; c.letterSpacing = `${-0.06 * 64 * S * 2}px`; c.fillText('ROCK', 60 * S * 2, H - 80 * S * 2);
writeFileSync(out, cv.toBuffer('image/png')); console.log('wrote', out, W + 'x' + H);
process.exit(0);
