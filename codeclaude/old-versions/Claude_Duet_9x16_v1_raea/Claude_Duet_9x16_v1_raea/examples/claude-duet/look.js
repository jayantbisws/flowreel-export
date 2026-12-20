// Claude Duet film: the look (see ART-DIRECTION.md).
// Your line is ink: a filled marker shape with pen pressure and hand-cut edges.
// Claude's line is light: a flat ribbon that turns as it travels, with a hot core and a soft halo.
// Plus the two worlds (night, paper), dark glass for the interface, and the lens.
import * as F from '../../engine/index.js';
import * as U from './ui.js';

const { lerp, clamp, smooth, rgba, mixColor, noise } = F;
const TAU = Math.PI * 2;

export const K = {
  night: '#0e0d0c', key: '#57392a', cool: '#1c1d26',
  cream: '#ece9df', creamDry: '#a9a59a', ink: '#141413',
  paper: '#f5f4ed', fibre: '#a89c86', oat: '#e3dacc',
  clay: '#d97757', clayDark: '#b95f42', clayBack: '#8f4630', core: '#ffe2d0', peach: '#ebc9b7', heather: '#cbcadb', cactus: '#bcd1ca',
  glass: '#1d1c1a', glassText: '#f3f1ea', glassSub: '#c4c1b7', glassTime: '#8c8981', on: '#2c84db',
};

const hex = (c) => (typeof c === 'string' ? c : `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`);
const hash = (i, sd) => { let h = Math.imul(i ^ Math.imul(sd | 0, 2654435761), 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

// ---------- paths ----------
// A smooth curve through control points (Catmull-Rom), dense.
export function spline(cps, per = 40) {
  const out = [], P = [cps[0], ...cps, cps[cps.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
    for (let j = 0; j < per; j++) {
      const t = j / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(cps[cps.length - 1].slice());
  return out;
}
// Even spacing along a polyline: { p, s (distance at each point), len }.
export function even(pts, step = 3) {
  const p = [pts[0].slice()], s = [0];
  let need = step, total = 0;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1], seg = Math.hypot(bx - ax, by - ay);
    let at = 0;
    while (seg - at >= need) { at += need; total += need; const u = at / seg; p.push([ax + (bx - ax) * u, ay + (by - ay) * u]); s.push(total); need = step; }
    need -= seg - at; total += seg - at;
  }
  if (need < step - 0.01) { p.push(pts[pts.length - 1].slice()); s.push(total); }
  return { p, s, len: total };
}
// Unit tangents, and normals turned to the left of travel (up, when travelling right).
function frames(p) {
  const n = p.length, T = new Array(n), N = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 2)], b = p[Math.min(n - 1, i + 2)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    T[i] = [tx, ty]; N[i] = [ty, -tx];
  }
  return { T, N };
}
const CACHE = new WeakMap();
function prep(pts, step) {
  let e = CACHE.get(pts);
  if (!e || e.step !== step) { e = even(pts, step); Object.assign(e, frames(e.p), { step }); CACHE.set(pts, e); }
  return e;
}
const at = (s, v) => { let lo = 0, hi = s.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (s[m] < v) lo = m + 1; else hi = m; } return lo; };

