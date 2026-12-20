// flowreel core: time, easing, tracks, random, colour, camera.
// Runs unchanged in Node and in the browser. No dependencies.

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? (v >= b ? 1 : 0) : clamp((v - a) / (b - a)));
export const remap = (v, a, b, c, d, e = (x) => x) => lerp(c, d, e(invLerp(a, b, v)));
export const smooth = (t) => t * t * (3 - 2 * t);

// cubic-bezier easing, same meaning as CSS cubic-bezier(x1, y1, x2, y2)
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const fx = (t) => ((ax * t + bx) * t + cx) * t;
  const fy = (t) => ((ay * t + by) * t + cy) * t;
  const dfx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = fx(t) - x;
      if (Math.abs(e) < 1e-5) break;
      const d = dfx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return fy(clamp(t));
  };
}

// The easing vocabulary of the style. Names say what they are for.
export const ease = {
  linear: (t) => t,
  // leaving a scene: accelerate the whole way, top speed at the handoff (measured: easeInQuad)
  leave: (t) => t * t,
  leaveHard: (t) => t * t * t,
  // arriving: long, soft landing with no overshoot
  arrive: (t) => 1 - (1 - t) ** 3,
  arriveLong: (t) => 1 - (1 - t) ** 5,
  // the opening settle: fast attack (peak speed near 28%), long tail
  settle: bezier(0.3, 0.0, 0.1, 1.0),
  // moves that start and end inside one scene
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  inOutSoft: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  // zoom-through transitions: slow start, violent middle
  through: (t) => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
  expoOut: (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)),
  expoIn: (t) => (t === 0 ? 0 : 2 ** (10 * t - 10)),
};

// tween(t, start, end, easing) -> 0..1 progress of a move that runs from start to end (seconds)
export const tween = (t, t0, t1, e = ease.arrive) => e(invLerp(t0, t1, t));
// value between a and b while time runs t0..t1
export const move = (t, t0, t1, a, b, e = ease.arrive) => lerp(a, b, tween(t, t0, t1, e));
// start time of item i in a staggered entrance (measured default: 0.13 s apart)
export const stagger = (t0, i, gap = 0.13) => t0 + i * gap;
// 0 before a, 1 between, 0 after b, with soft edges of length fadeIn / fadeOut
export const windowed = (t, a, b, fadeIn = 0.3, fadeOut = 0.3) => Math.min(tween(t, a, a + fadeIn, smooth), 1 - tween(t, b - fadeOut, b, smooth));

// Keyframe track. keys: [{ t, v, ease }] where v is a number or an object of numbers.
// The ease of a key shapes the move that ARRIVES at that key.
export function track(keys) {
  const ks = [...keys].sort((a, b) => a.t - b.t);
  const mix = (a, b, p) => {
    if (typeof a === 'number') return lerp(a, b, p);
    const o = {};
    for (const k in a) o[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? lerp(a[k], b[k], p) : p < 1 ? a[k] : b[k];
    return o;
  };
  return (t) => {
    if (t <= ks[0].t) return ks[0].v;
    const last = ks[ks.length - 1];
    if (t >= last.t) return last.v;
    let i = 1;
    while (ks[i].t < t) i++;
    const a = ks[i - 1], b = ks[i];
    return mix(a.v, b.v, (b.ease || ease.inOut)(invLerp(a.t, b.t, t)));
  };
}

// Deterministic random numbers: the same seed always gives the same film.
export function rng(seed = 1) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.int = (a, b) => Math.floor(next.range(a, b + 1));
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  next.sign = () => (next() < 0.5 ? -1 : 1);
  return next;
}
export const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
// smooth 1-D value noise, -1..1, for idle drift ("nothing is ever fully frozen")
export function noise(x, seed = 0) {
  const i = Math.floor(x), f = x - i;
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), smooth(f)) * 2 - 1;
}
// slow organic offset for an element: drift(t, id) -> { x, y } in px
export const drift = (t, id = 0, amount = 8, speed = 0.25) => ({ x: noise(t * speed, id * 2 + 1) * amount, y: noise(t * speed + 40, id * 2 + 2) * amount });

// Colour helpers. Colours are '#rrggbb' strings or [r, g, b] arrays.
export function rgb(c) {
  if (Array.isArray(c)) return c;
  let h = c.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export const rgba = (c, a = 1) => {
  const [r, g, b] = rgb(c);
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${clamp(a).toFixed(4)})`;
};
export const mixColor = (a, b, t) => {
  const A = rgb(a), B = rgb(b);
  return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)];
};
export const luminance = (c) => {
  const [r, g, b] = rgb(c).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const saturation = (c) => {
  const [r, g, b] = rgb(c).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  return mx === 0 ? 0 : (mx - mn) / mx;
};

// Camera. A camera is { x, y, zoom }: the world point at the centre of the frame and the scale.
// depth 1 is the subject plane. depth > 1 is nearer (moves more), depth < 1 is farther (moves less).
export function applyCamera(ctx, film, cam, depth = 1) {
  const z = 1 + (cam.zoom - 1) * depth;
  ctx.translate(film.width / 2, film.height / 2);
  ctx.scale(z, z);
  ctx.translate(-cam.x * depth - (film.width / 2) * (1 - depth), -cam.y * depth - (film.height / 2) * (1 - depth));
}
export function withCamera(ctx, film, cam, depth, fn) {
  ctx.save();
  applyCamera(ctx, film, cam, depth);
  fn(ctx);
  ctx.restore();
}

// Film definition. Scenes may overlap in time: that is how one-shot transitions are built.
export function defineFilm(def) {
  const film = { width: 1080, height: 1920, fps: 30, seed: 1, fonts: [], cues: [], ...def };
  if (!film.duration) film.duration = Math.max(...film.scenes.map((s) => s.to));
  film.frames = Math.round(film.duration * film.fps);
  film.sceneAt = (t) => film.scenes.filter((s) => t >= s.from && t < s.to);
  // motion-blur samples for the frame at time t: calm frames need 1, peaks need many
  film.samplesAt = (t) => {
    if (typeof def.samples === 'function') return def.samples(t);
    for (const p of film.peaks || []) if (t >= p.from && t <= p.to) return p.samples || 8;
    return 1;
  };
  film.draw = (ctx, t) => {
    if (def.background) def.background(ctx, t, film);
    for (const s of film.scenes) {
      if (t < s.from || t >= s.to) continue;
      ctx.save();
      s.draw(ctx, t, { film, local: t - s.from, p: invLerp(s.from, s.to, t), scene: s });
      ctx.restore();
    }
    if (def.overlay) def.overlay(ctx, t, film);
  };
  // lens effects on the finished frame (bloom): runs once, after motion blur
  film.finish = (ctx, t) => { if (def.post) { ctx.save(); def.post(ctx, t, film); ctx.restore(); } };
  return film;
}
