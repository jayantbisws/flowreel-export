// One sheet: twelve frames of the light version in film order, and the plum ramp.
import { createRequire } from 'node:module'; import { readdirSync, writeFileSync } from 'node:fs';
const { createCanvas, loadImage, GlobalFonts } = createRequire('/home/jb/motion-work/flowreel/package.json')('@napi-rs/canvas'); GlobalFonts.registerFromPath('/home/jb/motion-work/projects/rosaville/reel2/rosaville2/fonts/NimbusSans-Bold.otf', 'HB');
const D = '/home/jb/motion-work/cook/stills/real/c/', files = readdirSync(D).sort(), fw = 450, fh = 800, g = 28, m = 70, cols = 6, W = m * 2 + cols * fw + (cols - 1) * g, top = 170, H = top + 2 * fh + g + m, cv = createCanvas(W, H), c = cv.getContext('2d'), rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high'; const t = (s, x, y, z, col = '#14081e', k = -0.045) => { c.font = `${z}px HB`; c.letterSpacing = `${z * k}px`; c.fillStyle = col; c.fillText(s, x, y); };
t('Rosaville launch film, posts in colour', m - 3, 118, 68);
for (const [i, f] of files.entries()) { const x = m + (i % cols) * (fw + g), y = top + Math.floor(i / cols) * (fh + g), im = await loadImage(D + f); c.save(); rr(x, y, fw, fh, 18); c.clip(); c.drawImage(im, x, y, fw, fh); c.restore(); rr(x + 0.5, y + 0.5, fw - 1, fh - 1, 18); c.strokeStyle = 'rgba(20,8,30,0.12)'; c.lineWidth = 1.5; c.stroke(); }
writeFileSync('/home/jb/motion-work/cook/out/board/Rosaville_Posts_In_Colour.png', cv.toBuffer('image/png'));