// The mark's loops, written along any curve. zones: [{ from, to, count, size, mess, side, seed }], from/to in 0..1 of the length.
// size is the loop height. mess 0 = the calm loops of the mark, 1 = a frantic scribble that knots.
export function loopy(cps, zones = [], { seed = 1, step = 1.2, tremor = 0 } = {}) {
  const B = even(spline(cps, 60), step), { T, N } = frames(B.p), out = [];
  for (let i = 0; i < B.p.length; i++) {
    const u = B.s[i] / B.len; let x = B.p[i][0], y = B.p[i][1];
    for (const z of zones) {
      if (u < z.from || u > z.to) continue;
      const k = (u - z.from) / (z.to - z.from), m = z.mess || 0, sd = (z.seed ?? seed) * 7.13, n = z.count;
      const env = smooth(clamp(k * (z.ramp ?? 5))) * smooth(clamp((1 - k) * (z.ramp ?? 5))); // loops grow from a flat line and settle back
      const ph = TAU * n * k + m * 2.4 * noise(k * n * 0.8, sd);
      const b = z.size * env * (1 + m * 0.8 * noise(k * n * 1.1, sd + 1));
      const tilt = m * 1.0 * noise(k * n * 0.55, sd + 2), side = (z.side ?? 1) * (m > 0.6 && noise(k * n * 0.3, sd + 3) > 0.55 ? -1 : 1);
      const stretch = 1 + m * 0.9 * noise(k * n * 0.7, sd + 4); // scribbled loops are long and thin, then round
      const zig = (z.zig || 0) * env * Math.sin(TAU * (z.zigCount || n * 2.3) * k + 3 * noise(k * 7, sd + 5)) * (0.6 + 0.4 * noise(k * 11, sd + 6));
      const a0 = b * Math.sin(ph) * stretch, c0 = b * (1 - Math.cos(ph)) * side + zig;
      const a1 = a0 * Math.cos(tilt) - c0 * Math.sin(tilt), c1 = a0 * Math.sin(tilt) + c0 * Math.cos(tilt);
      x += T[i][0] * a1 + N[i][0] * c1; y += T[i][1] * a1 + N[i][1] * c1;
    }
    if (tremor) { const w = tremor * noise(B.s[i] / 7, seed + 9); x += N[i][0] * w; y += N[i][1] * w; }
    out.push([x, y]);
  }
  out.base = B.p; out.len = B.len; // the curve the loops are written along, and its length
  return out;
}

// ---------- moving along lines ----------
// A smooth curve through [t, value] keys that never overshoots (monotone cubic). Repeat the last key to land at rest.
export function keys(pts) {
  const n = pts.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (t) => {
    if (t <= pts[0][0]) return pts[0][1];
    if (t >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (t > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], u = (t - pts[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * pts[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * pts[i + 1][1] + (u3 - u2) * h * m[i + 1];
  };
}
const ARC = new WeakMap();
function cum(pts) {
  let c = ARC.get(pts);
  if (!c) { c = new Float64Array(pts.length); for (let i = 1; i < pts.length; i++) c[i] = c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ARC.set(pts, c); }
  return c;
}
// f: share of the points (for loopy lines, the share of the base curve). Returns the share of the drawn length, for ink/ribbon from/to.
export function arcOf(pts, f) { const c = cum(pts), x = clamp(f) * (pts.length - 1), i = Math.floor(x), j = Math.min(pts.length - 1, i + 1); return lerp(c[i], c[j], x - i) / c[pts.length - 1]; }
export function pointAt(pts, f) { const x = clamp(f) * (pts.length - 1), i = Math.floor(x), j = Math.min(pts.length - 1, i + 1), u = x - i; return [lerp(pts[i][0], pts[j][0], u), lerp(pts[i][1], pts[j][1], u)]; }
export const resample = (p, n) => Array.from({ length: n }, (_, i) => pointAt(p, i / (n - 1)));
// One line turning into another: both must have the same number of points (resample first).
export const blend = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);
// A spiral that winds inward: centre, start and end radius, turns, start angle.
export function spiral(cx, cy, r0, r1, turns, a0 = 0, n = 400) {
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, r = lerp(r0, r1, smooth(u) * 0.3 + u * 0.7), a = a0 + u * turns * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.92]; });
}

