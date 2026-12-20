// Finance posts for an invented demo client, "Pocado". Everything is drawn here or rendered by flowreel/glass: no photos.
//   node posts.mjs            all posts to out/ (1080x1350) and one overview sheet
// Each post with an object is also saved without it (out/<name>-base.jpg), so the reel can move the object on its own.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url)), out = join(here, 'out');
const { createCanvas, loadImage, GlobalFonts } = createRequire(join(here, '../../../flowreel/package.json'))('@napi-rs/canvas');
for (const w of [400, 500, 600]) GlobalFonts.registerFromPath(join(here, `../reel/rosaville/fonts/montserrat-latin-${w}-normal.woff2`), `Mont ${w}`);
mkdirSync(out, { recursive: true });

const W = 1080, H = 1350, M = 112;
const INK = '#070806', CREAM = '#fbf7b0', LIME = '#f4f3a6', GREEN = '#0c6b3a', EMERALD = '#12a05a', WHITE = '#ffffff';
const font = (c, size, w = 500) => { c.font = `${size}px "Mont ${w}"`; c.letterSpacing = `${(-0.058 * size * (w === 400 ? 0.45 : 1)).toFixed(1)}px`; };
function text(c, s, x, y, size, { w = 500, color = WHITE, align = 'left' } = {}) { font(c, size, w); c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); return c.measureText(s).width; }
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

