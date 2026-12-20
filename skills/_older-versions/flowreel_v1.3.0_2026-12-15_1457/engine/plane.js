// A flat drawing seen in real perspective: the whole plane leans back around the horizontal centre line.
// This is how an app screen, a feed or a board becomes a place the camera can fly over.
// Canvas 2D has no perspective, but a plane leaning around a horizontal axis scales each screen row evenly,
// so it can be drawn row by row from a flat picture of the plane.
import { scratch, renderScale } from './env.js';

// tilt: radians, 0 = facing the camera, positive = the top leans away. dist: camera distance (smaller = stronger).
// draw(ctx) paints the plane in normal film coordinates (the frame's centre stays where it is).
// far: 0..1, how much the far part fades out. row: height of one strip in output pixels.
export function plane(ctx, film, { tilt = 0, dist = 2400, far = 0, row = 2, quality = 1 } = {}, draw) {
  if (Math.abs(tilt) < 0.004) { ctx.save(); draw(ctx); ctx.restore(); return; } // whatever draw() does to the context stays inside
  const W = film.width, H = film.height, S = renderScale(), c = Math.cos(tilt), n = Math.sin(tilt), D = dist;
  const toPlane = (y) => (y * D) / (c * D + y * n); // screen row -> plane row, both measured from the centre
  const scaleAt = (v) => D / (D - v * n);
  const v0 = toPlane(-H / 2), v1 = toPlane(H / 2), half = W / 2 / Math.min(scaleAt(v0), scaleAt(v1));
  const q = S * quality, step = 64; // sizes move in steps, so the scratch canvas is not rebuilt every frame
  const w = Math.ceil((half * 2 * q + 4) / step) * step, h = Math.ceil(((v1 - v0) * q + 4) / step) * step;
  const src = scratch('plane', w, h), o = src.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.clearRect(0, 0, w, h);
  o.save();
  o.setTransform(q, 0, 0, q, w / 2 - (W / 2) * q, -(v0 + H / 2) * q);
  draw(o);
  o.restore();
  if (far > 0) {
    const g = o.createLinearGradient(0, 0, 0, h * 0.55);
    g.addColorStop(0, `rgba(0,0,0,${far})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'destination-out'; o.fillStyle = g; o.fillRect(0, 0, w, h); o.restore();
  }
  ctx.save();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
  const dy = row / S;
  for (let y = -H / 2; y < H / 2; y += dy) {
    const a = toPlane(y), b = toPlane(y + dy), s = scaleAt((a + b) / 2), dw = (w / q) * s;
    ctx.drawImage(src, 0, (a - v0) * q, w, Math.max(0.5, (b - a) * q), W / 2 - dw / 2, H / 2 + y, dw, dy + 0.35 / S);
  }
  ctx.restore();
}
// Where a point of the plane lands on the screen: [x, y, scale]. Same options as plane().
export function onPlane(film, { tilt = 0, dist = 2400 } = {}, x, y) {
  const v = y - film.height / 2, s = dist / (dist - v * Math.sin(tilt));
  return [film.width / 2 + (x - film.width / 2) * s, film.height / 2 + v * Math.cos(tilt) * s, s];
}
