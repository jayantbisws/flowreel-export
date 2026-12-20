// The picture under the type, one per frame. Version 3: sunlight is time, one day is one lifetime.
// The footage stays in its own room; only sun and shadow move on the wall behind the speakers. Between the talk: one desk by one window, the planet, the city.
// Every cut happens on the light. create({ W, H, createCanvas, Image, rays }) -> { frame(f) -> canvas }
import { readFileSync, existsSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { openGpu } from '../../../engine/gpu.mjs'; import * as Fin from './finish.js'; import { CITY, LAYOUT } from './city.js'; import { PLANET } from './planet.js'; import { COMPOSE } from './compose.js'; import { DAYLIGHT } from './daylight.js'; import { DESK, things } from './desk.js';
const FPS = 24, dir = join(dirname(fileURLToPath(import.meta.url)), '..'), cl = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, smoother = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); }, nrm = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };
const path = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, A] = keys[i - 1], [b, B] = keys[i], k = smoother(a, b, t); return mix(A, B, k); } return keys[keys.length - 1][1]; };

// ---------- the footage ----------
const SHOTS = [[0, 77, 'cleo', 961], [77, 190, 'wide', 700], [190, 357, 'jensen', 1150], [357, 447, 'cleo', 985], [447, 532, 'wide', 700], [532, 670, 'jensen', 1150], [670, 768, 'jensen', 1150], [768, 804, 'jensen', 1138], [1123, 1153, 'jensen', 1120]];
const SIZE = { cleo: [1956, 1920], wide: [1458, 1920], jensen: [2346, 1920] };
const shotAt = (f) => { const g = f < 804 ? f : Math.max(1123, Math.min(1152, f)), s = SHOTS.find(([a, b]) => g >= a && g < b) || SHOTS[7]; return { f: g === 531 ? 532 : g, s, shot: s[2], cx: s[3] }; };
const PUSH = [230, 470], OUT = 33.5; // where the camera goes into the light on the wall, and when it is all light
function place(t) { // -> stored point in the middle of the screen (x, y), stored pixels per screen pixel
  const { cx, s } = shotAt(Math.floor(t * FPS + 1e-3)), still = (scale) => [cx, 1920 - 960 / scale, 1 / scale];
  if (t < 3.2) return still(1.015 + 0.01 * t);
  if (s[0] === 190) return still(1 + 0.005 * (t - 7.9));
  if (s[0] === 357) return still(1.01 + 0.005 * (t - 14.9));
  if (s[0] === 670) return still(1 + 0.012 * (t - 28));
  if (s[0] === 768) { const z = Math.exp(Math.log(1 / 9) * smoother(32.3, OUT, t) ** 1.35), P = [PUSH[0] + cx - 540, PUSH[1]]; return [P[0] - (PUSH[0] - 540) * z, P[1] - (PUSH[1] - 960) * z, z]; }
  if (s[0] === 1123) return still(1 + 0.012 * (t - 46.75));
  return still(1);
}
// the light on the wall. Positions here are on the screen when the camera does not move; they are turned into stored pixels below
const GOLD = [1.0, 0.66, 0.36], LOW = [1.0, 0.46, 0.20];
const patch = ({ x, y, lean, size, col = GOLD, sun, room = 0.5, leaves = 0.75, sh = [-90, 50], roomCol = [0.92, 0.98, 1.10], soft = 26, rim = 1.1, sway = 0 }) => ({ 30: [x, y, lean, size], 31: [...col, sun], 32: [room, leaves, ...sh], 33: [...roomCol, 0.74], 34: [soft, rim, sway, 0] });
const roomDay = (k) => { const next = k > 0.78, u = next ? 0.10 + 0.4 * (k - 0.78) : k / 0.70, low = next ? 0 : ss(0.45, 0.95, u), night = next ? 0 : ss(0.90, 1.0, u), dawn = next ? ss(0.78, 0.88, k) : 1, uu = Math.min(u, 1);
  return patch({ x: mix(150, 940, uu), y: mix(430, 660, low), lean: mix(0.62, -0.62, uu), size: mix(330, 380, low), col: [1, mix(0.70, 0.40, low), mix(0.42, 0.14, low)], sun: 3.0 * (1 - night) * dawn, room: mix(mix(0.46, 0.26, low), 0.13, Math.max(night, 1 - dawn)), leaves: 0.8, sh: [mix(-80, 90, uu), mix(50, 8, low)], roomCol: [mix(0.9, 0.62, Math.max(low, 1 - dawn)), mix(0.97, 0.86, low), mix(1.1, 1.36, Math.max(low, 1 - dawn))], soft: 12, rim: 1, sway: k * 9 }); };
