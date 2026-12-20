// Crops the photos to post cards, rebuilds the logo at 8x, and samples the mark into dots.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'film/assets');
const { loadImage, createCanvas } = createRequire(join(root, '../../flowreel/package.json'))('@napi-rs/canvas');
const run = (cmd, args) => { const r = spawnSync(cmd, args); if (r.status) throw new Error(`${cmd}: ${r.stderr}`); };

// name: [photo, crop centre x, crop centre y, crop height as a share of the photo's height]. All 5:7.
const W = 720, H = 1008;
const CROPS = {
  jacket: ['enamel-pin-leather-jacket', 0.46, 0.5, 1],
  way1: ['leather-jacket-and-tea', 0.5, 0.5, 1],
  way2: ['close-up-leather-jacket-over-shoulders', 0.46, 0.64, 0.72],
  way3: ['model-with-leather-jacket-over-shoulders', 0.5, 0.76, 0.48], // below the chin: no face
  boots: ['brown-boots-on-the-curb', 0.66, 0.5, 1],
  red: ['black-and-nude-boots-on-red', 0.5, 0.62, 0.74],
  jeans: ['a-pile-of-denim-jeans-in-different-shades-of-blue', 0.5, 0.52, 0.9],
  knit: ['close-up-showing-detail-of-cream-sweater', 0.52, 0.64, 0.72],
  watch: ['close-up-of-classic-gold-and-leather-watch', 0.5, 0.5, 0.85],
  pink: ['pink-flatlay', 0.5, 0.6, 0.8],
  white: ['white-boots-filled-with-pink-flowers', 0.5, 0.52, 0.8],
  bag: ['black-bag-over-the-shoulder', 0.47, 0.5, 1],
  folded: ['folded-clothes', 0.5, 0.5, 1],
  coat: ['slow-fashion-coat', 0.5, 0.72, 0.56],
  rail: ['minimalist-retail-clothing-display', 0.5, 0.5, 1],
};
for (const [name, [file, cx, cy, share]] of Object.entries(CROPS)) {
  const img = await loadImage(join(root, 'photos/full', `${file}.jpg`));
  let h = img.height * share, w = h * W / H;
  if (w > img.width) { w = img.width; h = w * H / W; }
  const x = Math.max(0, Math.min(img.width - w, img.width * cx - w / 2)), y = Math.max(0, Math.min(img.height - h, img.height * cy - h / 2));
  const c = createCanvas(W, H), o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(img, x, y, w, h, 0, 0, W, H);
  writeFileSync(join(out, `${name}.jpg`), c.toBuffer('image/jpeg', 88));
}

// The site only serves the logo 74 pixels high. Enlarge its outline smoothly, then make the edge crisp again.
const src = join(root, 'site/rosaville-wordmark.png'), K = 8;
const big = (crop, color, file) => run('magick', [src, '-crop', crop, '+repage', '-alpha', 'extract', '-filter', 'Mitchell', '-resize', `${K * 100}%`, '-blur', '0x6', '-level', '41%,59%', '(', '+clone', '-fill', color, '-colorize', '100', ')', '+swap', '-alpha', 'off', '-compose', 'CopyOpacity', '-composite', `PNG32:${join(out, file)}`]);
big('76x74+0+0', '#961e68', 'mark.png');
big('352x74+76+0', '#14081e', 'word.png');

// The mark as a grid of dots, like the rose on the site's first screen. Coordinates: -1..1, centred.
const mark = await loadImage(join(out, 'mark.png')), mc = createCanvas(mark.width, mark.height), m = mc.getContext('2d');
m.drawImage(mark, 0, 0);
const px = m.getImageData(0, 0, mark.width, mark.height).data, on = (x, y) => { const i = (Math.round(y) * mark.width + Math.round(x)) * 4 + 3; return (px[i] || 0) > 128; };
let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
for (let y = 0; y < mark.height; y++) for (let x = 0; x < mark.width; x++) if (on(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const N = 46, dots = [];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const u = (i + 0.5) / N, v = (j + 0.5) / N;
  if (on(x0 + u * (x1 - x0), y0 + v * (y1 - y0))) dots.push([+(u * 2 - 1).toFixed(3), +(v * 2 - 1).toFixed(3)]);
}
writeFileSync(join(root, 'film/rose.js'), `// The Rosaville mark as ${dots.length} dots, made by tools/prep-assets.mjs\nexport const ROSE = ${JSON.stringify(dots)};\nexport const MARK_BOX = ${JSON.stringify({ w: mark.width, h: mark.height, x0, x1, y0, y1 })};\n`);
console.log(`${dots.length} dots, mark box ${x0}..${x1} x ${y0}..${y1} of ${mark.width}x${mark.height}`);
