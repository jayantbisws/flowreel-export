// HeyClicky, "again." One pointer, one line. 1920x1080, 60 fps, on paper.
// The line is: sound bars -> ring -> circle -> wave -> ridge of the hills -> mouth and eye of the logo.
import * as F from '../../engine/index.js';
const { ease, tween, lerp, clamp, smooth, invLerp, hash, noise, type: Ty } = F;
const W = 1920, H = 1080, PI = Math.PI, TAU = PI * 2;

// ---------- theme: values from the brand document, section 5 ----------
const C = { page: '#f5f5f5', ink: '#000000', accent: '#0f7fff', buddy: '#3380ff', line: '#1d1d22' };
F.setPaper(true); Ty.setType({ family: 'Inter', weight: 500, track: -0.03, color: C.ink });
const BIG = 400, TALK = 200, CAP = 100; // the film's own type: three sizes, each half of the one before
// Everything from the screen is measured in real points and drawn with one zoom per shot (pixels per point), so a
// window, its text and the pointer always keep their true proportions. The pointer is only large when the camera is close.

// ---------- key times, all on the music ----------
const T = { click: 2.49, jam: 7.6, drop: 8.34, peek: 10.02, burst: 10.78, hey: 11.02, close: 12.5, fly: 13.32, seat: 14.02, lap: 14.47, lapEnd: 15.6, pen: 16.78, edge: 19.04, ride: 19.05, rideEnd: 21.7, land: 21.38, say: 21.8, hop1: 22.82, hop2: 23.92, fold: 25.03, mouth: 26.75, eye: 27.3, lock: 28.16, shut: 29.27, open: 30.47, end: 32.1 };
const CLICKS = [T.click, 4.35, 5.33, 5.88, 6.24]; for (let g = 0.26; CLICKS.at(-1) + g < T.jam; g = Math.max(0.085, g * 0.85)) CLICKS.push(CLICKS.at(-1) + g);

// ---------- small helpers ----------
const rr = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const grad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, v]) => g.addColorStop(o, v)); return g; };
const radial = (c, x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, v]) => g.addColorStop(o, v)); return g; };
const path = (c, pts, lw, col, { a = 1, dash } = {}) => { if (a <= 0.003 || pts.length < 2) return; c.save(); c.globalAlpha *= a; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; if (dash) c.setLineDash(dash); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); };
const ring = (c, x, y, r, lw, col, { from = 0, to = TAU, a = 1, dash } = {}) => { if (a <= 0.003 || r <= 0) return; c.save(); c.globalAlpha *= a; c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = col; if (dash) c.setLineDash(dash); c.beginPath(); c.arc(x, y, r, from, to); c.stroke(); c.restore(); };
const lift = (c, a, blur, y, z = 1) => { const s = F.renderScale() * z; c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur * s; c.shadowOffsetY = y * s; }; // canvas shadows ignore the zoom, so it is passed in
const text = (c, s, x, y, size, { w = 500, col = C.ink, align = 'center', a = 1 } = {}) => F.label(c, s, x, y, { size, weight: w, color: '#000', align, alpha: a }); // interface lettering, not film type
const mixPt = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
const hermite = (t, t0, t1, p0, v0, p1, v1) => { const d = t1 - t0, s = clamp((t - t0) / d), a = s * s, b = a * s; return (2 * b - 3 * a + 1) * p0 + (b - 2 * a + s) * d * v0 + (3 * a - 2 * b) * p1 + (b - a) * d * v1; };
// words arrive quietly, one after the other, and leave upward together
const words = (c, s, o, t, t0, t1 = 99, gap = 0.12) => { if (t < t0 || t > t1 + 0.4) return; let n = 0; const at = [...s].map((ch) => (ch === ' ' ? n++ : n)); const q = tween(t, t1, t1 + 0.34, ease.leave); Ty.letters(c, s, o, (i) => { const p = tween(t, t0 + at[i] * gap, t0 + at[i] * gap + 0.3, ease.arrive); return { a: p * (1 - q), dy: o.size * (0.22 * (1 - p) - 0.5 * q) }; }); };

// ---------- paper ----------
const page = (c, dots = 1, v = { x: W / 2, y: H / 2, px: W / 2, py: H / 2, k: 1 }) => { c.fillStyle = C.page; c.fillRect(0, 0, W, H); if (dots <= 0.01) return; const gap = 68 * v.k, r = 2 * v.k, x0 = ((v.x - v.px * v.k) % gap + gap) % gap, y0 = ((v.y - v.py * v.k) % gap + gap) % gap; c.fillStyle = `rgba(0,0,0,${0.12 * dots})`; c.beginPath(); for (let y = y0 - gap; y < H + gap; y += gap) for (let x = x0 - gap; x < W + gap; x += gap) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); };

// ---------- the landscape: the user's picture, continued to the right by its mirror image ----------
const RIDGE = [[0, 680], [100, 620], [230, 570], [400, 590], [560, 605], [680, 640], [790, 695], [950, 660], [1100, 670], [1280, 670], [1500, 675], [1650, 690], [1800, 730], [1940, 770], [2150, 690], [2300, 725], [2450, 700], [2576, 720]].map(([x, y]) => [x * W / 2576, y * W / 2576]);
const fold = (X) => { const m = ((X % (2 * W)) + 2 * W) % (2 * W); return m > W ? 2 * W - m : m; };
const photoRidge = (X) => { const x = fold(X); let i = 1; while (i < RIDGE.length - 1 && RIDGE[i][0] < x) i++; const [a, b] = [RIDGE[i - 1], RIDGE[i]]; return lerp(a[1], b[1], smooth(invLerp(a[0], b[0], x))); };
const smoothRidge = (X) => { let s = 0; for (let k = -4; k <= 4; k++) s += photoRidge(X + k * 26); return s / 9; }; // the line lies a little softer than the grass
// ridge(X) says where the top of the land is now; null leaves the picture as it is
const SHORE = [[0, 642], [300, 650], [520, 738], [1560, 738], [1720, 648], [1920, 642]]; // the water and everything in front of it never move
const shore = (X) => { const x = fold(X); let i = 1; while (i < SHORE.length - 1 && SHORE[i][0] < x) i++; const [a, b] = [SHORE[i - 1], SHORE[i]]; return lerp(a[1], b[1], smooth(invLerp(a[0], b[0], x))); };
function land(c, cam, ridge = null) {
  const img = F.picture('land'), k = img.width / W;
  if (!ridge) { for (let n = Math.floor(cam / W); n * W < cam + W; n++) { c.save(); c.translate(n * W - cam, 0); if (n % 2) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(img, 0, 0, W + 0.5, H); c.restore(); } return; }
  // bent: the picture is cut into upright slices on whole pixels, so no seams show
  const S = F.renderScale(), n = Math.max(1, Math.round(4 * S)), w = Math.round(W * S), h = Math.round(H * S), v = F.scratch('bent', w, h), o = v.getContext('2d');
  o.imageSmoothingQuality = 'high'; o.save(); o.scale(S, S); land(o, cam); o.restore();
  for (let x = 0; x < w; x += n) {
    const X = cam + (x + n / 2) / S, from = photoRidge(X), floor = shore(X), to = Math.min(ridge(X), floor - 6), sw = n / S * k, sx = clamp(fold(X) * k - sw / 2, 0, img.width - sw);
    o.drawImage(img, sx, 0, sw, from * k, x, 0, n, Math.ceil(to * S) + 1);
    o.drawImage(img, sx, from * k, sw, (floor - from) * k, x, Math.round(to * S), n, Math.round(floor * S) - Math.round(to * S));
  }
  c.drawImage(v, 0, 0, W, H);
}

