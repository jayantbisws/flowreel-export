// flowreel draw: the visual vocabulary of the style.
// All sizes are film units (a 1080 x 1920 frame). Positions x, y are element centres unless noted.
import { clamp, lerp, rgba, rgb, mixColor, noise, smooth, invLerp } from './core.js';
import { layer, scratch, renderScale, picture } from './env.js';
import { refract, litEdge, topLamp } from './optics.js';

const TAU = Math.PI * 2;
// Every font file is registered under its own name, "<family> <weight>": registering several weights
// under one name makes the Node canvas draw all of them with the same face.
export const FACES = {};
const INSTALLED = {}; // 'Helvetica 700' -> the installed family that replaces the bundled file
export const useInstalled = (family, weight, name) => { INSTALLED[`${family} ${weight}`] = name; };
export const faceName = (family, weight) => INSTALLED[`${family} ${weight}`] || `${family} ${weight}`;
export const addFace = (family, weight) => { const f = (FACES[family] ||= []); if (!f.includes(weight)) f.push(weight); };
export function font(size, weight = 500, family = 'Inter') {
  const have = FACES[family];
  const w = have ? have.reduce((a, b) => (Math.abs(b - weight) < Math.abs(a - weight) ? b : a)) : weight;
  return `${w} ${size}px "${faceName(family, w)}", "Liberation Sans", Arial, sans-serif`;
}

export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- stages and worlds ----------