const grow = (p, g, to = 540) => { p[30] = [mix(p[30][0], to, g), mix(p[30][1], 700, g), p[30][2] * (1 - g), p[30][3] * (1 + 5 * g * g)]; p[31][3] *= 1 + 1.5 * g; return p; }; // the patch comes towards the camera: a cut on the light
function sunlight(t) {
  if (t < 3.21) { const on = ss(2.45, 3.0, t); return patch({ x: 880 - 12 * t, y: 560, lean: 0.34, size: 330, sun: 2.6 * on, room: mix(1, 0.50, on), roomCol: mix([1, 1, 1], [0.92, 0.98, 1.10], on), leaves: 0.75, sh: [-90, 60], sway: t * 0.6 }); }
  if (t < 7.92) return roomDay(path([[3.21, [0]], [5.6, [0.45]], [6.9, [0.72]], [7.2, [0.80]], [7.92, [0.86]]], t)[0]);
  if (t < 12.6) return grow(patch({ x: 240 + 6 * (t - 7.9), y: 520, lean: 0.30, size: 340, sun: 1.9, room: 0.60, leaves: 0.7, sh: [-80, 50], roomCol: [0.94, 0.98, 1.08], soft: 30, rim: 1.0, sway: t * 0.7 }), ss(12.15, 12.55, t) ** 1.5);
  if (t < 18.7) return grow(patch({ x: 930 - 8 * (t - 14.9), y: 420, lean: 0.30, size: 360, sun: 2.8, room: 0.48, sh: [-90, 50], soft: 26, rim: 1.2, sway: t * 0.7 }), ss(18.25, 18.63, t) ** 1.5);
  if (t < 23.1) { const d = 1 - ss(22.55, 23.0, t); return patch({ x: 330 + 30 * (t - 22.1), y: 430 + 40 * (t - 22.1), lean: 0.55, size: 420, col: LOW, sun: 2.6 * d, room: mix(0.20, 0.34, d), roomCol: [0.80, 0.94, 1.20], leaves: 0.8, sh: [-110, 20], soft: 30, rim: 1.3, sway: t * 0.7 }); }
  if (t < 32.0) { const s = t - 28, phase = 0.32 + 0.30 * s + 0.62 * s * s * (1 - s / 12), u = phase - Math.floor(phase), up = Math.sin(Math.PI * u) ** 0.45, fast = ss(28.6, 31.6, t); // the days go by, quicker with every word
    return patch({ x: mix(-260, 1250, u), y: mix(520, 430, up), lean: mix(0.7, -0.7, u), size: 380, col: mix(LOW, GOLD, up), sun: 2.4 * up, room: mix(0.58, 0.42, fast) * mix(0.75, 1, up), leaves: 0.7, sh: [mix(-140, 140, u), 40], roomCol: mix([0.85, 0.95, 1.15], [0.95, 0.98, 1.05], up), soft: 30, rim: 1.1, sway: phase * 9 }); }
  if (t < 34) return patch({ x: PUSH[0], y: PUSH[1], lean: 0.32, size: 300, sun: 2.6 + 1.5 * ss(32.6, OUT, t), room: 0.52, sh: [-80, 50], soft: 24, rim: 1.0, sway: t * 0.7 });
  return grow(patch({ x: 200 + 10 * (t - 46.75), y: 480, lean: 0.2, size: 420, sun: 2.4, room: 0.60, leaves: 0.6, sh: [-90, 60], roomCol: [1.0, 0.98, 1.0], soft: 32, rim: 1.2, sway: t * 0.7 }), ss(47.62, 48.03, t) ** 1.5);
}