// ---------- your line: ink ----------
// A marker line as a filled shape. width: number, or function of u (0..1 along the whole line) for perspective.
// from/to: the drawn part, 0..1. facet: size of the hand-cut steps on the edge, in px. dry: streaks inside the stroke.
export function ink(ctx, pts, { width = 18, color = K.cream, from = 0, to = 1, seed = 3, pressure = 0.18, facet = 0.9, dry = 0, dryColor = K.creamDry, alpha = 1 } = {}) {
  if (to <= from || alpha <= 0.003) return;
  const E = prep(pts, 3), { p, s, len, T, N } = E;
  const i0 = at(s, from * len), i1 = Math.max(i0 + 1, at(s, to * len));
  if (i1 >= p.length) return;
  const W = (i) => (typeof width === 'function' ? width(s[i] / len) : width) * (1 + pressure * noise(s[i] / 150, seed));
  const draw = (c) => {
    const vs = 4, Lp = [], Rp = [];
    for (let i = i0; i <= i1; i += (i + vs > i1 && i < i1 ? i1 - i : vs)) {
      const w = W(i) / 2, jl = (hash(i, seed) - 0.5) * 2 * facet, jr = (hash(i, seed + 1) - 0.5) * 2 * facet;
      Lp.push([p[i][0] + N[i][0] * (w + jl), p[i][1] + N[i][1] * (w + jl)]);
      Rp.push([p[i][0] - N[i][0] * (w + jr), p[i][1] - N[i][1] * (w + jr)]);
      if (i === i1) break;
    }
    const cap = (i, dir) => { // a slightly blunt, faceted round end
      const w = W(i) / 2, out = [];
      for (let k = 1; k < 6; k++) {
        const th = (k / 6) * Math.PI, cs = Math.cos(th), sn = Math.sin(th), r = w * (0.92 + 0.1 * hash(i * 7 + k, seed + 2));
        out.push(dir > 0 ? [p[i][0] + (N[i][0] * cs + T[i][0] * sn) * r, p[i][1] + (N[i][1] * cs + T[i][1] * sn) * r]
          : [p[i][0] + (-N[i][0] * cs - T[i][0] * sn) * r, p[i][1] + (-N[i][1] * cs - T[i][1] * sn) * r]);
      }
      return out;
    };
    const poly = [...Lp, ...cap(i1, 1), ...Rp.reverse(), ...cap(i0, -1)];
    const shape = () => { c.beginPath(); c.moveTo(poly[0][0], poly[0][1]); for (let k = 1; k < poly.length; k++) c.lineTo(poly[k][0], poly[k][1]); c.closePath(); };
    c.fillStyle = hex(color);
    shape(); c.fill('nonzero');
    // plug the folds on tight turns
    let minW = Infinity; for (let i = i0; i <= i1; i += 6) minW = Math.min(minW, W(i));
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = minW * 0.55; c.strokeStyle = hex(color);
    c.beginPath(); c.moveTo(p[i0][0], p[i0][1]); for (let i = i0 + 1; i <= i1; i++) c.lineTo(p[i][0], p[i][1]); c.stroke();
    if (dry > 0) { // the marker running a little dry: faint streaks along the stroke
      c.save(); shape(); c.clip('nonzero');
      for (let k = 0; k < 4; k++) {
        const o = (k / 3 - 0.5) * 0.62, lw = 0.9 + hash(k, seed + 5) * 1.6;
        c.lineWidth = lw; c.strokeStyle = hex(dryColor); c.lineCap = 'butt';
        for (let i = i0; i < i1; i += 5) {
          const a = dry * clamp(noise(s[i] / (50 + k * 19), seed + 10 + k) * 1.4 - 0.15);
          if (a <= 0.02) continue;
          const j = Math.min(i1, i + 5), wi = W(i) * o, wj = W(j) * o;
          c.globalAlpha = a; c.beginPath();
          c.moveTo(p[i][0] + N[i][0] * wi, p[i][1] + N[i][1] * wi); c.lineTo(p[j][0] + N[j][0] * wj, p[j][1] + N[j][1] * wj); c.stroke();
        }
      }
      c.restore();
    }
  };
  if (alpha < 0.999) F.layer(ctx, { alpha }, draw); else { ctx.save(); draw(ctx); ctx.restore(); }
  return p[i1];
}

