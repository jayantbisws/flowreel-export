// Bounding boxes of the logo parts, in the SVG's own units.
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { LOGO } from '../film/duet/logo.js';
const K = 4, W = 866 * K, H = 162 * K;
for (const part of ['tile', 'blob', 'loop', 'word']) {
  const c = createCanvas(W, H), o = c.getContext('2d');
  o.scale(K, K); o.fillStyle = '#000'; o.fill(new Path2D(LOGO[part]), 'evenodd');
  const d = o.getImageData(0, 0, W, H).data;
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  console.log(part, (x0 / K).toFixed(1), (y0 / K).toFixed(1), (x1 / K).toFixed(1), (y1 / K).toFixed(1));
}
