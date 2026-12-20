// flowreel optics: glass that really samples what is behind it, light that spills, bloom.
// Everything here reads the pixels already on the canvas, so draw order matters:
// world -> grain -> things behind the glass -> glass -> text on the glass.
import { clamp, lerp, rgb, rgba, smooth, mixColor } from './core.js';
import { scratch, inLayer, renderScale } from './env.js';

const TAU = Math.PI * 2;

// The one light of a scene, in film units. Edges, rims and highlights turn towards it.
let LIGHT = { x: 250, y: -200, color: '#ffffff', power: 1 };
export const setLight = (l) => { LIGHT = { x: 250, y: -200, color: '#ffffff', power: 1, ...l }; };
export const getLight = () => LIGHT;

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// Unit vector from a point towards the light, in the local (possibly moved and rotated) space of ctx.
// The light itself stays fixed to the frame, so a tilting card catches it differently as it turns.
export function toLight(ctx, x, y) {
  const m = ctx.getTransform(), s = renderScale();
  const dx = LIGHT.x * s - (m.a * x + m.c * y + m.e), dy = LIGHT.y * s - (m.b * x + m.d * y + m.f);
  const ux = m.a * dx + m.b * dy, uy = m.c * dx + m.d * dy, d = Math.hypot(ux, uy) || 1;
  return [ux / d, uy / d];
}

// Edge highlight that is bright on the side facing the light, faint elsewhere, with a small return on the far side.
export function litEdge(ctx, { x, y, w, h, r, width = 1.6, base = 0.1, peak = 0.6, color = '#ffffff' }) {
  const [lx, ly] = toLight(ctx, x, y), R = Math.hypot(w, h) / 2;
  const reach = Math.abs(lx) * w / 2 + Math.abs(ly) * h / 2 || R;
  const g = ctx.createLinearGradient(x + lx * reach, y + ly * reach, x - lx * reach, y - ly * reach);
  g.addColorStop(0, rgba(color, peak * LIGHT.power)); g.addColorStop(0.32, rgba(color, base + (peak - base) * 0.18));
  g.addColorStop(0.7, rgba(color, base * 0.6)); g.addColorStop(1, rgba(color, base + (peak - base) * 0.3));
  ctx.beginPath(); roundRect(ctx, x - w / 2 + width / 2, y - h / 2 + width / 2, w - width, h - width, r);
  ctx.lineWidth = width; ctx.strokeStyle = g; ctx.stroke();
}

