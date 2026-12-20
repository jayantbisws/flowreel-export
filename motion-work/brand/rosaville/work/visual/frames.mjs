// Example frames for the Rosaville visual direction, built from real assets.
// node frames.mjs [name]  -> out/<name>.jpg
import { createRequire } from 'module';
const require = createRequire('/home/jb/.claude/skills/flowreel/package.json');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
import fs from 'fs';
import path from 'path';

const D = path.dirname(new URL(import.meta.url).pathname);
GlobalFonts.registerFromPath('/usr/share/fonts/opentype/urw-base35/NimbusSans-Regular.otf', 'Helv');
GlobalFonts.registerFromPath('/usr/share/fonts/opentype/urw-base35/NimbusSans-Bold.otf', 'HelvB');
const W = 1600, H = 900;
const PLUM = '#8E0F66', BLUSH = '#F6EBF1';
const A = (f) => path.join(D, 'archive', f);
const F = (f) => path.join(D, 'archive/frames', f);
fs.mkdirSync(path.join(D, 'out'), { recursive: true });

function cover(ctx, img, x, y, w, h, fx = 0.5, fy = 0.5, zoom = 1) {
  const s = Math.max(w / img.width, h / img.height) * zoom;
  const iw = img.width * s, ih = img.height * s;
  ctx.drawImage(img, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
}
// The story grade: crushed blacks, held-down whites, low saturation, heavy vignette.
function grade(ctx, { sat = 0.2, black = 6, white = 200, vig = 0.75, bw = false, tint = [0, 0, 0] } = {}) {
  const d = ctx.getImageData(0, 0, W, H), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const px = (i / 4) % W, py = Math.floor(i / 4 / W);
    let r = p[i], g = p[i + 1], b = p[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    const s = bw ? 0 : sat;
    r = l + (r - l) * s; g = l + (g - l) * s; b = l + (b - l) * s;
    const dx = (px - W / 2) / (W / 2), dy = (py - H / 2) / (H / 2);
    const v = 1 - vig * Math.min(1, Math.pow(Math.sqrt(dx * dx * 0.8 + dy * dy), 2.2));
    const map = (c, t) => Math.max(0, Math.min(255, ((c - black) / (255 - black)) * white * v + t));
    p[i] = map(r, tint[0]); p[i + 1] = map(g, tint[1]); p[i + 2] = map(b, tint[2]);
  }
  ctx.putImageData(d, 0, 0);
}
function invert(ctx) {
  const d = ctx.getImageData(0, 0, W, H), p = d.data;
  for (let i = 0; i < p.length; i += 4) { p[i] = 255 - p[i]; p[i + 1] = 255 - p[i + 1]; p[i + 2] = 255 - p[i + 2]; }
  ctx.putImageData(d, 0, 0);
}
// Running caption: white, Helvetica, tight tracking, dead centre, about 3.8% of frame height.
function caption(ctx, text, { y = H / 2, color = '#fff', size = H * 0.038, bold = true, shadow = true } = {}) {
  ctx.save();
  ctx.font = `${size}px ${bold ? 'HelvB' : 'Helv'}`;
  ctx.letterSpacing = `${-0.06 * size}px`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; }
  ctx.fillStyle = color; ctx.fillText(text, W / 2, y);
  ctx.restore();
}
function bigType(ctx, text, { x = W / 2, y = H / 2, size = H * 0.2, color = '#fff', align = 'center', bold = true } = {}) {
  ctx.save();
  ctx.font = `${size}px ${bold ? 'HelvB' : 'Helv'}`;
  ctx.letterSpacing = `${-0.06 * size}px`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(text, x, y);
  ctx.restore();
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// The answer world: soft plum silk, made in code.
function plumField(ctx, seed = 0) {
  ctx.fillStyle = '#efe2ea'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.filter = 'blur(110px)';
  const blobs = [
    [0.15 + seed * 0.1, 0.2, 520, '#5a0a40'], [0.35, 0.9, 600, PLUM], [0.85, 0.15, 480, '#d9488f'],
    [0.7, 0.75, 520, '#f3c9dc'], [0.5, 0.45, 380, '#fbeff5'], [0.05, 0.85, 360, '#b3206f'],
  ];
  for (const [bx, by, r, c] of blobs) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(bx * W, by * H, r * 1.3, r * 0.7, 0.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // fine grain-free sheen
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(0.55, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function card(ctx, img, x, y, w, h, { r = 26, rot = 0, skew = 0, gradeIt = true, shadow = true } = {}) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.transform(1, skew, 0, 1, 0, 0);
  if (shadow) { ctx.shadowColor = 'rgba(60,0,40,0.35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; rr(ctx, -w / 2, -h / 2, w, h, r); ctx.fillStyle = '#000'; ctx.fill(); ctx.shadowColor = 'transparent'; }
  rr(ctx, -w / 2, -h / 2, w, h, r); ctx.clip();
  if (gradeIt) {
    const c = createCanvas(w, h), cx = c.getContext('2d');
    cover(cx, img, 0, 0, w, h);
    ctx.drawImage(c, -w / 2, -h / 2);
  } else cover(ctx, img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
function glass(ctx, x, y, w, h, { r = 22, alpha = 0.55 } = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(80,0,50,0.18)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12;
  rr(ctx, x, y, w, h, r); ctx.fillStyle = `rgba(255,255,255,${alpha})`; ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke();
  ctx.restore();
}
function text(ctx, t, x, y, { size = 30, color = '#1a1016', bold = false, align = 'left' } = {}) {
  ctx.save(); ctx.font = `${size}px ${bold ? 'HelvB' : 'Helv'}`; ctx.letterSpacing = `${-0.06 * size}px`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color; ctx.fillText(t, x, y); ctx.restore();
}
function hud(ctx, x, y, w, h, label) {
  ctx.save(); ctx.strokeStyle = '#e0529b'; ctx.lineWidth = 2.5; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#e0529b'; ctx.font = '20px HelvB'; ctx.letterSpacing = '-1px'; ctx.fillText(label, x, y - 10);
  ctx.restore();
}

const frames = {
  async s1_hook(ctx) {
    cover(ctx, await loadImage(F('DontBeaS1947_330.jpg')), 0, 0, W, H, 0.5, 0.3, 1.1);
    grade(ctx, { bw: true, white: 190, vig: 0.8 });
    caption(ctx, 'Everyone is posting.', { y: H * 0.8 });
  },
  async s2_bigtype(ctx) {
    cover(ctx, await loadImage(F('17DaysTh1945_150.jpg')), 0, 0, W, H, 0.5, 0.5, 1.1);
    grade(ctx, { sat: 0.25, white: 150, vig: 0.85 });
    bigType(ctx, 'Your norm', { size: H * 0.22 });
    caption(ctx, 'what your typical post does', { y: H * 0.66 });
  },
  async s3_hud(ctx) {
    const im = await loadImage(A('crowd_sts4.jpg'));
    cover(ctx, im, 0, 0, W, H, 0.5, 0.55, 1.0);
    grade(ctx, { bw: true, white: 200, vig: 0.7 });
    hud(ctx, W * 0.30, H * 0.40, 120, 90, '3.0×');
    hud(ctx, W * 0.58, H * 0.56, 110, 80, '2.1×');
    hud(ctx, W * 0.72, H * 0.28, 100, 76, '1.6×');
    caption(ctx, 'A few get carried.', { y: H * 0.82 });
  },
  async s4_turn(ctx) {
    cover(ctx, await loadImage(F('SpotNews1937_60.jpg')), 0, 0, W, H, 0.5, 0.3, 1.05);
    grade(ctx, { bw: true, white: 220, vig: 0.5 });
    invert(ctx);
    caption(ctx, 'So what actually worked?', { color: '#000', shadow: false, y: H * 0.82 });
  },
  async s5_pattern(ctx) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const im = await loadImage(A('muybridge_horse.jpg'));
    const w = H * 0.72 * im.width / im.height, h = H * 0.72;
    ctx.drawImage(im, (W - w) / 2, H * 0.06, w, h);
    grade(ctx, { bw: true, white: 210, vig: 0.6 });
    // one cell marked: the post that beat the norm
    ctx.save(); ctx.strokeStyle = '#e0529b'; ctx.lineWidth = 4;
    ctx.strokeRect((W - w) / 2 + w * 0.505, H * 0.06 + h * 0.36, w * 0.165, h * 0.215); ctx.restore();
    caption(ctx, 'Look for the patterns.', { y: H * 0.88 });
  },
  async s6_answer(ctx) {
    plumField(ctx);
    card(ctx, await loadImage(F('Designfo1956_240.jpg')), W * 0.16, H * 0.17, W * 0.46, H * 0.62, {});
    glass(ctx, W * 0.55, H * 0.42, W * 0.33, H * 0.3, { alpha: 0.82 });
    text(ctx, 'Why it beat your norm', W * 0.575, H * 0.5, { size: 26, color: '#6b3a58' });
    const rows = [['Hook', '3.0×'], ['Topic', '2.1×'], ['Format', '1.6×']];
    rows.forEach(([k, v], i) => { text(ctx, k, W * 0.575, H * (0.575 + i * 0.05), { size: 30 }); text(ctx, v, W * 0.86, H * (0.575 + i * 0.05), { size: 30, bold: true, color: PLUM, align: 'right' }); });
    text(ctx, 'Example numbers', W * 0.16, H * 0.86, { size: 20, color: 'rgba(60,20,45,0.6)' });
  },
  async s7_data(ctx) {
    plumField(ctx, 1);
    const x = W * 0.22, y = H * 0.18, w = W * 0.56, h = H * 0.64;
    ctx.save(); ctx.shadowColor = 'rgba(60,0,40,0.35)'; ctx.shadowBlur = 60; rr(ctx, x, y, w, h, 28); ctx.fillStyle = '#0b0709'; ctx.fill(); ctx.restore();
    text(ctx, 'This post', x + 56, y + 90, { size: 40, color: '#fff' });
    text(ctx, 'against your typical post', x + 56, y + 138, { size: 40, color: '#8d7f88' });
    text(ctx, '3.0×', x + 50, y + h - 70, { size: 170, color: '#fff' });
    const bx = x + w - 260;
    ctx.fillStyle = '#4a4247'; rr(ctx, bx, y + h - 70 - 130, 90, 130, 8); ctx.fill();
    ctx.fillStyle = '#fff'; rr(ctx, bx + 120, y + h - 70 - 390, 90, 390, 8); ctx.fill();
    text(ctx, 'Typical', bx + 45, y + h - 36, { size: 20, color: '#8d7f88', align: 'center' });
    text(ctx, 'This one', bx + 165, y + h - 36, { size: 20, color: '#fff', align: 'center' });
    text(ctx, 'Example numbers', x, y + h + 46, { size: 20, color: 'rgba(60,20,45,0.6)' });
  },
  async s8_fan(ctx) {
    plumField(ctx, 2);
    const imgs = [await loadImage(A('hopper_univac.jpg')), await loadImage(F('17DaysTh1945_240.jpg')), await loadImage(F('DontBeaS1947_150.jpg'))];
    card(ctx, imgs[0], W * 0.08, H * 0.27, W * 0.28, H * 0.42, { rot: -0.08, skew: 0.04 });
    card(ctx, imgs[2], W * 0.64, H * 0.27, W * 0.28, H * 0.42, { rot: 0.08, skew: -0.04 });
    card(ctx, imgs[1], W * 0.32, H * 0.2, W * 0.36, H * 0.55, {});
    ctx.save(); rr(ctx, W * 0.42, H * 0.8, W * 0.16, 56, 28); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    text(ctx, 'Topic  2.1×', W * 0.5, H * 0.8 + 38, { size: 28, align: 'center', bold: true, color: PLUM });
  },
  async s9_end(ctx) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    caption(ctx, 'Know what to post next.', { shadow: false, bold: false, size: H * 0.042 });
    text(ctx, 'rosaville.ai', W / 2, H * 0.58, { size: 24, color: '#9a8a94', align: 'center' });
  },
  async raw_vs_graded(ctx) {
    const im = await loadImage(F('Designfo1956_150.jpg'));
    cover(ctx, im, 0, 0, W, H, 0.5, 0.4, 1.0);
    const left = ctx.getImageData(0, 0, W / 2, H);
    grade(ctx, { sat: 0.2, white: 175, vig: 0.75 });
    ctx.putImageData(left, 0, 0);
    ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 1, 0, 2, H);
    text(ctx, 'Source', 30, H - 30, { size: 26, color: '#fff' }); text(ctx, 'Graded', W - 30, H - 30, { size: 26, color: '#fff', align: 'right' });
  },
};

const only = process.argv[2];
for (const [name, fn] of Object.entries(frames)) {
  if (only && name !== only) continue;
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  await fn(ctx);
  fs.writeFileSync(path.join(D, 'out', name + '.jpg'), c.toBuffer('image/jpeg', 90));
  console.log('wrote', name);
}