// ---------- the desk ----------
const sunDir = (h, az) => [Math.sin(az) * Math.cos(h), Math.sin(h), Math.cos(az) * Math.cos(h)];
const WIDE = [[-0.30, 1.44, -2.75], [0.06, 1.08, 0]], CLOSE = [[-0.42, 1.30, -1.85], [0.08, 1.06, -0.4]];
const DAY = { 40: [1.45, 0.20, 1.12, 0.044], 41: [-0.008, 0.004, 0.014, 0.34], 42: [0.020, 0.006, -0.018, 0.12] };
const lifeDay = (k, fast) => { const a = -0.62 + 1.04 * k, h = 0.10 + 0.62 * Math.sin(Math.PI * Math.min(1, k * 0.96 + 0.02)), low = cl((0.34 - h) / 0.24); return { s: { built: fast ? Math.min(1, 0.05 + k * 2.1) : 0.05 + 0.31 * k, pages: fast ? 0.35 * Math.min(1, 2 * k) : 0.05 + 0.85 * k, green: fast ? 1 : 0, spin: 0.4 * k }, sun: [...sunDir(h, a), 34 - 8 * low], dust: k > 0.65 ? 0.0065 : 0.020 - 0.008 * low, ex: 1.45 - 0.3 * low, con: 0.20 + 0.14 * low, sky: 1.15 - 0.45 * low * (k > 0.5 ? 1 : 0.4) }; };
function deskAt(t) { // -> what stands on the desk, the light, the camera, the grade
  let d, cam, fov = 1.22, focus = 2.25, ap = 0.010, lamp = 0, night = 0, ex = 1;
  if (t < 15) { const u = (t - 12.55) / 2.4; d = lifeDay(0.0, false); d.sun = [...sunDir(0.17 + 0.02 * u, -0.50 + 0.03 * u), 34]; d.dust = 0.018; d.s.built = 0.05 + 0.03 * u; cam = [mix(WIDE[0], [-0.24, 1.40, -2.45], smoother(12.4, 15, t)), WIDE[1]]; }
  else if (t < 22.5) { const k = cl((t - 18.7) / 3.0); d = lifeDay(k, false); cam = [mix([-0.18, 1.36, -2.35], WIDE[0], smoother(18.6, 22.2, t)), WIDE[1]]; ex = 1 - 0.55 * ss(21.9, 22.13, t); }
  else if (t < 26.62) { d = lifeDay(1, false); d.sun = [...sunDir(0.1, 0.9), 0]; d.dust = 0; night = 1; lamp = 5.5 * (1 - ss(25.72, 25.84, t)); const k = smoother(22.9, 25.9, t); cam = [mix(WIDE[0], [-0.12, 1.30, -2.05], k), mix(WIDE[1], [0.10, 1.12, -0.56], k)]; focus = mix(2.25, 1.6, k); ex = ss(23.0, 23.5, t) * mix(1, 0.06, ss(25.75, 26.1, t)) + 0.04 * ss(26.3, 26.62, t); }
  else if (t < 30) { const k = 0.48 * smoother(26.62, 27.85, t) + 0.02 * (t - 26.62); d = lifeDay(k, true); d.s.built = Math.min(1, 0.36 + 0.64 * smoother(26.75, 27.6, t)); d.s.pages = 0.35; cam = [mix([-0.16, 1.32, -2.25], [-0.26, 1.40, -2.6], smoother(26.6, 28, t)), mix([0.10, 1.10, -0.5], WIDE[1], smoother(26.6, 28, t))]; ex = mix(0.25, 1, ss(26.62, 26.95, t)); }
  else { const u = t - 48.04; d = lifeDay(0.03, true); d.s = { built: 1, pages: 0.35, green: 1, spin: 0.9 + 0.12 * u }; d.sun = [...sunDir(0.20, -0.36), 34]; d.dust = 0.012; d.ex = 1.45; cam = [mix(CLOSE[0], [-0.36, 1.28, -1.62], smoother(48, 50, t)), CLOSE[1]]; fov = 1.3; focus = 1.38; ap = 0.012; }
  return { d, cam, fov, focus, ap, lamp, night, grade: night ? { 40: [1.5 * ex, 0.22, 1.10, 0.05], 41: [-0.006, 0.004, 0.016, 0.38], 42: [0.016, 0.006, -0.014, 0.12] } : { ...DAY, 40: [d.ex * ex, d.con, 1.12, 0.044] } };
}