// Refracting glass. Samples the canvas behind the shape, diffuses it, bends it at the bevel
// (inward, like a thick rounded slab), splits colours slightly at the edge, then adds tint and light.
//   frost     diffusion radius. 0 = clear lens, 8 = thin glass, 20+ = milky
//   bevel     width of the curved edge; bend: how far the edge pulls the picture inward
//   disperse  colour split at the bevel, 0 to 0.3
//   zoom      magnification of the flat part, 0 to 0.1
//   clear     0..1: how sharp the middle stays (for lenses and spheres)
export function refract(ctx, { x, y, w, h, r = 28, frost = 14, bevel = null, bend = null, disperse = 0.16, zoom = 0.03, clear = 0, tint = '#10303a', tintAmount = 0.45, rim = 1, sheen = 0.05, gain = 1.06, vivid = 1.25, alpha = 1, shadow = 0.35, edge = true }) {
  if (alpha <= 0.003 || w < 4 || h < 4) return;
  r = Math.min(r, w / 2, h / 2);
  const tc = rgb(tint), M = ctx.getTransform(), S = Math.sqrt(Math.abs(M.a * M.d - M.b * M.c)) || 1;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (shadow > 0) { // shadow falls outside the glass only, the inside stays transparent
    ctx.save();
    ctx.beginPath(); ctx.rect(x - w * 2, y - h * 4 - 400, w * 4, h * 8 + 800); roundRect(ctx, x - w / 2, y - h / 2, w, h, r); ctx.clip('evenodd');
    ctx.shadowColor = `rgba(0,0,0,${shadow})`; ctx.shadowBlur = 60 * S; ctx.shadowOffsetY = 24 * S;
    ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = '#000'; ctx.fill();
    ctx.restore();
  }
  if (inLayer()) { // out-of-focus planes: nothing to sample, a tinted pane is enough
    ctx.beginPath(); roundRect(ctx, x - w / 2, y - h / 2, w, h, r);
    ctx.fillStyle = rgba(mixColor(tc, '#ffffff', 0.08), clamp(tintAmount + 0.15)); ctx.fill();
    ctx.restore();
    return;
  }
  bevel = Math.min(bevel ?? Math.min(w, h) * 0.24, Math.min(w, h) / 2);
  bend = bend ?? bevel * 1.1;
  const CW = ctx.canvas.width, CH = ctx.canvas.height;
  // device box of the shape, with room for the bend and the blur
  const hw = w / 2, hh = h / 2, ex = Math.abs(M.a) * hw + Math.abs(M.c) * hh, ey = Math.abs(M.b) * hw + Math.abs(M.d) * hh;
  const cx = M.a * x + M.c * y + M.e, cy = M.b * x + M.d * y + M.f, pad = (bend + frost * 2) * S + 4;
  const bx = Math.max(0, Math.floor(cx - ex - pad)), by = Math.max(0, Math.floor(cy - ey - pad));
  const bw = Math.min(CW, Math.ceil(cx + ex + pad)) - bx, bh = Math.min(CH, Math.ceil(cy + ey + pad)) - by;
  if (bw < 4 || bh < 4 || cx + ex < 0 || cy + ey < 0 || cx - ex > CW || cy - ey > CH) { ctx.restore(); return; }
  const q = 0.5, sw = Math.max(2, Math.round(bw * q)), sh = Math.max(2, Math.round(bh * q));
  const grab = (key, blur) => {
    const c = scratch(key, sw, sh), o = c.getContext('2d');
    o.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : 'none';
    o.drawImage(ctx.canvas, bx, by, bw, bh, 0, 0, sw, sh);
    o.filter = 'none';
    return o.getImageData(0, 0, sw, sh).data;
  };
  const soft = grab('refractSoft', frost * S * q), hard = clear > 0 ? grab('refractHard', 0) : null;
  const os = S * 0.5, ow = Math.max(2, Math.ceil(w * os)), oh = Math.max(2, Math.ceil(h * os));
  const oc = scratch('refractOut', ow, oh), octx = oc.getContext('2d'), img = octx.createImageData(ow, oh), D = img.data;
  const rn = Math.min(Math.max(r, bevel), Math.min(w, h) / 2);
  const [lx, ly] = toLight(ctx, x, y), kx = sw / bw, ky = sh / bh;
  const ch = (src, u, v, c) => {
    u = u < 0 ? 0 : u > sw - 1.001 ? sw - 1.001 : u; v = v < 0 ? 0 : v > sh - 1.001 ? sh - 1.001 : v;
    const i = u | 0, j = v | 0, fu = u - i, fv = v - j, p = (j * sw + i) * 4 + c;
    return (src[p] * (1 - fu) + src[p + 4] * fu) * (1 - fv) + (src[p + sw * 4] * (1 - fu) + src[p + sw * 4 + 4] * fu) * fv;
  };
  const split = [1 - disperse, 1, 1 + disperse];
  for (let j = 0, o = 0; j < oh; j++) for (let i = 0; i < ow; i++, o += 4) {
    const px = (i + 0.5) / ow * w - hw, py = (j + 0.5) / oh * h - hh;
    const qx = Math.abs(px) - (hw - rn), qy = Math.abs(py) - (hh - rn);
    let nx = 0, ny = 0, d;
    if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; d = rn - l; }
    else if (qx > qy) { nx = 1; d = rn - qx; } else { ny = 1; d = rn - qy; }
    if (px < 0) nx = -nx; if (py < 0) ny = -ny;
    const t = d >= bevel ? 0 : d <= 0 ? 1 : 1 - d / bevel;
    const f = t > 0 ? 1 - Math.sqrt(1 - Math.min(1, t * t)) : 0; // slope of a round edge
    const lit = nx * lx + ny * ly;
    const spec = rim * (lit > 0 ? lit * lit * 0.8 : lit * lit * 0.28) * t * t * t * LIGHT.power;
    const wall = 1 - 0.22 * f; // the edge of thick glass lets less light through
    const top = sheen * (1 - (py + hh) / h) ** 2;
    const keep = hard ? clear * (1 - smooth(clamp(t * 1.5))) : 0;
    const V = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      const b = bend * f * split[c], gx = x + px * (1 - zoom) - nx * b, gy = y + py * (1 - zoom) - ny * b;
      const u = (M.a * gx + M.c * gy + M.e - bx) * kx - 0.5, v = (M.b * gx + M.d * gy + M.f - by) * ky - 0.5;
      let val = ch(soft, u, v, c);
      if (keep > 0) val += (ch(hard, u, v, c) - val) * keep;
      V[c] = val * gain;
    }
    const grey = (V[0] + V[1] + V[2]) / 3; // diffusion greys colours out; thick glass keeps them rich
    for (let c = 0; c < 3; c++) {
      let val = grey + (V[c] - grey) * vivid;
      val = clamp((val + (tc[c] - val) * tintAmount) * wall, 0, 255);
      D[o + c] = val + (255 - val) * clamp(spec + top);
    }
    D[o + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
  ctx.save();
  ctx.beginPath(); roundRect(ctx, x - hw, y - hh, w, h, r); ctx.clip();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(oc, 0, 0, ow, oh, x - hw, y - hh, w, h);
  ctx.restore();
  if (edge) litEdge(ctx, { x, y, w, h, r, width: 1.8, base: 0.14, peak: 0.75 });
  ctx.restore();
}