// The dark stage: black at the top, a wide soft neutral light from one lower corner.
export function stage(ctx, film, { base = '#000000', light = '#262626', lx = 0.9, ly = 1.0, reach = 1.15, amount = 1, tint = null } = {}) {
  const W = film.width, H = film.height;
  ctx.save();
  ctx.fillStyle = rgba(base);
  ctx.fillRect(0, 0, W, H);
  const c = tint ? mixColor(light, tint, 0.35) : rgb(light);
  const g = ctx.createRadialGradient(W * lx, H * ly, 0, W * lx, H * ly, H * reach);
  g.addColorStop(0, rgba(c, 0.95 * amount));
  g.addColorStop(0.35, rgba(c, 0.5 * amount));
  g.addColorStop(0.7, rgba(c, 0.14 * amount));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// The bright world: light falling over soft folds, defocused, slowly breathing.
// colors: [main, second, highlight]. shadow: the dark that pools at the bottom and one side.
// angle: direction across the folds (0 = vertical folds). shadowAmount 0..1.6. Computed per pixel at 1/10 size.
export function world(ctx, film, t, { colors = ['#3f9fca', '#b9a9d8', '#d6e6f4'], shadow = '#0b0d1c', angle = 0.55, seed = 0, shadowAmount = 1, speed = 1, half = 0.42 } = {}) {
  const W = film.width, H = film.height;
  const w = Math.round(W / 10), h = Math.round(H / 10);
  const c = scratch('world', w, h), o = c.getContext('2d');
  const img = o.createImageData(w, h), d = img.data;
  const [c0, c1, c2] = colors.map(rgb), sh = rgb(shadow);
  const T = t * 0.5 * speed, ca = Math.cos(angle), sa = Math.sin(angle), k = seed * 1.7;
  const st = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  for (let j = 0, i = 0; j < h; j++) for (let n = 0; n < w; n++, i += 4) {
    const x = n / w, y = j / w, Y = j / h;
    const p = x * ca + y * sa, q = y * ca - x * sa;
    const f = p + 0.2 * Math.sin(q * 2.1 + T * 0.6 + k) + 0.07 * Math.sin(q * 4.7 - p * 2.2 - T * 0.45 + k * 2);
    const band = st(0.08, 0.92, 0.5 + 0.5 * Math.sin(f * 4.1 + 0.6 + k + T * 0.15));
    const fold = 0.5 + 0.5 * Math.sin(f * 8.2 + q * 1.4 + T * 0.3 + k);
    const ridge = fold ** 5, crease = (1 - fold) ** 3;
    const low = st(0.5, 0.86, Y + 0.07 * Math.sin(x * 3.4 + T * 0.4 + k) + 0.05 * Math.sin(f * 9));
    const side = 1 - st(-0.02, 0.34, x + 0.16 * Math.sin(y * 2.3 + T * 0.35 + k) + 0.06);
    const dark = clamp((1 - (1 - 0.94 * low) * (1 - 0.8 * side) * (1 - 0.18 * crease)) * shadowAmount - ridge * 0.16 * low);
    const hi = ridge * 0.42 * (1 - low * 0.6);
    for (let m = 0; m < 3; m++) {
      let v = c0[m] + (c1[m] - c0[m]) * band;
      v += (c2[m] - v) * hi;
      // half shade is a deep version of the main colour, not grey-brown: straight to black, warm colours turn to mud
      const shade = c0[m] * half + (sh[m] - c0[m] * half) * dark;
      d[i + m] = v + (shade - v) * dark;
    }
    d[i + 3] = 255;
  }
  o.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(c, 0.5, 0.5, w - 1, h - 1, 0, 0, W, H);
  ctx.restore();
}

// ---------- surfaces ----------

// Dark card. `light` is the identity colour of the lamp in the top edge, lightAmount 0..1.
// see: 0 = solid, 1 = dark glass that refracts and diffuses whatever passes behind it.
export function card(ctx, { x, y, w, h, r = null, fill = '#0a0a0b', edge = 0.13, light = null, lightAmount = 1, alpha = 1, lift = 0.05, see = 0, frost = 12, spill = 0.2 }) {
  if (alpha <= 0.003) return;
  r = r ?? h * 0.16;
  const L = x - w / 2, T = y - h / 2;
  if (see > 0.01) refract(ctx, { x, y, w, h, r, frost, tint: fill, tintAmount: lerp(1, 0.42, see), rim: 0.55, sheen: lift, alpha, shadow: 0.55, edge: false, gain: 1.1 });
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (see <= 0.01) {
    ctx.shadowColor = PAPER ? 'rgba(20,8,30,0.16)' : 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rr(ctx, L, T, w, h, r); ctx.fillStyle = rgba(fill); ctx.fill();
    ctx.shadowColor = 'transparent';
    const g = ctx.createLinearGradient(0, T, 0, T + h);
    g.addColorStop(0, `rgba(255,255,255,${lift})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fill();
  }
  if (light && lightAmount > 0.01) topLamp(ctx, { x, y, w, h, r, color: light, amount: lightAmount, spill });
  litEdge(ctx, { x, y, w, h, r, width: 1.6, base: edge * 0.75, peak: edge * 2.6, color: light && lightAmount > 0.01 ? mixColor('#ffffff', light, 0.35 * lightAmount) : '#ffffff' });
  ctx.restore();
}

// Glass pane for the bright world. The world behind it is diffused, bent at the edges and tinted.
export function glass(ctx, { x, y, w, h, r = null, tint = '#1d3a52', alpha = 1, fill = 0.5, frost = 18, sheen = 0.06, shadow = 0.28, ...more }) {
  refract(ctx, { x, y, w, h, r: r ?? Math.min(h * 0.16, 28), frost, tint, tintAmount: fill, sheen, alpha, shadow, ...more });
}

// A photo in a rounded card. fit: cover. shade darkens the lower part so text can sit on it, dim darkens all of it.
// px, py move the crop inside the frame (-1..1); zoom enlarges it.
export function photo(ctx, name, { x, y, w, h, r = 28, alpha = 1, zoom = 1, px = 0, py = 0, shade = 0, dim = 0, dimColor = '#14081e', edge = 0.3, shadow = 0.45 }) {
  if (alpha <= 0.003 || w < 1 || h < 1) return;
  const img = picture(name), s = Math.max(w / img.width, h / img.height) * zoom, sw = w / s, sh = h / s;
  const sx = (img.width - sw) / 2 * (1 + px), sy = (img.height - sh) / 2 * (1 + py), L = x - w / 2, T = y - h / 2;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (shadow > 0) { ctx.save(); ctx.shadowColor = `rgba(10,2,16,${shadow})`; ctx.shadowBlur = 60 * renderScale(); ctx.shadowOffsetY = 26 * renderScale(); rr(ctx, L, T, w, h, r); ctx.fillStyle = rgba(dimColor); ctx.fill(); ctx.restore(); }
  ctx.save();
  rr(ctx, L, T, w, h, r); ctx.clip();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, L, T, w, h);
  if (shade > 0) {
    const g = ctx.createLinearGradient(0, T + h * 0.5, 0, T + h);
    g.addColorStop(0, rgba(dimColor, 0)); g.addColorStop(1, rgba(dimColor, shade));
    ctx.fillStyle = g; ctx.fillRect(L, T, w, h);
  }
  if (dim > 0) { ctx.fillStyle = rgba(dimColor, dim); ctx.fillRect(L, T, w, h); }
  ctx.restore();
  if (edge > 0) litEdge(ctx, { x, y, w, h, r, width: 1.6, base: edge * 0.4, peak: edge * 2 });
  ctx.restore();
}

// Chat or notification bubble.
export function bubble(ctx, { x, y, w, h, fill = '#ffffff', alpha = 1, r = null, shadow = 0.25 }) {
  if (alpha <= 0.003) return;
  r = r ?? Math.min(h * 0.42, 54);
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (shadow > 0) { ctx.shadowColor = `rgba(10,15,40,${shadow})`; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; }
  rr(ctx, x - w / 2, y - h / 2, w, h, r);
  ctx.fillStyle = rgba(fill); ctx.fill();
  ctx.restore();
}

export function pill(ctx, { x, y, w, h, fill = '#ffffff', alpha = 1, stroke = null }) {
  if (alpha <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  rr(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  if (fill) { ctx.fillStyle = rgba(fill); ctx.fill(); }
  if (stroke) { ctx.lineWidth = 1.5; ctx.strokeStyle = stroke; ctx.stroke(); }
  ctx.restore();
}

// ---------- light ----------

// Light mode: nothing can get brighter than paper, so glows become soft tints and shadows get lighter. Call setPaper(true) once in the film file.
let PAPER = false;
export const setPaper = (on) => { PAPER = on; };

// Small coloured dot with a wide soft halo. One per row, never a crowd.
export function glowDot(ctx, x, y, r, color, intensity = 1, halo = 8) {
  if (intensity <= 0.003) return;
  ctx.save();
  const q = PAPER ? 0.45 * intensity : intensity;
  if (!PAPER) ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * halo);
  g.addColorStop(0, rgba(color, 0.9 * q)); g.addColorStop(0.18, rgba(color, 0.42 * q));
  g.addColorStop(0.5, rgba(color, 0.1 * q)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * halo, 0, TAU); ctx.fill();
  ctx.fillStyle = rgba(PAPER ? color : mixColor(color, '#ffffff', 0.7), intensity);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}

// Large soft colour haze, for a far plane or to tint a region.
export function haze(ctx, x, y, r, color, amount = 0.3) {
  if (amount <= 0.003) return;
  ctx.save();
  if (!PAPER) ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, amount)); g.addColorStop(0.5, rgba(color, amount * 0.35)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}

// Matte dark sphere with a faint rim light: an object waiting to be switched on.
export function darkSphere(ctx, { x, y, r, alpha = 1, rim = 0.35 }) {
  if (alpha <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
  g.addColorStop(0, '#232325'); g.addColorStop(0.6, '#0d0d0e'); g.addColorStop(1, '#040405');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  const e = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  e.addColorStop(0, `rgba(255,255,255,${rim * 0.1})`); e.addColorStop(1, `rgba(255,255,255,${rim})`);
  ctx.lineWidth = Math.max(1.2, r * 0.015); ctx.strokeStyle = e;
  ctx.beginPath(); ctx.arc(x, y, r - ctx.lineWidth / 2, 0, TAU); ctx.stroke();
  ctx.restore();
}

// Lit orb: soft colour blobs turning inside a circle, bright rim, outer glow. lit 0..1 switches it on from the rim inward.
export function orb(ctx, { x, y, r, colors = ['#3bb0e2', '#4d894e', '#dff6ff'], t = 0, lit = 1, alpha = 1, glow = 0.5, seed = 0 }) {
  if (alpha <= 0.003 || r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (glow > 0 && lit > 0.01) haze(ctx, x, y, r * 3.2, colors[0], 0.28 * glow * lit);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = rgba(mixColor('#060708', colors[0], lit)); ctx.fillRect(x - r, y - r, r * 2, r * 2);
  const blob = (i, col, size, a) => {
    const ang = t * 0.5 + i * 2.1 + seed, d = r * (0.38 + 0.18 * noise(t * 0.3, i + seed));
    const bx = x + Math.cos(ang) * d, by = y + Math.sin(ang * 0.9) * d;
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, r * size);
    g.addColorStop(0, rgba(col, a * lit)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  blob(0, colors[1], 1.25, 0.95); blob(1, colors[2], 0.9, 0.75); blob(2, colors[0], 1.1, 0.8);
  // rim: bright edge fading inward, strongest while switching on
  const rimA = clamp(0.35 + 0.65 * (1 - Math.abs(lit - 0.6) / 0.6)) * clamp(lit * 3);
  const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.8, `rgba(255,255,255,${0.28 * rimA})`); g.addColorStop(1, `rgba(255,255,255,${0.85 * rimA})`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // shade the lower edge so it reads as a ball, not a disc
  const s = ctx.createLinearGradient(0, y - r, 0, y + r);
  s.addColorStop(0.55, 'rgba(10,10,40,0)'); s.addColorStop(1, `rgba(10,10,40,${0.35 * lit})`);
  ctx.fillStyle = s; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  if (lit < 0.999) {
    ctx.lineWidth = Math.max(1.2, r * 0.015); ctx.strokeStyle = `rgba(255,255,255,${0.3 * (1 - lit)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

// Thin ring with a dark inside: holds one short message near the end of a film.
export function ring(ctx, { x, y, r, alpha = 1, width = 2, fill = 'rgba(3,6,10,0.92)', bright = 0.75 }) {
  if (alpha <= 0.003 || r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, `rgba(255,255,255,${bright})`); g.addColorStop(0.5, `rgba(255,255,255,${bright * 0.25})`); g.addColorStop(1, `rgba(255,255,255,${bright * 0.7})`);
  ctx.lineWidth = width; ctx.strokeStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.restore();
}

// ---------- lines ----------

// Sample a cubic bezier into points. Use the result with drawOn().
export function curve(p0, c1, c2, p1, n = 48) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]]);
  }
  return pts;
}
export const segment = (a, b, n = 2) => Array.from({ length: n + 1 }, (_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]);
// S-shaped connector between two points: leaves a vertically (or horizontally), arrives the same way.
export function connector(a, b, { axis = 'y', bend = 0.5, n = 48 } = {}) {
  if (axis === 'y') { const m = lerp(a[1], b[1], bend); return curve(a, [a[0], m], [b[0], m], b, n); }
  const m = lerp(a[0], b[0], bend);
  return curve(a, [m, a[1]], [m, b[1]], b, n);
}
export function pointAt(pts, p) {
  let total = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let want = clamp(p) * total;
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) { const f = seg[i] ? clamp(want / seg[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; }
    want -= seg[i];
  }
  return pts[pts.length - 1];
}
// Draw a line growing from its first point. progress 0..1. A bright dot can ride the tip.
// `from` lets the tail retract as well (a travelling stroke).
export function drawOn(ctx, pts, progress, { width = 1.5, color = '#ffffff', alpha = 0.45, dash = null, tip = 0, tipColor = '#ffffff', glow = null, from = 0, flow = 0 } = {}) {
  progress = clamp(progress); from = clamp(from);
  if (progress <= from || alpha <= 0.003) return;
  let total = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  const a = from * total, b = progress * total;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  let run = 0, started = false, end = pts[0];
  for (let i = 0; i < seg.length; i++) {
    const s0 = run, s1 = run + seg[i]; run = s1;
    if (s1 < a) continue;
    if (s0 > b) break;
    const f0 = seg[i] ? clamp((a - s0) / seg[i]) : 0, f1 = seg[i] ? clamp((b - s0) / seg[i]) : 1;
    const p = [lerp(pts[i][0], pts[i + 1][0], f0), lerp(pts[i][1], pts[i + 1][1], f0)];
    end = [lerp(pts[i][0], pts[i + 1][0], f1), lerp(pts[i][1], pts[i + 1][1], f1)];
    if (!started) { ctx.moveTo(p[0], p[1]); started = true; }
    ctx.lineTo(end[0], end[1]);
  }
  if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = -flow; }
  if (glow) { ctx.shadowColor = rgba(glow, 0.9); ctx.shadowBlur = 14 * renderScale(); }
  ctx.lineWidth = width; ctx.strokeStyle = rgba(color, alpha);
  ctx.stroke();
  ctx.restore();
  if (tip > 0 && progress < 0.999) glowDot(ctx, end[0], end[1], tip, tipColor, 1, 5);
  return end;
}

