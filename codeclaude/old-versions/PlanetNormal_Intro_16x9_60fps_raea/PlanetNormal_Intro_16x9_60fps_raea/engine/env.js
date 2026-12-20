// flowreel env: the few things that differ between Node and the browser (canvas creation),
// plus the layer tricks built on scratch canvases: blur, group alpha, grain.

let factory = (w, h) => {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
};
export const setCanvasFactory = (f) => { factory = f; };

// device pixels per film unit (1 for a full-size render, 0.5 for a draft)
let S = 1;
export const setRenderScale = (s) => { S = s; };
export const renderScale = () => S;

// Pictures a film lists in `images: { name: 'file.jpg' }`. The host loads them before the first frame.
const pictures = new Map();
export const setPicture = (name, img) => { pictures.set(name, img); };
export function picture(name) {
  const p = pictures.get(name);
  if (!p) throw new Error(`no picture called "${name}": list it in the film's images`);
  return p;
}

const pool = new Map();
export function scratch(key, w, h) {
  w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
  let c = pool.get(key);
  if (!c || c.width !== w || c.height !== h) {
    c = factory(w, h);
    pool.set(key, c);
  }
  const x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
  x.clearRect(0, 0, w, h);
  return c;
}

let depth = 0;
export const inLayer = () => depth > 0;
// Draw fn into its own layer, then put the layer on ctx blurred by px (film units),
// with a group alpha and a blend mode. This is how depth of field and soft glows are made.
export function layer(ctx, { blur = 0, alpha = 1, composite = 'source-over' } = {}, fn) {
  if (alpha <= 0.002) return;
  if (blur < 0.4 && alpha >= 0.999 && composite === 'source-over') return fn(ctx);
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const dev = blur * S; // blur radius in device pixels
  const k = dev <= 3 ? 1 : dev <= 8 ? 0.5 : dev <= 20 ? 0.25 : 0.125; // blurred layers need fewer pixels
  const c = scratch('layer' + depth, W * k, H * k);
  const o = c.getContext('2d');
  const m = ctx.getTransform();
  o.setTransform(k, 0, 0, k, 0, 0);
  o.transform(m.a, m.b, m.c, m.d, m.e, m.f);
  depth++;
  try { fn(o); } finally { depth--; }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = composite;
  ctx.filter = dev >= 0.4 ? `blur(${dev.toFixed(2)}px)` : 'none';
  ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, W, H);
  ctx.restore();
}
export const blurLayer = (ctx, px, fn, opts = {}) => layer(ctx, { ...opts, blur: px }, fn);

// Film grain: coarse and clumpy, visible in shadows as well as in the light.
// It belongs to the bright world, not to the frame. Draw it right after the world and before any glass:
// glass then diffuses it away, which is what makes glass read as glass.
const TILE = 384;
let grainTiles = null;
function makeGrain() {
  const tiles = [], n = TILE * TILE;
  let s = 12345;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  for (let k = 0; k < 4; k++) {
    const a = new Float32Array(n), b = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = r() + r() + r() - 1.5;
    const at = (x, y) => a[((y + TILE) % TILE) * TILE + ((x + TILE) % TILE)];
    let sum = 0;
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) { // clumps between one and two pixels
      const v = at(x, y) * 0.6 + (at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1)) * 0.22 + (at(x + 1, y + 1) + at(x - 1, y - 1) + at(x + 1, y - 1) + at(x - 1, y + 1)) * 0.07;
      b[y * TILE + x] = v; sum += v * v;
    }
    const sd = Math.sqrt(sum / n), c = factory(TILE, TILE), x = c.getContext('2d'), img = x.createImageData(TILE, TILE);
    for (let i = 0; i < n; i++) { // black or white specks with varying opacity: works on any brightness
      const v = b[i] / sd, w = v > 0 ? 255 : 0;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = w;
      img.data[i * 4 + 3] = Math.min(255, Math.abs(v) * (v > 0 ? 48 : 85)); // light specks are weaker, or shadows look dusty
    }
    x.putImageData(img, 0, 0);
    tiles.push(c);
  }
  return tiles;
}
// amount: 0.1 is subtle, 0.2 matches a clearly grainy gradient. Grain changes every frame.
export function grain(ctx, amount = 0.18, frame = 0) {
  if (amount <= 0.002) return;
  if (!grainTiles) grainTiles = makeGrain();
  const tile = grainTiles[frame % grainTiles.length], W = ctx.canvas.width, H = ctx.canvas.height, size = TILE * S;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = amount;
  ctx.imageSmoothingEnabled = S !== 1;
  for (let y = -((frame * 157) % TILE) * S; y < H; y += size) for (let x = -((frame * 97) % TILE) * S; x < W; x += size) ctx.drawImage(tile, x, y, size, size);
  ctx.restore();
}

// Very fine noise, too faint to see as grain. It hides the steps that 8-bit video makes in dark gradients.
// Call it last, from film.post. amount: the largest change per pixel, in levels of 255.
let fine = null;
export function dither(ctx, amount = 2.5, frame = 0) {
  if (amount <= 0.05) return;
  const N = 1 << 18;
  if (!fine) { fine = new Float32Array(N); let s = 12345; const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 8) / 16777216; for (let i = 0; i < N; i++) fine[i] = r() + r() - 1; }
  const W = ctx.canvas.width, H = ctx.canvas.height, img = ctx.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0, i = 0; y < H; y++) { let k = Math.imul(y * 7919 + frame * 104729 + 11, 2654435761) >>> 14; for (let x = 0; x < W; x++, i += 4) { const v = fine[k++ & (N - 1)] * amount + 0.5; d[i] += v; d[i + 1] += v; d[i + 2] += v; } }
  ctx.putImageData(img, 0, 0);
}