// ---------- Claude's line: light ----------
// A flat ribbon that turns in space. fade: how many px of the tail cool and fade out. turn: how often it twists.
// solid: on paper it is a clay ribbon with a sheen, not a light. Returns the head point.
// parts: 'glow body head' by default. Split a ribbon that passes behind and in front of something by drawing
// its glow once ('glow'), the body in pieces ('body'), and the head last ('head'), so no seam shows.
export function ribbon(ctx, pts, { width = 34, from = 0, to = 1, fade = 520, seed = 5, turn = 1, phase = 0.6, glow = 1, solid = false, alpha = 1, head = 1, soft = 0.7, depth = null, round = true, parts = 'glow body head' } = {}) {
  if (to <= from || alpha <= 0.003) return null;
  const E = prep(pts, 2.5), { p, s, len, T, N } = E;
  const s0 = from * len, s1 = to * len, i0 = at(s, s0), i1 = Math.min(p.length - 1, at(s, s1));
  if (i1 - i0 < 2) return null;
  const face = (i) => Math.cos(turn * s[i] / 240 + 1.8 * noise(s[i] / 460, seed) + phase);
  const tip = round ? width * 0.55 : 0;
  const hw = (i) => {
    let w = width / 2 * Math.max(0.07, Math.abs(face(i)) ** 0.8) * (depth ? depth(s[i] / len) : 1);
    const toHead = s1 - s[i]; if (toHead < tip) w *= Math.sqrt(clamp(1 - ((tip - toHead) / tip) ** 2)); // round head
    return w;
  };
  const fa = (i) => smooth(clamp((s[i] - s0) / fade)); // the tail cools away
  const back = solid ? mixColor(K.clayDark, K.clay, 0.25) : K.clayBack; // on paper the far side is still clay, not brown
  const body = (i) => {
    const f = face(i), edge = (1 - Math.abs(f)) ** 6;
    const base = f >= 0 ? mixColor(K.clayDark, K.clay, smooth(f)) : mixColor(back, K.clayDark, smooth(-f) * 0.6);
    return mixColor(base, solid ? '#f0b39a' : K.core, edge * (solid ? 0.45 : 0.75));
  };
  const band = (c, k, col, a) => {
    for (let i = i0; i < i1; i++) {
      const j = i + 1, A = a(i); if (A <= 0.004) continue;
      const wi = hw(i) * k, wj = hw(j) * k, ex = T[i][0] * 0.6, ey = T[i][1] * 0.6;
      c.globalAlpha = A; c.fillStyle = hex(col(i));
      c.beginPath();
      c.moveTo(p[i][0] + N[i][0] * wi - ex, p[i][1] + N[i][1] * wi - ey); c.lineTo(p[j][0] + N[j][0] * wj + ex, p[j][1] + N[j][1] * wj + ey);
      c.lineTo(p[j][0] - N[j][0] * wj + ex, p[j][1] - N[j][1] * wj + ey); c.lineTo(p[i][0] - N[i][0] * wi - ex, p[i][1] - N[i][1] * wi - ey);
      c.fill();
    }
    c.globalAlpha = 1;
  };
  if (solid) { // a contact shadow on the paper, then the clay
    F.layer(ctx, { blur: width * 0.35, alpha: 0.16 * alpha }, (c) => { c.translate(0, width * 0.32); band(c, 1.05, () => '#5a3a2a', fa); });
    F.layer(ctx, { blur: soft + 0.6, alpha }, (c) => {
      band(c, 1, body, fa);
      band(c, 0.5, (i) => mixColor(body(i), K.peach, 0.3 * Math.max(0, face(i))), fa);
    });
    return p[i1];
  }
  if (glow > 0 && parts.includes('glow')) { // halo: tight, then wide and faint. Never brighter than the ribbon.
    F.layer(ctx, { blur: width * 0.55, alpha: 0.5 * glow * alpha, composite: 'screen' }, (c) => band(c, 1.7, () => K.clay, fa));
    F.layer(ctx, { blur: width * 2.4, alpha: 0.2 * glow * alpha, composite: 'screen' }, (c) => band(c, 3.4, () => K.clay, fa));
  }
  if (parts.includes('body')) F.layer(ctx, { blur: soft, alpha }, (c) => {
    band(c, 1, body, fa);
    band(c, 0.6, (i) => mixColor(body(i), K.peach, 0.55 * Math.max(0, face(i))), fa);
    band(c, 0.24, () => K.core, (i) => fa(i) * 0.95 * Math.max(0, face(i)) ** 0.6);
  });
  if (head > 0 && glow > 0 && parts.includes('head')) { // the hot head
    const [hx, hy] = p[i1];
    F.layer(ctx, { blur: width * 0.3, alpha: head * alpha, composite: 'screen' }, (c) => {
      const g = c.createRadialGradient(hx, hy, 0, hx, hy, width * 1.5);
      g.addColorStop(0, rgba(K.core, 0.95)); g.addColorStop(0.35, rgba(K.clay, 0.45)); g.addColorStop(1, rgba(K.clay, 0));
      c.fillStyle = g; c.beginPath(); c.arc(hx, hy, width * 1.5, 0, TAU); c.fill();
    });
  }
  return p[i1];
}
// The points of the ribbon's path, for lighting what is near it.
export function along(pts, u) { const E = prep(pts, 2.5); return E.p[Math.min(E.p.length - 1, at(E.s, u * E.len))]; }

