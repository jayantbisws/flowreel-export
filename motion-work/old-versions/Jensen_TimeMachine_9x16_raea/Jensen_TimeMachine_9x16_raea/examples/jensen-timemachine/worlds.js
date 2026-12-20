// The three things we draw ourselves: a molecule in a lens, a storm that is forecast, and a simulated city with one car.
import * as F from '../../engine/index.js';
const { clamp, lerp, smooth, hash, noise, tween, ease, rgba, mixColor } = F, TAU = Math.PI * 2, W = 1080, H = 1920;
export const AMBER = '#ffb04a', HOT = '#fff0d2', ICE = '#a9c9ee';
const grad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [p, s] of stops) g.addColorStop(p, s); return g; };

// ================= molecule: a ring of six with its six outer atoms, turning in space =================
const ATOMS = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ATOMS.push({ p: [Math.cos(a), Math.sin(a), 0], r: 0.25, big: 1 }, { p: [Math.cos(a) * 1.78, Math.sin(a) * 1.78, i % 2 ? 0.14 : -0.14], r: 0.15, big: 0 }); }
const BONDS = []; for (let i = 0; i < 6; i++) BONDS.push([i * 2, ((i + 1) % 6) * 2, i % 2], [i * 2, i * 2 + 1, 0]);
const turn = ([x, y, z], a, b) => { const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = z * Math.cos(a) - x * Math.sin(a); return [x1, y * Math.cos(b) - z1 * Math.sin(b), y * Math.sin(b) + z1 * Math.cos(b)]; };
const pose = (t) => [0.75 * Math.sin(t * 1.15 - 0.6), 0.62 + 0.28 * Math.sin(t * 0.9)];
export function molecule(c, t, x, y, s, build = 1) {
  const [a, b] = pose(t), P = ATOMS.map((q) => { const [X, Y, Z] = turn(q.p, a, b), k = 4.6 / (4.6 - Z); return { x: x + X * s * k, y: y + Y * s * k, z: Z, r: q.r * s * k, big: q.big }; });
  const items = [...BONDS.map(([i, j, d], n) => ({ z: (P[i].z + P[j].z) / 2 - 0.2, n, i, j, d })), ...P.map((p, n) => ({ ...p, n, atom: 1 }))].sort((m, n) => m.z - n.z);
  c.save(); c.lineCap = 'round';
  for (const it of items) {
    if (it.atom) { const g = smooth(clamp(build * 2.2 - it.n * 0.09)); if (g < 0.01) continue; const r = it.r * g, q = c.createRadialGradient(it.x - r * 0.35, it.y - r * 0.4, r * 0.05, it.x, it.y, r), d = 0.62 + 0.38 * clamp((it.z + 1.8) / 3.6);
      q.addColorStop(0, '#ffffff'); q.addColorStop(0.35, rgba(mixColor('#0c1830', it.big ? '#86b3ec' : '#e9f2ff', d))); q.addColorStop(1, rgba(mixColor('#060d1c', it.big ? '#27508c' : '#7d9cc6', d))); c.fillStyle = q; c.beginPath(); c.arc(it.x, it.y, r, 0, TAU); c.fill();
    } else { const g = smooth(clamp(build * 2.2 - 0.25 - it.n * 0.07)); if (g < 0.01) continue; const A = P[it.i], B = P[it.j], bx = lerp(A.x, B.x, g), by = lerp(A.y, B.y, g), L = Math.hypot(bx - A.x, by - A.y) || 1, nx = -(by - A.y) / L * s * 0.07, ny = (bx - A.x) / L * s * 0.07;
      c.strokeStyle = rgba('#dbe8fb', 0.45 + 0.4 * clamp((it.z + 1.8) / 3.6)); c.lineWidth = s * (it.d ? 0.05 : 0.085);
      for (const k of it.d ? [-1, 1] : [0]) { c.beginPath(); c.moveTo(A.x + nx * k, A.y + ny * k); c.lineTo(bx + nx * k, by + ny * k); c.stroke(); } }
  }
  c.restore();
}
export const electron = (t, x, y, s) => { const a = t * 3.4, [X, Y, Z] = turn([Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.5 * Math.sin(a * 2)], ...pose(t)), k = 4.6 / (4.6 - Z); return [x + X * s * k, y + Y * s * k, Z]; };