// ---------- the city, and the ball ----------
const SPEED = 11.5, BRAKE = 44.55, STOPPED = 45.45, hz0 = (t) => (t - 44) * SPEED - 24;
const heroZ = (t) => { if (t < BRAKE) return hz0(t); const T = STOPPED - BRAKE, u = Math.min(t - BRAKE, T); return hz0(BRAKE) + SPEED * (u - u * u / (2 * T)); }, heroV = (t) => (t < BRAKE ? SPEED : SPEED * Math.max(0, 1 - (t - BRAKE) / (STOPPED - BRAKE)));
const HS = heroZ(99), BALL = (t) => { const x = 9.6 - 6.0 * Math.max(0, t - 45.35); return { x, z: HS + 5.9, roll: (9.6 - x) / 0.17 }; };
function cityAt(t) {
  if (t < 43.4) { const high = [[37.2, [-30, 640, -260]], [38.8, [-60, 300, -330]], [40.6, [-95, 165, -300]], [42.2, [-34, 92, -205]], [43.4, [12, 27, heroZ(43.4) - 58]]], hl = [[37.2, [-20, 0, -60]], [38.8, [-5, 0, 0]], [40.6, [10, 26, 60]], [42.2, [10, 18, 20]], [43.4, [6, 6, heroZ(43.4) - 4]]]; return { pos: path(high, t), at: path(hl, t), fov: 1.22, focus: 300, ap: 0 }; }
  const hz = heroZ(t), pos = [[43.4, [12, 27, hz - 58]], [44.25, [5.2, 3.2, hz - 11]], [44.9, [6.4, 2.6, HS - 5.5]], [45.6, [5.6, 1.0, HS + 4.8]], [46.1, [3.7, 0.5, HS + 7.9]], [46.8, [3.3, 0.42, HS + 8.6]]], at = [[43.4, [6, 6, hz - 4]], [44.25, [2.4, 1.3, hz + 12]], [44.9, [2.2, 1.0, HS + 6]], [45.6, [2.3, 0.8, HS + 1.5]], [46.1, [2.35, 0.64, HS]], [46.8, [2.3, 0.62, HS - 0.4]]];
  const p = path(pos, t), a = path(at, t); return { pos: p, at: a, fov: mix(mix(1.22, 1.0, ss(43.4, 44.4, t)), 1.5, ss(45.2, 46.0, t)), focus: Math.hypot(...p.map((v, i) => v - [2.1, 0.7, hz][i])), ap: mix(0, 0.022, ss(43.6, 44.3, t)) * mix(1, 0.5, ss(45.4, 46, t)) };
}
function cityP(t) {
  const h = 0.25 / FPS, a = cityAt(t - h), b = cityAt(t + h), wave = path([[38.95, [0]], [39.5, [60]], [40.2, [120]], [40.8, [330]], [41.5, [900]], [42.2, [2400]], [42.6, [3200]]], t)[0], lit = ss(39.6, 41.1, t);
  const az = t < 44.9 ? mix(0.95, 0.088, smoother(40.8, 43.9, t)) : mix(0.088, -2.52, smoother(44.9, 45.7, t)), sun = nrm([Math.sin(az) * 0.96, mix(0.27, 0.22, ss(44.9, 45.7, t)), Math.cos(az) * 0.96]), ball = BALL(t), hz = heroZ(t);
  const reach = t < BRAKE ? ss(43.8, 44.6, t) : Math.max(0.02, (HS - hz) / 62);
  return { 0: [...sun, mix(0.5, 12, lit) + (t > 45 ? 1 : 0)], 1: [...a.pos, a.fov], 2: [...a.at, a.focus], 3: [...b.pos, a.ap], 4: [...b.at, heroV(t)], 5: [wave, 0, 40, 0.28], 6: [0.30 * ss(43.9, 44.5, t) * (1 - ss(46.2, 46.6, t)), 0, reach, 1], 7: [1, mix(0.0007, 0.0012, lit), hz, mix(0.035, 1, lit)], 8: [0, t > 45.6 ? 0.06 * ss(45.6, 46.1, t) : 0, 0, 0], 9: t > 44.6 ? [ball.x, 0.17, ball.z, 0.17] : [0, 0, 0, 0], 10: [ball.roll, 0, 0, 0] };
}
function planetP(t) {
  const day = smoother(34.95, 36.75, t), ang = mix(-0.95, -0.95 + Math.PI * 2, day) + 0.05 * (t - 34), sun = nrm([Math.sin(ang), 0.36, -Math.cos(ang)]), storm = nrm(mix([0.34, 0.06, -0.94], [-0.22, 0.36, -0.91], ss(33.4, 37.0, t) * 0.25 + day * 0.75)), dive = smoother(36.55, 37.75, t), push = ss(33.2, 36.8, t);
  const far = [0, 0.16, -2.62 + 0.22 * push - 1.15 * (1 - ss(33.3, 34.6, t))], near = storm.map((v) => v * 1.06), pos = mix(far, near, dive), look = mix([0.04, -0.30, 0], storm.map((v) => v * 0.9), ss(0, 0.5, dive));
  return { 0: [...sun, 1.9], 1: [...pos, 1.12], 2: [...look, -0.14 + 0.1 * push], 10: [...storm, 1], 11: [0.08 * push, 10.5 + 0.35 * (t - 33) + day * 1.6, 1.5, 1], 12: [0, 0, 0, 1], 13: [0.45, 0.02, -0.9, 0], 14: [-0.35, 0.5, -0.8, 0] };
}