// ---------- worlds ----------
function radial(ctx, x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a)); g.addColorStop(0.5, rgba(color, a * 0.42)); g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// Warm black with one low warm key from the bottom right and a little cool on the far side.
export function night(ctx, film, frame = 0, { kx = 1.02, ky = 1.04, key = 1, cool = 1, grain = 0.07, warmAt = null, warm = 0 } = {}) {
  const W = film.width, H = film.height;
  ctx.fillStyle = K.night; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  radial(ctx, W * kx, H * ky, H * 0.85, K.key, 0.6 * key);
  radial(ctx, -W * 0.15, H * 0.02, H * 0.7, K.cool, 0.55 * cool);
  if (warmAt && warm > 0) radial(ctx, warmAt[0], warmAt[1], 900, K.clay, 0.16 * warm);
  ctx.restore();
  F.grain(ctx, grain, frame);
}
// Ivory paper: fibres and a faint tooth, made once.
let PAPER = null;
export function paper(ctx, film, frame = 0, { grain = 0.035 } = {}) {
  const W = film.width, H = film.height, S = F.renderScale();
  ctx.fillStyle = K.paper; ctx.fillRect(0, 0, W, H);
  if (!PAPER || PAPER.S !== S) {
    const c = F.scratch('paperTexture', W * S, H * S), o = c.getContext('2d'), R = F.rng(41);
    o.scale(S, S);
    for (let k = 0; k < 60; k++) radial(o, R.range(0, W), R.range(0, H), R.range(160, 520), R() < 0.5 ? '#e6dfcd' : '#fffdf7', R.range(0.05, 0.12));
    o.lineCap = 'round';
    for (let k = 0; k < 5200; k++) {
      const x = R.range(0, W), y = R.range(0, H), l = R.range(5, 34), a = R.range(0, TAU), bend = R.range(-0.5, 0.5);
      o.strokeStyle = R() < 0.7 ? rgba(K.fibre, R.range(0.05, 0.13)) : rgba('#ffffff', R.range(0.18, 0.4));
      o.lineWidth = R.range(0.35, 0.9);
      o.beginPath(); o.moveTo(x, y); o.quadraticCurveTo(x + Math.cos(a + bend) * l * 0.5, y + Math.sin(a + bend) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); o.stroke();
    }
    PAPER = { c, S };
  }
  ctx.drawImage(PAPER.c, 0, 0, W, H);
  F.grain(ctx, grain, frame);
}
// Soft clouded colour in Claude's tones: the chapter mark on paper.
export function cloud(ctx, x, y, r, a, tones = [[K.peach, 0, 0, 1], [K.clay, -0.3, 0.22, 0.55], [K.heather, 0.38, -0.1, 0.75], [K.cactus, 0.08, 0.45, 0.5]]) {
  if (a <= 0.003) return;
  F.blurLayer(ctx, r * 0.18, (c) => tones.forEach(([col, dx, dy, k]) => radial(c, x + dx * r, y + dy * r, r * k, col, 0.8 * a)));
}

// ---------- the lens ----------
export function vignette(ctx, film, amount = 0.45, color = '#000000') {
  const W = film.width, H = film.height, g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.48, H * 0.78);
  g.addColorStop(0, rgba(color, 0)); g.addColorStop(1, rgba(color, amount));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function lens(ctx, film, frame = 0, { bloom = 0.3, threshold = 0.6, vig = 0.45, vigColor = '#000000' } = {}) {
  vignette(ctx, film, vig, vigColor);
  F.bloom(ctx, { amount: bloom, threshold, radius: 40 });
  F.dither(ctx, 2, frame);
}