// A lamp recessed behind the top edge of a pane: a broad flat arc with a soft edge, not a point glow.
// It also spills a little colour above and around the pane.
export function topLamp(ctx, { x, y, w, h, r, color, amount = 1, depth = 0.46, spill = 0.2 }) {
  if (amount <= 0.01) return;
  const T = y - h / 2, rx = w * 0.46 * lerp(0.6, 1, smooth(amount)), ry = Math.min(h * depth, w * 0.3) * 1.5 * amount;
  if (spill > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, T); ctx.scale(w * 0.62, Math.max(h * 0.75, 70));
    const s = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    s.addColorStop(0, rgba(color, spill * amount)); s.addColorStop(0.45, rgba(color, spill * 0.34 * amount)); s.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = s; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath(); roundRect(ctx, x - w / 2, T, w, h, r); ctx.clip();
  ctx.translate(x, T - ry * 0.42); ctx.scale(rx, ry * 1.1);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  const hot = mixColor(color, '#ffffff', 0.12);
  g.addColorStop(0, rgba(hot, 0.95 * amount)); g.addColorStop(0.6, rgba(color, 0.88 * amount)); g.addColorStop(0.78, rgba(color, 0.5 * amount)); g.addColorStop(0.92, rgba(color, 0.1 * amount)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
  ctx.restore();
}

// Bloom: bright parts of the finished picture bleed softly into their surroundings, like a diffusion filter
// on a lens. Call it once per frame from film.post. threshold 0..1, amount 0..1.
export function bloom(ctx, { amount = 0.5, threshold = 0.45, radius = 36 } = {}) {
  if (amount <= 0.01) return;
  const W = ctx.canvas.width, H = ctx.canvas.height, k = 0.125;
  const c = scratch('bloomA', W * k, H * k), o = c.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(ctx.canvas, 0, 0, c.width, c.height);
  const img = o.getImageData(0, 0, c.width, c.height), d = img.data, th = threshold * 255;
  for (let i = 0; i < d.length; i += 4) {
    const m = Math.max(d[i], d[i + 1], d[i + 2]), g = m > th ? Math.min(1, (m - th) / (255 - th) * 1.6) : 0;
    d[i] *= g; d[i + 1] *= g; d[i + 2] *= g;
  }
  o.putImageData(img, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'screen';
  ctx.imageSmoothingQuality = 'high';
  for (const [size, a] of [[0.45, 0.55], [1.5, 0.6]]) { // a tight halo and a wide one
    ctx.globalAlpha = clamp(amount * a);
    ctx.filter = `blur(${(radius * size * renderScale()).toFixed(1)}px)`;
    ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, W, H);
  }
  ctx.restore();
}
