// The picture under the type, one per frame: footage, people cut out of it, and the worlds they talk about.
// create({ W, H, root, createCanvas, Image }) -> { frame(f) -> canvas }
import { readFileSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { openGpu } from '../../../engine/gpu.mjs'; import * as Fin from './finish.js'; import { CITY, LAYOUT } from './city.js'; import { PLANET } from './planet.js'; import * as C from './cloud.js'; import { MOMENTS, MANY } from './rooms.js'; import { COMPOSE, DARK } from './compose.js'; import { along as path, ringAt } from './ring.js';
const FPS = 24, dir = join(dirname(fileURLToPath(import.meta.url)), '..'), cl = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, smoother = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); }, nrm = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };
// ---------- footage: which stored picture, and where it sits ----------
const SHOTS = [[0, 77, 'cleo', 961], [77, 190, 'wide', 700], [190, 357, 'jensen', 1150], [357, 447, 'cleo', 985], [447, 532, 'wide', 700], [532, 670, 'jensen', 1150], [670, 768, 'jensen', 1150], [768, 804, 'jensen', 1138], [1123, 1153, 'jensen', 1120]];
const SIZE = { cleo: [1956, 1920], wide: [1458, 1920], jensen: [2346, 1920] }, WALL = { cleo: [0.16, 0.165, 0.175], jensen: [0.25, 0.29, 0.31], wide: [0.2, 0.2, 0.2] };
const OUT = 33.5, BACK = 46.4; // into the glasses, and out of them again
const shotAt = (f) => { const g = f < 804 ? f : Math.max(1123, Math.min(1152, f)), s = SHOTS.find(([a, b]) => g >= a && g < b) || SHOTS[7]; return { f: g, s, shot: s[2], cx: s[3], since: (f - s[0]) / FPS }; };
const LENS = [[785, [1002, 730]], [794, [940, 737]], [803, [945, 745]]], LENS2 = [[1123, [1022, 684]], [1135, [918, 685]]];
function place(t) { // -> x, y (stored point in the middle of the screen), z (stored pixels per screen pixel)
  const f = Math.floor(t * FPS + 1e-3), { s, cx, shot } = shotAt(f), still = (scale, x = cx, dy = 0) => [x, 1920 - (960 + dy) / scale, 1 / scale];
  if (t < 3.2) return still(1.015 + 0.01 * t);
  if (f >= 190 && f < 357) return still(mix(1.0, 0.76, smoother(11.5, 13.3, t)) + 0.004 * (t - 7.9) * (1 - ss(11.5, 13, t)), cx);
  if (f >= 357 && f < 447) return still(0.84 + 0.02 * ss(14.9, 18.3, t) + 0.5 * ss(18.1, 19.0, t) ** 2, 985);
  if (f >= 532 && f < 768) return still(0.76 + 0.02 * ss(22.1, 28, t) + (f >= 670 ? 0.03 : 0) + 0.25 * ss(28.7, 29.8, t) ** 2, cx);
  if (f >= 768 && t < 36) { const L = path(LENS, f), k = smoother(32.45, OUT, t) ** 1.25, s0 = 1.0 + 0.04 * ss(32, 32.8, t), s1 = 13.5, z = 1 / Math.exp(mix(Math.log(s0), Math.log(s1), k)), q = cl((1 / s0 - z) / (1 / s0 - 1 / s1)), a = still(s0); return [mix(a[0], L[0], q), mix(a[1], L[1], q), z]; }
  if (t > 46) { const L = LENS2[0][1], k = 1 - smoother(BACK, 47.15, t), s0 = mix(1.0, 0.8, smoother(47.1, 48.6, t)) + 0.012 * ss(48, 50, t), s1 = 13.5, z = 1 / Math.exp(mix(Math.log(s0), Math.log(s1), k ** 1.1)), q = cl((1 / s0 - z) / (1 / s0 - 1 / s1)), a = still(s0); return [mix(a[0], L[0], q), mix(a[1], L[1], q), z]; }
  return still(1);
}