// ---------- text ----------

export function label(ctx, text, x, y, { size = 36, weight = 500, color = '#ffffff', alpha = 1, align = 'center', baseline = 'middle', family = 'Inter' } = {}) {
  if (alpha <= 0.003 || !text) return 0;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font(size, weight, family);
  ctx.textAlign = align; ctx.textBaseline = baseline;
  ctx.fillStyle = rgba(color);
  ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}
export function measure(ctx, text, { size = 36, weight = 500, family = 'Inter' } = {}) {
  ctx.save(); ctx.font = font(size, weight, family);
  const w = ctx.measureText(text).width;
  ctx.restore();
  return w;
}
// Break text into lines of words that fit maxWidth. Returns [{ words: [{ text, x, w }], width }].
export function wrap(ctx, text, maxWidth, opts = {}) {
  ctx.save(); ctx.font = font(opts.size ?? 36, opts.weight ?? 500, opts.family ?? 'Inter');
  const space = ctx.measureText(' ').width, lines = [];
  let line = { words: [], width: 0 };
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const w = ctx.measureText(word).width;
    if (line.words.length && line.width + space + w > maxWidth) { lines.push(line); line = { words: [], width: 0 }; }
    const x = line.words.length ? line.width + space : 0;
    line.words.push({ text: word, x, w }); line.width = x + w;
  }
  if (line.words.length) lines.push(line);
  ctx.restore();
  return lines;
}
// Text that arrives word by word. Older words are solid; the newest is faint and rises slightly.
// x, y: top-left of the text block. progress 0..1 over the whole text. Returns the block height.
export function wordsReveal(ctx, text, x, y, { size = 40, weight = 500, color = '#101114', maxWidth = 600, lineHeight = 1.3, progress = 1, alpha = 1, family = 'Inter', align = 'left' } = {}) {
  const lines = wrap(ctx, text, maxWidth, { size, weight, family });
  const total = lines.reduce((n, l) => n + l.words.length, 0);
  ctx.save();
  ctx.font = font(size, weight, family); ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  let i = 0;
  lines.forEach((l, li) => {
    const ox = align === 'center' ? (maxWidth - l.width) / 2 : 0;
    for (const w of l.words) {
      const a = clamp(progress * (total + 1.5) - i, 0, 1.5); // each word takes about 1.5 word-slots to settle
      if (a > 0) {
        ctx.globalAlpha = alpha * (0.2 + 0.8 * smooth(a / 1.5)) * clamp(a * 4);
        ctx.fillStyle = rgba(color);
        ctx.fillText(w.text, x + ox + w.x, y + li * size * lineHeight + (1 - smooth(clamp(a))) * size * 0.18);
      }
      i++;
    }
  });
  ctx.restore();
  return lines.length * size * lineHeight;
}
// Text that types on by characters (for card bodies and code-like text). x, y: top-left.
export function typeOn(ctx, text, x, y, { size = 30, weight = 400, color = '#ffffff', maxWidth = 600, lineHeight = 1.4, progress = 1, alpha = 1, family = 'Inter' } = {}) {
  const lines = wrap(ctx, text, maxWidth, { size, weight, family });
  const chars = lines.reduce((n, l) => n + l.words.reduce((m, w) => m + w.text.length + 1, 0), 0);
  let budget = Math.floor(clamp(progress) * chars);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font(size, weight, family); ctx.textBaseline = 'top'; ctx.textAlign = 'left'; ctx.fillStyle = rgba(color);
  lines.forEach((l, li) => {
    for (const w of l.words) {
      if (budget <= 0) return;
      ctx.fillText(w.text.slice(0, budget), x + w.x, y + li * size * lineHeight);
      budget -= w.text.length + 1;
    }
  });
  ctx.restore();
  return lines.length * size * lineHeight;
}
// Text that unfolds sideways from a point (the wordmark growing out of the logo mark).
// x: left edge at full size. progress 0..1.
export function unfold(ctx, text, x, y, { size = 96, weight = 700, color = '#ffffff', progress = 1, alpha = 1, family = 'Inter', baseline = 'middle' } = {}) {
  if (progress <= 0.001 || alpha <= 0.003) return 0;
  ctx.save();
  ctx.font = font(size, weight, family);
  const w = ctx.measureText(text).width;
  ctx.beginPath(); ctx.rect(x - 4, y - size, (w + 8) * clamp(progress), size * 2); ctx.clip();
  ctx.globalAlpha *= alpha;
  ctx.textAlign = 'left'; ctx.textBaseline = baseline; ctx.fillStyle = rgba(color);
  ctx.fillText(text, x - (1 - clamp(progress)) * size * 0.25, y);
  ctx.restore();
  return w;
}
// Number that counts up, formatted. value(progress) is eased by the caller.
export const count = (to, p, { from = 0, prefix = '', suffix = '', decimals = 0 } = {}) => prefix + lerp(from, to, clamp(p)).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;

