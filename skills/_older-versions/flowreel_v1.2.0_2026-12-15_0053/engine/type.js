// Animated type. Every move works on single letters, so a word can fall, tighten, shoot, swap or orbit.
// One family per film. Set it once: setType({ family: 'Helvetica', weight: 700, track: -0.06 }) (track in em: -60 = -0.06).
import * as C from './core.js';
import { font } from './draw.js';
const F = { ...C, font };
export let TRACK = -0.06, FAM = 'Helvetica', WEIGHT = 700, INK = '#fff';
export const setType = ({ family = FAM, weight = WEIGHT, track = TRACK, color = INK }) => { INK = color; FAM = family; WEIGHT = weight; TRACK = track; cache.clear(); };
// the type check listens here: one row per line of text drawn
export const spy = { on: false, rows: [] };
const note = (c, s, o, w, x0) => { const m = c.getTransform(); spy.rows.push({ s, size: o.size * Math.hypot(m.a, m.b), x0: m.a * x0 + m.e, x1: m.a * (x0 + w) + m.e, y: m.d * o.y + m.f, upright: Math.abs(m.b) < 1e-3, alpha: c.globalAlpha * (o.alpha ?? 1), color: o.color || INK }); };
const cache = new Map();
export function lay(c, s, size, track = TRACK) { // where every letter sits
  const key = `${s}|${size}|${track}`; let v = cache.get(key); if (v) return v;
  c.save(); c.font = F.font(size, WEIGHT, FAM);
  const chars = [...s], xs = chars.map((_, i) => c.measureText(s.slice(0, i)).width + i * track * size), ws = chars.map((ch) => c.measureText(ch).width);
  v = { chars, xs, ws, w: c.measureText(s).width + (chars.length - 1) * track * size }; c.restore(); cache.set(key, v); return v;
}
// fn(i, n, letter) says how far each letter is from home: dx, dy, sx, sy, rot, a (alpha), color
export function letters(c, s, { x = 540, y = 960, size = 160, align = 'center', color = INK, track = TRACK, alpha = 1 }, fn = () => ({})) {
  const L = lay(c, s, size, track), x0 = align === 'center' ? x - L.w / 2 : align === 'right' ? x - L.w : x;
  if (spy.on) note(c, s, { size, y, alpha, color, moved: 0 }, L.w, x0);
  c.save(); c.font = F.font(size, WEIGHT, FAM); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  L.chars.forEach((ch, i) => {
    if (ch === ' ') return;
    const m = fn(i, L.chars.length, { x: x0 + L.xs[i] + L.ws[i] / 2, w: L.ws[i] }) || {}, a = (m.a ?? 1) * alpha; if (a <= 0.004) return;
    c.save(); c.globalAlpha *= a; c.translate(x0 + L.xs[i] + L.ws[i] / 2 + (m.dx || 0), y + (m.dy || 0)); if (m.rot) c.rotate(m.rot); if (m.sx !== undefined || m.sy !== undefined) { c.translate(0, -size * 0.36); c.scale(m.sx ?? 1, m.sy ?? 1); c.translate(0, size * 0.36); }
    c.fillStyle = m.color || color; c.fillText(ch, 0, 0); c.restore();
  });
  c.restore(); return { x0, ...L };
}
const { ease, tween, lerp, clamp, smooth } = F;
// 1. DROP: letters fall under gravity, left to right, and hit the ground line. t0 may be a function: letter number -> landing time
export const drop = (c, s, o, t, t0) => letters(c, s, o, (i) => { const at = typeof t0 === 'function' ? t0(i) : t0 + i * 0.028, p = tween(t, at - 0.3, at, ease.leave); return { dy: -1700 * (1 - p), a: p > 0 ? 1 : 0, sy: p < 1 ? 1.25 : 1 }; });
// 2. TIGHTEN: letters rush in from far apart until the spacing locks at -60; they leave by falling
export const tighten = (c, s, o, t, t0, t1 = 99, spread = 1.1) => letters(c, s, o, (i, n) => { const p = tween(t, t0, t0 + 0.5, ease.expoOut), q = tween(t, t1 + i * 0.018 - 0.1, t1 + i * 0.018 + 0.2, ease.leave); return { dx: (i - (o.align === 'left' ? 0 : o.align === 'right' ? n - 1 : (n - 1) / 2)) * o.size * spread * (1 - p), // the aligned edge never moves
    dy: q * 1500, a: clamp(tween(t, t0, t0 + 0.14)) * (q < 1 ? 1 : 0) }; });
