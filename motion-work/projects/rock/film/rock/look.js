// The look of the ROCK film (see ../../ART-DIRECTION.md): palette from the user's Pinterest,
// and the drawn things that live around the real stone. All in 1080 x 1350 coordinates. Runs in Node and in a page.
import * as P from './pose.js';

export const W = 1080, H = 1350, M = 90; // frame and margin
export const C = { paper: '#ecebe7', paperTop: '#f2f1ee', paperLow: '#e3e1dc', ink: '#17171c', lime: '#d4e021', limeLight: '#e4ee4a', limeDeep: '#9fa814', red: '#f2140c', white: '#ffffff', grey: '#8d8a84' };
export const FONT = 'Helvetica'; // Helvetica Bold, tracking -60, never italic
export const SIZE = { display: 168, title: 96, label: 48, small: 30 };

export const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function say(c, text, x, y, size, { col = C.ink, weight = 'bold', align = 'left', base = 'alphabetic', lead = 1.0, a = 1, track = -0.06 } = {}) {
  c.save(); c.globalAlpha *= a; c.font = `${weight} ${size}px ${FONT}`; c.letterSpacing = `${track * size}px`; c.fillStyle = col; c.textAlign = align; c.textBaseline = base;
  String(text).split('\n').forEach((l, i) => c.fillText(l, x, y + i * size * lead)); c.restore();
}

// Paper: a seamless sweep, lighter at the top, a little deeper towards the floor
export function paper(c) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.paperTop); g.addColorStop(0.55, C.paper); g.addColorStop(1, C.paperLow);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const v = c.createRadialGradient(W * 0.42, H * 0.38, 200, W * 0.5, H * 0.5, 1100); v.addColorStop(0, 'rgba(255,255,255,0.10)'); v.addColorStop(1, 'rgba(60,50,40,0.07)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
}

// Grain over everything, 2D and 3D alike, so they sit in one world. make(w, h) -> canvas; seed changes it per frame
export function grainTile(createCanvas, seed = 0, size = 256) {
  const t = createCanvas(size, size), x = t.getContext('2d'), id = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = (hash(i + seed * 7919) + hash(i * 3.1 + seed) - 1) * 0.5; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v > 0 ? 255 : 0; id.data[i * 4 + 3] = Math.abs(v) * 70; }
  x.putImageData(id, 0, 0); return t;
}
export function grain(c, tile, a = 0.5) { c.save(); c.globalAlpha = a; c.fillStyle = c.createPattern(tile, 'repeat'); c.fillRect(0, 0, W, H); c.restore(); }

// Contact shadow on the paper, from the stone's own outline (its rendered alpha), squashed onto the floor.
// lift: 0 = resting on the floor, 1 = high in the air (shadow wide and faint)
export function contactShadow(c, rockCanvas, floorY, { lift = 0, createCanvas, cx = W / 2 } = {}) {
  const s = createCanvas(W, H), x = s.getContext('2d'), squash = 0.10 + 0.05 * lift;
  x.save(); x.translate(cx, floorY); x.scale(1 + 0.25 * lift, squash); x.translate(-cx, -floorY); x.drawImage(rockCanvas, 0, 0, W, H); x.restore();
  x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgb(40,34,28)'; x.fillRect(0, 0, W, H);
  c.save(); c.filter = `blur(${28 + 60 * lift}px)`; c.globalAlpha = 0.42 * (1 - 0.75 * lift); c.drawImage(s, 0, 8); c.restore();
  if (lift < 0.2) { c.save(); c.filter = 'blur(7px)'; c.globalAlpha = 0.55 * (1 - lift / 0.2); c.drawImage(s, 0, 2, W, H); c.restore(); }
}

// A sticky note. Acid lime paper, an adhesive band at the top, a lifted corner with its shadow, paper grain, printed text.
// No outline: it is paper, not a sticker. flat = true draws it for the stone (no drop shadow).
export function note(c, x, y, size, { rot = 0, text = '', a = 1, curl = 0.5, torn = 0, flat = false, tilt = 0, col = C.lime, grainTile: gt = null, textCol = C.ink } = {}) {
  const s = size / 400, r = 10; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s * Math.cos(tilt));
  const body = () => { c.beginPath(); const k = 130 * curl, b = torn > 0 ? 200 - 400 * torn : 200;
    c.moveTo(-200 + r, -200); c.lineTo(200 - r, -200); c.quadraticCurveTo(200, -200, 200, -200 + r);
    if (torn > 0) { c.lineTo(200, b); for (let i = 1; i <= 12; i++) c.lineTo(200 - i * 33.3, b + (hash(i + torn * 9) - 0.5) * 34); c.lineTo(-200, -200 + r); }
    else { c.lineTo(200, 200 - k); c.lineTo(200 - k, 200); c.lineTo(-200 + r, 200); c.quadraticCurveTo(-200, 200, -200, 200 - r); c.lineTo(-200, -200 + r); }
    c.quadraticCurveTo(-200, -200, -200 + r, -200); c.closePath(); };
  if (!flat) { c.save(); c.shadowColor = 'rgba(40,34,20,0.22)'; c.shadowBlur = 38; c.shadowOffsetY = 18; c.shadowOffsetX = 6; body(); c.fillStyle = col; c.fill(); c.restore(); }
  const g = c.createLinearGradient(-200, -200, 200, 200); g.addColorStop(0, C.limeLight); g.addColorStop(0.55, col); g.addColorStop(1, '#c3cf16');
  body(); c.fillStyle = col === C.lime ? g : col; c.fill();
  c.save(); body(); c.clip();
  c.fillStyle = 'rgba(120,120,0,0.10)'; c.fillRect(-200, -200, 400, 64); // adhesive band
  if (gt) { c.globalAlpha = 0.35; c.fillStyle = c.createPattern(gt, 'repeat'); c.fillRect(-200, -200, 400, 400); c.globalAlpha = 1; }
  if (text) say(c, text, -158, -112, 58, { col: textCol, lead: 1.02, base: 'top' });
  c.restore();
  if (!torn && curl > 0) { const k = 130 * curl; // the lifted corner: its back, lit, and the shadow it throws
    c.save(); c.beginPath(); c.moveTo(200, 200 - k); c.lineTo(200 - k, 200); c.lineTo(200 - k * 0.92, 200 - k * 0.92); c.closePath(); c.fillStyle = 'rgba(60,60,0,0.25)'; c.filter = 'blur(6px)'; c.fill(); c.restore();
    c.beginPath(); c.moveTo(200, 200 - k); c.lineTo(200 - k, 200); c.quadraticCurveTo(200 - k * 0.78, 200 - k * 0.62, 200 - k * 0.86, 200 - k * 0.86); c.closePath();
    const cg = c.createLinearGradient(200 - k, 200 - k, 200, 200); cg.addColorStop(0, '#f4f8b0'); cg.addColorStop(1, '#bfca1c'); c.fillStyle = cg; c.fill(); }
  c.restore();
}

