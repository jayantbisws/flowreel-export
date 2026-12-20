// One desk by one window. The sun crosses the sky once: that is one lifetime. On the desk a life's work is built, atom by atom.
// Path traced: sun and sky come in through the window, light bounces in the room, dust hangs in the beams.
// p0 sun direction, strength | p1 camera position, field of view | p2 look-at, focus | p3 position at the end of the shutter, aperture | p4 look-at at the end, dust
// p5 lamp strength, number of things, number of atoms, number of sticks | p6 atoms' centre, radius of everything | p7 night 0..1, haze, exposure of the sky, seed of the pages | p8 lens shift | p9 lamp bulb position, radius
const MAX = 400;
export const DESK = /* wgsl */`
struct Th { a: vec4f, b: vec4f, c: vec4f, d: vec4f } // d: a ball around the thing, tested first // a: centre / end A, kind | b: half size / end B, radius | c: turn, material, extra, extra
@group(0) @binding(1) var<storage, read_write> acc: array<vec4f>; @group(0) @binding(2) var<storage, read> th: array<Th>; @group(0) @binding(4) var<storage, read_write> guide: array<vec4f>;
struct Hit { t: f32, n: vec3f, m: i32, id: i32, l: vec3f }
struct Mat { col: vec3f, rough: f32, f0: f32, n: vec3f, em: vec3f, thin: f32 }
var<private> gD: vec3f; var<private> gA: vec3f; var<private> gN: vec4f;
const WX = 0.86; const WY0 = 0.98; const WY1 = 2.62; const GREEN = vec3f(0.181, 0.485, 0.0);
fn rot(v: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(c * v.x + s * v.z, v.y, c * v.z - s * v.x); }
fn slab(o: vec3f, d: vec3f, h: vec3f) -> vec2f { let i = 1.0 / d; let a = (-h - o) * i; let b = (h - o) * i; let lo = min(a, b); let u = max(a, b); return vec2f(max(max(lo.x, lo.y), lo.z), min(min(u.x, u.y), u.z)); }
fn ball(o: vec3f, d: vec3f, r: f32) -> f32 { let b = dot(o, d); let q = o - b * d; let h = r * r - dot(q, q); if (h < 0.0) { return -1.0; } return -b - sqrt(h); }
fn tube(ro: vec3f, rd: vec3f, pa: vec3f, pb: vec3f, r: f32) -> vec4f { // a cylinder with flat ends
  let ba = pb - pa; let oc = ro - pa; let bb = dot(ba, ba); let bd = dot(ba, rd); let bo = dot(ba, oc); let k2 = bb - bd * bd; let k1 = bb * dot(oc, rd) - bo * bd; let k0 = bb * dot(oc, oc) - bo * bo - r * r * bb; var h = k1 * k1 - k2 * k0; if (h < 0.0) { return vec4f(-1.0); } h = sqrt(h); var t = (-k1 - h) / k2; let y = bo + t * bd;
  if (y > 0.0 && y < bb) { return vec4f(t, (oc + t * rd - ba * y / bb) / r); } t = (select(bb, 0.0, y < 0.0) - bo) / bd; if (abs(k1 + k2 * t) < h) { return vec4f(t, ba * sign(y) / sqrt(bb)); } return vec4f(-1.0); }
var<private> hT: Hit;
fn one(ro: vec3f, rd: vec3f, i: i32) {
  let d = th[i].d; let oc = ro - d.xyz; let bb = dot(oc, rd); let cc = dot(oc, oc) - d.w * d.w; if (cc > 0.0 && bb > 0.0) { return; } let disc = bb * bb - cc; if (disc < 0.0 || -bb - sqrt(disc) > hT.t) { return; }
  var q: Th; q.a = th[i].a; q.b = th[i].b; q.c = th[i].c; let kind = i32(q.a.w);
  if (kind == 0) { let o = rot(ro - q.a.xyz, q.c.x); let d = rot(rd, q.c.x); let s = slab(o, d, q.b.xyz); if (s.x < s.y && s.x > 0.0002 && s.x < hT.t) { hT.t = s.x; let p = o + d * s.x; let e = abs(p / q.b.xyz); var n = vec3f(0.0); if (e.x > e.y && e.x > e.z) { n.x = sign(p.x); } else if (e.y > e.z) { n.y = sign(p.y); } else { n.z = sign(p.z); } hT.n = rot(n, -q.c.x); hT.m = i32(q.c.y); hT.id = i; hT.l = p; } }
  else if (kind == 1) { let o = ro - q.a.xyz; let t = ball(o, rd, q.b.w); if (t > 0.0002 && t < hT.t) { hT.t = t; hT.n = normalize(o + rd * t); hT.m = i32(q.c.y); hT.id = i; hT.l = o + rd * t; } }
  else if (kind == 2) { let t = tube(ro, rd, q.a.xyz, q.b.xyz, q.b.w); if (t.x > 0.0002 && t.x < hT.t) { hT.t = t.x; hT.n = normalize(t.yzw); hT.m = i32(q.c.y); hT.id = i; hT.l = ro + rd * t.x - q.a.xyz; } }
  else if (kind == 3) { // a leaf: a thin bent disc, pointing from A to B
    let ax = q.b.xyz - q.a.xyz; let L = length(ax); let u = ax / L; var s = normalize(cross(u, vec3f(sin(q.c.x), 0.35, cos(q.c.x)))); let n = cross(s, u); let o = ro - q.a.xyz; let dn = dot(rd, n); if (abs(dn) < 1e-4) { return; } var t = -dot(o, n) / dn; for (var k = 0; k < 2; k++) { let p = o + rd * t; let x = dot(p, u) / L; let y = dot(p, s); let bend = -0.22 * L * x * x + 0.9 * abs(y) * 0.25; t = -(dot(o, n) - bend) / dn; }
    if (t < 0.0002 || t > hT.t) { return; } let p = o + rd * t; let x = dot(p, u) / L; let y = dot(p, s); if (x < 0.0 || x > 1.0) { return; } let wd = q.b.w * pow(x, 0.55) * (1.0 - x) * 2.1; if (abs(y) > wd) { return; } hT.t = t; hT.n = normalize(n * -sign(dn) + s * 0.25 * sign(y) ); hT.m = i32(q.c.y); hT.id = i; hT.l = vec3f(x, y / q.b.w, q.c.z); }
  else if (kind == 4) { // the lamp shade: the upper part of a thin ball, open downwards along B
    let o = ro - q.a.xyz; let b = dot(o, rd); let w = o - b * rd; let hh = q.b.w * q.b.w - dot(w, w); if (hh < 0.0) { return; } let s = sqrt(hh); for (var k = 0; k < 2; k++) { let t = select(-b + s, -b - s, k == 0); if (t < 0.0002 || t > hT.t) { continue; } let p = o + rd * t; if (dot(p, q.b.xyz) > 0.12 * q.b.w) { continue; } hT.t = t; hT.n = normalize(p) * select(-1.0, 1.0, k == 0); hT.m = select(13, i32(q.c.y), k == 0); hT.id = i; hT.l = p; return; } }
}
fn trace(ro: vec3f, rd: vec3f, tmax: f32, shadow: bool) -> Hit {
   hT.t = tmax; hT.m = -1; let i = 1.0 / rd;
  // the shell of the room
  if (rd.y < 0.0) { let t = -ro.y * i.y; if (t > 0.0002 && t < hT.t) { hT.t = t; hT.n = vec3f(0.0, 1.0, 0.0); hT.m = 1; hT.l = ro + rd * t; } } else { let t = (3.05 - ro.y) * i.y; if (t < hT.t) { hT.t = t; hT.n = vec3f(0.0, -1.0, 0.0); hT.m = 0; hT.l = ro + rd * t; } }
  { let sx = select(-1.0, 1.0, rd.x > 0.0); let t = (2.15 * sx - ro.x) * i.x; if (t > 0.0002 && t < hT.t) { hT.t = t; hT.n = vec3f(-sx, 0.0, 0.0); hT.m = 0; hT.l = ro + rd * t; } }
  if (rd.z < 0.0) { let t = (-5.2 - ro.z) * i.z; if (t > 0.0002 && t < hT.t) { hT.t = t; hT.n = vec3f(0.0, 0.0, 1.0); hT.m = 0; hT.l = ro + rd * t; } }
  else { let t = -ro.z * i.z; if (t > 0.0002 && t < hT.t) { let p = ro + rd * t; if (abs(p.x) > WX || p.y < WY0 || p.y > WY1) { hT.t = t; hT.n = vec3f(0.0, 0.0, -1.0); hT.m = 0; hT.l = p; } else { // through the opening: its sides, then out
      var t2 = 1e9; var n = vec3f(0.0); let a = (select(-WX, WX, rd.x > 0.0) - ro.x) * i.x; let b = (select(WY0, WY1, rd.y > 0.0) - ro.y) * i.y; if (a < b) { t2 = a; n = vec3f(-sign(rd.x), 0.0, 0.0); } else { t2 = b; n = vec3f(0.0, -sign(rd.y), 0.0); } let q = ro + rd * t2; if (q.z < 0.26 && t2 < hT.t) { hT.t = t2; hT.n = n; hT.m = 2; hT.l = q; } else { hT.t = min(hT.t, tmax); if (hT.m >= 0) { hT.m = -1; hT.t = tmax; } } } } }
  let n0 = i32(U.p[5].y); var n1 = n0; let o = ro - U.p[6].xyz; let b = dot(o, rd); let w = o - b * rd; if (dot(w, w) < U.p[6].w * U.p[6].w && b < U.p[6].w) { n1 += i32(U.p[5].z + U.p[5].w); }
  for (var k = 0; k < n1; k++) { one(ro, rd, k); if (shadow && hT.m >= 0) { break; } }
  return hT;
}
// the world outside: sky, sun, and hills that go blue with distance
fn outside(rd: vec3f, disc: bool) -> vec3f {
  let s = normalize(U.p[0].xyz); let mu = max(dot(rd, s), 0.0); let up = clamp(s.y * 2.4, 0.0, 1.0); let low = 1.0 - up; let night = U.p[7].x; let y = rd.y;
  let top = mix(vec3f(0.16, 0.34, 0.66), vec3f(0.12, 0.20, 0.36), low); let hor = mix(vec3f(0.62, 0.74, 0.86), mix(vec3f(0.55, 0.42, 0.40), vec3f(1.5, 0.66, 0.24), pow(mu, 3.0)), low); var c = mix(hor, top, 1.0 - exp(-max(y, 0.0) * 3.4)); c += vec3f(1.6, 0.8, 0.32) * (pow(mu, 24.0) * 0.5 + pow(mu, 220.0) * 2.0) * mix(0.35, 1.0, low);
  let q = vec2f(atan2(rd.x, rd.z) * 2.2, y / (0.12 + abs(y))) ; let cl = fbm3(vec3f(q.x * 1.3 + 3.0, y * 9.0, 2.0 + U.p[7].w * 0.1), 5); c = mix(c, hor * 1.25 + vec3f(1.3, 0.55, 0.25) * low * pow(mu, 3.0), ss(0.52, 0.80, cl) * ss(0.02, 0.14, y) * 0.65);
  let nightC = mix(vec3f(0.018, 0.030, 0.060), vec3f(0.006, 0.011, 0.026), clamp(y * 2.0, 0.0, 1.0)); let st = hi(vec2i(floor(vec2f(q.x * 420.0, y * 900.0))), 9u); c = mix(c, nightC + vec3f(0.22) * step(0.9988, st) * step(0.05, y), night);
  if (disc) { c += vec3f(60.0, 36.0, 17.0) * ss(0.99965, 0.99985, mu) * (1.0 - night); }
  let az = atan2(rd.x, rd.z); for (var k = 4; k >= 0; k--) { let fk = f32(k); let r = -0.035 + fk * 0.018 + (0.05 + 0.028 * fk) * (fbm3(vec3f(az * (2.2 + (4.0 - fk) * 1.5) + fk * 9.0, fk, 0.5), 5) - 0.42); let e = ss(r + 0.0012, r - 0.0012, y); if (e > 0.0) { let haze = fk / 4.6; let tex = fbm3(vec3f(az * 60.0, y * 160.0, fk), 4); var h = mix(vec3f(0.035, 0.055, 0.028) * (0.5 + tex), hor * 0.62, 0.16 + 0.80 * haze); h += vec3f(0.7, 0.34, 0.12) * pow(mu, 8.0) * low * 0.4; h = mix(h, vec3f(0.006, 0.010, 0.018) * (1.0 + haze), night); if (k < 2) { h += vec3f(1.0, 0.6, 0.25) * step(0.9988, hi(vec2i(floor(vec2f(az * 420.0, y * 700.0))), 21u + u32(k))) * night * 1.4; } c = mix(c, h, e); } }
  return c * U.p[7].z;
}
fn bumps(p: vec3f, f: f32) -> vec3f { return vec3f(vn3(p * f), vn3(p * f + 7.0), vn3(p * f + 13.0)) - 0.5; }
fn wood(l: vec3f, dark: vec3f, pale: vec3f) -> vec3f { let g = fbm3(vec3f(l.x * 1.6, l.y * 14.0, l.z * 11.0) + 0.6 * fbm3(l * 2.2, 3), 5); let r = abs(fract(g * 7.0) - 0.5) * 2.0; let f = vn3(vec3f(l.x * 22.0, l.y * 240.0, l.z * 300.0)); return mix(dark, pale, 0.25 + 0.55 * r * g + 0.35 * (f - 0.5)) ; }
fn mat(h: Hit, p: vec3f) -> Mat {
  var m: Mat; m.n = h.n; m.rough = 0.9; m.f0 = 0.03; let k = h.m; let id = u32(max(h.id, 0));
  if (k == 0) { let a = fbm3(p * 1.4, 5); let f = vn3(p * 90.0) * 0.5 + vn3(p * 220.0) * 0.5; m.col = vec3f(0.50, 0.485, 0.455) * (0.72 + 0.46 * a) * (0.93 + 0.14 * f); m.n = normalize(h.n + 0.10 * bumps(p, 60.0) + 0.05 * bumps(p, 14.0)); }
  else if (k == 1) { let b = floor(p.x / 0.16); let l = vec3f(p.z + b * 3.7, b, p.x); m.col = wood(l, vec3f(0.075, 0.040, 0.020), vec3f(0.26, 0.155, 0.082)) * (0.75 + 0.5 * hi(vec2i(i32(b), 3), 4u)); let j = abs(fract(p.x / 0.16) - 0.5); m.col *= 1.0 - 0.8 * ss(0.484, 0.497, j); m.rough = 0.34; m.f0 = 0.045; m.n = normalize(h.n + 0.03 * bumps(p, 30.0)); }
  else if (k == 2) { m.col = vec3f(0.60, 0.585, 0.55) * (0.8 + 0.3 * fbm3(p * 6.0, 4)); m.rough = 0.5; }
  else if (k == 3) { m.col = wood(h.l, vec3f(0.085, 0.042, 0.020), vec3f(0.36, 0.205, 0.105)) * (0.82 + 0.3 * vn3(p * 9.0)); m.rough = 0.24 + 0.25 * vn3(p * 17.0); m.f0 = 0.05; m.n = normalize(h.n + 0.035 * bumps(p * vec3f(0.3, 1.0, 1.0), 60.0)); }
  else if (k == 4) { // paper with lines of working
    m.col = vec3f(0.70, 0.67, 0.60) * (0.93 + 0.10 * vn3(h.l * 60.0)); if (h.n.y > 0.5) { let b = th[h.id].b.xyz; let u = h.l.x / b.x; let v = h.l.z / b.z; let row = floor((v + 1.0) * 11.0); let f = fract((v + 1.0) * 11.0); let len = 0.15 + 0.75 * hi(vec2i(i32(row), h.id), 31u); let w = vn3(vec3f(u * 34.0, row * 3.0, f32(h.id))); let sc = vn3(vec3f(u * 90.0, (v + 1.0) * 60.0, 2.0)); if (abs(v) < 0.86 && u > -0.82 && u < -0.82 + 1.64 * len && f > 0.25 && f < 0.75 && w > 0.28 && sc > 0.44) { m.col *= 0.16; } } else { m.col *= 0.72 + 0.3 * hi(vec2i(i32(floor(h.l.y * 900.0)), h.id), 7u); } }
  else if (k >= 5 && k <= 8) { var c = vec3f(0.06, 0.085, 0.10); if (k == 6) { c = vec3f(0.22, 0.045, 0.025); } else if (k == 7) { c = vec3f(0.30, 0.20, 0.085); } else if (k == 8) { c = vec3f(0.035, 0.07, 0.045); } m.col = c * (0.8 + 0.5 * vn3(p * 160.0)); m.rough = 0.6; let b = th[h.id].b.xyz; if (abs(h.n.y) < 0.5 && abs(h.l.y) < b.y - 0.0035 && (abs(h.l.x) > b.x * 0.999 || h.l.z < 0.0)) { if (th[h.id].c.z > 0.5) { m.col = vec3f(0.62, 0.57, 0.47) * (0.65 + 0.5 * hi(vec2i(i32(floor(h.l.y * 1400.0)), h.id), 8u)); } } }
  else if (k == 9) { m.col = vec3f(0.10, 0.10, 0.105) * (0.9 + 0.2 * vn3(p * 300.0)); m.rough = 0.30; m.f0 = 0.10; } // painted metal
  else if (k == 10) { m.col = vec3f(0.62, 0.60, 0.56); m.rough = 0.16; m.f0 = 0.55; m.n = normalize(h.n + 0.02 * bumps(p, 400.0)); } // steel
  else if (k == 11) { m.col = mix(vec3f(0.56, 0.53, 0.48), vec3f(0.70, 0.67, 0.61), vn3(p * 40.0)); m.rough = 0.20; m.f0 = 0.05; } // glazed mug
  else if (k == 12) { m.col = mix(vec3f(0.028, 0.085, 0.020), vec3f(0.075, 0.17, 0.035), fbm3(vec3f(h.l.x * 5.0, h.l.y * 9.0, h.l.z), 3)) * (1.0 - 0.4 * ss(0.05, 0.0, abs(h.l.y))); m.rough = 0.32; m.f0 = 0.045; m.thin = 1.0; }
  else if (k == 13) { m.col = vec3f(0.75, 0.70, 0.60); m.em = vec3f(1.0, 0.58, 0.24) * U.p[5].x * 0.35; m.rough = 0.6; }
  else if (k == 14) { m.em = vec3f(1.0, 0.62, 0.28) * U.p[5].x * 9.0; m.col = vec3f(0.8); }
  else if (k == 15) { m.col = vec3f(0.30, 0.115, 0.060) * (0.75 + 0.5 * fbm3(p * 22.0, 4)); m.rough = 0.85; } // clay pot
  else if (k == 16) { let u = th[h.id].c.z; let v = fbm3(h.l * 90.0, 4); m.col = mix(vec3f(0.60, 0.585, 0.55), GREEN * 0.82 + 0.010, u) * (0.86 + 0.28 * v); m.rough = 0.22 + 0.16 * v; m.f0 = 0.055; m.n = normalize(h.n + 0.05 * bumps(h.l, 160.0)); } // atoms: lacquered wood, white or green
  else if (k == 17) { m.col = vec3f(0.16, 0.15, 0.14) * (0.7 + 0.6 * vn3(p * 260.0)); m.rough = 0.95; } // cloth
  return m;
}
fn sunC() -> vec3f { let y = clamp(normalize(U.p[0].xyz).y * 2.4, 0.0, 1.0); return mix(vec3f(1.0, 0.44, 0.15), vec3f(1.0, 0.82, 0.60), y) * U.p[0].w; }
// light reaching a point from the sun (0), the sky in the window (1) and the lamp (2). kind 3: sun on dust
fn lights(p: vec3f, n: vec3f, thin: bool, first: i32, last: i32) -> vec3f {
  var L = vec3f(0.0); for (var k = first; k <= last; k++) { var w = vec3f(0.0, 0.0, 1.0); var far = 60.0; var e = vec3f(0.0);
    if (k == 0 || k == 3) { if (U.p[0].w <= 0.0) { continue; } let s = normalize(U.p[0].xyz); w = normalize(s + onb(s) * vec3f(disk() * 0.011, 0.0)); e = sunC() / PI; }
    else if (k == 1) { let r = rnd2(); let d = vec3f((r.x * 2.0 - 1.0) * WX, mix(WY0, WY1, r.y), 0.13) - p; let l2 = dot(d, d); w = d / sqrt(l2); if (w.z <= 0.0) { continue; } e = vec3f(w.z / l2 * (4.0 * WX * (WY1 - WY0) * 0.5) / PI); }
    else { if (U.p[5].x <= 0.0) { continue; } let b = U.p[9]; let z = rnd() * 2.0 - 1.0; let a = rnd() * 2.0 * PI; let d = b.xyz + b.w * vec3f(sqrt(1.0 - z * z) * cos(a), z, sqrt(1.0 - z * z) * sin(a)) - p; let l2 = dot(d, d); let l = sqrt(l2); w = d / l; far = l - b.w * 2.1; e = vec3f(1.0, 0.58, 0.24) * U.p[5].x * 9.0 * b.w * b.w / max(l2, 0.01); }
    var c = dot(n, w); if (thin) { c = abs(c) * 0.75; } if (k == 3) { c = 1.0; } if (c <= 0.0) { continue; } let h = trace(p, w, far, true); if (h.m >= 0) { continue; } if (k == 1) { e *= outside(w, false); } L += e * c; }
  return L; }
fn radiance(ro0: vec3f, rd0: vec3f) -> vec3f {
  var ro = ro0; var rd = rd0; var t = vec3f(1.0); var L = vec3f(0.0); gD = vec3f(0.0); gA = vec3f(0.0); gN = vec4f(0.0, 0.0, 0.0, 9.0); var onD = false; var spec = true; var dust = vec4f(0.0);
  for (var b = 0; b < 5; b++) {
    let h = trace(ro, rd, 60.0, false);
    if (b == 0 && U.p[4].w > 0.0) { // dust in the beam
      let far = min(h.t, 6.0); let s = rnd() * far; let p = ro + rd * s; let dens = U.p[4].w * (0.35 + 1.3 * fbm3(p * 1.7 + vec3f(0.0, -U.t * 0.04, U.t * 0.03), 3)); let g = 0.62; let c = dot(rd, normalize(U.p[0].xyz)); let ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) * 0.08; let w = normalize(U.p[0].xyz); if (w.z > 0.0 && U.p[0].w > 0.0) { let mote = 1.0 + 9.0 * step(0.997, hi3(vec3i(floor(p * 190.0)), 3u)); dust = vec4f(p, dens * far * ph * mote * PI); } }
    var miss = h.m < 0; if (miss) { if (spec) { var s = outside(rd, b == 0); if (b > 0) { s = min(s, vec3f(6.0)); } if (onD) { gD += t * s; } else { L += t * s; } } }
        var go = !miss; var nl = vec3f(0.0); var two = false; var dif = false;
    if (!miss) {
    let p = ro + rd * h.t; let m = mat(h, p); if (b == 0) { gN = vec4f(h.n, log(h.t)); } if (spec || h.m != 14) { let e = t * m.em; if (onD) { gD += min(e, vec3f(2.0)); } else { L += e; } }
    var n = m.n; if (dot(n, rd) > 0.0) { n = h.n; } if (dot(n, rd) > 0.0) { n = -n; } let ci = max(dot(n, -rd), 0.0); let fr = m.f0 + (1.0 - m.f0) * pow(1.0 - ci, 5.0) * (1.0 - m.rough); var ps = clamp(max(fr, 0.25), 0.0, 0.9); if (m.rough > 0.7) { ps = 0.0; }
    if (rnd() < ps) { var r = reflect(rd, n); r = normalize(r + m.rough * m.rough * 1.1 * (cosdir(n) - 0.2 * n)); if (dot(r, h.n) <= 0.0) { go = false; } t *= fr / ps; ro = p + h.n * 0.0006; rd = r; spec = true; }
    else { two = m.thin > 0.5; dif = true; if (!onD) { onD = true; gA = t * m.col; if (b > 0) { gN = vec4f(gN.xyz, gN.w); } t = vec3f(1.0 / (1.0 - ps)); } else { t *= m.col / (1.0 - ps); }
      ro = p + n * 0.0008; rd = cosdir(n); nl = n; spec = false; } }
    // the shadow rays of this step, all through one place: dust first, then sun, sky and lamp on the surface
    for (var k = 0; k < 2; k++) { let d = k == 0; if (d && !(b == 0 && dust.w > 0.0)) { continue; } if (!d && !dif) { continue; } let q = lights(select(ro, dust.xyz, d), select(nl, vec3f(0.0, 0.0, 1.0), d), two && !d, select(0, 3, d), select(2, 3, d)); if (d) { L += q * dust.w; } else { gD += min(t * q, vec3f(10.0)); } }
    if (!go) { break; }
    if (b > 1) { let q = max(t.x, max(t.y, t.z)); if (rnd() > q) { break; } t /= max(q, 0.05); }
  }
  return min(L, vec3f(40.0));
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = u32(U.res.x); let H = u32(U.res.y); if (g.x >= W || g.y >= H) { return; } seed(g.xy, u32(U.pass0)); var s = vec3f(0.0); var sD = vec3f(0.0); var sA = vec3f(0.0); var sN = vec4f(0.0); var nD = 0.0;
  for (var i = 0; i < i32(U.spp); i++) { let k = (rnd() + rnd()) * 0.5; let pos = mix(U.p[1].xyz, U.p[3].xyz, k); let at = mix(U.p[2].xyz, U.p[4].xyz, k); let f = normalize(at - pos); let r = normalize(cross(vec3f(0.0, 1.0, 0.0), f)); let u = cross(f, r); let uv = (vec2f(g.xy) + rnd2() - U.res * 0.5) / U.res.x; let sh = U.p[8].xy; let d = normalize(f * U.p[1].w + r * (uv.x + sh.x) - u * (uv.y + sh.y)); let fp = pos + d * (U.p[2].w / dot(d, f)); let l = disk() * U.p[3].w; let o = pos + r * l.x + u * l.y;
    s += radiance(o, normalize(fp - o)); sD += min(gD, vec3f(14.0)); if (gA.x + gA.y + gA.z > 0.0) { nD += 1.0; sA += gA; } sN += gN; }
  let i = g.x + g.y * W; let N = W * H; let first = U.pass0 == 0.0; acc[i] = select(acc[i] + vec4f(s, U.spp), vec4f(s, U.spp), first); guide[i] = select(guide[i] + vec4f(sD, nD), vec4f(sD, nD), first); guide[i + N] = select(guide[i + N] + vec4f(sA, 0.0), vec4f(sA, 0.0), first); guide[i + 2u * N] = select(guide[i + 2u * N] + sN, sN, first);
}
`;
// ---------- what stands on the desk ----------
// the shape of carbon 60: sixty atoms, ninety sticks, a closed ball
function c60() { const g = (1 + Math.sqrt(5)) / 2, P = [], base = [[0, 1, 3 * g], [1, 2 + g, 2 * g], [g, 2, 2 * g + 1]]; for (const b of base) for (let s = 0; s < 8; s++) { const v = b.map((a, i) => (s >> i & 1 ? -a : a)); for (let r = 0; r < 3; r++) { const q = [v[r], v[(r + 1) % 3], v[(r + 2) % 3]]; if (!P.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-6)) P.push(q); } } const R = Math.hypot(...P[0]), B = []; P.forEach((a, i) => P.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 2.01) B.push([i, j]); })); const tilt = (v) => { const a = 0.35, c = Math.cos(a), s = Math.sin(a); return [v[0], c * v[1] - s * v[2], s * v[1] + c * v[2]].map((x) => x / R); }; return { P: P.map(tilt), B }; }
const MOL = c60(), ORDER = MOL.P.map((p, i) => [p[1] + 0.12 * Math.sin(Math.atan2(p[2], p[0])), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i), RANK = []; ORDER.forEach((i, k) => { RANK[i] = k; });
// state: built 0..1, spin, pages 0..1 (how high the work has piled up), green 0..1 (how much of the ball is lit up as computed)
export function things({ built = 1, spin = 0, pages = 0.5, green = 0, chair = 0 }) {
  const L = [], hyp = (v) => Math.hypot(...v), mid = (a, b) => a.map((v, i) => (v + b[i]) / 2), box = (c, h, turn, m, x = 0) => L.push([...c, 0, ...h, 0, turn, m, x, 0, ...c, hyp(h) + 1e-3]), sph = (c, r, m, x = 0) => L.push([...c, 1, 0, 0, 0, r, 0, m, x, 0, ...c, r + 1e-3]), cyl = (a, b, r, m, x = 0) => L.push([...a, 2, ...b, r, 0, m, x, 0, ...mid(a, b), hyp(a.map((v, i) => v - b[i])) / 2 + r + 1e-3]), rnd = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  // window frame and sill
  for (const x of [-0.83, 0, 0.83]) box([x, 1.8, 0.13], [0.03, 0.82, 0.035], 0, 2); for (const y of [1.01, 2.04, 2.59]) box([0, y, 0.13], [0.86, 0.028, 0.03], 0, 2); box([0, 0.955, -0.03], [0.98, 0.022, 0.15], 0, 2);
  // desk
  const D = 0.76; box([0, D - 0.02, -0.62], [1.0, 0.022, 0.40], 0, 3); box([0, D - 0.10, -0.62], [0.93, 0.055, 0.35], 0, 3); for (const x of [-0.92, 0.92]) for (const z of [-0.96, -0.28]) box([x, 0.34, z], [0.035, 0.36, 0.035], 0, 3); box([-0.5, D - 0.1, -0.975], [0.3, 0.04, 0.008], 0, 3); cyl([-0.5, D - 0.1, -0.985], [-0.5, D - 0.1, -1.005], 0.014, 10);
  // books, left; a pile of paper that grows with the work, right
  const by = [[0.15, 0.026, 0.11, 5], [0.145, 0.018, 0.105, 7], [0.13, 0.030, 0.10, 6], [0.12, 0.016, 0.09, 8]]; let y = D; by.forEach(([w, h, d, m], i) => { box([-0.70 + 0.01 * rnd(i), y + h, -0.50], [w, h, d], 0.12 + 0.3 * (rnd(i + 9) - 0.5), m, 1); y += 2 * h; });
  const n = Math.round(2 + 16 * pages); y = D; for (let i = 0; i < n; i++) { const h = 0.004 + 0.004 * rnd(i + 30); box([0.70 + 0.016 * (rnd(i + 50) - 0.5), y + h, -0.56 + 0.016 * (rnd(i + 70) - 0.5)], [0.105, h, 0.148], 0.10 * (rnd(i + 90) - 0.5) - 0.12, 4); y += 2 * h; }
  box([-0.22, D + 0.0012, -0.84], [0.105, 0.0012, 0.148], 0.22, 4); box([0.05, D + 0.0012, -0.87], [0.105, 0.0012, 0.148], -0.16, 4); box([-0.09, D + 0.0032, -0.80], [0.105, 0.0009, 0.148], 0.04, 4); cyl([-0.10, D + 0.009, -0.90], [0.02, D + 0.009, -0.80], 0.0045, 9);
  cyl([0.40, D, -0.83], [0.40, D + 0.092, -0.83], 0.041, 11); cyl([0.40, D + 0.0921, -0.83], [0.40, D + 0.0925, -0.83], 0.036, 9);
  // lamp
  const A = [-0.46, D + 0.02, -0.40], E1 = [-0.60, D + 0.40, -0.38], E2 = [-0.30, D + 0.66, -0.50]; cyl([A[0], D, A[2]], [A[0], D + 0.022, A[2]], 0.085, 9); cyl(A, E1, 0.009, 9); cyl(E1, E2, 0.009, 9); sph(E1, 0.017, 10); sph(E2, 0.015, 10); const S = [E2[0] + 0.05, E2[1] - 0.05, E2[2] - 0.02], dir = [0.34, -0.93, -0.12]; L.push([...S, 4, ...dir, 0.095, 0, 9, 0, 0, ...S, 0.1]); const bulb = [S[0] + dir[0] * 0.015, S[1] + dir[1] * 0.015, S[2] + dir[2] * 0.015]; sph(bulb, 0.030, 14);
  // plant on the sill
  const pot = [0.68, 0.977, -0.06]; cyl(pot, [pot[0], pot[1] + 0.13, pot[2]], 0.065, 15); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.16 + 0.15 * rnd(i + 3), up = 0.16 + 0.34 * rnd(i + 13), s = [pot[0] + 0.02 * Math.cos(a), pot[1] + 0.13, pot[2] + 0.02 * Math.sin(a)], m = [pot[0] + r * 0.42 * Math.cos(a), pot[1] + 0.13 + up, pot[2] + r * 0.30 * Math.sin(a) - 0.02], e = [pot[0] + (r + 0.12) * Math.cos(a), pot[1] + 0.13 + up - 0.02 + 0.12 * rnd(i + 23), pot[2] + (r + 0.05) * 0.6 * Math.sin(a) - 0.03]; cyl(s, m, 0.003, 12); L.push([...m, 3, ...e, 0.050, a, 12, i, 0, ...mid(m, e), hyp(m.map((v, j) => v - e[j])) / 2 + 0.06]); }
  // an empty chair, pushed back from the desk
  const cx = 0.60 + chair, cz = -1.40, tn = -0.52, R = (x, z) => [cx + Math.cos(tn) * x - Math.sin(tn) * z, cz + Math.sin(tn) * x + Math.cos(tn) * z]; { const q = (x, yy, z, h, m) => { const [a, b] = R(x, z); box([a, yy, b], h, tn, m); }; q(0, 0.455, 0, [0.21, 0.02, 0.20], 3); q(0, 0.48, 0, [0.19, 0.014, 0.18], 17); for (const a of [-0.185, 0.185]) for (const b of [-0.175, 0.175]) q(a, 0.22, b, [0.016, 0.22, 0.016], 3); for (const a of [-0.19, 0.19]) q(a, 0.68, -0.185, [0.015, 0.24, 0.014], 3); q(0, 0.86, -0.185, [0.19, 0.055, 0.011], 3); q(0, 0.70, -0.185, [0.19, 0.022, 0.009], 3); }
  // the work: a ball of sixty atoms on a stand
  const C = [0.10, D + 0.40, -0.56], RR = 0.262; cyl([C[0], D, C[2]], [C[0], D + 0.018, C[2]], 0.075, 9); cyl([C[0], D + 0.018, C[2]], [C[0], C[1] - RR - 0.01, C[2]], 0.006, 10);
  const things = L.length, have = built * 62, cs = Math.cos(spin), sn = Math.sin(spin), at = MOL.P.map((p) => [C[0] + RR * (cs * p[0] + sn * p[2]), C[1] + RR * p[1], C[2] + RR * (cs * p[2] - sn * p[0])]), grown = (k) => Math.max(0, Math.min(1, have - k)); let atoms = 0, sticks = 0;
  MOL.P.forEach((_, i) => { const g = grown(RANK[i]); if (g > 0.01) { sph(at[i], 0.034 * g, 16, RANK[i] >= 62 * (1 - green) ? 1 : 0); atoms++; } });
  MOL.B.forEach(([i, j]) => { const a = RANK[i] < RANK[j] ? i : j, b = a === i ? j : i, g = grown(RANK[b]); if (g > 0.01) { cyl(at[a], at[a].map((v, k) => v + (at[b][k] - v) * g), 0.0085, 10); sticks++; } });
  return { data: new Float32Array(L.flat()), things, atoms, sticks, centre: [...C, RR + 0.04], bulb: [...bulb, 0.030] };
}