// ---------- icons ----------

// Line icons on a 24 x 24 grid, stroke only. Add product-specific ones with ICONS.name = 'svg path'.
export const ICONS = {
  phone: 'M6.6 3.5h2.6l1.4 4-2 1.5a11 11 0 0 0 6.4 6.4l1.5-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z',
  chat: 'M4 5.5h16v10.5H10l-4.5 3.5V16H4z',
  mail: 'M3.5 6h17v12h-17z M3.5 6.5l8.5 6.5 8.5-6.5',
  doc: 'M6.5 3.5h7.5l4 4v13h-11.5z M13.5 3.5v4.5h4.5 M9.5 12.5h5.5 M9.5 16h5.5',
  list: 'M9 6.5h11 M9 12h11 M9 17.5h11 M4.5 6.5h.5 M4.5 12h.5 M4.5 17.5h.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z M15.5 15.5l4.5 4.5',
  bolt: 'M13 3L5 13.5h6L10.5 21l8.5-11h-6z',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4.5 20.5a7.5 7.5 0 0 1 15 0',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M12 7.5V12l3 2',
  check: 'M4.5 12.5l5 5L19.5 7',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z',
  cart: 'M3.5 4.5h2.5l2.2 10.5h10l1.8-7.5H7 M9.5 19.5h.5 M17 19.5h.5',
  chart: 'M4.5 19.5v-6 M9.5 19.5V8 M14.5 19.5v-9 M19.5 19.5V4.5',
  globe: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M3.5 12h17 M12 3.5c3 3 3 14 0 17 M12 3.5c-3 3-3 14 0 17',
  lock: 'M6 10.5h12v9.5H6z M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5',
  play: 'M8 5l11 7-11 7z',
  code: 'M8.5 7.5L4 12l4.5 4.5 M15.5 7.5L20 12l-4.5 4.5 M13.5 5l-3 14',
  calendar: 'M4.5 6h15v14h-15z M4.5 10.5h15 M8.5 3.5v4 M15.5 3.5v4',
  card: 'M3.5 6.5h17v11h-17z M3.5 10.5h17 M7 14.5h3.5',
  bank: 'M3.5 9.5L12 4l8.5 5.5z M5.5 10v7.5 M10 10v7.5 M14 10v7.5 M18.5 10v7.5 M3.5 20h17',
  bell: 'M6.5 16.5v-5.5a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z M10.5 20.5h3',
  send: 'M20.5 3.5L3.5 10.5l6.5 3 3 6.5z M10 13.5l5-5',
  spark: 'M12 3.5v5 M12 15.5v5 M3.5 12h5 M15.5 12h5 M6.5 6.5l2.5 2.5 M15 15l2.5 2.5 M17.5 6.5L15 9 M9 15l-2.5 2.5',
  layers: 'M12 4l8.5 4.5L12 13 3.5 8.5z M3.5 12.5L12 17l8.5-4.5 M3.5 16.5L12 21l8.5-4.5',
  shield: 'M12 3.5l7 2.5v5.5c0 4.5-3 7.500-7 9-4-1.500-7-4.500-7-9V6z',
  mic: 'M12 3.5a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3z M6 11.500a6 6 0 0 0 12 0 M12 17.500v3',
  image: 'M4 5h16v14H4z M4 15.500l4.500-4.500 4 4 2.500-2.500 5 5 M15 9.500h.5',
  repeat: 'M5 9.500a7 7 0 0 1 12.500-2.500L19.500 9 M19.500 4.500V9H15 M19 14.500a7 7 0 0 1-12.500 2.500L4.500 15 M4.500 19.500V15H9',
  receipt: 'M6 3.500h12v17l-2.400-1.800-2.400 1.800-2.400-1.800-2.400 1.800L6 20.500z M9 8h6 M9 12h6',
};
const pathCache = new Map();
export function icon(ctx, name, x, y, size = 48, { color = '#ffffff', alpha = 1, width = 1.9, fill = false } = {}) {
  const d = ICONS[name] || name; // a raw SVG path on a 24 grid also works
  if (alpha <= 0.003 || !d) return;
  let p = pathCache.get(d);
  if (!p) { p = new Path2D(d); pathCache.set(d, p); }
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x - size / 2, y - size / 2); ctx.scale(size / 24, size / 24);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (fill) { ctx.fillStyle = rgba(color); ctx.fill(p); }
  else { ctx.lineWidth = width; ctx.strokeStyle = rgba(color); ctx.stroke(p); }
  ctx.restore();
}
// Dark rounded square holding an icon. lit 0..1 lights it from inside (use it for the hero tile only).
export function iconTile(ctx, { x, y, size = 110, name, alpha = 1, lit = 0, color = '#ffffff', iconScale = 0.46, glow = null }) {
  if (alpha <= 0.003) return;
  card(ctx, { x, y, w: size, h: size, r: size * 0.2, alpha, fill: mixColor('#0d0d0e', '#2a2a2c', lit * 0.6), edge: 0.14 + 0.2 * lit, lift: 0.06 + 0.1 * lit });
  if (glow) haze(ctx, x, y, size * 0.9, glow, 0.25 * alpha);
  icon(ctx, name, x, y, size * iconScale, { color, alpha });
}
// A logo given as SVG path data in its own viewBox, drawn centred at x, y with the given height.
export function logoPath(ctx, d, x, y, height, { viewBox = [0, 0, 24, 24], color = '#ffffff', alpha = 1 } = {}) {
  if (alpha <= 0.003) return;
  let p = pathCache.get(d);
  if (!p) { p = new Path2D(d); pathCache.set(d, p); }
  const s = height / viewBox[3];
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x - (viewBox[2] * s) / 2, y - height / 2); ctx.scale(s, s); ctx.translate(-viewBox[0], -viewBox[1]);
  ctx.fillStyle = rgba(color); ctx.fill(p, 'evenodd');
  ctx.restore();
}