// ---------- the worlds ----------
const GRADES = { talk: { 40: [1.0, 0.16, 1.06, 0.034], 41: [-0.004, 0.004, 0.008, 0.30], 42: [0.014, 0.006, -0.012, 0.07] }, dark: { 40: [1.04, 0.24, 1.08, 0.046], 41: [-0.002, 0.006, 0.010, 0.30], 42: [0.014, 0.008, -0.010, 0.12] }, city: { 40: [1.06, 0.46, 1.20, 0.044], 41: [-0.010, 0.016, 0.026, 0.36], 42: [0.026, 0.006, -0.026, 0.10] }, planet: { 40: [0.88, 0.34, 1.14, 0.046], 41: [-0.002, 0.008, 0.014, 0.26], 42: [0.016, 0.008, -0.010, 0.13] } };
const heroZ = (t) => (t - 44) * 11.5 - 24;
function cityAt(t) {
  const hz = heroZ(t), follow = [[43.4, [12, 27, hz - 58]], [44.25, [5.2, 3.2, hz - 11]], [45.4, [7.8, 1.8, hz + 0.5]], [46.4, [5.6, 1.45, hz + 9.0]], [46.9, [3.8, 1.9, hz + 11.5]]], fl = [[43.4, [6, 6, hz - 4]], [44.25, [2.4, 1.3, hz + 12]], [45.4, [2.0, 0.95, hz + 2.2]], [46.4, [2.0, 0.9, hz - 1]], [46.8, [2.1, 1.4, hz - 6]]];
  const high = [[37.2, [-30, 640, -260]], [38.8, [-60, 300, -330]], [40.6, [-95, 165, -300]], [42.2, [-34, 92, -205]], [43.4, [12, 27, heroZ(43.4) - 58]]], hl = [[37.2, [-20, 0, -60]], [38.8, [-5, 0, 0]], [40.6, [10, 26, 60]], [42.2, [10, 18, 20]], [43.4, [6, 6, heroZ(43.4) - 4]]];
  if (t > 46.95) { const k = t - 46.95; return { pos: [-120 + 4 * k, 120 + 2 * k, -250 + 7 * k], at: [18, 4, 60], fov: 1.02, focus: 90, ap: 0.42 }; }
  if (t < 43.4) return { pos: path(high, t), at: path(hl, t), fov: 1.22, focus: 300, ap: 0 };
  return { pos: path(follow, t), at: path(fl, t), fov: mix(1.22, 1.0, ss(43.4, 44.4, t)), focus: mix(40, 9.5, ss(43.6, 44.3, t)), ap: mix(0, 0.022, ss(43.6, 44.3, t)) };
}
function cityP(t) {
  const h = 0.25 / FPS, a = cityAt(t - h), b = cityAt(t + h), wave = t > 46.95 ? 3000 : path([[38.95, 0], [39.5, 60], [40.2, 120], [40.8, 330], [41.5, 900], [42.2, 2400], [42.6, 3200]], t);
  const lit = ss(39.6, 41.1, t), az = t > 46.95 ? 0.78 : mix(0.95, 0.088, smoother(40.8, 43.9, t)), sun = nrm([Math.sin(az) * 0.96, 0.27, Math.cos(az) * 0.96]); return { 0: [...sun, mix(0.5, 12, lit)], 1: [...a.pos, a.fov], 2: [...a.at, a.focus], 3: [...b.pos, a.ap], 4: [...b.at, 11.5], 5: [wave, 0, 40, 0.28], 6: [0.8 * ss(43.9, 44.5, t) * (1 - ss(46.2, 46.6, t)), ss(44.6, 45.2, t), ss(43.8, 44.6, t) * (1 - 0.9 * ss(45.3, 46.0, t)), 1], 7: [1, mix(0.0007, 0.0011, lit), heroZ(t), mix(0.035, 1, lit)], 8: [0, 0, 0, 0] };
}
function planetP(t) {
  const day = smoother(34.95, 36.75, t), ang = mix(-0.95, -0.95 + Math.PI * 2, day) + 0.05 * (t - 34), sun = nrm([Math.sin(ang), 0.36, -Math.cos(ang)]), storm = nrm(mix([0.34, 0.06, -0.94], [-0.22, 0.36, -0.91], ss(33.4, 37.0, t) * 0.25 + day * 0.75)), dive = smoother(36.55, 37.75, t), push = ss(33.2, 36.8, t);
  const far = [0, 0.16, -2.62 + 0.22 * push - 1.15 * (1 - ss(32.6, 34.3, t))], near = storm.map((v) => v * 1.06), pos = mix(far, near, dive), look = mix([0.04, -0.30, 0], storm.map((v) => v * 0.9), ss(0, 0.5, dive));
  return { 0: [...sun, 1.9], 1: [...pos, 1.12], 2: [...look, -0.14 + 0.1 * push], 10: [...storm, 1], 11: [0.08 * push, 10.5 + 0.35 * (t - 33) + day * 1.6, 1.5, 1], 12: [0, 0, 0, 1], 13: [0.45, 0.02, -0.9, 0], 14: [-0.35, 0.5, -0.8, 0] };
}
function cloudP(t, K) {
  const vast = smoother(18.2, 19.7, t), beyond = ss(24.75, 25.5, t) * (1 - ss(26.4, 27, t)), ball = smoother(26.55, 27.75, t), dive = smoother(28.75, 29.75, t), born = smoother(12.1, 13.6, t), cleo = t >= 14.875 && t < 22.1;
  const { x, y, r: ringR } = ringAt(t);
  const size = mix(600, 340, vast) * (0.45 + 0.55 * born) * mix(1, 1.45, ss(18.2, 19.6, t)) * mix(1, 0.72, ss(21.6, 22.5, t)) * (1 + 0.22 * beyond) * mix(1, 1.12, ball) * mix(1, 7, dive ** 1.6);
  return { 20: [x, y, size, 0.35 + 0.22 * (t - 12) + 1.1 * vast], 21: [vast, ball, ss(20.8, 21.1, t) * (1 - ss(28.7, 29.1, t)), ringR / size * mix(1, 7, dive ** 1.6)], 22: [0.34 - 0.2 * vast, mix(0.088, 0.23, vast) * born * mix(1, 1.1, beyond) * mix(1, 0.85, ball), 14 + 10 * (1 - born) * 8, t < 18.6 ? 90 : ball > 0.2 ? 90 : 1.5], 23: [ss(20.8, 21.9, t), t, 0, 0], 24: [K * K, -0.62 - 0.05 * (t - 12), 0, 0] };
}
function manyP(t) { const h = 0.25 / FPS, pos = [[29.2, [-1.5, 1.0, -1.1]], [29.8, [-0.6, 1.5, -2.0]], [30.6, [1.0, 2.9, -3.6]], [31.3, [0.7, 8.2, -8.0]], [32.4, [0.2, 15.5, -13.5]]], at = [[29.2, [-2.3, 0.2, 0.7]], [29.8, [-1.0, 0.1, 1.4]], [30.6, [0.2, 0, 2.6]], [31.3, [0.2, 0, 5.5]], [32.4, [0.2, 0, 9]]], a = path(pos, t - h), b = path(pos, t + h), l = path(at, t - h), m = path(at, t + h), d = Math.hypot(...a.map((v, i) => v - l[i])); return { 1: [...a, 1.15], 2: [...l, d], 3: [...b, 0.05 * Math.min(1.6, d / 5)], 4: [...m, 0], 5: [(t - 29.15) * 3.4, 30.86, 0.16, 3.0], 7: [0, 0.011, 0, 0] }; }
const PANELS = [[0, 0, 0], [1.75, 5.2, 0.44], [-1.75, 8.4, -0.44], [1.8, 11.8, 0.42], [-1.8, 15.2, -0.42], [1.75, 18.6, 0.4], [-1.75, 22, -0.4], [1.8, 25, 0.38], [0, 31, 0]];
const SHOWN = [null, { f: 14.2 * 24 }, { at: 400 }, { f: 27.9 * 24 }, { at: 640 }, { f: 34.9 * 24 }, { f: 31.6 * 24 }, { f: 42.3 * 24 }, { at: 190, hold: 1 }];
function momentsP(t) {
  const h = 0.25 / FPS, pos = [[3.2, [0, 0, -2.4]], [4.0, [0, 0.02, -2.46]], [5.1, [1.25, 0.35, -5.4]], [5.9, [0.95, 0.2, -2.8]], [6.6, [0.1, 0.06, 5.5]], [7.25, [0.0, 0.0, 20]], [7.9, [0, 0, 28.6]]], at = [[3.2, [0, 0, 6]], [4.0, [0, 0, 6]], [5.1, [0.12, -0.12, 6]], [5.9, [0.1, -0.06, 10]], [6.6, [0, -0.02, 20]], [7.25, [0, 0, 31]], [7.9, [0, 0, 37]]];
  const a = path(pos, t - h), b = path(pos, t + h), l = path(at, t - h), m = path(at, t + h), open = ss(3.9, 4.8, t) * (1 - ss(7.3, 7.85, t)), p0 = [-1.28 * smoother(4.1, 5.2, t), 0, -0.34 * smoother(4.1, 5.2, t), 1], foc = t < 7.2 ? mix(2.4, 7, ss(4, 5.2, t)) : Math.max(2.4, 31 - a[2]);
  const out = { 1: [...a, 1.2], 2: [...l, foc], 3: [...b, 0.02 * open], 4: [...m, 0], 7: [0, 0.028 * open, 0, 0], 22: [9, 0.5625, 0.9, 1] }; PANELS.forEach(([x, z, r], i) => { out[10 + i] = i === 0 ? p0 : [x, z, r, 1]; }); return out;
}
// what stands behind everything at a moment, and how much of the footage is there
const worldAt = (t) => (t < 3.2 ? null : t < 190 / FPS ? 'moments' : t < 11.0 ? null : t < 29.4 ? 'cloud' : t < 32.35 ? 'many' : t < 32.4 ? null : t < 37.62 ? 'planet' : 'city');
function stage(t) {
  const f = Math.floor(t * FPS + 1e-3), jens = f >= 190 && f < 357, p = { wall: 1, here: 1, gain: 1, front: 1, person: 1, blur: 0, shade: 0.80, lit: 0, tint: [1, 1, 1], lens: 0, lensOpen: 0, lensK: 1, from: [560, 700], grade: 'talk', ember: 0.5 };
  if (t < 3.2) return { ...p, shade: 0.74 };
  if (jens) { const k = ss(11.1, 12.5, t); return { ...p, wall: 1 - k, lit: 0.85 * k, tint: mix([1, 1, 1], [0.80, 0.92, 0.82], k), person: 1 - 0.16 * k, shade: 0.80 + 0.06 * k, grade: k > 0.5 ? 'dark' : 'talk', gk: k }; }
  if (f >= 357 && f < 447) return { ...p, wall: 0, here: 1 - ss(17.95, 18.6, t), lit: 0.85, tint: [0.80, 0.92, 0.84], person: 0.86, shade: 0.86 * (1 - 0.6 * ss(18.2, 19, t)), grade: 'dark', from: [600, 1800] };
  if (f >= 447 && f < 532) return { ...p, here: 0, shade: 0.78, grade: 'dark' };
  if (f >= 532 && f < 768 && t < 29.9) return { ...p, wall: 0, here: ss(22.1, 22.75, t) * (1 - ss(28.9, 29.5, t)), lit: 0.9, tint: [0.78, 0.92, 0.80], person: 0.86, shade: 0.86 * (1 - 0.5 * ss(29, 29.6, t)), grade: 'dark', from: [540, t < 25 ? 1500 : 1800] };
  if (t < 31.9) return { ...p, here: 0, shade: 0.80, grade: 'dark' };
  if (t < 32.4) return { ...p, here: ss(31.9, 32.36, t), shade: 0.8, ember: 1.0, grade: 'talk', gk: 0.4, from: [540, 1750] };
  if (t < 33.55) { const k = smoother(32.45, OUT, t); return { ...p, lens: ss(32.4, 32.7, t) * 0.92 + 0.08 * ss(32.9, 33.2, t), lensOpen: ss(0.62, 0.98, k), lensK: k ** 0.8, shade: 0.8 * (1 - 0.35 * ss(33, 33.5, t)), grade: 'talk', gk: ss(32.9, 33.4, t), to: 'planet' }; }
  if (t < 37.62) return { ...p, here: 0, shade: 0.35 + 0.4 * ss(37.0, 37.4, t), grade: 'planet', gk: 1 };
  if (t < BACK) return { ...p, here: 0, shade: 0.80 - 0.1 * ss(43.6, 44.4, t), grade: 'city', gk: 1 };
  const k = 1 - smoother(BACK, 47.15, t), w = ss(47.0, 48.0, t); return { ...p, wall: t < 47.0 ? 1 : 1 - w, lens: 1 - ss(46.75, 47.0, t), lensOpen: ss(0.62, 0.98, k), lensK: k ** 0.8, grade: 'talk', to: 'city', gk: Math.max(ss(0.5, 0.9, k), w * 0.6), shade: 0.8, lit: 0.7 * w, tint: mix([1, 1, 1], [1.04, 0.95, 0.84], w), person: 1 - 0.1 * w, blur: 0.12 * w, gain: mix(1, 0.72, w), ember: 0.35 };
}

