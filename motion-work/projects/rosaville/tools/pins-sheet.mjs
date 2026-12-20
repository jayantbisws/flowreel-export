// One contact sheet of every downloaded cover, numbered, so the good ones can be picked by eye.
import { readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url)), dir = join(root, 'photos/pins');
const { loadImage, createCanvas } = createRequire(join(root, '../../flowreel/package.json'))('@napi-rs/canvas');
const files = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => readdirSync(join(dir, d.name)).sort().map((f) => `${d.name}/${f}`));
const cols = 15, w = 168, h = 250, out = createCanvas(cols * w, Math.ceil(files.length / cols) * h), o = out.getContext('2d');
o.fillStyle = '#222'; o.fillRect(0, 0, out.width, out.height);
for (const [i, f] of files.entries()) {
  const x = (i % cols) * w, y = Math.floor(i / cols) * h;
  try {
    const img = await loadImage(join(dir, f)), s = Math.min((w - 6) / img.width, (h - 26) / img.height);
    o.drawImage(img, x + 3, y + 22, img.width * s, img.height * s);
    o.fillStyle = '#fff'; o.font = '15px "Liberation Sans"'; o.fillText(`${i}  ${img.width}x${img.height}`, x + 4, y + 16);
  } catch (e) { console.log(`cannot read ${f}: ${e.message}`); }
}
writeFileSync(join(root, 'photos/pins.jpg'), out.toBuffer('image/jpeg', 88));
writeFileSync(join(root, 'photos/pins.json'), JSON.stringify(files, null, 1));
console.log(`${files.length} covers`);
