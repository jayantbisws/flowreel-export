// Crops the chosen Pinterest covers to 5:7 post cards in film/assets/pins and draws a check sheet.
// The numbers are the ones on photos/pins.jpg.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'film/assets/pins');
const { loadImage, createCanvas } = createRequire(join(root, '../../flowreel/package.json'))('@napi-rs/canvas');
const files = JSON.parse(readFileSync(join(root, 'photos/pins.json'), 'utf8'));
mkdirSync(out, { recursive: true });

// name: [number on the sheet, crop centre x, crop centre y, crop height as a share of the picture's height]
const W = 720, H = 1008;
const CROPS = {
  hero: [18, 0.36, 0.5, 1],
  way1: [5, 0.6, 0.5, 1],
  way2: [12, 0.62, 0.5, 1],
  way3: [46, 0.6, 0.5, 1],
  p1: [1, 0.5, 0.5, 1],
  p2: [17, 0.52, 0.5, 1],
  p3: [53, 0.5, 0.5, 1],
  p4: [22, 0.5, 0.5, 1],
  p5: [38, 0.5, 0.5, 1],
  p6: [19, 0.42, 0.5, 1],
  p7: [23, 0.5, 0.5, 1],
  p8: [40, 0.5, 0.5, 1],
  p9: [21, 0.5, 0.5, 1],
  p10: [47, 0.5, 0.5, 1],
  p11: [11, 0.5, 0.5, 1],
};
const names = Object.keys(CROPS), k = 0.42, cols = 8, gap = 10, cw = W * k, ch = H * k;
const sheet = createCanvas(cols * (cw + gap), Math.ceil(names.length / cols) * (ch + 34)), s = sheet.getContext('2d');
s.fillStyle = '#222'; s.fillRect(0, 0, sheet.width, sheet.height);
for (const [i, name] of names.entries()) {
  const [n, cx, cy, share] = CROPS[name], img = await loadImage(join(root, 'photos/pins', files[n]));
  let h = img.height * share, w = h * W / H;
  if (w > img.width) { w = img.width; h = w * H / W; }
  const x = Math.max(0, Math.min(img.width - w, img.width * cx - w / 2)), y = Math.max(0, Math.min(img.height - h, img.height * cy - h / 2));
  const c = createCanvas(W, H), o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(img, x, y, w, h, 0, 0, W, H);
  writeFileSync(join(out, `${name}.jpg`), c.toBuffer('image/jpeg', 90));
  const X = (i % cols) * (cw + gap), Y = Math.floor(i / cols) * (ch + 34);
  s.drawImage(c, X, Y + 28, cw, ch);
  s.fillStyle = '#fff'; s.font = '18px "Liberation Sans"'; s.fillText(`${name}  #${n}  x${(H / h).toFixed(2)}`, X + 4, Y + 20);
}
writeFileSync(join(root, 'photos/pins-crops.jpg'), sheet.toBuffer('image/jpeg', 90));
console.log(`${names.length} crops`);