export async function create({ W, H, createCanvas, Image, rays = 1 }) {
  const G = await openGpu(), K = W / 1080, g8 = (x) => Math.ceil(x / 8), N = W * H, lv = [1, 2, 3, 4, 5, 6].map((k) => [Math.ceil(W >> k), Math.ceil(H >> k)]);
  const T = { acc: G.storage(N * 16), guide: G.storage(N * 48), dots: G.storage(N * 24), out: G.storage(N * 4), a: G.target(W, H), b: G.target(W, H), back: G.target(W, H), front: G.target(W, H), none: G.target(8, 8), hdr: G.target(W, H), dn: lv.map(([w, h]) => G.target(w, h)), up: lv.map(([w, h]) => G.target(w, h)), dn2: lv.map(([w, h]) => G.target(w, h)), up2: lv.map(([w, h]) => G.target(w, h)), cells: G.storage(121 * 141 * 16), boxes: G.storage(121 * 141 * 8 * 32) };
  const S = {}, sh = async (n, code) => (S[n] ??= await G.shader(code, 'main', n)), pool = []; let used = 0;
  await Promise.all(Object.entries({ res: Fin.RESOLVE, light: Fin.LIGHT, smooth: Fin.SMOOTH, join: Fin.JOIN, down: Fin.DOWN, up: Fin.UP, grade: Fin.GRADE, compose: COMPOSE, dark: DARK }).map(([n, c]) => sh(n, c)));
  const ub = (p, t, f, spp = 1, pass = 0) => { const u = new Float32Array(256); u.set([W, H, t, f, spp, pass, 0.5 / FPS, K]); for (const [i, v] of Object.entries(p)) u.set(v, 8 + 4 * Number(i)); const b = (pool[used++] ??= G.uniforms()); G.device.queue.writeBuffer(b, 0, u); return b; };
  const run = async (fn) => { const e = G.device.createCommandEncoder(); fn(e); G.device.queue.submit([e.finish()]); };
  // pictures from disk
  const files = new Map(), name = (f) => `${String(f).padStart(5, '0')}`, scratch = new Map();
  const pixels = (file, w, h, draw) => { const key = `${w}x${h}`; let c = scratch.get(key); if (!c) scratch.set(key, (c = createCanvas(w, h))); const x = c.getContext('2d'), im = new Image(); im.src = readFileSync(file); if (!im.width) throw new Error(`cannot read ${file}`); draw ? draw(x, im) : x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  const tex = {}, hold = (k, w, h, key, get) => { const id = `${k}${w}x${h}`, t = (tex[id] ??= { t: G.picture(w, h), key: null }); if (t.key !== key) { G.upload(t.t, get(), w, h); t.key = key; } return t.t; };
  const foot = (f, shot) => { const [w, h] = SIZE[shot]; return hold('pic', w, h, f, () => pixels(join(dir, 'footage', `${name(f)}.jpg`), w, h)); };
  const cutOf = (f) => hold('cut', 1024, 1024, f, () => pixels(join(dir, 'matte', `${name(f)}.png`), 1024, 1024));
  const blank = hold('blank', 8, 8, 0, () => new Uint8ClampedArray(256));
  // the panels of the corridor: live footage, and moments of this film that come later
  let wallPics = null; const PW = 1080, PH = 1920, put = createCanvas(PW, PH), shownAt = [];
  const panels = async (f) => {
    if (!wallPics) { wallPics = G.picture(PW, PH, 9); for (let i = 1; i < 9; i++) if (SHOWN[i].f) { const c = await frame(Math.round(SHOWN[i].f), true), x = put.getContext('2d'); x.drawImage(c, 0, 0, PW, PH); G.upload(wallPics, x.getImageData(0, 0, PW, PH).data, PW, PH, i); } }
    for (let i = 0; i < 9; i++) { const s = SHOWN[i]; if (s?.f) continue; const n = s ? (s.hold ? s.at : s.at + f - 77) : f; if (shownAt[i] === n) continue; shownAt[i] = n; const q = shotAt(n), x = put.getContext('2d'), im = new Image(); im.src = readFileSync(join(dir, 'footage', `${name(n)}.jpg`)); x.drawImage(im, q.cx - 540, 0, PW, PH, 0, 0, PW, PH); G.upload(wallPics, x.getImageData(0, 0, PW, PH).data, PW, PH, i); }
    return wallPics;
  };
  // one path-traced world into T.back, in short steps so the computer stays usable
  async function traced(n, code, p, binds, spp, t, f, before) {
    const world = await sh(n, code), per = Math.max(1, Math.min(spp, Math.round(2 / (K * K)))); let k = 0, done = 0; for (; done < spp; k++) { const now = Math.min(per, spp - done), u = ub(p, t, f, now, k); await run((e) => { if (!k) before?.(e, u); world(e, u, { 1: T.acc, 4: T.guide, ...binds }, g8(W), g8(H)); }); done += now; await G.done(); }
    const u = ub(p, t, f, spp, 0); await run((e) => { S.light(e, u, { 1: T.guide, 2: T.a }, g8(W), g8(H)); [1, 2, 4, 8].forEach((st, i) => S.smooth(e, ub({ 43: [Math.max(1, Math.round(st * K * 1.2)), spp, 1.6 / (1 + i * 0.5), 0] }, t, f), { 1: T.guide, 2: i % 2 ? T.b : T.a, 3: i % 2 ? T.a : T.b }, g8(W), g8(H))); S.join(e, u, { 1: T.acc, 2: T.guide, 3: T.a, 4: T.back }, g8(W), g8(H)); });
  }
  async function world(n, t, f, quick) {
    const q = (x) => Math.max(4, Math.round(x * rays * (quick ? 0.5 : 1)));
    if (n === 'city') { const lay = await sh('layout', LAYOUT); await traced('city', CITY, cityP(t), { 2: T.cells, 3: T.boxes }, q(t > 47.7 ? 6 : 12), t, f, (e, u) => lay(e, u, { 1: T.cells, 2: T.boxes }, 16, 18)); }
    if (n === 'moments') await traced('moments', MOMENTS, momentsP(t), { 2: (await panels(f)).createView({ dimension: '2d-array' }), 3: G.smooth }, q(28), t, f);
    if (n === 'many') await traced('many', MANY, manyP(t), {}, q(28), t, f);
    if (n === 'planet') { const w = await sh('planet', PLANET), p = planetP(t); for (let k = 0; k < 4; k++) { const u = ub(p, t, f, 2, k); await run((e) => w(e, u, { 1: T.acc }, g8(W), g8(H))); await G.done(); } const u = ub(p, t, f, 8, 0); await run((e) => S.res(e, u, { 1: T.acc, 2: T.back }, g8(W), g8(H))); }
    if (n === 'cloud') { const [c, s, l] = [await sh('clear', C.CLEAR), await sh('cloud', C.CLOUD), await sh('settle', C.SETTLE)], p = cloudP(t, 1), many = Math.round(16e6 * K * K / 256), step = 65535; await run((e) => c(e, ub(p, t, f), { 1: T.dots }, Math.ceil(N * 6 / 256)));
      p[24] = [N / (1080 * 1920) * 4e6 / (many * 256) * 4, p[24][1], 0, 0]; for (let k = 0, left = many; left > 0; k++, left -= step) { const u = ub(p, t, 1, 1, k); await run((e) => s(e, u, { 1: T.dots }, Math.min(step, left))); } await run((e) => { const u = ub(p, t, f); l(e, u, { 1: T.dots, 2: T.a, 3: T.front }, g8(W), g8(H)); S.dark(e, u, { 1: T.a, 2: T.back }, g8(W), g8(H)); }); }
  }
  const spread = (e, u, from, dn, up) => { dn.forEach((d, i) => S.down(e, u, { 1: i ? dn[i - 1] : from, 2: d, 3: G.smooth }, g8(lv[i][0]), g8(lv[i][1]))); for (let i = lv.length - 2; i >= 0; i--) S.up(e, u, { 1: i === lv.length - 2 ? dn[i + 1] : up[i + 1], 2: up[i], 3: G.smooth, 4: dn[i] }, g8(lv[i][0]), g8(lv[i][1])); };
  async function frame(f, quick = false) {
    used = 0; const t = (f + 0.001) / FPS, st = stage(t), n = worldAt(t), shot = shotAt(f), has = Boolean(n); if (has) { await world(n, t, f, quick); used = Math.max(used, 0); }
    const alone = st.here <= 0 || n === 'moments', A = place(t - 0.25 / FPS), B = place(t + 0.25 / FPS), same = shotAt(Math.floor((t - 0.25 / FPS) * FPS)).s === shot.s, sf = shot.f === 531 ? 532 : shot.f, src = sf === 531 ? 532 : sf, L = f < 900 ? path(LENS, f) : LENS2[0][1], [pw, ph] = SIZE[shot.shot];
    const g0 = GRADES[st.grade], g1 = GRADES[st.to || 'dark'], gk = st.gk === undefined ? null : st.gk, base = n === 'moments' ? GRADES.talk : gk === null ? g0 : st.grade === 'talk' ? Object.fromEntries([40, 41, 42].map((i) => [i, mix(GRADES.talk[i], g1[i], gk)])) : st.grade === 'dark' && st.gk !== undefined ? Object.fromEntries([40, 41, 42].map((i) => [i, mix(GRADES.talk[i], GRADES.dark[i], gk)])) : g0;
    const pic = alone ? blank : foot(src, shot.shot), cut = alone || st.wall >= 1 ? blank : cutOf(src), C0 = same ? A : place(t);
    const p = { ...base, 44: [...C0, alone ? 0 : st.here], 45: [...B, 0], 46: [st.wall, ...st.from, st.lit], 47: [...st.tint, n === 'moments' ? 0.80 * (1 - 0.35 * ss(4.1, 4.8, t) * (1 - ss(7.3, 7.9, t))) : st.shade], 48: [...L, 110, 80], 49: [0.10, st.lens, mix(225, 80, cl(st.lensK)), st.lensOpen], 50: [st.gain, n === 'cloud' ? st.front : 0, st.person, st.blur], 51: [...WALL[shot.shot], 0.45], 52: [pw, ph, st.ember, 0.16 * (1 - cl(st.lensK))], 53: [t > 40 ? 1 : 0, t > 37 && t < 39 ? ss(37.15, 37.6, t) * (1 - ss(37.66, 38.35, t)) : 0, mix(0.9, 0.35, ss(37.55, 38.3, t)), 0] };
    await run((e) => { const u = ub(p, t, f), back = has ? T.back : T.none; if (has) spread(e, u, T.back, T.dn2, T.up2); S.compose(e, u, { 1: pic, 2: cut, 3: G.smooth, 4: back, 5: n === 'cloud' ? T.front : T.none, 6: has ? T.up2[2] : T.none, 7: T.hdr }, g8(W), g8(H)); spread(e, u, T.hdr, T.dn, T.up); S.grade(e, u, { 1: T.hdr, 2: T.up[0], 3: G.smooth, 4: T.out }, g8(W), g8(H)); });
    const px = await G.read(T.out, N * 4), c = createCanvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H); im.data.set(px); x.putImageData(im, 0, 0); return c;
  }
  return { frame: (f) => frame(f), name: G.name };
}
