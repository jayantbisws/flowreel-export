// Plates: whole pictures made outside the canvas (3D worlds, footage with people cut out), one per frame, drawn under the type.
// film.plates = { path: './worlds/plates.mjs', rays: 1, every: 4 }
//   path    a Node module with create({ W, H, createCanvas, Image, rays }) -> { frame(f) -> canvas }. It may use engine/gpu.mjs.
//   every   the storyboard page gets a ready-drawn still for one frame in this many, because a page cannot draw the worlds live.
let now = null;
export const setPlate = (c) => { now = c; };
export function plate(ctx, w, h) { if (!now) return false; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(now, 0, 0, w, h); ctx.restore(); return true; }
