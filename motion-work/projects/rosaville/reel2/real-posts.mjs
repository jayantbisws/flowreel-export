// Real covers -> film assets: two post cards and a sheet of small rounded tiles, all in their own colours.
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const { createCanvas, loadImage } = createRequire('/home/jb/motion-work/flowreel/package.json')('@napi-rs/canvas');
const SRC = '/mnt/utm/Rosaville_Posts/covers/metromediahouse_', OUT = new URL('./rosaville4/assets/', import.meta.url).pathname;
// name, then where to look for the close crop: x, y, width on the 1080x1920 cover
const CLEAN = [['Ewx3ni6laIY', 540, 760, 560], ['cGbxW91gXWQ', 540, 700, 560], ['I5Q1cValV6g', 540, 800, 640], ['Mffi1su-pjw', 540, 1210, 560], ['FwDbpTVXlMw', 553, 520, 520], ['Uv3n66fdSnU', 531, 680, 560], ['orvvNSEBLws', 518, 968, 620], ['cT7GXvqcdx8', 620, 425, 610], ['nuwgHSaK5pc', 520, 930, 800], ['K1FDPdTtHTU', 518, 470, 700]];
function cut(im, x, y, w, W, H) { const h = w * H / W, sx = Math.max(0, Math.min(im.width - w, x - w / 2)), sy = Math.max(0, Math.min(im.height - h, y - h / 2)), c = createCanvas(W, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, sx, sy, w, h, 0, 0, W, H); return c; }
const ims = await Promise.all(CLEAN.map(([n]) => loadImage(`${SRC}${n}.jpg`)));
writeFileSync(OUT + 'winner.jpg', cut(ims[2], 540, 1010, 1080, 1080, 1382).toBuffer('image/jpeg', 92));
writeFileSync(OUT + 'next.jpg', cut(ims[1], 540, 900, 1080, 1080, 1350).toBuffer('image/jpeg', 92));
const tw = 222, th = 300, wall = createCanvas(tw * 10, th * 2), g = wall.getContext('2d'); // columns: covers; rows: whole, close. Their own colours, with a hairline so white covers keep an edge
ims.forEach((im, i) => [[540, i === 2 ? 1010 : 930, 1080], CLEAN[i].slice(1)].forEach((p, q) => { const t = cut(im, ...p, tw, th), L = i * tw + 1.5, U = q * th + 1.5; g.save(); g.beginPath(); g.roundRect(L, U, tw - 3, th - 3, 30); g.clip(); g.drawImage(t, i * tw, q * th); g.restore(); g.beginPath(); g.roundRect(L + 1, U + 1, tw - 5, th - 5, 29); g.strokeStyle = 'rgba(20,8,30,0.16)'; g.lineWidth = 2.5; g.stroke(); }));
writeFileSync(OUT + 'wall.png', wall.toBuffer('image/png')); console.log('assets written');