// ---------- what is on screen when ----------
const worldAt = (t) => (t < 12.55 ? 'room' : t < 14.875 ? 'desk' : t < 18.63 ? 'room' : t < 22.13 ? 'desk' : t < 23.0 ? 'room' : t < 28.0 ? 'desk' : t < OUT ? 'room' : t < 37.62 ? 'planet' : t < 46.75 ? 'city' : t < 48.04 ? 'room' : 'desk');
const ROOM = { 40: [1.0, 0.20, 1.08, 0.040], 41: [-0.004, 0.002, 0.008, 0.34], 42: [0.014, 0.005, -0.012, 0.10] }, CITYG = { 40: [1.1, 0.36, 1.14, 0.044], 41: [-0.008, 0.010, 0.018, 0.36], 42: [0.022, 0.006, -0.020, 0.12] }, PLANETG = { 40: [0.88, 0.34, 1.14, 0.046], 41: [-0.002, 0.008, 0.014, 0.26], 42: [0.016, 0.008, -0.010, 0.13] };
const CUTS = [[12.55, 1], [14.875, 0.5], [18.63, 1], [28.0, 0.7], [OUT, 1.8], [46.75, 0.9], [48.04, 1]]; // the light swells, the picture changes inside it
const flash = (t) => Math.max(0, ...CUTS.map(([c, a]) => a * (t < c ? ss(c - 0.24, c, t) : 1 - ss(c, c + 0.42, t)) ** 2));