// ---------- the two looks ----------
function dither(c) { // a little noise, so the long gradients stay smooth as jpg
  const im = c.getImageData(0, 0, W, H), d = im.data; let s = 7;
  for (let i = 0; i < d.length; i += 4) { s = (Math.imul(s, 1664525) + 1013904223) | 0; const n = ((s >>> 16) / 65536 - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  c.putImageData(im, 0, 0);
}
function dark(c, start = 0.46) {
  const g = c.createLinearGradient(0, 0, 0, H);
  [[0, '#050605'], [start, '#090b06'], [start + 0.13, '#2f3a10'], [start + 0.28, '#75832c'], [start + 0.43, '#b9c070'], [1, '#e0e2a6']].forEach(([o, v]) => g.addColorStop(Math.min(1, o), v));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const x of [0, W]) { const s = c.createRadialGradient(x, H * 0.7, 0, x, H * 0.7, W * 0.55); s.addColorStop(0, 'rgba(8,12,2,0.5)'); s.addColorStop(1, 'rgba(8,12,2,0)'); c.fillStyle = s; c.fillRect(0, 0, W, H); }
  dither(c);
}
function light(c, panelTop = null) {
  c.fillStyle = '#f9f3a2'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W * 0.45, H * 0.36, 0, W * 0.45, H * 0.36, W * 0.95); g.addColorStop(0, '#fffdd0'); g.addColorStop(1, 'rgba(255,253,208,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  dither(c);
  if (panelTop) { rr(c, 0, panelTop, W, H, [72, 72, 0, 0]); c.fillStyle = INK; c.fill(); }
}
// ---------- brand ----------
function logo(c, x, y, color, center = false) {
  const tw = (font(c, 50, 600), c.measureText('pocado').width), X = center ? x - (tw + 62) / 2 : x;
  c.fillStyle = color; c.beginPath(); c.moveTo(X, y - 20); c.lineTo(X + 46, y - 20); c.lineTo(X + 46, y); c.arc(X + 23, y, 23, 0, Math.PI); c.closePath(); c.fill(); // a pocket
  c.save(); c.globalCompositeOperation = 'destination-over'; c.restore();
  c.beginPath(); c.arc(X + 23, y - 28, 12.5, Math.PI, 0); c.fill(); // a coin going in
  text(c, 'pocado', X + 60, y + 15, 50, { w: 600, color });
}
function getApp(c, y = 152) { const w = 218, x = W - M - w; rr(c, x, y - 32, w, 64, 32); c.fillStyle = WHITE; c.fill(); text(c, 'Get the app', x + w / 2, y + 10, 29, { w: 600, color: INK, align: 'center' }); }
// headline: lines, with the second colour from line `turn` on
function head(c, lines, y, size, { x = M, align = 'left', a = WHITE, b = LIME, turn = 9 } = {}) { lines.forEach((s, i) => text(c, s, align === 'center' ? W / 2 - size * 0.03 : x - size * 0.04, y + i * size * 1.0, size, { color: i >= turn ? b : a, align })); return y + (lines.length - 1) * size; }
const sub = (c, lines, y, { x = M, align = 'left', color = '#e9ead8', size = 37 } = {}) => lines.forEach((s, i) => text(c, s, align === 'center' ? W / 2 : x, y + i * size * 1.2, size, { w: 400, color, align }));

// ---------- the glass object ----------
const trimmed = new Map();
async function object(name) {
  if (trimmed.has(name)) return trimmed.get(name);
  const p = join(here, 'objects', `${name}.png`); if (!existsSync(p)) return null;
  const im = await loadImage(p), k = createCanvas(im.width, im.height), o = k.getContext('2d'); o.drawImage(im, 0, 0);
  const d = o.getImageData(0, 0, im.width, im.height).data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
  for (let y = 0; y < im.height; y += 2) for (let x = 0; x < im.width; x += 2) if (d[(y * im.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const t = createCanvas(x1 - x0 + 4, y1 - y0 + 4); t.getContext('2d').drawImage(k, -x0 + 2, -y0 + 2); trimmed.set(name, t); return t;
}
async function put(c, name, cx, cy, height, { rot = 0, glow = 'rgba(226,236,138,0.75)' } = {}) {
  const o = await object(name); if (!o) { console.log(`  (waiting for ${name})`); return; }
  const h = height, w = o.width * h / o.height;
  c.save(); c.translate(cx, cy); c.rotate(rot); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  if (glow) { c.save(); c.shadowColor = glow; c.shadowBlur = 70; c.drawImage(o, -w / 2, -h / 2, w, h); c.restore(); }
  c.drawImage(o, -w / 2, -h / 2, w, h); c.restore();
}

// ---------- app pieces, for the posts that show the product ----------
function panel(c, x, y, w, h, r = 44) { c.save(); c.shadowColor = 'rgba(20,30,0,0.28)'; c.shadowBlur = 70; c.shadowOffsetY = 30; rr(c, x, y, w, h, r); c.fillStyle = WHITE; c.fill(); c.restore(); }
function donut(c, x, y, R, parts) { let a = -Math.PI / 2; c.lineWidth = R * 0.36; c.lineCap = 'butt'; for (const [v, col] of parts) { const b = a + v * Math.PI * 2; c.beginPath(); c.arc(x, y, R, a + 0.03, b - 0.03); c.strokeStyle = col; c.stroke(); a = b; } }

const POSTS = {
  // 1: the question. This is the post that wins in the reel
  question: { glass: ['lens', 560, 1010, 700, { rot: 0.04 }], draw(c) { dark(c); logo(c, W / 2, 186, LIME, true); head(c, ['Where does your', 'money actually go?'], 358, 97, { align: 'center', turn: 1 }); sub(c, ['Write down every purchase for seven days.', 'Then look again.'], 532, { align: 'center' }); } },
  // 2
  sleep: { glass: ['moon', 730, 985, 690, { rot: 0.1, glow: null }], draw(c) { light(c, 1010); logo(c, M, 160, INK); head(c, ['Save while', 'you sleep.'], 336, 124, { a: INK }); sub(c, ['Set one rule. It runs', 'every night.'], 532, { color: '#2a2c1c' }); } },
  // 3
  rules: { glass: ['three', 540, 1040, 760], draw(c) { dark(c, 0.44); logo(c, W / 2, 170, LIME, true); head(c, ['3 rules for your', 'first salary'], 326, 112, { align: 'center', turn: 1 }); sub(c, ['Save first. Spend second. Never mix the two.'], 512, { align: 'center' }); } },
  // 4: the product, drawn
  month: { draw(c) {
    light(c, 930); logo(c, M, 160, INK); head(c, ['Your month,', 'at a glance.'], 330, 116, { a: INK });
    panel(c, M, 520, W - 2 * M, 690); text(c, 'Spent in March', M + 52, 604, 34, { color: '#6b7060' }); text(c, '$1,840', M + 50, 682, 78, { w: 600, color: INK });
    const P = [[0.45, GREEN, 'Home', '$828'], [0.25, '#35c07c', 'Food', '$460'], [0.18, '#cfd67a', 'Travel', '$331'], [0.12, INK, 'Fun', '$221']];
    donut(c, M + 232, 930, 136, P); P.forEach(([, col, s, v], i) => { const y = 800 + i * 96; c.beginPath(); c.arc(M + 470, y - 10, 13, 0, 7); c.fillStyle = col; c.fill(); text(c, s, M + 500, y + 2, 38, { color: INK }); text(c, v, W - M - 52, y + 2, 38, { w: 600, color: INK, align: 'right' }); });
  } },
  // 5
  lock: { glass: ['lock', 540, 1010, 730, { rot: -0.06 }], draw(c) { dark(c); logo(c, M, 160, LIME); getApp(c); head(c, ['Lock it.', 'Leave it.'], 350, 138, { turn: 1 }); sub(c, ['Keep savings out of reach until', 'the date you choose.'], 568); } },
  // 6
  grow: { glass: ['sprout', 770, 965, 740, { glow: null }], draw(c) { light(c, 1120); logo(c, M, 160, INK); head(c, ['Small', 'amounts', 'still grow.'], 330, 124, { a: INK }); sub(c, ['Start with what', 'you have today.'], 660, { color: '#2a2c1c' }); } },
  // 7: a number and nothing else
  number: { draw(c) {
    dark(c, 0.5); logo(c, W / 2, 186, LIME, true); text(c, '$5', W / 2 - 12, 560, 360, { align: 'center' }); text(c, 'a day is $1,825 a year.', W / 2, 664, 68, { color: LIME, align: 'center' });
    for (let i = 0; i < 12; i++) { const h = 46 + i * 34, x = M + i * ((W - 2 * M) / 12); const g = c.createLinearGradient(0, H - 130 - h, 0, H - 130); g.addColorStop(0, i === 11 ? WHITE : '#1aa763'); g.addColorStop(1, i === 11 ? '#d9e6b0' : '#0a4f2b'); rr(c, x + 6, H - 130 - h, (W - 2 * M) / 12 - 12, h, 16); c.fillStyle = g; c.fill(); }
    text(c, 'January', M + 6, H - 72, 32, { w: 500, color: '#20260c' }); text(c, 'December', W - M - 6, H - 72, 32, { w: 500, color: '#20260c', align: 'right' });
  } },
  // 8: the new post that the idea turns into
  thousand: { glass: ['pig', 540, 985, 760], draw(c) { dark(c, 0.43); logo(c, M, 160, LIME); getApp(c); head(c, ['How do you save', 'your first $1,000?'], 338, 106, { turn: 1 }); sub(c, ['Three steps, twenty seconds.'], 508); } },
  // the other two frames of its storyboard
  step: { draw(c) {
    light(c, 930); logo(c, M, 160, INK); head(c, ['Cut it into', 'twelve.'], 330, 124, { a: INK });
    panel(c, M, 560, W - 2 * M, 600); text(c, '$84 a month', M + 52, 668, 76, { w: 600, color: INK }); text(c, 'Goal: $1,000', M + 54, 728, 36, { color: '#6b7060' });
    for (let i = 0; i < 12; i++) { const x = M + 52 + (i % 6) * 127, y = 790 + Math.floor(i / 6) * 158; rr(c, x, y, 111, 136, 26); c.fillStyle = i < 5 ? GREEN : i === 5 ? '#35c07c' : '#eef0d8'; c.fill(); text(c, String(i + 1), x + 55, y + 84, 46, { w: 600, color: i < 6 ? WHITE : '#7d8268', align: 'center' }); }
  } },
  auto: { draw(c) {
    dark(c, 0.5); logo(c, M, 160, LIME); head(c, ['Set it once.', 'Done.'], 350, 138, { turn: 1 });
    panel(c, M, 640, W - 2 * M, 440); text(c, 'Auto save', M + 56, 744, 60, { w: 600, color: INK }); text(c, 'Every month, on payday', M + 58, 802, 36, { color: '#6b7060' });
    rr(c, W - M - 206, 688, 150, 84, 42); c.fillStyle = EMERALD; c.fill(); c.beginPath(); c.arc(W - M - 98, 730, 34, 0, 7); c.fillStyle = WHITE; c.fill();
    c.fillStyle = '#e6e8d2'; c.fillRect(M + 56, 862, W - 2 * M - 112, 3); text(c, 'First $1,000', M + 56, 946, 42, { color: INK }); text(c, '$504', W - M - 56, 946, 42, { w: 600, color: INK, align: 'right' });
    rr(c, M + 56, 986, W - 2 * M - 112, 24, 12); c.fillStyle = '#e6e8d2'; c.fill(); rr(c, M + 56, 986, (W - 2 * M - 112) * 0.5, 24, 12); c.fillStyle = EMERALD; c.fill();
  } },
};

const names = Object.keys(POSTS), k = 0.36, gap = 22, cols = 5, sheet = createCanvas(Math.round(cols * (W * k + gap) + gap), Math.round(2 * (H * k + gap) + gap)), s = sheet.getContext('2d');
s.fillStyle = '#e9e6ea'; s.fillRect(0, 0, sheet.width, sheet.height); s.imageSmoothingQuality = 'high';
for (const [i, n] of names.entries()) {
  const p = POSTS[n], c = createCanvas(W, H), x = c.getContext('2d');
  p.draw(x);
  if (p.glass) { writeFileSync(join(out, `${n}-base.jpg`), c.toBuffer('image/jpeg', 92)); await put(x, ...p.glass); }
  writeFileSync(join(out, `${n}.jpg`), c.toBuffer('image/jpeg', 93));
  const X = gap + (i % cols) * (W * k + gap), Y = gap + Math.floor(i / cols) * (H * k + gap);
  s.save(); s.beginPath(); s.roundRect(X, Y, W * k, H * k, 14); s.clip(); s.drawImage(c, X, Y, W * k, H * k); s.restore();
}
writeFileSync(join(out, 'sheet.png'), sheet.toBuffer('image/png'));
console.log(`${names.length} posts`);
