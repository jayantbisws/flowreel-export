// Real footage as a layer of the film. It is drawn like any picture, so glass, type and light work on top of it.
// film.footage = { talk: { fps, frames, width, height, dir: 'footage', proxy: 'proxy.mp4', spans: [{ from, to, box: [x, y, w, h] }] } }
//   dir     numbered pictures 00000.jpg ... on the film's own timeline (frame 0 = 0 s). The render reads these.
//   spans   which frames exist, and which part of the source (in source pixels) each stored picture covers
//   proxy   a small video with the same timeline and the whole source picture. The storyboard page plays this.
// Use the film's frame rate equal to the footage's, or movement in it will stutter.
import { litEdge } from './optics.js';
import { renderScale } from './env.js';

const clips = new Map();
let now = null; // the moment this frame stands for: motion blur must not mix two footage frames
export const setFrameTime = (t) => { now = t; };
export const frameTime = (t) => now ?? t; // use this to choose a shot or a crop, so that a cut inside a fast move stays one clean frame
// get(frame, span) -> { img, w, h, box } or null when the picture is not there
export const setFootage = (name, spec, get) => { clips.set(name, { ...spec, get }); };

// x, y, w, h: where it stands (centre and size). cx, cy: the point of the source that sits in the middle (0..1).
// view: how much of the source height is seen (1 = all, 0.8 = closer). at: show this moment instead of t, to hold a frame.
export function footage(ctx, name, t, { x, y, w, h, r = 0, cx = 0.5, cy = 0.5, view = 1, alpha = 1, at = null, edge = 0, shadow = 0 } = {}) {
  const c = clips.get(name); if (!c) throw new Error(`no footage called "${name}": list it in the film's footage`);
  if (alpha <= 0.003 || w < 2 || h < 2) return false;
  const want = Math.max(0, Math.min(c.frames - 1, Math.floor((at ?? now ?? t) * c.fps + 1e-3)));
  let span = null; for (const s of c.spans) if (s.from <= want) span = s; // in a gap, the last frame before it stays
  if (!span) span = c.spans[0];
  const p = c.get(Math.max(span.from, Math.min(span.to - 1, want)), span); if (!p) return false;
  const [bx, by, bw, bh] = span.box; let sh = c.height * view, sw = sh * w / h; const fit = Math.min(1, bw / sw, bh / sh); sw *= fit; sh *= fit; // never past the stored part
  const sx = Math.max(bx, Math.min(bx + bw - sw, cx * c.width - sw / 2)), sy = Math.max(by, Math.min(by + bh - sh, cy * c.height - sh / 2)), [px, py, pw, ph] = p.box, kx = p.w / pw, ky = p.h / ph, L = x - w / 2, T = y - h / 2;
  ctx.save(); ctx.globalAlpha *= alpha;
  if (shadow > 0) { ctx.save(); ctx.shadowColor = `rgba(0,0,0,${shadow})`; ctx.shadowBlur = 70 * renderScale(); ctx.shadowOffsetY = 28 * renderScale(); ctx.beginPath(); ctx.roundRect(L, T, w, h, r); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore(); }
  ctx.save(); if (r > 0) { ctx.beginPath(); ctx.roundRect(L, T, w, h, r); ctx.clip(); }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(p.img, (sx - px) * kx, (sy - py) * ky, sw * kx, sh * ky, L, T, w, h); ctx.restore();
  if (edge > 0) litEdge(ctx, { x, y, w, h, r, width: 1.8, base: edge * 0.4, peak: edge * 2 });
  ctx.restore(); return true;
}