export async function create({ W, H, createCanvas, Image, rays = 1 }) {
  const G = await openGpu(), K = W / 1080, g8 = (x) => Math.ceil(x / 8), N = W * H, lv = [1, 2, 3, 4, 5, 6].map((k) => [Math.ceil(W >> k), Math.ceil(H >> k)]);
  const T = { acc: G.storage(N * 16), guide: G.storage(N * 48), out: G.storage(N * 4), a: G.target(W, H), b: G.target(W, H), back: G.target(W, H), none: G.target(8, 8), hdr: G.target(W, H), dn: lv.map(([w, h]) => G.target(w, h)), up: lv.map(([w, h]) => G.target(w, h)), dn2: lv.map(([w, h]) => G.target(w, h)), up2: lv.map(([w, h]) => G.target(w, h)), cells: G.storage(121 * 141 * 16), boxes: G.storage(121 * 141 * 8 * 32), th: G.storage(400 * 64) };
  const S = {}, sh = async (n, code) => (S[n] ??= await G.shader(code, 'main', n)), pool = []; let used = 0;
  await Promise.all(Object.entries({ res: Fin.RESOLVE, light: Fin.LIGHT, smooth: Fin.SMOOTH, join: Fin.JOIN, down: Fin.DOWN, up: Fin.UP, grade: Fin.GRADE, compose: COMPOSE, day: DAYLIGHT }).map(([n, c]) => sh(n, c)));
  const ub = (p, t, f, spp = 1, pass = 0) => { const u = new Float32Array(256); u.set([W, H, t, f, spp, pass, 0.5 / FPS, K]); for (const [i, v] of Object.entries(p)) u.set(v, 8 + 4 * Number(i)); const b = (pool[used++] ??= G.uniforms()); G.device.queue.writeBuffer(b, 0, u); return b; };
  const run = async (fn) => { const e = G.device.createCommandEncoder(); fn(e); G.device.queue.submit([e.finish()]); };
  const name = (f) => `${String(f).padStart(5, '0')}`, scratch = new Map(), tex = {};
  const pixels = (file, w, h) => { const key = `${w}x${h}`; let c = scratch.get(key); if (!c) scratch.set(key, (c = createCanvas(w, h))); const x = c.getContext('2d'), im = new Image(); im.src = readFileSync(file); if (!im.width) throw new Error(`cannot read ${file}`); x.drawImage(im, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  const hold = (k, w, h, key, get) => { const id = `${k}${w}x${h}`, t = (tex[id] ??= { t: G.picture(w, h), key: null }); if (t.key !== key) { G.upload(t.t, get(), w, h); t.key = key; } return t.t; };
  const blank = hold('blank', 8, 8, 0, () => new Uint8ClampedArray(256));
  const foot = (f, shot) => { const [w, h] = SIZE[shot]; return hold('pic', w, h, f, () => pixels(join(dir, 'footage', `${name(f)}.jpg`), w, h)); };
  const cutOf = (f) => { const file = join(dir, 'matte', `${name(f)}.png`); return existsSync(file) ? hold('cut', 1024, 1024, f, () => pixels(file, 1024, 1024)) : blank; };
  // a path-traced world into T.back, in short steps so the computer stays usable, then its light smoothed along surfaces
  async function traced(n, code, p, binds, spp, t, f, before) {
    const world = await sh(n, code), per = Math.max(1, Math.min(spp, Math.round(2 / (K * K)))); for (let k = 0, done = 0; done < spp; k++) { const now = Math.min(per, spp - done), u = ub(p, t, f, now, k); await run((e) => { if (!k) before?.(e, u); world(e, u, { 1: T.acc, 4: T.guide, ...binds }, g8(W), g8(H)); }); done += now; await G.done(); }
    const u = ub(p, t, f, spp, 0); await run((e) => { S.light(e, u, { 1: T.guide, 2: T.a }, g8(W), g8(H)); [1, 2, 4, 8].forEach((st, i) => S.smooth(e, ub({ 43: [Math.max(1, Math.round(st * K * 1.2)), spp, 1.4 / (1 + i * 0.5), 0] }, t, f), { 1: T.guide, 2: i % 2 ? T.b : T.a, 3: i % 2 ? T.a : T.b }, g8(W), g8(H))); S.join(e, u, { 1: T.acc, 2: T.guide, 3: T.a, 4: T.back }, g8(W), g8(H)); });
  }
  async function world(n, t, f, quick) {
    const q = (x) => Math.max(4, Math.round(x * rays * (quick ? 0.5 : 1)));
    if (n === 'city') { const lay = await sh('layout', LAYOUT); await traced('city', CITY, cityP(t), { 2: T.cells, 3: T.boxes }, q(12), t, f, (e, u) => lay(e, u, { 1: T.cells, 2: T.boxes }, 16, 18)); return CITYG; }
    if (n === 'planet') { const w = await sh('planet', PLANET), p = planetP(t); for (let k = 0; k < 4; k++) { const u = ub(p, t, f, 2, k); await run((e) => w(e, u, { 1: T.acc }, g8(W), g8(H))); await G.done(); } const u = ub(p, t, f, 8, 0); await run((e) => S.res(e, u, { 1: T.acc, 2: T.back }, g8(W), g8(H))); return PLANETG; }
    // the desk
    const h = 0.25 / FPS, A = deskAt(t - h), B = deskAt(t + h), D = deskAt(t), o = things(D.d.s); G.device.queue.writeBuffer(T.th, 0, o.data);
    const p = { 0: D.d.sun, 1: [...A.cam[0], D.fov], 2: [...A.cam[1], D.focus], 3: [...B.cam[0], D.ap], 4: [...B.cam[1], D.d.dust], 5: [D.lamp, o.things, o.atoms, o.sticks], 6: o.centre, 7: [D.night, 0, D.night ? 1.6 : D.d.sky, Math.floor(t * 2)], 8: [0, 0.10, 0, 0], 9: o.bulb };
    await traced('desk', DESK, p, { 2: T.th }, q(D.night ? 40 : 32), t, f); return D.grade;
  }
  const spread = (e, u, from, dn, up) => { dn.forEach((d, i) => S.down(e, u, { 1: i ? dn[i - 1] : from, 2: d, 3: G.smooth }, g8(lv[i][0]), g8(lv[i][1]))); for (let i = lv.length - 2; i >= 0; i--) S.up(e, u, { 1: i === lv.length - 2 ? dn[i + 1] : up[i + 1], 2: up[i], 3: G.smooth, 4: dn[i] }, g8(lv[i][0]), g8(lv[i][1])); };
  async function frame(f, quick = false) {
    used = 0; const t = (f + 0.001) / FPS, n = worldAt(t); let grade = ROOM;
    if (n === 'room') { // the footage, with the sun on its wall. Several moments of the shutter when the light or the camera moves fast
      const shot = shotAt(f), [pw, ph] = SIZE[shot.shot], pic = foot(shot.f, shot.shot), cut = cutOf(shot.f), fast = (t > 28.4 && t < 32) || (t > 32.3 && t < OUT) || flash(t) > 0.05 ? 4 : 1;
      await run((e) => { for (let i = 0; i < fast; i++) { const ti = t + ((i + 0.5) / fast - 0.5) * 0.5 / FPS, at = place(ti), L = sunlight(ti), dx = shot.cx - 540; L[30] = [L[30][0] + dx, L[30][1], L[30][2], L[30][3]]; L[34] = [L[34][0], L[34][1], L[34][2], 0];
        const u = ub({ ...L, 44: [...at, 1], 52: [pw, ph, 0, 0], 35: [i > 0 ? 1 : 0, i, 0, 0] }, t, f); S.day(e, u, { 1: pic, 2: cut, 3: G.smooth, 7: i === fast - 1 ? T.hdr : i % 2 ? T.b : T.a, 8: i === 0 ? T.none : (i - 1) % 2 ? T.b : T.a }, g8(W), g8(H)); } });
    } else {
      grade = await world(n, t, f, quick); const mist = t > 37 && t < 39 ? ss(37.15, 37.6, t) * (1 - ss(37.66, 38.35, t)) : 0;
      const p = { 44: [540, 960, 1, 0], 45: [540, 960, 1, 0], 46: [1, 540, 960, 0], 47: [1, 1, 1, 0.78], 48: [0, 0, 1, 1], 49: [0, 0, 1, 0], 50: [1, 0, 1, 0], 51: [0, 0, 0, 0], 52: [1080, 1920, 0, 0], 53: [0, mist, mix(0.9, 0.35, ss(37.55, 38.3, t)), 0] };
      await run((e) => { const u = ub(p, t, f); spread(e, u, T.back, T.dn2, T.up2); S.compose(e, u, { 1: blank, 2: blank, 3: G.smooth, 4: T.back, 5: T.none, 6: T.up2[2], 7: T.hdr }, g8(W), g8(H)); });
    }
    const fl = flash(t), g = { ...grade, 40: [grade[40][0] * (1 + 7 * fl), grade[40][1], grade[40][2], grade[40][3]], 42: [grade[42][0], grade[42][1], grade[42][2], grade[42][3] + 0.25 * fl] };
    await run((e) => { const u = ub(g, t, f); spread(e, u, T.hdr, T.dn, T.up); S.grade(e, u, { 1: T.hdr, 2: T.up[0], 3: G.smooth, 4: T.out }, g8(W), g8(H)); });
    const px = await G.read(T.out, N * 4), c = createCanvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H); im.data.set(px); x.putImageData(im, 0, 0); return c;
  }
  return { frame: (f) => frame(f), name: G.name };
}