// ---------- the interface in the dark: glass ----------
export const APPS = {
  mail: ['#5d8fc9', 'mail'], calendar: ['#8a7fc4', 'calendar'], chat: ['#5f9a86', 'chat'], doc: ['#6f7f9c', 'doc'],
  bell: ['#c0913f', 'bell'], card: ['#6c6a64', 'card'], receipt: ['#7d8a5a', 'receipt'],
};
export function appIcon(ctx, x, y, size, app) {
  const [col, glyph] = APPS[app] || APPS.mail, r = size * 0.235;
  const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  g.addColorStop(0, rgba(mixColor(col, '#ffffff', 0.16))); g.addColorStop(1, rgba(mixColor(col, '#000000', 0.08)));
  F.rr(ctx, x - size / 2, y - size / 2, size, size, r); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.18)'; F.rr(ctx, x - size / 2 + 0.5, y - size / 2 + 0.5, size - 1, size - 1, r); ctx.stroke(); ctx.restore();
  F.icon(ctx, glyph, x, y, size * 0.56, { color: '#ffffff', width: 2.0 });
}
// A notification on a phone in dark mode, as frosted glass. w 880 is a phone's width in this frame.
// stack: how many more notifications peek out underneath, as a phone stacks them. bare: the pane only (for far-off blur).
export function note(ctx, { x, y, w = 880, s = 1, rot = 0, app = 'mail', title = '', body = '', time = 'now', count = 0, alpha = 1, frost = 26, glass = true, stack = 0, bare = false }) {
  if (alpha <= 0.003) return;
  const h = 172;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let k = stack; k >= 1; k--) { // the ones underneath: narrower, lower, darker
    const ks = 1 - 0.055 * k, dy = 22 * k;
    if (glass) F.refract(ctx, { x: 0, y: dy, w: w * ks, h: h * ks, r: 46 * ks, frost, tint: K.glass, tintAmount: 0.72 + 0.08 * k, rim: 0.35, sheen: 0, gain: 0.9, shadow: 0.4, disperse: 0.04, bevel: 16, bend: 8, alpha });
    else { F.rr(ctx, -w * ks / 2, dy - h * ks / 2, w * ks, h * ks, 46 * ks); ctx.fillStyle = rgba(mixColor(K.glass, '#000000', 0.2 * k), 0.92 * alpha); ctx.fill(); }
  }
  if (bare) { F.rr(ctx, -w / 2, -h / 2, w, h, 46); ctx.fillStyle = rgba(K.glass, 0.95 * alpha); ctx.fill(); ctx.restore(); return; }
  if (glass) F.refract(ctx, { x: 0, y: 0, w, h, r: 46, frost, tint: K.glass, tintAmount: 0.6, rim: 0.5, sheen: 0.03, gain: 1.0, vivid: 1.1, shadow: 0.6, disperse: 0.05, bevel: 20, bend: 10, alpha });
  else { F.rr(ctx, -w / 2, -h / 2, w, h, 46); ctx.fillStyle = rgba(K.glass, 0.92 * alpha); ctx.fill(); }
  ctx.globalAlpha *= alpha;
  const L0 = -w / 2 + 32;
  appIcon(ctx, L0 + 38, 0, 76, app);
  U.text(ctx, title, L0 + 104, -24, { size: 34, weight: 600, color: K.glassText, maxWidth: w - 310 });
  U.text(ctx, time, w / 2 - 36, -24, { size: 28, color: K.glassTime, align: 'right' });
  U.text(ctx, body, L0 + 104, 26, { size: 32, color: K.glassSub, maxWidth: w - 172 });
  if (count) U.badge(ctx, L0 + 72, -36, count, { size: 42 });
  ctx.restore();
}
// A settings group with switches, as glass. rows: [label, on 0..1].
export function switches(ctx, { x, y, w = 880, s = 1, rot = 0, rows = [], alpha = 1, glass = true }) {
  if (alpha <= 0.003) return;
  const rh = 116, h = rows.length * rh + 8;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (glass) F.refract(ctx, { x: 0, y: 0, w, h, r: 40, frost: 26, tint: K.glass, tintAmount: 0.62, rim: 0.5, sheen: 0.03, gain: 1.0, shadow: 0.6, disperse: 0.05, bevel: 20, bend: 10, alpha });
  else { F.rr(ctx, -w / 2, -h / 2, w, h, 40); ctx.fillStyle = rgba(K.glass, 0.92 * alpha); ctx.fill(); }
  ctx.globalAlpha *= alpha;
  rows.forEach(([label, on], i) => {
    const ry = -h / 2 + 4 + rh * (i + 0.5);
    if (i) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(-w / 2 + 40, ry - rh / 2, w - 40, 1.5); }
    U.text(ctx, label, -w / 2 + 44, ry, { size: 34, color: K.glassText });
    U.toggle(ctx, w / 2 - 44 - 55, ry, on, { onColor: K.on, offColor: '#3a3936' });
  });
  ctx.restore();
}
// A to-do list as glass that keeps growing. y is its top edge. shown: how many rows are in (a fraction = the last one arriving).
export function todo(ctx, { x, y, w = 880, s = 1, rot = 0, items = [], shown = items.length, left = 0, alpha = 1 }) {
  if (alpha <= 0.003) return;
  const rh = 92, head = 108, n = Math.min(items.length, Math.ceil(shown)), h = head + Math.max(0, shown) * rh + 16;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(0, h / 2);
  F.refract(ctx, { x: 0, y: 0, w, h, r: 40, frost: 26, tint: K.glass, tintAmount: 0.62, rim: 0.5, sheen: 0.03, gain: 1.0, shadow: 0.6, disperse: 0.05, bevel: 20, bend: 10, alpha });
  ctx.globalAlpha *= alpha;
  const top = -h / 2;
  U.text(ctx, 'Today', -w / 2 + 44, top + 58, { size: 36, weight: 600, color: K.glassText });
  U.text(ctx, `${left} left`, w / 2 - 44, top + 58, { size: 30, color: K.glassTime, align: 'right' });
  for (let i = 0; i < n; i++) {
    const a = F.ease.arrive(clamp(shown - i)), ry = top + head + rh * (i + 0.5);
    ctx.save(); ctx.globalAlpha *= clamp(a * 2.5); ctx.translate(0, (1 - a) * 26);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(-w / 2 + 40, ry - rh / 2, w - 80, 1.5);
    ctx.strokeStyle = rgba(K.glassSub, 0.85); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-w / 2 + 64, ry, 16, 0, TAU); ctx.stroke();
    U.text(ctx, items[i], -w / 2 + 102, ry, { size: 32, color: K.glassText, maxWidth: w - 160 });
    ctx.restore();
  }
  ctx.restore();
}
// A finished task leaving its row: its status square, now in Claude's colour.
export function tick(ctx, x, y, { s = 1, alpha = 1 } = {}) {
  if (alpha <= 0.003) return;
  const z = 44 * s, S = F.renderScale();
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.shadowColor = 'rgba(120,60,30,0.25)'; ctx.shadowBlur = 16 * s * S; ctx.shadowOffsetY = 5 * s * S;
  F.rr(ctx, x - z / 2, y - z / 2, z, z, 11 * s); ctx.fillStyle = K.clay; ctx.fill();
  ctx.shadowColor = 'transparent';
  F.icon(ctx, 'check', x, y, z * 0.56, { color: '#fff8f2', width: 2.6 });
  ctx.restore();
}
// ---------- the interface on paper ----------
// A notification in light mode: a white card with a soft warm shadow.
export function paperNote(ctx, { x, y, w = 880, s = 1, rot = 0, app = 'mail', title = '', body = '', time = 'now', count = 0, alpha = 1 }) {
  if (alpha <= 0.003) return;
  const h = 172, S = F.renderScale();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.save(); ctx.shadowColor = 'rgba(70,45,25,0.13)'; ctx.shadowBlur = 44 * s * S; ctx.shadowOffsetY = 16 * s * S;
  F.rr(ctx, -w / 2, -h / 2, w, h, 46); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  const L0 = -w / 2 + 32;
  appIcon(ctx, L0 + 38, 0, 76, app);
  U.text(ctx, title, L0 + 104, -24, { size: 34, weight: 600, color: K.ink, maxWidth: w - 310 });
  U.text(ctx, time, w / 2 - 36, -24, { size: 28, color: '#9a978e', align: 'right' });
  U.text(ctx, body, L0 + 104, 26, { size: 32, color: '#5e5d59', maxWidth: w - 172 });
  if (count) U.badge(ctx, L0 + 72, -36, count, { size: 42 });
  ctx.restore();
}
// One row of Duet's Tasks tab. done 0..1 turns the status into a check and the line under the title into sub2.
// action: a button that appears (0..1), press: it is pressed (0..1).
// fold 0..1: the card folds up into its status square (the film then carries the square on).
export const ROW_TICK = (w = 900) => [-w / 2 + 58, -20];
export function row(ctx, { x, y, w = 900, title, sub, sub2 = null, kind = 'hand', time = 'now', alpha = 1, s = 1, t = 0, done = 0, action = null, show = 0, press = 0, tap = 0, fold = 0 }) {
  if (alpha <= 0.003 || fold >= 1) return;
  const h = 150, S = F.renderScale(), L0 = -w / 2 + 36, f = F.ease.inOut(clamp(fold)), [tx, ty] = ROW_TICK(w);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= alpha;
  ctx.save(); ctx.shadowColor = 'rgba(70,45,25,0.11)'; ctx.shadowBlur = 38 * S * s; ctx.shadowOffsetY = 13 * S * s;
  const cw = lerp(w, 44, f), ch = lerp(h, 44, f), cx = lerp(0, tx, f), cy = lerp(0, ty, f);
  F.rr(ctx, cx - cw / 2, cy - ch / 2, cw, ch, lerp(32, 11, f)); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  if (fold > 0) { // folding: the words go first, the status square stays and turns clay
    ctx.save(); ctx.beginPath(); ctx.rect(cx - cw / 2, cy - ch / 2, cw, ch); ctx.clip(); ctx.globalAlpha *= 1 - smooth(clamp(fold * 2.2));
  }
  const pop = 1 + 0.22 * Math.sin(Math.PI * clamp(done));
  if (done < 1) U.status(ctx, L0 + 22, -20, kind, { t, alpha: 1 - smooth(clamp(done * 2)) });
  if (done > 0) { ctx.save(); ctx.translate(L0 + 22, -20); ctx.scale(pop, pop); U.status(ctx, 0, 0, 'done', { alpha: smooth(clamp(done * 2)) }); ctx.restore(); }
  U.text(ctx, title, L0 + 70, -20, { size: 34, weight: 500, color: K.ink, maxWidth: w - 280 });
  const sw = smooth(clamp(done * 1.6 - 0.3));
  U.text(ctx, sub, L0 + 70, 26, { size: 29, color: '#87867f', maxWidth: w - 300, alpha: sub2 ? 1 - sw : 1 });
  if (sub2) U.text(ctx, sub2, L0 + 70, 26, { size: 29, color: '#87867f', maxWidth: w - 300, alpha: sw });
  const a = smooth(clamp(show)) * (1 - smooth(clamp((done - 0.2) * 3)));
  if (action && a > 0.01) {
    const bw = U.measure(ctx, action, { size: 28, weight: 500 }) + 56, k = 1 - 0.06 * Math.sin(Math.PI * clamp(press)), g = F.ease.arrive(clamp(show));
    ctx.save(); ctx.translate(w / 2 - 36 - bw / 2, 2); ctx.scale(k * lerp(0.6, 1, g), k * lerp(0.6, 1, g));
    F.pill(ctx, { x: 0, y: 0, w: bw, h: 60, fill: K.ink, alpha: a });
    U.text(ctx, action, 0, 1, { size: 28, weight: 500, color: K.paper, align: 'center', alpha: a });
    ctx.restore();
  }
  if (action && tap > 0 && tap < 1) { // your tap: a soft fingertip, then a ring that spreads and fades
    const bw = U.measure(ctx, action, { size: 28, weight: 500 }) + 56, bx = w / 2 - 36 - bw / 2, e = F.ease.arrive(tap);
    ctx.save(); ctx.translate(bx, 2);
    ctx.fillStyle = rgba(K.ink, 0.16 * (1 - smooth(clamp(tap * 2.5)))); ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
    ctx.strokeStyle = rgba(K.ink, 0.3 * (1 - e)); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, lerp(24, 92, e), 0, TAU); ctx.stroke();
    ctx.restore();
  }
  if (!action || a < 0.99) U.text(ctx, time, w / 2 - 34, -20, { size: 28, color: '#b0aea5', align: 'right', alpha: 1 - a });
  if (fold > 0) { ctx.restore(); tick(ctx, tx, ty, { alpha: smooth(clamp(fold * 1.6)) }); }
  ctx.restore();
}

// Light from Claude's ribbon falling on a pane: a clay rim on the side that faces it and a warm wash.
// box in the pane's own (translated, rotated, scaled) space: { w, h, r }. src: the light's position in film units.
export function claylit(ctx, { x, y, w, h, r = 46, s = 1, rot = 0 }, src, amount = 1) {
  if (amount <= 0.01) return;
  const keep = F.getLight();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  F.setLight({ x: src[0], y: src[1], color: K.core, power: 1 });
  F.litEdge(ctx, { x: 0, y: 0, w, h, r, width: 2.6, base: 0.0, peak: 0.95 * amount, color: K.core });
  ctx.restore();
  F.setLight(keep);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  F.rr(ctx, -w / 2, -h / 2, w, h, r); ctx.clip();
  const dx = src[0] - x, dy = src[1] - y, c = Math.cos(-rot), sn = Math.sin(-rot); // the light, in the pane's own space
  ctx.globalCompositeOperation = 'screen';
  radial(ctx, (dx * c - dy * sn) / s, (dx * sn + dy * c) / s, 760 / s, K.clay, 0.32 * amount);
  ctx.restore();
}