// A hand-drawn ink line along a 3D path: boils (jitters a little, new every `step` frames) and is sorted against the stone.
// Returns draw(c, 'back' | 'front').
export function inkLine(path3, rockPose, { width = 7, col = C.ink, boil = 0, amp = 2.2, cam, from = 0, to = 1 } = {}) {
  const n = path3.length, a = Math.floor(from * (n - 1)), b = Math.ceil(to * (n - 1));
  const pts = path3.slice(a, b + 1).map((w, i) => { const q = P.project(w, W, H, cam); return { x: q.x + (hash(i * 1.7 + boil * 31) - 0.5) * amp * 2, y: q.y + (hash(i * 2.3 + boil * 17 + 5) - 0.5) * amp * 2, back: rockPose ? P.behind(rockPose, w) : false }; });
  const runs = (back) => { const r = []; let cur = null; pts.forEach((q, i) => { if (q.back === back) { if (!cur) { cur = []; if (i) cur.push(pts[i - 1]); r.push(cur); } cur.push(q); } else if (cur) { cur.push(q); cur = null; } }); return r; };
  return (c, side) => { c.save(); c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col;
    for (const run of runs(side === 'back')) { c.beginPath(); c.moveTo(run[0].x, run[0].y); for (let i = 1; i < run.length - 1; i++) { const m = { x: (run[i].x + run[i + 1].x) / 2, y: (run[i].y + run[i + 1].y) / 2 }; c.quadraticCurveTo(run[i].x, run[i].y, m.x, m.y); } const l = run[run.length - 1]; c.lineTo(l.x, l.y); c.stroke(); }
    c.restore(); };
}

// little drawn marks: speed lines, a spark
export function speed(c, x, y, ang, { n = 3, len = 70, gap = 24, width = 6, col = C.ink, boil = 0 } = {}) {
  c.save(); c.strokeStyle = col; c.lineWidth = width; c.lineCap = 'round'; const dx = Math.cos(ang), dy = Math.sin(ang);
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap, l = len * (i === 1 ? 1 : 0.7) * (0.9 + 0.2 * hash(i + boil)); c.beginPath(); c.moveTo(x - dy * o, y + dx * o); c.lineTo(x - dy * o - dx * l, y + dx * o - dy * l); c.stroke(); }
  c.restore();
}
export function spark(c, x, y, r, { col = C.ink, width = 6, rays = 6, rot = 0 } = {}) {
  c.save(); c.strokeStyle = col; c.lineWidth = width; c.lineCap = 'round'; for (let i = 0; i < rays; i++) { const a = rot + i / rays * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } c.restore();
}

// The stone's flat faces in its own space (from worlds/faces.mjs, Moon Rock 06)
export const FACES = {
  top: { n: [-0.24, 0.857, -0.457], c: [0.036, 0.122, -0.168] },
  side: { n: [0.832, 0.031, 0.553], c: [0.311, 0.013, 0.201] },
  front: { n: [-0.304, -0.204, 0.931], c: [-0.3, -0.203, 0.684] },
  left: { n: [-0.96, 0.253, -0.122], c: [-0.615, -0.063, 0.127] },
  frontTop: { n: [-0.407, 0.706, 0.579], c: [-0.376, 0.075, 0.572] },
};
// a sticker on a face: offset along the face (du, dv in stone units), turned by spin
export function sticker(face, { size = 0.36, du = 0, dv = 0, spin = 0, layer = 0, alpha = 1 } = {}) {
  const n = face.n, ref = Math.abs(n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
  let r = [ref[1] * n[2] - ref[2] * n[1], ref[2] * n[0] - ref[0] * n[2], ref[0] * n[1] - ref[1] * n[0]]; const l = Math.hypot(...r); r = r.map((v) => v / l);
  if (Math.abs(n[1]) > 0.9) r = r.map((v) => -v);
  r = P.apply3(P.axisAngle(n, spin), r); const up = [n[1] * r[2] - n[2] * r[1], n[2] * r[0] - n[0] * r[2], n[0] * r[1] - n[1] * r[0]];
  const c = face.c.map((v, k) => v + du * r[k] + dv * up[k]);
  return { c, size, n, r, aspect: 1, layer, alpha };
}
// the face that looks most at the camera for a pose
export const facing = (pose) => Object.entries(FACES).map(([k, f]) => [k, P.dirToWorld(pose, f.n)[2]]).sort((a, b) => b[1] - a[1])[0][0];
