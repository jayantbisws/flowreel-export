// flowreel Node host: loads a film file and gives it a canvas to draw on.
import { createCanvas, GlobalFonts, Image, Path2D, loadImage } from '@napi-rs/canvas';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, resolve, isAbsolute } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { setCanvasFactory, setRenderScale, setPicture } from './env.js';
import { setFootage, setFrameTime } from './footage.js';
import { addFace, faceName, useInstalled } from './draw.js';
import { setPlate } from './plate.js';

globalThis.Path2D ??= Path2D; // browsers have it built in

const here = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_FONTS = [400, 500, 600, 700].map((w) => ({ family: 'Inter', weight: w, path: resolve(here, `../assets/fonts/inter-latin-${w}-normal.woff2`) }));

export async function loadFilm(filmPath, scale = 1) {
  const abs = resolve(filmPath);
  if (!existsSync(abs)) throw new Error(`film not found: ${abs}`);
  setCanvasFactory((w, h) => createCanvas(w, h));
  setRenderScale(scale);
  const film = (await import(pathToFileURL(abs).href)).default;
  if (!film || !film.scenes) throw new Error('the film file must `export default defineFilm({...})`');
  for (const f of [...DEFAULT_FONTS, ...(film.fonts || [])]) {
    const p = isAbsolute(f.path) ? f.path : resolve(dirname(abs), f.path);
    if (!existsSync(p)) throw new Error(`font not found: ${p}`);
    GlobalFonts.registerFromPath(p, faceName(f.family, f.weight));
    addFace(f.family, f.weight);
    if (f.installed && GlobalFonts.families.some((x) => x.family === f.installed)) { // the real typeface, if this computer has it in the right weight
      const o = createCanvas(8, 8).getContext('2d'), width = (name) => { o.font = `${f.weight} 100px "${name}"`; return ['WHY?', 'Know what to post', '0123456789', 'mmmiiill'].map((s) => o.measureText(s).width); }, ours = width(faceName(f.family, f.weight)), theirs = width(f.installed);
      if (ours.every((w, i) => Math.abs(w - theirs[i]) / w < 0.02)) { useInstalled(f.family, f.weight, f.installed); film.installed = f.installed; }
    }
  }
  for (const [name, file] of Object.entries(film.images || {})) {
    const p = resolve(dirname(abs), file);
    if (!existsSync(p)) throw new Error(`picture not found: ${p}`);
    const img = await loadImage(p), c = createCanvas(img.width, img.height); // a canvas is decoded once, an image on every draw
    c.getContext('2d').drawImage(img, 0, 0);
    setPicture(name, c);
  }
  for (const [name, spec] of Object.entries(film.footage || {})) { // frames are read when they are drawn; the last few stay in memory
    const folder = resolve(dirname(abs), spec.dir), file = (f) => resolve(folder, `${String(f).padStart(5, '0')}.jpg`), kept = new Map();
    for (const s of spec.spans) for (const f of [s.from, s.to - 1]) if (!existsSync(file(f))) throw new Error(`footage "${name}": frame ${f} is missing in ${folder}`);
    setFootage(name, spec, (f, span) => {
      if (!kept.has(f)) { const img = new Image(); img.src = readFileSync(file(f)); if (!img.width) throw new Error(`footage "${name}": cannot read frame ${f}`); kept.set(f, { img, w: img.width, h: img.height, box: span.box }); if (kept.size > 3) kept.delete(kept.keys().next().value); }
      return kept.get(f);
    });
  }
  if (film.plates) { const { path } = film.plates, p = resolve(dirname(abs), path); if (!existsSync(p)) throw new Error(`plates not found: ${p}`); film.plates.make = (W, H) => import(pathToFileURL(p).href).then((m) => m.create({ W, H, createCanvas, Image, rays: film.plates.rays ?? 1 })); }
  film.path = abs;
  return film;
}

export function makeFrameRenderer(film, scale = 1, { maxSamples = 64, shutter = 0.5 } = {}) {
  const W = Math.round(film.width * scale / 2) * 2, H = Math.round(film.height * scale / 2) * 2;
  const main = createCanvas(W, H), ctx = main.getContext('2d');
  let sub = null, acc = null, plates = null;
  const paint = (c, t) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
    c.clearRect(0, 0, W, H);
    c.setTransform(scale, 0, 0, scale, 0, 0);
    film.draw(c, Math.max(0, Math.min(film.duration - 1e-4, t)));
  };
  return {
    width: W, height: H, canvas: main,
    // A film with plates (pictures drawn by the graphics processor) needs this before every frame; others return at once.
    async prepare(f) { if (!film.plates) return; plates ??= await film.plates.make(W, H); setPlate(await plates.frame(f)); },
    // Draw frame f. Fast frames are averaged from several moments inside the frame: real motion blur.
    frame(f, samplesOverride) {
      const t = f / film.fps; setFrameTime(t);
      const n = Math.max(1, Math.min(maxSamples, samplesOverride ?? film.samplesAt(t)));
      if (n === 1) { paint(ctx, t); film.finish(ctx, t); return main; }
      if (!sub) sub = createCanvas(W, H);
      const sctx = sub.getContext('2d');
      // The shutter opens and closes softly (raised cosine over 1.5x the nominal time): equal weights leave a hard
      // edge at both ends of the smear, and moving text reads as two ghosts.
      // Summed in floating point: averaging dozens of moments in 8 bits loses the faint ones.
      acc ??= new Float32Array(W * H * 4); acc.fill(0);
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n - 0.5, weight = (1 + Math.cos(Math.PI * 2 * u)) / n;
        paint(sctx, t + u * 1.5 * shutter / film.fps);
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        const d = sctx.getImageData(0, 0, W, H).data;
        for (let i = 0; i < d.length; i++) acc[i] += d[i] * weight;
      }
      const img = ctx.createImageData(W, H), o = img.data;
      for (let i = 0; i < o.length; i++) o[i] = acc[i] + 0.5;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
      ctx.putImageData(img, 0, 0);
      film.finish(ctx, t);
      return main;
    },
  };
}

export { parseArgs } from './args.mjs';