// ---------- the characters ----------
const ARROW = [[0, 0], [0, 15.6], [3.65, 12.2], [5.95, 17.5], [8.35, 16.45], [6.1, 11.25], [11.1, 11.25]]; // 11 x 17.5 points, like a real pointer
const arrow = (c, x, y, z, a = 1) => { if (a <= 0.003 || z <= 0.05) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(z, z); c.save(); lift(c, 0.35, 2.4, 1, z); c.beginPath(); ARROW.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.restore(); c.fillStyle = '#000'; c.fill(); c.restore(); };
const REST = -35 * PI / 180;
// the buddy: a 16 x 16 point triangle with a glow of 8 points, turned by -35 degrees at rest
const buddy = (c, x, y, z, { rot = REST, glow = 0.5, a = 1 } = {}) => { if (a <= 0.003 || z <= 0.05) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(z, z); if (glow > 0) { c.fillStyle = radial(c, 0, 0, 20, [[0, `rgba(51,128,255,${glow})`], [0.5, `rgba(51,128,255,${glow * 0.3})`], [1, 'rgba(51,128,255,0)']]); c.fillRect(-21, -21, 42, 42); }
  c.rotate(rot); const R = 7.2; c.beginPath(); for (let i = 0; i < 3; i++) c.lineTo(Math.cos(-PI / 2 + i * TAU / 3) * R, Math.sin(-PI / 2 + i * TAU / 3) * R); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 3.4; c.strokeStyle = c.fillStyle = grad(c, 0, -8.8, 0, 5.8, [[0, '#8dbcff'], [0.42, '#3380ff'], [1, '#1f66e6']]); c.stroke(); c.fill(); c.restore(); };
// its label: 11 point text, 6 point corners
const tag = (c, x, y, z, s, p) => { if (p <= 0.01) return; const w = Ty.lay(c, s, 11).w + 16, h = 21, k = lerp(0.5, 1, p); c.save(); c.translate(x, y); c.scale(z * k, z * k); c.globalAlpha *= clamp(p * 2); c.save(); lift(c, 0.22, 6, 2, z); c.fillStyle = C.buddy; rr(c, -w / 2, -h / 2, w, h, 6); c.fill(); c.restore(); Ty.letters(c, s, { x: 0, y: 3.9, size: 11, color: '#ffffff' }); c.restore(); };

// ---------- the lecture ----------
// One window, 520 points wide: title bar 28, a 16:9 video, player bar 36.
const WIN = { w: 520, bar: 28, video: 292.5, ctl: 36, r: 10 }; WIN.h = WIN.bar + WIN.video + WIN.ctl;
const SL = { cx: 118, cy: 157, R: 76, x0: 226, x1: 486 }; // the diagram inside the slide
// lettering of the slide: the typeface of every mathematics lecture. parts: [text, 'i' for italic, size, raise]
const tex = (c, parts, x, y, size, { align = 'left', a = 0.9, col = '#16161a', clear = false } = {}) => { c.save(); c.globalAlpha *= a; c.fillStyle = col; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const ps = parts.map((p) => (typeof p === 'string' ? [p] : p)), f = (p) => F.font(size * (p[2] || 1), 400, p[1] === 'i' ? 'TeX Italic' : 'TeX'), ws = ps.map((p) => { c.font = f(p); return c.measureText(p[0]).width; }), w = ws.reduce((m, v) => m + v, 0); let X = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; if (clear) { c.save(); c.fillStyle = '#fefefd'; c.globalAlpha = Math.min(1, c.globalAlpha / a); c.fillRect(X - 1.5, y - size * 0.78, w + 3, size * 0.95); c.restore(); } ps.forEach((p, i) => { c.font = f(p); c.fillText(p[0], X, y - (p[3] || 0) * size); X += ws[i]; }); c.restore(); return w; };
const frac = (c, top, low, x, y, size, o = {}) => { const a = o.a ?? 0.9, w = Math.max(tex(c, top, x, 0, size, { a: 0 }), tex(c, low, x, 0, size, { a: 0 })); tex(c, top, x, y - size * 0.42, size, { ...o, align: 'center' }); tex(c, low, x, y + size * 0.72, size, { ...o, align: 'center' }); path(c, [[x - w / 2 - 1, y - size * 0.12], [x + w / 2 + 1, y - size * 0.12]], 0.6, `rgba(22,22,26,${a})`); };
const head = (c, x, y, ang, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.fillStyle = '#3a3a40'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-6, -2.3); c.lineTo(-4.6, 0); c.lineTo(-6, 2.3); c.closePath(); c.fill(); c.restore(); };
// the slide at its own size, 520 x 292.5. th: the angle shown. clear 0..1: how far the clutter has been swept away
const slide = (c, th, clear = 0) => { const { cx, cy, R, x0, x1 } = SL, g = (a) => `rgba(22,22,26,${a})`, m = 1 - 0.92 * clear, per = x1 - x0;
  c.fillStyle = '#fefefd'; c.fillRect(0, 0, WIN.w, WIN.video); tex(c, ['The unit circle and the graph of sine'], 22, 29, 15, { a: 0.95 * (1 - 0.6 * clear) }); path(c, [[22, 39], [498, 39]], 0.6, g(0.25)); tex(c, ['MATH 120, Lecture 7'], 22, 283, 7.5, { a: 0.55 }); tex(c, ['14 / 52'], 498, 283, 7.5, { align: 'right', a: 0.55 });
  c.save(); c.globalAlpha *= m; for (let i = -4; i <= 4; i++) path(c, [[x0, cy + i * R / 4], [x1 + 6, cy + i * R / 4]], 0.4, g(0.14)); for (let i = 1; i <= 8; i++) path(c, [[x0 + per * i / 8, cy - R], [x0 + per * i / 8, cy + R]], 0.4, g(0.14)); c.restore();
  const ax = 1 - 0.6 * clear; path(c, [[cx - R - 14, cy], [cx + R + 14, cy]], 0.8, g(0.75 * ax)); head(c, cx + R + 18, cy, 0, ax); path(c, [[cx, cy + R + 12], [cx, cy - R - 12]], 0.8, g(0.75 * ax)); head(c, cx, cy - R - 16, -PI / 2, ax); path(c, [[x0 - 6, cy], [x1 + 10, cy]], 0.8, g(0.75 * ax)); head(c, x1 + 14, cy, 0, ax); path(c, [[x0, cy + R + 12], [x0, cy - R - 12]], 0.8, g(0.75 * ax)); head(c, x0, cy - R - 16, -PI / 2, ax);
  for (let i = 1; i <= 4; i++) path(c, [[x0 + per * i / 4, cy - 2.5], [x0 + per * i / 4, cy + 2.5]], 0.8, g(0.75 * ax)); for (const k of [-1, 1]) path(c, [[x0 - 2.5, cy + k * R], [x0 + 2.5, cy + k * R]], 0.8, g(0.75 * ax));
  if (m < 0.09) return; c.save(); c.globalAlpha *= m; ring(c, cx, cy, R, 1.2, '#16161a');
  for (let i = 1; i < 12; i++) if (i % 3) { const k = i * PI / 6; path(c, [[cx, cy], [cx + R * Math.cos(k), cy - R * Math.sin(k)]], 0.4, g(0.3)); c.fillStyle = g(0.7); c.beginPath(); c.arc(cx + R * Math.cos(k), cy - R * Math.sin(k), 1.3, 0, TAU); c.fill(); }
  const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th), qx = x0 + per * th / TAU; path(c, [[cx, cy], [px, py]], 1.2, '#16161a'); path(c, [[px, py], [px, cy]], 1.2, '#c0392b'); path(c, [[cx, cy + 0.2], [px, cy + 0.2]], 1.2, '#2c6e49'); path(c, [[px, py], [qx, py]], 0.7, g(0.6), { dash: [3, 2.4] }); ring(c, cx, cy, 15, 0.8, '#16161a', { from: -th, to: 0 });
  for (const [x, y] of [[px, py], [qx, py]]) { c.fillStyle = '#16161a'; c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); }
  path(c, Array.from({ length: 80 }, (_, i) => [x0 + per * i / 79, cy - R * Math.sin(i / 79 * TAU)]), 1.2, '#16161a');
  const T1 = ['θ', 'i']; tex(c, [T1], cx + 19 * Math.cos(th / 2), cy - 19 * Math.sin(th / 2) + 3, 9, { clear: true }); tex(c, ['sin ', T1], px + 2.5, (py + cy) / 2 + 3, 8, { col: '#c0392b', clear: true }); tex(c, ['cos ', T1], (cx + px) / 2, cy + 11, 9, { align: 'center', col: '#2c6e49', clear: true }); tex(c, [['P', 'i']], px + 4, py - 5, 9.5); tex(c, [['P', 'i'], ' = (cos ', T1, ', sin ', T1, ')'], cx, 262, 10.5, { align: 'center', a: 0.9 * clamp(1 - clear * 8) });
  tex(c, [['x', 'i']], cx + R + 20, cy + 11, 9); tex(c, [['y', 'i']], cx + 6, cy - R - 12, 9); tex(c, [['x', 'i']], x1 + 12, cy + 12, 9); tex(c, [['y', 'i']], x0 + 6, cy - R - 12, 9); tex(c, ['1'], x0 - 5, cy - R + 3, 8.5, { align: 'right' }); tex(c, ['\u22121'], x0 - 5, cy + R + 3, 8.5, { align: 'right' }); tex(c, ['1'], cx + R + 3, cy + 10, 8.5);
  frac(c, [['π', 'i']], ['2'], x0 + per / 4, cy + 12, 8.5); tex(c, [['π', 'i']], x0 + per / 2 - 7, cy + 11, 9, { align: 'center' }); frac(c, ['3', ['π', 'i']], ['2'], x0 + per * 0.75, cy - 14, 8.5); tex(c, ['2', ['π', 'i']], x1 - 2, cy - 6, 9, { align: 'center' });
  tex(c, [['y', 'i'], ' = sin ', ['x', 'i']], x0 + per * 0.37, cy - R + 12, 10.5, { clear: true }); tex(c, ['sin', ['2', 0, 0.7, 0.38], ' ', T1, ' + cos', ['2', 0, 0.7, 0.38], ' ', T1, ' = 1'], 498, 58, 10.5, { align: 'right' }); tex(c, ['tan ', T1, ' = '], 312, 259, 10.5); frac(c, ['sin ', T1], ['cos ', T1], 360, 259, 9.5); tex(c, ['period 2', ['π', 'i']], 404, 259, 10.5); c.restore(); };
