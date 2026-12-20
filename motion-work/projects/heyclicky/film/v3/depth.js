// Depth: real perspective turns, pictures in and out of focus, and hills that lie far behind the windows.
import * as F from '../../engine/index.js';
import { W, H, Z, rr } from './kit.js';
import { PAD } from './apps.js';
const { clamp, lerp, smooth } = F, CX = W / 2, CY = H / 2;
export const EYE = 2600; // how far the camera stands from the screen, in film pixels

// ---------- a flat picture turned around its upright middle line. Exact: every screen column is one column of the picture ----------
export function turned(c, src, x, y, w, h, yaw, z = 0) { // centre, size, turn in radians, z towards the camera
  const s = Math.sin(yaw), k = Math.cos(yaw), m = c.getTransform(), at = (u) => { const d = EYE - (z - u * s); return d < 120 ? null : CX + (x + u * k - CX) * EYE / d; }; let a = at(-w / 2), b = at(w / 2); if (k <= 0.02) return; a ??= x < CX ? -W : W * 2; b ??= x < CX ? -W : W * 2;
  const n = Math.max(1, Math.round(1.5 * F.renderScale())), d0 = Math.floor(Math.max(0, m.a * Math.min(a, b) + m.e)), d1 = Math.ceil(Math.min(c.canvas.width, m.a * Math.max(a, b) + m.e)), inv = (X) => { const q = (X - CX) / EYE; return (x - CX - q * (EYE - z)) / (q * s - k); };
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'low';
  for (let d = d0; d < d1; d += n) { const X0 = (d - m.e) / m.a, X1 = (d + n - m.e) / m.a, u0 = inv(X0), u1 = inv(X1), u = (u0 + u1) / 2, dist = EYE - (z - u * s); if (Math.abs(u) > w / 2 || dist < 120) continue; const p = EYE / dist, sx = clamp((u0 / w + 0.5) * src.width, 0, src.width - 0.5), sw = clamp((u1 - u0) / w * src.width, 0.5, src.width - sx); c.drawImage(src, sx, 0, sw, src.height, X0, CY + (y - CY) * p - h * p / 2, X1 - X0, h * p); }
  c.restore();
}
// everything draw() paints in the frame, turned as one sheet
export function turnedFrame(c, yaw, x, z, draw) {
  if (Math.abs(yaw) < 0.003 && Math.abs(z) < 1) { c.save(); c.translate(x - CX, 0); draw(c); c.restore(); return; }
  const S = F.renderScale(), v = F.scratch('turned', W * S, H * S), o = v.getContext('2d'); o.save(); o.scale(S, S); draw(o); o.restore(); turned(c, v, x, CY, W, H, yaw, z);
}
// ---------- pictures of windows, sharp and at three steps out of focus ----------
const shots = new Map(), STEPS = [0, 2.2, 5.5, 12]; // softness in points
function shot(key, w, h, draw, step) {
  const q = (step ? [1, 0.5, 0.34, 0.2][step] : 0.8) * F.renderScale() * Z, id = key + step + '/' + q; let v = shots.get(id); if (v) return v;
  const cw = (w + 2 * PAD) * q, ch = (h + 2 * PAD) * q, base = F.scratch('shot ' + id, cw, ch), o = base.getContext('2d'); o.save();
  if (!step) { o.scale(q, q); o.translate(PAD, PAD); draw(o, q); } else { const s = shot(key, w, h, draw, 0); o.imageSmoothingQuality = 'high'; o.filter = `blur(${STEPS[step] * q}px)`; o.drawImage(s, 0, 0, cw, ch); o.filter = 'none'; }
  o.restore(); shots.set(id, base); return base;
}
export const sharp = (key, w, h, draw) => shot(key, w, h, draw, 0);
// blur: how far out of focus, in film pixels on the screen. The two nearest steps are mixed, so focus never jumps
export function floating(c, { key, w, h, draw }, x, y, s, { blur = 0, a = 1, yaw = 0, rot = 0 } = {}) {
  if (a <= 0.01 || s <= 0.01) return; const r = blur / (Z * s); let i = 0; while (i < STEPS.length - 2 && r > STEPS[i + 1]) i++; const f = clamp((r - STEPS[i]) / (STEPS[i + 1] - STEPS[i])), dw = (w + 2 * PAD) * Z * s, dh = (h + 2 * PAD) * Z * s;
  const put = (step, al) => { if (al <= 0.01) return; const v = shot(key, w, h, draw, step); c.save(); c.globalAlpha *= al; c.imageSmoothingQuality = 'high'; if (Math.abs(yaw) > 0.003) turned(c, v, x, y, dw, dh, yaw); else { c.translate(x, y); c.rotate(rot); c.drawImage(v, -dw / 2, -dh / 2, dw, dh); } c.restore(); };
  put(i, f > 0.98 ? 0 : a); put(i + 1, a * f);
}
// ---------- the hills: far away, so they hardly move when the windows do, and out of focus while a window is being looked at ----------
const BACK = 1.15; let far = new Map();
const softLand = (px) => { const S = F.renderScale(), q = px > 5 ? 0.25 : 0.5, id = px + '/' + S; if (!far.has(id)) { const w = W * S * q, h = H * S * q, v = F.scratch('land ' + id, w, h), o = v.getContext('2d'), e = 4 * px * S * q; o.imageSmoothingQuality = 'high'; o.filter = `blur(${px * S * q * 1}px)`; o.drawImage(F.picture('land'), -e, -e, w + 2 * e, h + 2 * e); o.filter = 'none'; far.set(id, v); } return far.get(id); };
export function hills(c, pan, soft = 0, push = 1) { // pan -1 to 1, soft 0 to 1
  const z = BACK * push, dx = -pan * (BACK - 1) * W / 2 * 0.96, img = F.picture('land'), put = (v, a) => { if (a <= 0.005) return; c.save(); c.globalAlpha *= a; c.imageSmoothingQuality = 'high'; c.translate(CX + dx, H * 0.56); c.scale(z, z); c.drawImage(v, -CX, -H * 0.56, W, H); c.restore(); };
  const a = clamp(soft * 2), b = clamp(soft * 2 - 1); if (a < 1) put(img, 1); if (b < 1) put(softLand(4), a); put(softLand(9), b);
}
// ---------- a floor: the picture lies back, seen from the front, turned in its own plane ----------
export function floor({ tilt, turn, x = CX, y = CY, k = 1, z = 0 }) { // returns where a point (u, v) of the sheet, h above it, lands on the screen: [x, y, scale]
  const st = Math.sin(tilt), ct = Math.cos(tilt), sr = Math.sin(turn), cr = Math.cos(turn);
  return (u, v, h = 0) => { const a = (u * cr - v * sr) * k, b = (u * sr + v * cr) * k, H_ = h * k, d = b * st + H_ * ct + z, p = EYE / Math.max(60, EYE - d); return [x + a * p, y + (b * ct - H_ * st) * p, p * k, d]; };
}
export function lay(c, src, w, h, o) { // draws the sheet: first turned in its plane, then leaned back row by row
  const S = F.renderScale(), { tilt, turn, x = CX, y = CY, k = 1, z = 0 } = o, st = Math.sin(tilt), ct = Math.cos(tilt), R = Math.hypot(w, h) / 2 * k, q = 0.9 * S * Math.min(1.25, EYE / Math.max(700, EYE - z)), n = Math.ceil(2 * R * q / 64) * 64, v = F.scratch('floor', n, n), f = v.getContext('2d');
  f.save(); f.translate(n / 2, n / 2); f.scale(q * k, q * k); f.rotate(turn); f.imageSmoothingQuality = 'high'; f.drawImage(src, -w / 2, -h / 2, w, h); f.restore();
  const row = Math.max(1, Math.round(1.5 * S)), m = c.getTransform(), toB = (Y) => { const r = Y / EYE; return (r * (EYE - z)) / (ct + r * st); }; c.save(); c.imageSmoothingQuality = 'low'; // screen row (from y) back to sheet row
  for (let d = 0; d < c.canvas.height; d += row) { const Y0 = (d - m.f) / m.d - y, Y1 = (d + row - m.f) / m.d - y, b0 = toB(Y0), b1 = toB(Y1), b = (b0 + b1) / 2, e = EYE - (b * st + z); if (b1 <= b0 || Math.abs(b) > R || e < 60) continue; const p = EYE / e, dw = n / q * p; c.drawImage(v, 0, b0 * q + n / 2, n, Math.max(0.5, (b1 - b0) * q), x - dw / 2, y + Y0, dw, Y1 - Y0); }
  c.restore();
}