// 3. RISE: each letter comes up through a slot, in a wave
export const rise = (c, s, o, t, t0, t1 = 99, gap = 0.024) => { const z = o.size; c.save(); c.beginPath(); c.rect(-3000, o.y - z * 0.84, 9000, z * 1.09); c.clip(); const r = letters(c, s, o, (i) => ({ dy: z * 1.1 * (1 - tween(t, t0 + i * gap, t0 + i * gap + 0.42, ease.expoOut)) - z * 1.1 * tween(t, t1 + i * gap * 0.6 - 0.16, t1 + i * gap * 0.6 + 0.04, ease.leave) })); c.restore(); return r; };
// 4. SHOOT: letters fire out of a vertical line, the far ones first, and fade in as they clear it
export const shoot = (c, s, o, t, t0, lineX) => { const right = o.align === 'left', dir = right ? 1 : -1; return letters(c, s, o, (i, n, g) => { const k = right ? n - 1 - i : i, p = tween(t, t0 + k * 0.022, t0 + k * 0.022 + 0.45, ease.expoOut), dx = (lineX - dir * g.w - g.x) * (1 - p), clear = dir * (g.x + dx - lineX) - g.w / 2; return { dx, a: p > 0 ? smooth(clamp((clear + 12) / 40)) : 0, sx: 1 + 0.9 * (1 - p) }; }); };
// 5. ROLL: a drum of characters spins to its value
export const roll = (c, s, o, t, t0, d, turns) => { const z = o.size, L = lay(c, s, z), x0 = o.x - L.w / 2; c.save(); c.beginPath(); c.rect(0 - 3000, o.y - z * 0.8, 9000, z * 0.9); c.clip(); c.font = F.font(z, WEIGHT, FAM); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = o.color || INK; L.chars.forEach((ch, i) => { const x = x0 + L.xs[i] + L.ws[i] / 2; if (!/\d/.test(ch)) { const p = tween(t, t0 + 0.1 + i * 0.06, t0 + 0.6 + i * 0.06, ease.expoOut); c.fillText(ch, x, o.y + z * (1 - p)); return; } const end = Number(ch) + 10 * turns[i], v = end * tween(t, t0, t0 + d + i * 0.12, ease.arriveLong), n = Math.floor(v), f = v - n; for (const k of [0, 1]) c.fillText(String((n + k) % 10), x, o.y + (k - f) * z * 0.95); }); c.restore(); };
// 6. ORBIT: words run around a circle
export const orbit = (c, words, { x, y, r, size, angle, alpha = 1 }) => { const all = words.flatMap(([s, col]) => [...s].map((ch) => [ch, col]).concat([[' ', col]])); c.save(); c.font = F.font(size, WEIGHT, FAM); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.globalAlpha *= alpha; const ws = all.map(([ch]) => c.measureText(ch).width + TRACK * size), tot = ws.reduce((a, b) => a + b, 0), k = 2 * Math.PI / tot; let a = angle; all.forEach(([ch, col], i) => { const m = a + ws[i] * k / 2; c.save(); c.translate(x + Math.cos(m) * r, y + Math.sin(m) * r); c.rotate(m + Math.PI / 2); c.fillStyle = col; c.fillText(ch, 0, 0); c.restore(); a += ws[i] * k; }); c.restore(); };
// 7. ARC: one word on a circle, centred on an angle, at its true spacing
// flip: for the lower half of the circle, so the word reads the right way up
export const arc = (c, s, { x, y, r, size, angle, alpha = 1, color = INK, flip = false }) => { const L = lay(c, s, size), R = flip ? r + 0.72 * size : r, d = flip ? -1 : 1; c.save(); c.font = F.font(size, WEIGHT, FAM); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.globalAlpha *= alpha; c.fillStyle = color; L.chars.forEach((ch, i) => { const m = angle + d * (L.xs[i] + L.ws[i] / 2 - L.w / 2) / (r + (flip ? 0.36 * size : 0)); c.save(); c.translate(x + Math.cos(m) * R, y + Math.sin(m) * R); c.rotate(m + d * Math.PI / 2); c.fillText(ch, 0, 0); c.restore(); }); c.restore(); };