// ---------- transitions ----------

const diag = (film, x, y) => Math.max(Math.hypot(x, y), Math.hypot(film.width - x, y), Math.hypot(x, film.height - y), Math.hypot(film.width - x, film.height - y));

// Fly into an object: a circle at (x, y) grows from radius r0 until it covers the frame.
// drawInside paints the next scene full frame; it shows as a miniature that grows to full size.
// rim: colour of the light on the edge. mini: how small the inner scene starts.
// p 0..1 (shape it with ease.leave or ease.inOutSoft). Returns the current radius.
export function flyInto(ctx, film, p, { x, y, r0, rim = '#e8f6ff', mini = 0.4, rimAmount = 1, edge = '#8f9bea' }, drawInside) {
  p = clamp(p);
  const W = film.width, H = film.height, R = diag(film, x, y) + 4;
  const r = r0 * (R / r0) ** p; // exponential growth reads as constant-speed zoom
  if (p >= 1) { drawInside(ctx, 1); return r; }
  const e = smooth(p), cx = lerp(x, W / 2, e), cy = lerp(y, H / 2, e);
  // never smaller than what it takes to fill the visible part of the circle
  const need = Math.max(cx - Math.max(0, x - r), Math.min(W, x + r) - cx) / (W / 2);
  const needY = Math.max(cy - Math.max(0, y - r), Math.min(H, y + r) - cy) / (H / 2);
  const k = Math.max(lerp(Math.min(mini, (r0 * 4) / W), 1, e), need, needY);
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2);
  drawInside(ctx, r / R);
  ctx.restore();
  // the ball is glass: its edge bends and diffuses the world inside
  if (r < W * 0.75) refract(ctx, { x, y, w: r * 2, h: r * 2, r, frost: 12, bevel: r * 0.5, bend: r * 0.42, clear: 1, disperse: 0.1, tintAmount: 0, rim: 0.25, sheen: 0, zoom: 0, gain: 1.05, shadow: 0, edge: false });
  // light floods in from the rim: wide and strong while small, a thin edge later
  const a = rimAmount * (1 - smooth(invLerp(0.6, 1, p)));
  if (a > 0.01) {
    const g = ctx.createRadialGradient(x, y, r * lerp(0.05, 0.8, smooth(invLerp(0, 0.7, p))), x, y, r);
    g.addColorStop(0, rgba(rim, 0)); g.addColorStop(0.55, rgba(rim, 0.32 * a)); g.addColorStop(0.85, rgba(rim, 0.78 * a)); g.addColorStop(1, rgba(mixColor(rim, edge, 0.55), 0.9 * a));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
  return r;
}
// Iris: a dark circle grows from (x, y) and removes the old world. Its edge dissolves into grain. p 0..1.
// inside(ctx): draws the next scene. Give it, and the circle opens onto a lit stage instead of a black hole.
// rim: colour of the light that runs along the edge.
export function iris(ctx, film, p, { x, y, color = '#04070b', soft = 0.28, r0 = 0, dissolve = 0.55, frame = 0, rim = null } = {}, inside = null) {
  if (p <= 0.001) return;
  const W = film.width, H = film.height, R = diag(film, x, y) * (1 + soft) + 8, r = lerp(r0, R, clamp(p)), inner = r * (1 - soft);
  const k = 0.5 * renderScale(), w = Math.round(W * k), h = Math.round(H * k);
  const c = scratch('iris', w, h), o = c.getContext('2d'), img = o.createImageData(w, h), d = img.data, col = rgb(color);
  let s = (frame * 7919 + 17) | 0;
  for (let j = 0, i = 0; j < h; j++) for (let n = 0; n < w; n++, i += 4) {
    const dist = Math.hypot(n / k - x, j / k - y);
    let a = dist <= inner ? 1 : dist >= r ? 0 : 1 - (dist - inner) / (r - inner);
    if (a > 0 && a < 1) { s = (Math.imul(s, 1664525) + 1013904223) | 0; a = smooth(a); a = clamp(a + ((s >>> 8) / 16777216 - 0.5) * dissolve * 4 * a * (1 - a)); }
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a * 255;
  }
  o.putImageData(img, 0, 0);
  if (inside) {
    const CW = ctx.canvas.width, CH = ctx.canvas.height, full = scratch('irisInside', CW, CH), f = full.getContext('2d'), M = ctx.getTransform();
    f.save(); f.setTransform(M.a, M.b, M.c, M.d, M.e, M.f); inside(f); f.restore();
    f.save(); f.globalCompositeOperation = 'destination-in'; f.imageSmoothingEnabled = true; f.drawImage(c, 0, 0, w, h, 0, 0, CW, CH); f.restore();
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(full, 0, 0); ctx.restore();
  } else { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, w, h, 0, 0, W, H); ctx.restore(); }
  if (rim) {
    const a = 0.4 * smooth(invLerp(0, 0.12, p)) * (1 - smooth(invLerp(0.6, 1, p))), g = ctx.createRadialGradient(x, y, inner * 0.8, x, y, r);
    g.addColorStop(0, rgba(rim, 0)); g.addColorStop(0.55, rgba(rim, 0.3 * a)); g.addColorStop(0.72, rgba(mixColor(rim, '#ffffff', 0.6), 0.75 * a)); g.addColorStop(1, rgba(rim, 0));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  }
}
// Shrink the whole scene into a ring at (x, y) of radius r1. p 0..1. drawScene paints the old scene full frame.
// ringR: radius of a ring the old scene already shows, centred on (x, y). That ring then IS the new ring.
// Without it, a ring closes in from outside the frame.
export function shrinkToRing(ctx, film, p, { x, y, r1, ringR = null, base = '#02060a', width = 2.5, stage = null }, drawScene) {
  p = clamp(p);
  const W = film.width, H = film.height, R = ringR ?? diag(film, x, y) + 4;
  const r = R * (r1 / R) ** p;
  // the scene must always cover the circle, so its own edges never show
  const cover = Math.min(1, Math.max(r / Math.min(x, W - x), r / Math.min(y, H - y)));
  const k = Math.max(ringR ? r / R : lerp(1, r1 / Math.min(x, W - x), p), cover);
  // base null: the caller has already painted the new stage, and the old one dissolves into it
  if (base) { ctx.save(); ctx.fillStyle = rgba(base); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const put = (alpha, clip) => {
    if (alpha <= 0.004) return;
    ctx.save();
    if (clip) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); }
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); drawScene(ctx);
    ctx.restore();
  };
  // the old stage outside the ring fades out instead of switching off; inside, the scene dims as it becomes a token
  const outside = ringR ? 1 - smooth(invLerp(0, 0.45, p)) : 0;
  if (outside > 0.999) put(1, false);
  else {
    // stage(ctx): the old backdrop alone. It fades at full size, so its edges never show
    if (stage && outside > 0.004) { ctx.save(); ctx.globalAlpha *= outside; stage(ctx); ctx.restore(); }
    put(1 - smooth(invLerp(0.35, 0.95, p)), true); }
  const old = ringR ? 1 - smooth(invLerp(0, 0.6, p)) : 0; // the ring the old scene drew thins into the new one
  if (old > 0.004) { ctx.save(); ctx.lineWidth = lerp(width, 3.5, old); ctx.strokeStyle = `rgba(255,255,255,${0.8 * old})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.restore(); }
  ring(ctx, { x, y, r, alpha: ringR ? 1 - old : smooth(invLerp(0.1, 0.5, p)), fill: null, width, bright: 0.8 });
  return r;
}

export { layer, blurLayer, grain, dither } from './env.js';