// digits that do not dance
const clock = (c, sec, x, y, minus) => { const v = Math.floor(sec), s = `${minus ? '-' : ''}${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; let X = x; for (const ch of s) { const w = ch === ':' ? 3 : ch === '-' ? 4.4 : 6.3; text(c, ch, X + w / 2, y, 10, { a: 0.72 }); X += w; } };
const skip = (c, x, y, dir, kick = 0) => { c.save(); c.translate(x, y); c.save(); c.scale(dir, 1); c.rotate(-kick); ring(c, 0, 0.6, 6.6, 1.25, C.line, { from: -PI * 0.5, to: PI * 1.2 }); c.fillStyle = C.line; c.beginPath(); c.moveTo(-3.6, -6); c.lineTo(0.9, -8.9); c.lineTo(0.9, -3.1); c.closePath(); c.fill(); c.restore(); text(c, '10', 0, 1.1, 6.2, { w: 700 }); c.restore(); };
const BACK = { x: 44, y: WIN.bar + WIN.video + WIN.ctl / 2 }, LONG = 3060; // the back-ten-seconds button; the lecture lasts 51 minutes
// the player bar. sec: position. hot: pointer over the button. down: pressed. kick: the icon's little turn
const controls = (c, { sec, playing = true, hot = 0, down = 0, kick = 0 }) => { const y = WIN.bar + WIN.video + WIN.ctl / 2, x0 = 130, x1 = 376, k = sec / LONG; c.fillStyle = C.line;
  if (playing) { rr(c, 13.6, y - 5.5, 3.2, 11, 0.8); c.fill(); rr(c, 19.6, y - 5.5, 3.2, 11, 0.8); c.fill(); } else { c.beginPath(); c.moveTo(14, y - 6); c.lineTo(24, y); c.lineTo(14, y + 6); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 1; c.strokeStyle = C.line; c.fill(); c.stroke(); }
  if (hot + down > 0.01) { c.fillStyle = `rgba(0,0,0,${0.06 * hot + 0.1 * down})`; rr(c, BACK.x - 12, y - 12, 24, 24, 6); c.fill(); } skip(c, BACK.x, y, 1, kick); skip(c, 70, y, -1); clock(c, sec, 89, y + 0.3);
  c.fillStyle = 'rgba(0,0,0,0.13)'; rr(c, x0, y - 1.5, x1 - x0, 3, 1.5); c.fill(); c.fillStyle = 'rgba(0,0,0,0.13)'; rr(c, x0, y - 1.5, (x1 - x0) * Math.min(1, k + 0.11), 3, 1.5); c.fill(); c.fillStyle = C.accent; rr(c, x0, y - 1.5, (x1 - x0) * k, 3, 1.5); c.fill(); c.save(); lift(c, 0.3, 2, 0.6, 2); c.fillStyle = '#fff'; c.beginPath(); c.arc(x0 + (x1 - x0) * k, y, 5, 0, TAU); c.fill(); c.restore(); ring(c, x0 + (x1 - x0) * k, y, 5, 0.4, 'rgba(0,0,0,0.2)');
  clock(c, LONG - Math.floor(sec), 384, y + 0.3, true); text(c, '1×', 432, y + 0.3, 10.5, { w: 600, a: 0.8 }); c.fillStyle = C.line; c.beginPath(); c.moveTo(449, y - 2); c.lineTo(452, y - 2); c.lineTo(456, y - 5.4); c.lineTo(456, y + 5.4); c.lineTo(452, y + 2); c.lineTo(449, y + 2); c.closePath(); c.fill(); ring(c, 456, y, 3.6, 1.1, C.line, { from: -0.75, to: 0.75 }); ring(c, 456, y, 6.6, 1.1, C.line, { from: -0.75, to: 0.75 });
  rr(c, 472, y - 5.2, 14, 10.4, 2.2); c.lineWidth = 1.1; c.strokeStyle = C.line; c.stroke(); text(c, 'cc', 479, y - 0.4, 6.8, { w: 700 }); for (const [dx, dy] of [[-1, 1], [1, -1]]) { const X = 504 + dx * 5, Y = y + dy * 5; path(c, [[X - dx * 4.2, Y], [X, Y], [X, Y - dy * 4.2]], 1.2, C.line); path(c, [[X, Y], [X - dx * 3.8, Y - dy * 3.8]], 1.2, C.line); } };
// the window itself, top-left corner at 0, 0. A window that lost the focus has grey buttons and a paler title, as on a real Mac
const lectureWindow = (c, z, { active = true, fill, shadow = 1, body, bar }) => { const { w, h, r } = WIN; c.save(); lift(c, (active ? 0.3 : 0.18) * shadow, active ? 34 : 20, active ? 14 : 8, z); c.fillStyle = '#ececec'; rr(c, 0, 0, w, h, r); c.fill(); c.restore();
  c.save(); rr(c, 0, 0, w, h, r); c.clip(); fill(c); c.save(); c.beginPath(); c.rect(0, WIN.bar, w, WIN.video); c.clip(); c.translate(0, WIN.bar); body(c); c.restore(); c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(0, WIN.bar - 0.5, w, 0.5); c.fillRect(0, WIN.bar + WIN.video, w, 0.5); bar(c); c.restore();
  [['#ff5f57', '#df4a43'], ['#febc2e', '#dd9f20'], ['#28c840', '#1fa834']].forEach(([q, e], i) => { c.fillStyle = active ? q : '#cfcfd1'; c.beginPath(); c.arc(16 + i * 20, 14, 6, 0, TAU); c.fill(); ring(c, 16 + i * 20, 14, 5.8, 0.5, active ? e : '#bbbbbe'); }); text(c, 'lecture 07.mov', w / 2, 14.4, 13, { w: 600, a: active ? 0.82 : 0.36 });
  rr(c, 0.25, 0.25, w - 0.5, h - 0.5, r); c.lineWidth = 0.5; c.strokeStyle = 'rgba(0,0,0,0.28)'; c.stroke(); rr(c, 0.8, 0.8, w - 1.6, h - 1.6, r - 0.6); c.lineWidth = 0.6; c.strokeStyle = 'rgba(255,255,255,0.55)'; c.stroke(); };
const chromeFill = (active) => (c) => { c.fillStyle = active ? '#e9e9eb' : '#f3f3f4'; c.fillRect(0, 0, WIN.w, WIN.h); };
// ten seconds of lecture, 12:31 to 12:41. p runs 0..1 while they play
const replay = (c, z, p, opt = {}) => lectureWindow(c, z, { active: opt.active ?? true, fill: chromeFill(opt.active ?? true), body: (o) => slide(o, 0.84 + 0.28 * p), bar: (o) => controls(o, { sec: 751 + 10 * p, ...opt }) });
// replays that are over never change again, so each is drawn once and kept
const kept = new Map(), PAD = 70, Z1 = 2;
const oldReplay = (c) => { const s = F.renderScale() * Z1 * 1.08; let v = kept.get(s); if (!v) { v = F.scratch('replay' + s, (WIN.w + 2 * PAD) * s, (WIN.h + 2 * PAD) * s); const o = v.getContext('2d'); o.save(); o.scale(s, s); o.translate(PAD, PAD); replay(o, Z1, 1, { active: false, playing: false }); o.restore(); kept.set(s, v); } c.drawImage(v, -PAD, -PAD, WIN.w + 2 * PAD, WIN.h + 2 * PAD); };

// ================= 1. wait, what? / again. =================
const FRONT = { x: 1300, y: 545 }, BTN = { x: FRONT.x + (BACK.x + 1.5 - WIN.w / 2) * Z1, y: FRONT.y + (BACK.y + 2.5 - WIN.h / 2) * Z1 };
// the camera of the first half: pushes in slowly, then closes in on the pointer as everything falls
const EMPTY = { x: 930, y: 470 }, CLOSE = 7; // in the silence one point is 7 pixels
const view = (t) => { const z = pushIn(Math.min(t, T.drop)), q = tween(t, T.drop + 0.1, T.drop + 1.3, ease.inOut), at = { x: W / 2 + (BTN.x - W / 2) * z, y: H / 2 + (BTN.y - H / 2) * z }; return { px: BTN.x, py: BTN.y, x: lerp(at.x, EMPTY.x, q), y: lerp(at.y, EMPTY.y, q), k: z * (CLOSE / Z1 / z) ** q }; };
const into = (c, v) => { c.translate(v.x, v.y); c.scale(v.k, v.k); c.translate(-v.px, -v.py); };
const pressed = (t) => CLICKS.concat([7.86, 8.1]).reduce((s, at) => Math.max(s, Math.exp(-(((t - at) / 0.06) ** 2))), 0);
const kickAt = (t) => CLICKS.reduce((s, at) => (t < at ? s : 1.1 * Math.exp(-(t - at) * 9) * clamp((t - at) / 0.03)), 0);
const stepLen = (i) => Math.min(0.42, ((CLICKS[i + 1] ?? 99) - CLICKS[i]) * 0.96);
const depthAt = (t) => CLICKS.reduce((s, at, i) => s + tween(t, at, at + stepLen(i), ease.arrive), 0); // how many replays have been thrown back so far
const pushIn = (t) => 1 + 0.02 * clamp(t / 2.5) + 0.05 * smooth(invLerp(2.4, T.jam, t));
const COLUMN = ['wait,', 'what?', ...CLICKS.map(() => 'again.')];
function pile(c, t) {
  const v = view(t); page(c, lerp(1, 0.75, tween(t, T.drop, T.drop + 1)), v); c.save(); into(c, v);
  const K = depthAt(t), now = CLICKS.filter((x) => t >= x).length, falling = (i) => ease.leave(clamp((t - T.drop - 0.2 * hash(i + 3)) / 0.62));
  for (let i = Math.max(0, now - 12); i <= now; i++) {
    const d = K - i, start = i ? CLICKS[i - 1] : 0, over = CLICKS[i] ?? T.drop, q = falling(i); if (d <= -0.999 || q >= 1) continue;
    const u = 1 - Math.exp(-Math.max(0, d) / 4.2), n = Math.max(0, -d), s = (1 - 0.6 * u) * (1 + 0.16 * n), x = FRONT.x + 560 * u - 40 * n, y = FRONT.y - 470 * u + 640 * n * n;
    c.save(); c.globalAlpha *= clamp(7 - 7 * n); c.translate(x + q * 160 * (hash(i * 3) - 0.5), y + q * 1500); c.rotate(-0.022 * Math.max(0, d) + q * 0.9 * (hash(i * 7) - 0.5)); c.scale(s * Z1, s * Z1); c.translate(-WIN.w / 2, -WIN.h / 2); const span = Math.max(0.1, over - start);
    if (i < now) oldReplay(c); else replay(c, Z1 * s * v.k, i ? clamp((t - start) / span) : 0.8 + 0.2 * clamp(t / span), { hot: tween(t, 1.9, 2.1) * (t < T.drop ? 1 : 0), down: pressed(t), kick: kickAt(t) }); c.restore();
  }
  // the words climb one line for every click
  const base = lerp(640, 880, smooth(clamp(K))), first = Math.max(0, now + 1 - 6);
  for (let j = first; j <= now + 1; j++) { const d = K - (j - 1); if (d <= -0.99) continue; const s = COLUMN[j], see = lerp(1, [1, 0.42, 0.2, 0.09, 0.035, 0][Math.min(5, Math.floor(Math.max(0, d)))] * (1 - (Math.max(0, d) % 1)) + [0.42, 0.2, 0.09, 0.035, 0, 0][Math.min(5, Math.floor(Math.max(0, d)))] * (Math.max(0, d) % 1), smooth(clamp(K))) * (d < 0 ? 1 + d : 1);
    Ty.letters(c, s, { x: 120, y: base - d * 194, size: TALK, align: 'left', alpha: see }, (i) => { const q = ease.leave(clamp((t - T.drop - 0.03 * i - 0.05 * hash(j + i)) / 0.6)); return { dy: q * 1500, rot: q * 1.1 * (hash(i * 5 + j) - 0.5), a: q < 1 ? 1 : 0 }; }); }
  c.restore();
}
// the pointer: one path through the whole film
const pointerEarly = (t) => { const v = view(t), p = tween(t, 0.35, 2.15, ease.inOut), q = tween(t, T.drop, T.drop + 1.3, smooth), from = { x: 1500, y: 985 }; return { x: lerp(from.x, v.x, p), y: lerp(from.y, v.y, p) - 70 * Math.sin(PI * p) + 4 * noise(t * 0.6, 2) * q, z: Z1 * v.k * (1 - 0.1 * pressed(t)) }; };

// ================= 2. silence, then the burst =================
// in points from the tip of the pointer: hidden behind its body, then looking out
const buddyEarly = (t) => { const p = pointerEarly(t), k = tween(t, T.peek, T.peek + 0.42, ease.arrive); return { x: p.x + lerp(3.5, 11.5, k) * p.z, y: p.y + lerp(8, 9.5, k) * p.z, z: p.z * lerp(0.4, 1, k), k }; };
const HOME = { arrow: { x: 1095, y: 130 }, buddy: { x: 1312, y: 288 }, bars: { x: 1512, y: 288 } };
function empty(c, t) { page(c, 0.75, view(t)); }
function burst(c, t) {
  const p = tween(t, T.burst - 0.02, T.burst + 1.15, ease.arrive), r = 1330 * p, b0 = buddyEarly(T.burst), x = b0.x, y = b0.y; if (r < 1) return;
  const draw = (o) => { const z = lerp(1.5, 1.03, tween(t, T.burst, T.burst + 1.9, ease.arriveLong)); o.save(); o.translate(W / 2, H * 0.5); o.scale(z, z); o.translate(-W / 2, -H * 0.5); land(o, 0); o.restore(); };
  if (p > 0.985) return draw(c);
  const edge = () => { c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, k = r * (1 + 0.035 * Math.sin(a * 3 + 1 + p * 2)); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); };
  c.save(); c.shadowColor = 'rgba(30,110,235,0.6)'; c.shadowBlur = 110 * F.renderScale(); edge(); c.fillStyle = '#bcdde2'; c.fill(); c.restore(); c.save(); edge(); c.clip(); draw(c); c.restore(); c.save(); edge(); c.lineWidth = 26 * (1 - p) + 2; c.strokeStyle = `rgba(255,255,255,${0.9 * (1 - p * 0.8)})`; c.stroke(); c.restore();
}

// ================= 3. bars -> ring -> circle -> wave =================
const Z2 = 2.1, AT = { x: W / 2 - WIN.w * Z2 / 2, y: 36 }, IN = { x: AT.x, y: AT.y + WIN.bar * Z2 }, CIR = { x: IN.x + SL.cx * Z2, y: IN.y + SL.cy * Z2, r: SL.R * Z2 }, X0 = IN.x + SL.x0 * Z2, X1 = IN.x + SL.x1 * Z2, LEN = X1 - X0;
// the camera of the lecture: close on the circle for the lap, back for the wave. wx, wy is what sits in the middle of the frame
const look = F.track([{ t: T.seat - 0.1, v: { k: 1, wx: W / 2, wy: H / 2 } }, { t: T.lap + 0.25, v: { k: 1.5, wx: CIR.x + 92, wy: CIR.y + 20 }, ease: ease.inOutSoft }, { t: T.lapEnd, v: { k: 1.56, wx: CIR.x + 96, wy: CIR.y + 20 }, ease: ease.linear }, { t: T.pen + 0.15, v: { k: 1.14, wx: W / 2, wy: 494 }, ease: ease.inOutSoft }, { t: T.ride + 0.1, v: { k: 1.16, wx: W / 2 + 16, wy: 494 }, ease: ease.linear }, { t: T.land - 0.3, v: { k: 1, wx: W / 2, wy: H / 2 }, ease: ease.inOutSoft }]);
const through = (c, t, depth = 1) => { const v = look(t), k = 1 + (v.k - 1) * depth; c.translate(W / 2, H / 2); c.scale(k, k); c.translate(-W / 2 - (v.wx - W / 2) * depth, -H / 2 - (v.wy - H / 2) * depth); };
const RING0 = { ...HOME.bars, r: 54 }, LINE = 6; // LINE: how thick the buddy draws, 3 points
const bars = (c, t) => { // five sound bars, which shrink to dots and close into a ring
  const come = tween(t, T.burst + 0.3, T.burst + 0.75, ease.arrive), q = tween(t, T.close, T.close + 0.5, ease.inOut), arcs = tween(t, T.close + 0.36, T.fly - 0.02, ease.inOut); if (come <= 0) return; const o = HOME.bars;
  for (let i = 0; i < 5; i++) { const env = [0.4, 0.7, 1, 0.7, 0.4][i], h = lerp(118 * env * (0.45 + 0.55 * Math.abs(noise(t * 5.5, i + 4))) * come + 15, 15, q), a = -PI / 2 + i * TAU / 5 + (t - T.close) * 5 * q, x = lerp(o.x + (i - 2) * 29, o.x + Math.cos(a) * RING0.r, q), y = lerp(o.y, o.y + Math.sin(a) * RING0.r, q); c.save(); c.globalAlpha *= clamp(come * 2); c.fillStyle = C.buddy; rr(c, x - 7.5, y - h / 2, 15, h, 7.5); c.fill(); c.restore(); if (arcs > 0) ring(c, o.x, o.y, RING0.r, lerp(15, 12, arcs), C.buddy, { from: a, to: a + arcs * TAU / 5 }); } };
const flight = (t) => { const p = tween(t, T.fly, T.seat, ease.inOut); return { x: lerp(RING0.x, CIR.x, p), y: lerp(RING0.y, CIR.y, p) - 150 * Math.sin(PI * p), r: lerp(RING0.r, CIR.r, tween(t, T.fly + 0.15, T.seat + 0.1, ease.inOut)), w: lerp(12, LINE, p), p }; };
// the pen: world position along the wave
const penX = (t) => (t < T.edge ? hermite(t, T.pen, T.edge, X0, 110, X1, 400) : t < T.land ? hermite(t, T.edge, T.land, X1, 400, 3330, 560) : hermite(t, T.land, T.land + 1.1, 3330, 560, 3500, 0));
const camX = (t) => W * tween(t, T.ride, T.rideEnd, ease.inOutSoft);
const turns = (X) => (X < X1 ? (X - X0) / LEN : 1 + (X - X1) / lerp(LEN, 640, smooth(invLerp(X1, X1 + 900, X)))); // beyond the window the wave grows longer
const unroll = (t) => Math.max(0, turns(penX(t)));
// the wave in world units: exactly the diagram's wave inside the window, the size of hills beyond it
const waveY = (X) => { const far = smooth(invLerp(X1, X1 + 700, X)); return lerp(CIR.y, 498, far) - lerp(CIR.r, 130, far) * Math.sin(turns(X) * TAU); };
const settle = (t) => tween(t, T.land - 0.1, T.land + 1.15, ease.inOutSoft);
const DIPS = [[T.hop1, 3170], [T.hop2, 3500], [T.land, 3330]];
const dip = (X, t) => DIPS.reduce((s, [at, x]) => (t < at ? s : s + 30 * Math.exp(-(((X - x) / 150) ** 2)) * Math.exp(-(t - at) * 5) * clamp((t - at) / 0.04)), 0);
const lineY = (X, t) => lerp(waveY(X), smoothRidge(X), settle(t) * smooth(invLerp(X1, X1 + 300, X))) + dip(X, t);
const rising = (X, t) => smooth(invLerp(X1 + 60, X1 + 420, X)) * tween(t, T.ride - 0.05, T.ride + 0.85, smooth); // where the ground already follows the line
const ridgeNow = (t) => (X) => { const base = photoRidge(X), k = rising(X, t), s = settle(t); return lerp(base, lerp(waveY(X), base, s), k) + dip(X, t); };
const bend = (t) => (t > T.ride - 0.05 && t < T.hop2 + 1 ? ridgeNow(t) : null);

let soft = new Map(); // a strongly blurred copy of the picture: what the glass frame shows
const blurred = () => { const s = F.renderScale(); if (!soft.has(s)) { const v = F.scratch('soft' + s, 96, 54), o = v.getContext('2d'); o.imageSmoothingQuality = 'high'; o.filter = 'blur(2px)'; o.drawImage(F.picture('land'), -2, -2, 100, 58); o.filter = 'none'; soft.set(s, v); } return soft.get(s); };
function lecture(c, t) { // the same lecture, and the same window: bar and controls are glass over the landscape
  const f = flight(t), open = tween(t, T.fly + 0.12, T.seat + 0.12, ease.arriveLong), cam = camX(t); if (open <= 0.001 || cam > 1900) return;
  const k = lerp(0.1, 1, open), ax = CIR.x - AT.x, ay = CIR.y - AT.y; // it opens around the ring
  c.save(); c.globalAlpha *= clamp(open * 3); c.translate(lerp(f.x, CIR.x, open) - cam, lerp(f.y, CIR.y, open)); c.scale(k, k); c.translate(-ax, -ay); c.scale(Z2, Z2);
  lectureWindow(c, Z2 * k * look(t).k, { fill: (o) => { o.save(); o.scale(1 / Z2, 1 / Z2); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'high'; o.drawImage(blurred(), -AT.x, -AT.y, W, H); o.restore(); o.fillStyle = 'rgba(250,251,250,0.62)'; o.fillRect(0, 0, WIN.w, WIN.h); }, body: (o) => slide(o, 1.12, tween(t, T.seat + 0.1, T.lap + 0.75, ease.inOutSoft)), bar: (o) => controls(o, { sec: 761, playing: false }) }); c.restore();
}
function ringAndWave(c, t) {
  const cam = camX(t), f = flight(t), wcam = cam; if (t >= T.fly && wcam < 1500) ring(c, f.x - wcam, f.y, f.r, f.w, C.buddy, {});
  if (t < T.pen - 0.5) return; const u = unroll(t), th = u * TAU, px = CIR.x + CIR.r * Math.cos(th) - wcam, py = CIR.y - CIR.r * Math.sin(th), X = penX(t), tip = lineY(X, t), show = tween(t, T.pen - 0.5, T.pen - 0.1, ease.arrive), inside = 1 - smooth(invLerp(T.edge - 0.1, T.edge + 0.35, t));
  if (inside > 0 || wcam < 900) { path(c, [[CIR.x - wcam, CIR.y], [lerp(CIR.x - wcam, px, show), lerp(CIR.y, py, show)]], 3, C.line, { a: clamp(show * 2) * (1 - smooth(invLerp(300, 900, wcam))) }); path(c, [[px, py], [lerp(px, X - cam, tween(t, T.pen - 0.1, T.pen + 0.1, smooth)), py]], 2, 'rgba(0,0,0,0.45)', { dash: [7, 6], a: inside * clamp(show * 2) }); }
  if (t < T.pen) return; if (t > T.fold) return; const pts = [], from = Math.max(X0, cam - 40), end = Math.min(X, cam + W + 40); for (let x = from; x < end; x += 8) pts.push([x - cam, lineY(x, t)]); pts.push([X - cam, tip]); path(c, pts, lerp(LINE, 9, tween(t, T.ride, T.land, smooth)), C.buddy);
}

// ---------- where the two friends are after the burst ----------
const lapAngle = (t) => TAU * tween(t, T.lap, T.lapEnd + 0.1, ease.inOutSoft), LAP = CIR.r + 9 * Z2;
const tangent = (t) => Math.atan2(lineY(penX(t) + 6, t) - lineY(penX(t) - 6, t), 12) + PI / 2;
const turn = (a, b, k) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return a + d * k; };
const hop = (t, at) => { const p = clamp((t - (at - 0.42)) / 0.42); return 105 * 4 * p * (1 - p) * (p < 1 ? 1 : 0); };
const NEAR = 5.4; // on the hills the camera is close again
const zoomOut = (t) => lerp(CLOSE, Z2, tween(t, T.fly, T.fly + 0.55, ease.inOutSoft)), zoomHills = (t) => lerp(Z2, NEAR, tween(t, T.ride + 0.2, T.land + 0.3, ease.inOutSoft));
function buddyAt(t) {
  if (t < T.burst) { const b = buddyEarly(t); return { ...b, rot: REST + PI / 2 + 0.6, glow: 0.35 * b.k }; }
  if (t < T.fly) { const b = buddyEarly(T.burst), p = tween(t, T.burst, T.burst + 0.85, ease.arriveLong), d = F.drift(t, 1, 8, 0.35); return { x: lerp(b.x, HOME.buddy.x + d.x, p), y: lerp(b.y, HOME.buddy.y + d.y, p) - 90 * Math.sin(PI * p), z: CLOSE * (1 + 0.35 * Math.sin(PI * tween(t, T.burst, T.burst + 0.7, ease.arrive))) * (1 + 0.03 * noise(t * 5.5, 6)), rot: turn(REST + PI / 2 + 0.6, REST, p) - TAU * (1 - p), glow: 0.6 }; }
  const start = { x: CIR.x + LAP, y: CIR.y };
  if (t < T.lap) { const p = tween(t, T.fly + 0.08, T.lap - 0.02, ease.inOut), d = F.drift(T.fly, 1, 8, 0.35), a = { x: HOME.buddy.x + d.x, y: HOME.buddy.y + d.y }; return { x: lerp(a.x, start.x, p), y: lerp(a.y, start.y, p) - 150 * Math.sin(PI * p), z: zoomOut(t) * (1 + 0.3 * Math.sin(PI * p)), rot: turn(REST, 0, p), glow: 0.55 }; }
  if (t < T.lapEnd + 0.1) { const a = -lapAngle(t); return { x: CIR.x + Math.cos(a) * LAP, y: CIR.y + Math.sin(a) * LAP, z: Z2, rot: a, glow: 0.55 }; }
  if (t < T.pen) { const p = tween(t, T.lapEnd + 0.1, T.pen - 0.16, ease.inOut); return { x: lerp(start.x, X0, p), y: CIR.y - 26 * Math.sin(PI * p), z: Z2, rot: turn(0, tangent(T.pen), p), glow: 0.55 }; }
  if (t < T.fold) { const X = penX(t), k = tween(t, T.land, T.land + 0.7, smooth), z = zoomHills(t); return { x: X - camX(t), y: lineY(X, t) - 6.2 * z * k - hop(t, T.hop2), z, rot: turn(tangent(t), 0, k), glow: 0.5 }; }
  const a = { x: penX(T.fold) - camX(T.fold), y: lineY(penX(T.fold), T.fold) - 6.2 * NEAR }, p = tween(t, T.fold, T.eye - 0.1, ease.inOut); return { x: lerp(a.x, EYE.x, p), y: lerp(a.y, EYE.y, p) - 260 * Math.sin(PI * p), z: lerp(NEAR, 9, p), rot: TAU * p, glow: 0.5 * (1 - p) };
}
const SEAT = { x: 318, y: 632 };
function pointerAt(t) {
  if (t < T.burst) return pointerEarly(t);
  const a = pointerEarly(T.burst);
  if (t < T.fly) { const p = tween(t, T.burst, T.burst + 0.95, ease.arriveLong), d = F.drift(t, 5, 7, 0.3); return { x: lerp(a.x, HOME.arrow.x + d.x, p), y: lerp(a.y, HOME.arrow.y + d.y, p), z: CLOSE }; }
  const follow = (u) => { const X = penX(u) - 330, y = lineY(Math.max(X, X1 + 30), u), z = zoomHills(u); return { x: X - camX(u) - 6 * z, y: y - 18.6 * z - hop(u, T.hop1), z }; };
  if (t < T.ride) { const p = tween(t, T.fly + 0.1, T.lap + 0.3, ease.inOut), d = F.drift(T.fly, 5, 7, 0.3), e = F.drift(t, 5, 4, 0.3); return { x: lerp(HOME.arrow.x + d.x, SEAT.x, p) + e.x * p, y: lerp(HOME.arrow.y + d.y, SEAT.y, p) + 230 * Math.sin(PI * p) + e.y * p, z: zoomOut(t) }; }
  if (t < T.fold) { const p = tween(t, T.ride, T.land - 0.1, ease.inOut), q = follow(t), e = F.drift(t, 5, 4, 0.3); return { x: lerp(SEAT.x + e.x, q.x, p), y: lerp(SEAT.y + e.y, q.y, p) - 60 * Math.sin(PI * p), z: q.z }; }
  const q = follow(T.fold), p = tween(t, T.fold, T.mouth, ease.inOut), L = logoPt([14.5, 6.5]); return { x: lerp(q.x, L[0], p), y: lerp(q.y, L[1] - 6, p) - 120 * Math.sin(PI * p), z: NEAR * (1 - tween(t, T.mouth - 0.75, T.mouth - 0.2, ease.inOutSoft)) };
}

// ================= 4. the line folds into the face =================
const LOGO = { open: [[[9.5, 12.4], [14.5, 6.5], [24.3, 23.3], [33.4, 23.3]], [[27.1, 12.4], [32.86, 6.5], [38.4, 12.4]]], shut: [[[9.5, 9.5], [14.5, 9.5], [24.3, 23.3], [33.4, 23.3]], [[27.1, 9.5], [32.86, 9.5], [38.4, 9.5]]] }, S = 14;
const logoPt = ([u, v]) => [W / 2 + (u - 24) * S, H / 2 - 10 + (v - 15) * S], EYE = { x: logoPt([32.86, 0])[0], y: logoPt([0, 10.4])[1] };
const resample = (pts, n) => Array.from({ length: n }, (_, i) => F.pointAt(pts, i / (n - 1)));
const N = 90, MOUTH = resample(LOGO.open[0].map(logoPt), N);
let ridgeLine = null; const ridgePts = () => (ridgeLine ||= Array.from({ length: N }, (_, i) => { const X = lerp(camX(T.fold), penX(T.fold), i / (N - 1)); return [X - camX(T.fold), lineY(X, T.fold)]; }));
function face(c, t) {
  if (t < T.fold) return;
  const p = tween(t, T.fold, T.mouth, ease.inOut), blink = tween(t, T.shut - 0.05, T.shut + 0.09, smooth) * (1 - tween(t, T.open - 0.04, T.open + 0.14, smooth)), nod = 12 * tween(t, T.eye, T.lock, ease.inOutSoft) * (1 - tween(t, T.lock, T.lock + 0.5, ease.arrive)), z = 1 + 0.012 * tween(t, T.lock, T.end, ease.linear);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2 - nod);
  const ink = F.rgba(F.mixColor(C.buddy, C.ink, tween(t, T.fold + 0.7, T.mouth, smooth)));
  if (p < 1) { const A = ridgePts(), swing = Math.sin(PI * p); path(c, A.map((a, i) => { const q = tween(p, 0.16 * (1 - i / N), 0.84 + 0.16 * (1 - i / N), smooth), m = mixPt(a, MOUTH[i], q); return [m[0], m[1] - 150 * swing * Math.sin(PI * i / N)]; }), lerp(9, 3 * S, tween(t, T.fold + 0.5, T.mouth, ease.inOut)), ink); }
  else path(c, LOGO.open[0].map((a, i) => logoPt(mixPt(a, LOGO.shut[0][i], blink))), 3 * S, C.ink);
  const e = tween(t, T.eye - 0.12, T.eye + 0.16, ease.arrive); // the triangle loses its floor and becomes the second eye
  if (e > 0) { const b = LOGO.open[1].map((a, i) => logoPt(mixPt(a, LOGO.shut[1][i], blink))), top = b[1]; path(c, b.map((q) => mixPt([lerp(top[0], q[0], 0.55), lerp(top[1], q[1], 0.75)], q, e)), lerp(34, 3 * S, e), F.rgba(F.mixColor(C.buddy, C.ink, tween(t, T.eye, T.eye + 0.3, smooth))), { a: clamp(e * 3) }); }
  c.restore();
}

// ================= the film =================
const world = (c, t) => { // everything after the burst
  if (t < T.burst + 1.2) { burst(c, t); return; }
  if (t > T.fold) page(c, 0.8);
  const drain = 1 - tween(t, T.fold, T.fold + 1.35, ease.inOutSoft); if (drain <= 0.003) return;
  const z = t < T.fly + 0.8 ? lerp(1.5, 1.03, tween(t, T.burst, T.burst + 1.9, ease.arriveLong)) : 1.03; const flat = tween(t, T.fold, T.fold + 1.3, ease.inOut), b = flat > 0 ? (X) => lerp(photoRidge(X), 700, flat) : bend(t); // the line lifts off and the hills lie down
  F.layer(c, { alpha: drain }, (o) => { o.save(); if (t < T.land) through(o, t, 0.35); o.translate(W / 2, H / 2); o.scale(z, z); o.translate(-W / 2, -H / 2); land(o, camX(t), b && ((X) => H / 2 + (b(X) - H / 2) / (flat > 0 ? 1 : z))); o.restore(); });
};
const film = F.defineFilm({
  title: 'HeyClicky: again.', duration: T.end, fps: 60, seed: 7, width: W, height: H,
  images: { land: 'assets/land.jpg' },
  fonts: [{ family: 'TeX', weight: 400, path: 'assets/MathJax_Main-Regular.otf' }, { family: 'TeX Italic', weight: 400, path: 'assets/MathJax_Math-Italic.otf' }],
  chapters: [['wait, what?', 0, T.click], ['again.', T.click, T.drop], ['silence', T.drop, T.burst], ['hey.', T.burst, T.fly], ['right here!', T.fly, T.pen], ['unrolled', T.pen, 20.2], ['hills', 20.2, T.fold], ['face', T.fold, T.lock], ['logo', T.lock, T.end]],
  music: { path: 'assets/music.wav', gain: 0.92 },
  cues: [
    ...CLICKS.slice(0, 5).map((t, i) => ({ t, type: 'tap', gain: 0.5 - 0.06 * i, pan: -0.1 })), { t: 7.86, type: 'tick', gain: 0.35 }, { t: 8.1, type: 'tick', gain: 0.4 }, { t: 8.96, type: 'thud', gain: 0.42 },
    { t: T.peek + 0.12, type: 'pop', gain: 0.4, pan: 0.1 }, { t: T.burst + 0.14, type: 'whoosh', gain: 0.5 }, { t: T.hey, type: 'pop', gain: 0.25, pan: -0.3 }, { t: T.seat - 0.1, type: 'whoosh', gain: 0.3, pan: -0.2 }, { t: T.lap + 0.06, type: 'pop', gain: 0.4, pan: -0.3 },
    { t: 20.45, type: 'whoosh', gain: 0.4, pan: 0.3 }, { t: T.hop1, type: 'tap', gain: 0.4, pan: 0.2 }, { t: T.hop2, type: 'tap', gain: 0.45, pan: 0.5 }, { t: T.mouth, type: 'tap', gain: 0.4 }, { t: T.eye, type: 'tap', gain: 0.45, pan: 0.2 }, { t: T.open, type: 'shimmer', gain: 0.3 },
  ],
  peaks: [{ from: 5.3, to: T.jam + 0.1, samples: 10 }, { from: T.drop, to: 9.15, samples: 24 }, { from: T.burst, to: 11.5, samples: 14 }, { from: T.fly, to: T.lap + 0.2, samples: 14 }, { from: T.ride + 0.3, to: T.land, samples: 18 }, { from: T.fold + 0.4, to: T.eye, samples: 12 }],
  scenes: [
    { id: 'pile', from: 0, to: 9.2, draw: pile },
    { id: 'empty', from: 9.2, to: T.burst + 1.2, draw: empty },
    { id: 'world', from: T.burst - 0.02, to: T.end + 1, draw: world },
    { id: 'hey', from: T.burst, to: T.fly + 0.5, draw: (c, t) => { words(c, 'hey.', { x: 130, y: 366, size: BIG, align: 'left' }, t, T.hey, T.fly - 0.2); if (t < T.fly) bars(c, t); } },
    { id: 'lecture', from: T.fly, to: T.fold, draw: (c, t) => { through(c, t); lecture(c, t); const a = lapAngle(t), off = tween(t, T.pen - 0.6, T.pen - 0.2, smooth); if (t > T.lap) ring(c, CIR.x, CIR.y, LAP, 2.6, C.buddy, { from: -a, to: 0, dash: [8, 7], a: 1 - off }); ringAndWave(c, t); tag(c, CIR.x, CIR.y + LAP + 19.5 * Z2, Z2, 'right here!', tween(t, T.lap, T.lap + 0.34, ease.arrive) * (1 - tween(t, T.pen - 0.55, T.pen - 0.25, ease.leave))); } },
    { id: 'unrolled', from: T.pen, to: 20.8, draw: (c, t) => { const k = 0.5 * tween(t, T.pen, T.pen + 0.5, smooth) * (1 - tween(t, 19.7, 20.5, smooth)); c.fillStyle = grad(c, 0, 830, 0, 1080, [[0, 'rgba(6,30,12,0)'], [0.45, `rgba(6,30,12,${k})`], [1, `rgba(6,30,12,${k * 1.1})`]]); c.fillRect(0, 830, W, 250); words(c, 'a wave is a circle, unrolled.', { x: W / 2, y: 990, size: CAP, color: '#ffffff' }, t, T.pen + 0.1, 19.75); } },
    { id: 'say', from: T.say, to: T.fold + 0.5, draw: (c, t) => words(c, 'you have a buddy in there.', { x: 900, y: 235, size: CAP }, t, T.say, T.fold - 0.15) },
    { id: 'face', from: T.fold, to: T.end + 1, draw: face },
    { id: 'friends', from: 0, to: T.end + 1, draw: (c, t) => { const b = buddyAt(t), p = pointerAt(t), gone = tween(t, T.eye - 0.1, T.eye + 0.08, smooth); if (t > T.fly && t < T.land) through(c, t); if (t > T.peek) buddy(c, b.x, b.y, b.z, { rot: b.rot, glow: b.glow, a: 1 - gone }); arrow(c, p.x, p.y, p.z); } },
  ],
  post: (c, t) => F.dither(c, 1.6, Math.round(t * 60)),
});
export default film;