// ================= the storm. day: 0 = now, 3 = three days on =================
export const eye = (day) => { const u = day / 3; return [lerp(860, 330, u) + 70 * Math.sin(u * 3.1), lerp(1010, 520, u) - 60 * Math.sin(u * Math.PI)]; };
const COAST = (seed, n = 90) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return 1 + 0.2 * noise(Math.cos(a) * 1.3 + seed, 3) + 0.16 * noise(Math.sin(a) * 2.2 + seed * 2, 5) + 0.09 * noise(a * 3.1 * Math.sin(a) + seed, 7) + 0.04 * noise(a * 12, seed); });
const LAND = [[-60, 420, 470, 700, 1], [1150, 1560, 460, 420, 4], [560, 60, 260, 190, 9], [470, 1180, 74, 120, 6], [395, 1400, 46, 70, 8]].map(([x, y, rx, ry, s]) => ({ x, y, rx, ry, k: COAST(s) }));
const SEEDS = Array.from({ length: 1500 }, (_, i) => ({ r: 26 + 640 * hash(i * 3 + 1) ** 0.72, a: hash(i * 3 + 2) * TAU, w: hash(i * 3 + 3) }));
const FLOW = Array.from({ length: 260 }, (_, i) => ({ y: -80 + 2080 * hash(i + 901), s: hash(i + 1401), v: 0.7 + 0.8 * hash(i + 1901) }));
function coast(c, l, grow = 0) { c.beginPath(); l.k.forEach((k, i) => { const a = i / l.k.length * TAU, x = l.x + Math.cos(a) * (l.rx * k + grow), y = l.y + Math.sin(a) * (l.ry * k + grow); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); }
export function storm(c, t, day, show = 1) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#0a1a33'], [0.5, '#0d2748'], [1, '#07121f']]); c.fillRect(-900, -900, W + 1800, H + 1800);
  c.strokeStyle = rgba(ICE, 0.07); c.lineWidth = 1.5; c.beginPath(); for (let x = -900; x <= 2000; x += 180) { c.moveTo(x, -900); c.lineTo(x, 2800); } for (let y = -900; y <= 2800; y += 180) { c.moveTo(-900, y); c.lineTo(2000, y); } c.stroke();
  for (const l of LAND) { for (const [g, a] of [[46, 0.05], [22, 0.07]]) { coast(c, l, g); c.fillStyle = rgba('#5fa0d8', a); c.fill(); } coast(c, l); c.fillStyle = '#1b3350'; c.fill(); c.strokeStyle = rgba(ICE, 0.5); c.lineWidth = 2; c.stroke(); }
  const [ex, ey] = eye(day); c.lineCap = 'round';
  for (const f of FLOW) { // the wider wind, bending around the storm
    const x0 = ((f.s * 1500 + t * 130 * f.v) % 1500) - 200; c.strokeStyle = rgba(ICE, 0.16 * show * f.v); c.lineWidth = 2; c.beginPath();
    for (let k = 0; k < 7; k++) { const x = x0 + k * 17, y = f.y + 34 * Math.sin(x * 0.005 + f.y * 0.004), dx = x - ex, dy = y - ey, d = Math.hypot(dx, dy) + 1, push = 15000 / (d + 80); const X = x + dx / d * push * 0.5, Y = y + dy / d * push; k ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
  }
  for (let k = 0; k < 6; k++) { const r = 120 + k * 92; c.strokeStyle = rgba('#ffffff', (0.2 - k * 0.026) * show); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, q = r * (1 + 0.07 * noise(Math.cos(a) * 1.6 + k, 2) + 0.07 * noise(Math.sin(a) * 1.6 + t * 0.2, k)); i ? c.lineTo(ex + Math.cos(a) * q * 1.08, ey + Math.sin(a) * q * 0.94) : c.moveTo(ex + q * 1.08, ey); } c.stroke(); }
  const g = c.createRadialGradient(ex, ey, 10, ex, ey, 520); g.addColorStop(0, rgba('#dbeaff', 0.3 * show)); g.addColorStop(0.4, rgba('#8ab4ea', 0.14 * show)); g.addColorStop(1, rgba('#8ab4ea', 0)); c.fillStyle = g; c.fillRect(ex - 520, ey - 520, 1040, 1040);
  for (const s of SEEDS) { // the storm itself: wind that follows two arms inward
    const spin = -t * 92 / (s.r ** 0.82) - day * 1.5, a0 = s.a + spin, arm = 0.5 + 0.5 * Math.cos(2 * (a0 + Math.log(s.r) * 2.3 + t * 0.9)), al = (0.1 + 0.75 * arm ** 2.4) * (1 - smooth(clamp((s.r - 330) / 340))) * smooth(clamp((s.r - 20) / 40)) * show; if (al < 0.02) continue;
    c.strokeStyle = rgba(mixColor('#9cc4f2', '#ffffff', s.w), al); c.lineWidth = 1.6 + 2.6 * arm * s.w; c.beginPath();
    for (let k = 0; k < 5; k++) { const d = k / 4 * (0.16 + 34 / (s.r + 60)), r = s.r * (1 + d * 0.22); const X = ex + Math.cos(a0 + d) * r * 1.08, Y = ey + Math.sin(a0 + d) * r * 0.94; k ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
  }
  c.fillStyle = rgba('#081526', 0.85 * show); c.beginPath(); c.arc(ex, ey, 20, 0, TAU); c.fill();
}
// the forecast: a dashed path with the places the storm will be, widening as we look further ahead
export function forecast(c, day, p) {
  if (p <= 0.01) return; const N = 60, end = Math.min(N, Math.round(N * p)); c.save(); c.beginPath(); for (let i = 0; i <= end; i++) { const [x, y] = eye(i / N * 3), w = 16 + i * 2.1; i ? c.lineTo(x + w * 0.72, y + w * 0.6) : c.moveTo(x, y); } for (let i = end; i >= 0; i--) { const [x, y] = eye(i / N * 3), w = 16 + i * 2.1; c.lineTo(x - w * 0.72, y - w * 0.6); } c.closePath(); c.fillStyle = rgba(AMBER, 0.13); c.fill();
  c.strokeStyle = rgba(AMBER, 0.95); c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([4, 17]); c.beginPath(); for (let i = 0; i <= end; i++) { const [x, y] = eye(i / N * 3); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
  for (let d = 0; d <= 3; d++) { const k = smooth(clamp((p - d / 3) * 12)); if (k < 0.01) continue; const [x, y] = eye(d), on = clamp(1 - Math.abs(day - d) * 2); c.fillStyle = '#0a1a33'; c.strokeStyle = rgba(AMBER, 1); c.lineWidth = 4; c.beginPath(); c.arc(x, y, (11 + 7 * on) * k, 0, TAU); c.fill(); c.stroke(); } c.restore();
}

// ================= the city =================
const PITCH = 150, N = 7, LOTS = [];
for (let i = -N; i < N; i++) for (let j = -N; j < N + 9; j++) for (let k = 0; k < 2; k++) for (let m = 0; m < 2; m++) { const q = i * 91 + j * 17 + k * 5 + m * 3, x = (i + 0.5) * PITCH + (k - 0.5) * 47, z = (j + 0.5) * PITCH + (m - 0.5) * 47, d = Math.hypot(x, z - 60) / PITCH, h = (38 + 190 * hash(q) ** 2.1) * (1 + 1.15 * Math.exp(-d * d / 9)); LOTS.push({ x, z, w: 17 + 5 * hash(q + 7), d: 17 + 5 * hash(q + 8), h: hash(q + 31) < 0.08 ? 4 : h, q, dist: d }); }
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// the car: straight up the middle road, then it keeps going
export const carAt = (t) => { const s = Math.max(0, t - 40.6); return [13, 0, -560 + 26 * s + 15 * s * s]; };
const CAR = carAt, look = F.track([
  { t: 37.6, v: { px: 260, py: 1500, pz: -900, lx: 0, ly: 0, lz: 60 } }, { t: 41.4, v: { px: -560, py: 560, pz: -900, lx: 0, ly: 40, lz: 0 }, ease: ease.inOutSoft }, { t: 43.0, v: { px: -120, py: 430, pz: -900, lx: 0, ly: 30, lz: -200 }, ease: ease.inOutSoft }]);
export function camera(t) {
  const a = look(t), [cx, , cz] = CAR(t), k = tween(t, 42.5, 44.1, ease.inOutSoft), b = { px: cx - 13 - 9 * Math.sin((t - 44) * 0.8), py: 62 - 8 * Math.sin((t - 44) * 0.5), pz: cz - 150, lx: cx - 4, ly: 20, lz: cz + 60 }, v = {}; for (const n in a) v[n] = lerp(a[n], b[n], k);
  const pos = [v.px, v.py, v.pz], f = norm(sub([v.lx, v.ly, v.lz], pos)), r = norm(cross([0, 1, 0], f)), u = cross(f, r); return { pos, f, r, u, fov: lerp(1500, 1180, k), cy: lerp(820, 880, k) };
}
export const project = (C, p) => { const d = sub(p, C.pos), z = dot(d, C.f); return z < 12 ? null : [W / 2 + dot(d, C.r) / z * C.fov, C.cy - dot(d, C.u) / z * C.fov, z, C.fov / z]; };
export const groundAt = (t) => { const p = project(camera(t), [0, 0, 60]); return p ? [p[0], p[1]] : [540, 900]; };
export const carScreen = (t) => { const p = project(camera(t), [...CAR(t).slice(0, 1), 9, CAR(t)[2]]); return p ? [p[0], p[1]] : [540, 900]; };
function box(c, C, { x, z, w, d, y0 = 0, y1, top, side, side2, line, fog, glow = 0, rows = 0, q = 0 }) {
  const V = [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]], B = V.map(([a, b]) => project(C, [a, y0, b])), T = V.map(([a, b]) => project(C, [a, y1, b])); if (B.some((p) => !p) || T.some((p) => !p)) return;
  if (T.every((p) => p[0] < -60) || T.every((p) => p[0] > W + 60) || T.every((p) => p[1] > H + 60)) return;
  const NR = [[0, -1], [1, 0], [0, 1], [-1, 0]], poly = (P, f) => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = f; c.fill(); if (line) { c.strokeStyle = line; c.stroke(); } };
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = NR[i], mx = x + n[0] * w, mz = z + n[1] * d; if ((C.pos[0] - mx) * n[0] + (C.pos[2] - mz) * n[1] <= 0) continue;
    const col = i % 2 ? side2 : side; poly([B[i], B[j], T[j], T[i]], Math.abs(T[i][1] - B[i][1]) > 30 ? grad(c, 0, T[i][1], 0, B[i][1], [[0, rgba(col)], [1, rgba(mixColor(col, '#060b14', 0.55))]]) : rgba(col));
    for (let k = 1; k <= rows; k++) { const u = k / (rows + 1), l = hash(q * 3 + k * 7 + i); if (l < 0.35) continue; const a0 = 0.12 + 0.3 * hash(q + k + i), a1 = a0 + 0.15 + 0.45 * hash(q + k * 2 + i), P0 = [lerp(B[i][0], T[i][0], u), lerp(B[i][1], T[i][1], u)], P1 = [lerp(B[j][0], T[j][0], u), lerp(B[j][1], T[j][1], u)]; c.strokeStyle = rgba(hash(q + k * 13 + i) < 0.16 ? '#ffd9a0' : '#cfe2ff', glow * l); c.beginPath(); c.moveTo(lerp(P0[0], P1[0], a0), lerp(P0[1], P1[1], a0)); c.lineTo(lerp(P0[0], P1[0], Math.min(0.92, a1)), lerp(P0[1], P1[1], Math.min(0.92, a1))); c.stroke(); } }
  if (C.pos[1] > y1) poly(T, rgba(top));
}
const seg = (c, C, a, b, n = 1) => { let open = false; for (let i = 0; i <= n; i++) { const p = project(C, [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n)]); if (!p) { open = false; continue; } open ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); open = true; } };
const SKY = '#0a1322', quad = (c, C, P, f) => { const q = P.map((p) => project(C, p)); if (q.some((p) => !p)) return; c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = f; c.fill(); };
// grid: the roads draw themselves; rise: buildings grow outward from the middle; cars: traffic; self: the one car we follow
export function city(c, t, { grid = 1, rise = 1, cars = 1, self = 1 }) {
  const C = camera(t), R = N * PITCH, Z1 = R + 9 * PITCH, [cx, , cz] = CAR(t);
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#0b1a31'], [0.42, '#16304f'], [0.62, SKY], [1, '#050a13']]); c.fillRect(0, 0, W, H); c.lineCap = 'round'; c.lineJoin = 'round';
  quad(c, C, [[-R, -1, Math.max(-R, C.pos[2] + 30)], [R, -1, Math.max(-R, C.pos[2] + 30)], [R, -1, Z1], [-R, -1, Z1]], '#0b1626');
  for (let i = -N; i <= N + 9; i++) { const g = smooth(clamp(grid * 1.8 - Math.abs(i) * 0.06)); if (g < 0.01) continue; // road edges
    c.strokeStyle = rgba('#7fa6d6', 0.34 * g); c.lineWidth = 2; c.beginPath(); for (const o of [-27, 27]) { if (i <= N) seg(c, C, [i * PITCH + o, 0, -R], [i * PITCH + o, 0, lerp(-R, Z1, g)], 60); seg(c, C, [-R * g, 0, i * PITCH + o], [R * g, 0, i * PITCH + o], 20); } c.stroke(); }
  const dash = (a, b, col, al, w) => { const A = project(C, a), B = project(C, b); if (!A || !B || A[2] > 2300) return; c.strokeStyle = rgba(col, al * (1 - smooth(clamp((A[2] - 900) / 1400)) * 0.7)); c.lineWidth = Math.max(1.5, Math.min(16, w * A[3])); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); };
  const things = LOTS.map((l) => ({ ...l, z2: (l.x - C.pos[0]) ** 2 + (l.z - C.pos[2]) ** 2 }));
  if (cars > 0.01) for (let i = -N; i <= N + 8; i++) for (let k = 0; k < 9; k++) for (const axis of [0, 1]) { if (axis === 0 && (i > N || i === 0 && k % 2)) continue;
    const q = i * 37 + k * 11 + axis * 501, dir = hash(q) < 0.5 ? 1 : -1, L = axis ? 2 * R : R + Z1, s = ((hash(q + 1) * L + dir * t * (46 + 40 * hash(q + 2))) % L + L) % L - R, o = i * PITCH + dir * 11 * (axis ? -1 : 1), a = cars * smooth(clamp(cars * 3 - hash(q + 4) * 2)); if (a < 0.02) continue;
    const x = axis ? s : o, z = axis ? o : s; if (self > 0.01 && Math.abs(x - cx) < (axis ? 95 : 20) && z > cz - 170 && z < cz + (axis ? 110 : 240)) continue; things.push({ traffic: 1, axis, x, z, dir, a, q, z2: (x - C.pos[0]) ** 2 + (z - C.pos[2]) ** 2 }); }
  if (self > 0.01) { // what the car sees: rings of light over the ground, and the way it will take
    const k = tween(t, 43.4, 44.8, smooth); for (let n = 0; n < 4; n++) { const u = ((t * 0.75 + n / 4) % 1), r = 20 + 210 * u; c.strokeStyle = rgba(AMBER, 0.5 * (1 - u) * self * k); c.lineWidth = 3; c.beginPath(); let open = false; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, p = project(C, [cx + Math.cos(a) * r, 0.5, cz + Math.sin(a) * r]); if (!p) { open = false; continue; } open ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); open = true; } c.stroke(); }
    const far = cz + 24 + 720 * k; for (let z = cz + 24; z < far; z += 24) quad(c, C, [[cx - 8, 0.6, z], [cx + 8, 0.6, z], [cx + 8, 0.6, z + 15], [cx - 8, 0.6, z + 15]], rgba(AMBER, 0.85 * self * (1 - (z - cz) / 780)));
    things.push({ self: 1, x: cx, z: cz, z2: (cx - C.pos[0]) ** 2 + (cz - C.pos[2]) ** 2 });
  }
  things.sort((a, b) => b.z2 - a.z2);
  for (const l of things) {
    const D = Math.sqrt(l.z2), fog = smooth(clamp((D - 700) / 1900));
    if (l.traffic) { const p = project(C, [l.x, 4, l.z]); if (!p) continue; if (p[3] > 0.9) { const w = l.axis ? 11 : 5, d = l.axis ? 5 : 11; box(c, C, { x: l.x, z: l.z, w, d, y0: 1, y1: 8, top: '#b9cfee', side: '#5d7ba6', side2: '#7c9ac6', fog }); } const e = 12 * l.dir, ax = l.axis ? [l.x + e, 4, l.z] : [l.x, 4, l.z + e], bx = l.axis ? [l.x + e * 2.6, 4, l.z] : [l.x, 4, l.z + e * 2.6]; dash(ax, bx, '#ffffff', 0.8 * l.a, 4); continue; }
    if (l.self) { box(c, C, { x: l.x, z: l.z, w: 6.5, d: 13, y0: 1, y1: 6.5, top: '#ffc46e', side: '#d9812a', side2: '#f09a3c', fog: 0 }); box(c, C, { x: l.x, z: l.z - 1, w: 5.2, d: 6.5, y0: 6.5, y1: 10.5, top: '#ffe0ad', side: '#4a3420', side2: '#6b4a2a', fog: 0 }); const p = project(C, [l.x, 6, l.z]); if (p) F.haze(c, p[0], p[1], Math.max(60, 46 * p[3]), AMBER, 0.42 * self); continue; }
    const up = tween(rise * 2.6, l.dist * 0.2, l.dist * 0.2 + 0.9, ease.arriveLong), plan = smooth(clamp(grid * 2.4 - 0.8 - l.dist * 0.08)); if (plan < 0.02) continue;
    c.lineWidth = 1.5; if (up < 0.01) { c.strokeStyle = rgba('#8fb6e6', 0.5 * plan); c.beginPath(); const V = [[l.x - l.w, 0, l.z - l.d], [l.x + l.w, 0, l.z - l.d], [l.x + l.w, 0, l.z + l.d], [l.x - l.w, 0, l.z + l.d]]; V.forEach((v, i) => seg(c, C, v, V[(i + 1) % 4])); c.stroke(); continue; }
    const tone = 0.85 + 0.3 * hash(l.q + 3), m = (a) => mixColor(mixColor('#000000', a, tone), '#16304f', fog * 0.9), near = 1 - fog;
    box(c, C, { x: l.x, z: l.z, w: l.w, d: l.d, y1: l.h * up, top: m('#4c6d9c'), side: m('#172b49'), side2: m('#22395e'), line: rgba('#b7d2f7', 0.34 * near), glow: 0.8 * near * up, rows: D < 1700 ? Math.min(D < 600 ? 20 : 12, Math.round(l.h / 13)) : 0, q: l.q });
  }
  const g = c.createLinearGradient(0, 1080, 0, H); g.addColorStop(0, 'rgba(5,10,19,0)'); g.addColorStop(0.35, 'rgba(5,10,19,0.72)'); g.addColorStop(1, 'rgba(5,10,19,0.92)'); c.fillStyle = g; c.fillRect(0, 1080, W, H - 1080);
}
