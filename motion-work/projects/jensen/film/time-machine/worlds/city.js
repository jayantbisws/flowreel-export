// The virtual city, path traced: every ray walks a grid of blocks, hits facades, streets, trees and cars, and carries real light back.
// p0 sun direction, strength | p1 camera position A, field of view | p2 look-at A, focus distance | p3 position B, aperture | p4 look-at B, hero speed
// p5 wave radius, wave centre x z, lit windows | p6 scan strength, ghosts, path, hero on | p7 grain of the unfinished world, fog, hero z at t, haze glow
const SHARED = /* wgsl */`
const P = 48.0; const ROAD = 8.0; const BH = 12.0; const TOP = 230.0;
const OX = 60; const OZ = 70; const NX = 121u; const NZ = 141u;
const GREEN = vec3f(0.181, 0.485, 0.0); // #76b900 in linear light
struct Hit { t: f32, n: vec3f, kind: i32, cell: vec2i, k: i32, a: vec4f, lp: vec3f }
struct Mat { col: vec3f, em: vec3f, n: vec3f, rough: f32, f0: f32, glass: f32 }
var<private> now: f32;

fn rise0(c: vec2i) -> f32 { let w = (vec2f(c) + 0.5) * P - U.p[5].yz; let d = length(w) + 26.0 * (hi(c, 77u) - 0.5); return clamp((U.p[5].x - d) / 90.0, 0.0, 1.0); }
fn grow(x: f32) -> f32 { let q = 1.0 - x; return 1.0 - q * q * q * q; }
fn tall(c: vec2i) -> f32 { let d = length(vec2f(c) - vec2f(0.0, 5.0)); let r = hi(c, 11u); return (14.0 + 128.0 * pow(r, 1.7)) * (0.42 + 0.95 * exp(-d * d / 60.0)) * select(1.0, 0.62, c.x == 0 || c.x == -1); }
fn kindOf(c: vec2i) -> i32 { let r = hi(c, 5u); if (r < 0.07 && abs(c.x) > 1) { return 2; } return select(1, 0, r < 0.62); }
struct Bx { c: vec3f, h: vec3f, ok: bool }
fn boxOf(c: vec2i, kind: i32, k: i32, g: f32) -> Bx {
  let o = (vec2f(c) + 0.5) * P; let H = tall(c) * g; var b: Bx; b.ok = true;
  if (kind == 0) {
    let hp = (7.0 + 9.0 * hi(c, 21u)) * g; let w = vec2f(7.0 + 3.6 * hi(c, 22u), 7.0 + 3.6 * hi(c, 23u)); let top = max(H, hp + 3.0); let off = (vec2f(hi(c, 24u), hi(c, 25u)) - 0.5) * (vec2f(BH) - w) * 1.5;
    if (k == 0) { b.c = vec3f(o.x, hp * 0.5, o.y); b.h = vec3f(BH, hp * 0.5, BH); }
    else if (k == 1) { b.c = vec3f(o.x + off.x, (hp + top) * 0.5, o.y + off.y); b.h = vec3f(w.x, (top - hp) * 0.5, w.y); }
    else if (k == 2) { let e = (4.0 + 12.0 * hi(c, 26u)) * g; b.c = vec3f(o.x + off.x, top + e * 0.5, o.y + off.y); b.h = vec3f(w.x * 0.72, e * 0.5, w.y * 0.72); }
    else if (k == 3) { let e = (4.0 + 12.0 * hi(c, 26u)) * g; b.c = vec3f(o.x + off.x + w.x * 0.2, top + e + 1.2, o.y + off.y); b.h = vec3f(w.x * 0.3, 1.2, w.y * 0.36); b.ok = g > 0.6; }
    else if (k == 4) { let e = (4.0 + 12.0 * hi(c, 26u)) * g; b.c = vec3f(o.x + off.x - w.x * 0.3, top + e + 8.0, o.y + off.y); b.h = vec3f(0.16, 8.0, 0.16); b.ok = g > 0.8 && hi(c, 27u) < 0.45; }
    else { b.ok = false; }
  } else if (kind == 1) {
    if (k < 4) { let s = vec2f(f32(k & 1) * 2.0 - 1.0, f32(k >> 1u) * 2.0 - 1.0); let h = (9.0 + 34.0 * pow(hi(c * 4 + vec2i(k, 1), 31u), 1.5)) * g; b.c = vec3f(o.x + s.x * 6.15, h * 0.5, o.y + s.y * 6.15); b.h = vec3f(5.7, h * 0.5, 5.7); }
    else if (k < 8) { let j = k - 4; let s = vec2f(f32(j & 1) * 2.0 - 1.0, f32(j >> 1u) * 2.0 - 1.0); let h = (9.0 + 34.0 * pow(hi(c * 4 + vec2i(j, 1), 31u), 1.5)) * g; b.c = vec3f(o.x + s.x * 6.15 + 1.5 * (hi(c, 40u + u32(j)) - 0.5), h + 0.9, o.y + s.y * 6.15); b.h = vec3f(1.3 + hi(c, 44u + u32(j)), 0.9, 1.6); b.ok = g > 0.6; }
    else { b.ok = false; }
  } else { b.ok = false; }
  return b;
}
`;
// one pass a frame: how far every block has grown and where its boxes stand
export const LAYOUT = SHARED + /* wgsl */`
@group(0) @binding(1) var<storage, read_write> cells: array<vec4f>; @group(0) @binding(2) var<storage, read_write> boxes: array<vec4f>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) q: vec3u) { if (q.x >= NX || q.y >= NZ) { return; } let c = vec2i(q.xy) - vec2i(OX, OZ); let i = q.x + q.y * NX; let z = rise0(c); let g = grow(z); let kd = kindOf(c); var top = 0.0;
  for (var k = 0; k < 8; k++) { var b = boxOf(c, kd, k, g); if (z <= 0.0) { b.ok = false; } boxes[(i * 8u + u32(k)) * 2u] = vec4f(b.c, select(0.0, 1.0, b.ok)); boxes[(i * 8u + u32(k)) * 2u + 1u] = vec4f(b.h, 0.0); if (b.ok) { top = max(top, b.c.y + b.h.y); } } cells[i] = vec4f(top + 0.5, f32(kd), z, 0.0); }
`;
export const CITY = SHARED + /* wgsl */`
@group(0) @binding(1) var<storage, read_write> acc: array<vec4f>; @group(0) @binding(2) var<storage, read> cells: array<vec4f>; @group(0) @binding(3) var<storage, read> boxes: array<vec4f>;
@group(0) @binding(4) var<storage, read_write> guide: array<vec4f>; // per pixel: light on the surface, its colour, its direction and distance
var<private> gD: vec3f; var<private> gA: vec3f; var<private> gN: vec4f;
fn cellAt(c: vec2i) -> i32 { return (c.x + OX) + (c.y + OZ) * i32(NX); }
fn inside(c: vec2i) -> bool { return c.x >= -OX && c.x <= OX && c.y >= -OZ && c.y <= OZ; }
fn rise(c: vec2i) -> f32 { if (!inside(c)) { return 0.0; } return cells[cellAt(c)].z; }
fn slab(ro: vec3f, inv: vec3f, c: vec3f, h: vec3f) -> vec2f { let a = (c - h - ro) * inv; let b = (c + h - ro) * inv; let lo = min(a, b); let hi_ = max(a, b); return vec2f(max(max(lo.x, lo.y), lo.z), min(min(hi_.x, hi_.y), hi_.z)); }

// ---- a car, as a distance field. x across, y up, z forward
fn rbox(p: vec3f, h: vec3f, r: f32) -> f32 { let q = abs(p) - h + r; return length(max(q, vec3f(0.0))) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
fn smin(a: f32, b: f32, k: f32) -> f32 { let h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
fn carD(p0: vec3f) -> vec2f { // distance, part: 0 paint 1 glass 2 tyre 3 rim
  var p = p0; p.x = abs(p.x); let bulge = 0.05 * (1.0 - p.z * p.z * 0.2);
  let sh = 0.10 * ss(0.5, 1.0, p.y); let nose = ss(1.2, 2.3, abs(p.z)); var body = rbox(p - vec3f(0.0, 0.61, 0.0), vec3f(0.90 + bulge - sh - 0.10 * nose, 0.31, 2.25), 0.20); body = max(body, (p.y - 0.96 + 0.11 * ss(0.6, 2.2, p.z) - 0.03 * ss(-1.0, -2.2, p.z)) * 0.9);
  let zz = p.z + 0.30; let roof = 1.44 - 0.085 * zz * zz - 0.11 * ss(0.5, 1.9, abs(zz)) * abs(zz); let cab = max(max((p.y - roof) * 0.72, 0.62 - p.y), max((p.x - (0.83 - (p.y - 0.85) * 0.42)) * 0.92, (abs(zz) - 1.98 + (p.y - 0.82) * 1.5) * 0.52));
  var d = smin(body, cab, 0.10); let wz = abs(p.z + 0.02) - 1.43; let wc = vec2f(p.y - 0.35, wz); let arch = max(length(wc) - 0.425, 0.62 - p.x); d = max(d, -arch);
  var part = 0.0; if (cab < body + 0.02 && p.y > 0.93 && (p.y < roof - 0.055 || abs(zz) > 0.95)) { part = 1.0; if (abs(zz - 0.05) < 0.035 && p.x > 0.5) { part = 0.0; } }
  let wheel = max(length(wc) - 0.345, abs(p.x - 0.80) - 0.12); if (wheel < d) { d = wheel; part = select(2.0, 3.0, length(wc) < 0.235 && (length(wc) < 0.07 || length(wc) > 0.205 || abs(fract(atan2(wc.x, wc.y) * 0.7957747) - 0.5) < 0.24)); }
  return vec2f(d * 0.82, part);
}
fn carN(p: vec3f) -> vec3f { let e = vec2f(0.004, -0.004); return normalize(e.xyy * carD(p + e.xyy).x + e.yyx * carD(p + e.yyx).x + e.yxy * carD(p + e.yxy).x + e.xxx * carD(p + e.xxx).x); }
fn car(ro: vec3f, rd: vec3f, at: vec3f, dir: f32, axis: i32, best: f32) -> vec4f { // t, normal in world; t<0: miss
  var o = ro - at; var d = rd; if (axis == 1) { o = vec3f(-o.z, o.y, o.x); d = vec3f(-d.z, d.y, d.x); } o = vec3f(o.x * dir, o.y, o.z * dir); d = vec3f(d.x * dir, d.y, d.z * dir);
  let b = slab(o, 1.0 / d, vec3f(0.0, 0.74, 0.0), vec3f(1.02, 0.75, 2.32)); if (b.x > b.y || b.y < 0.0 || b.x > best) { return vec4f(-1.0); }
  var t = max(b.x, 0.0); for (var i = 0; i < 44; i++) { let h = carD(o + d * t).x; if (h < 0.0015 + t * 0.00004) { if (t > best) { return vec4f(-1.0); } return vec4f(t, o + d * t); } t += h; if (t > b.y) { break; } } return vec4f(-1.0);
}
fn unlocal(n0: vec3f, dir: f32, axis: i32) -> vec3f { let n = vec3f(n0.x * dir, n0.y, n0.z * dir); if (axis == 1) { return vec3f(n.z, n.y, -n.x); } return n; }
fn heroZ() -> f32 { return U.p[7].z + (now - U.t) * U.p[4].w; }
const HX = 2.1;

fn trace(ro: vec3f, rd: vec3f, tmax: f32, shadow: bool, steps: i32) -> Hit {
  var h: Hit; h.t = tmax; h.kind = -1; let inv = 1.0 / rd; var t0 = 0.0;
  if (rd.y < 0.0) { let g = -ro.y * inv.y; if (g < h.t) { h.t = g; h.kind = 0; h.n = vec3f(0.0, 1.0, 0.0); } }
  if (ro.y > TOP) { if (rd.y >= 0.0) { return h; } t0 = (TOP - ro.y) * inv.y; }
  let q = ro + rd * t0; var c = vec2i(floor(q.xz / P)); let st = vec2i(select(vec2i(-1), vec2i(1), rd.xz > vec2f(0.0))); let dl = abs(P * inv.xz);
  var nx = ((vec2f(c) + select(vec2f(0.0), vec2f(1.0), rd.xz > vec2f(0.0))) * P - ro.xz) * inv.xz; var ta = t0;
  // the car everything follows, and where it will be
  if (U.p[6].w > 0.0) {
    let hz = heroZ(); let r = car(ro, rd, vec3f(HX, 0.0, hz), 1.0, 0, h.t); if (r.x > 0.0) { h.t = r.x; h.kind = 5; h.lp = r.yzw; h.n = carN(r.yzw); if (shadow) { return h; } }
    if (!shadow && U.p[6].y > 0.0) { for (var i = 1; i <= 4; i++) { let go = U.p[6].y * 4.0 - f32(i - 1); if (go <= 0.0) { break; } let gz = hz + f32(i) * 8.5 * min(go, 1.0) + 0.6; let r2 = car(ro, rd, vec3f(HX, 0.0, gz), 1.0, 0, h.t); if (r2.x > 0.0) { let n = carN(r2.yzw); let rim = pow(1.0 - abs(dot(n, rd)), 1.6); if (rnd() < (0.10 + 0.75 * rim) * (1.0 - f32(i) * 0.17) * min(go, 1.0)) { h.t = r2.x; h.kind = 6; h.lp = r2.yzw; h.n = n; h.a = vec4f(f32(i), rim, 0.0, 0.0); } } } }
  }
  if (U.p[9].w > 0.0) { let o = ro - U.p[9].xyz; let b = dot(o, rd); let w = o - b * rd; let q = U.p[9].w * U.p[9].w - dot(w, w); if (q > 0.0) { let t = -b - sqrt(q); if (t > 0.001 && t < h.t) { h.t = t; h.kind = 7; h.n = normalize(o + rd * t); h.lp = h.n; if (shadow) { return h; } } } } // a ball in the road (p9: where, how big; p10: how far it has rolled)
  for (var i = 0; i < steps; i++) {
    if (!inside(c)) { if (i > 0 && (abs(c.x) > OX + 1 || abs(c.y) > OZ + 1)) { break; } } let ci = cellAt(clamp(c, vec2i(-OX, -OZ), vec2i(OX, OZ))); let cell = cells[ci];
    let tb = min(nx.x, nx.y); if (ta > h.t) { break; }
    let ya = ro.y + rd.y * ta; let yb = ro.y + rd.y * min(tb, 4000.0); let low = min(ya, yb); let rz = select(0.0, cell.z, inside(c));
    if (rz > 0.0) {
      let kd = i32(cell.y);
      if (low < cell.x && kd != 2) { for (var k = 0; k < 8; k++) { let bi = (ci * 8 + k) * 2; let b0 = boxes[bi]; if (b0.w < 0.5) { continue; } var b: Bx; b.c = b0.xyz; b.h = boxes[bi + 1].xyz; let s = slab(ro, inv, b.c, b.h); if (s.x < s.y && s.x > 0.0005 && s.x < h.t) { h.t = s.x; h.kind = 1; h.cell = c; h.k = k; h.a = vec4f(b.c.y - b.h.y, b.c.y + b.h.y, b.c.x, b.c.z); if (shadow) { return h; }
        let pp = (ro + rd * s.x - b.c) / b.h; let ap = abs(pp); h.n = select(select(vec3f(0.0, 0.0, sign(pp.z)), vec3f(0.0, sign(pp.y), 0.0), ap.y > ap.z && ap.y > ap.x), vec3f(sign(pp.x), 0.0, 0.0), ap.x > ap.y && ap.x > ap.z); } } }
      if (low < 9.5 && rz > 0.75) { // trees along the kerb, and filling a park
        let o = (vec2f(c) + 0.5) * P; let nT = select(6, 9, kd == 2);
        for (var k = 0; k < nT; k++) { var q2 = vec2f(0.0); if (kd == 2) { q2 = o + (vec2f(f32(k % 3), f32(k / 3)) - 1.0) * 8.6 + 3.0 * (vec2f(hi(c, 60u + u32(k)), hi(c, 70u + u32(k))) - 0.5); } else { q2 = o + vec2f(select(-14.2, 14.2, k >= 3), (f32(k % 3) - 1.0) * 10.0 + 1.5); if (hi(c, 80u + u32(k)) < 0.25) { continue; } }
          let sz = (0.75 + 0.5 * hi(c, 90u + u32(k))) * grow(clamp(rz * 4.0 - 3.0, 0.0, 1.0)); let cc = vec3f(q2.x, 4.7 * sz, q2.y); let rr = vec3f(2.3, 2.5, 2.3) * sz;
          let s2 = slab(ro, inv, vec3f(q2.x, 1.6 * sz, q2.y), vec3f(0.13, 1.6 * sz, 0.13)); if (s2.x < s2.y && s2.x > 0.0005 && s2.x < h.t) { h.t = s2.x; h.kind = 4; h.n = normalize(vec3f(-rd.x, 0.0, -rd.z)); h.k = 1; if (shadow) { return h; } }
          let oc = (ro - cc) / rr; let dd = rd / rr; let A = dot(dd, dd); let Bq = dot(oc, dd); let D = Bq * Bq - A * (dot(oc, oc) - 1.0); if (D <= 0.0) { continue; } let sD = sqrt(D); let e0 = max((-Bq - sD) / A, 0.001); let e1 = (-Bq + sD) / A; if (e1 < 0.0 || e0 > h.t) { continue; }
          let stp = (e1 - e0) / 9.0; for (var j = 0; j < 9; j++) { let tt = e0 + (f32(j) + 0.5) * stp; if (tt > h.t) { break; } let pp = ro + rd * tt; let e = (pp - cc) / rr; if (vn3(pp * 3.4) * 0.65 + vn3(pp * 8.0) * 0.5 - 0.42 * dot(e, e) > 0.42) { h.t = tt; h.kind = 4; h.k = 0; h.cell = c; h.n = normalize(normalize(e) + 1.1 * (vec3f(hi3(vec3i(floor(pp * 7.0)), 3u), hi3(vec3i(floor(pp * 7.0)), 4u), hi3(vec3i(floor(pp * 7.0)), 6u)) - 0.5)); if (shadow) { return h; } break; } } }
      }
      if (low < 1.6 && rz > 0.9 && U.p[6].w > 0.0) { // traffic: the roads along z flow, the roads across wait at the lights
        let base = vec2f(c) * P;
        for (var L = 0; L < 8; L++) { let along = L < 4; let side = (L & 1) == 1; let off = select(2.1, 5.5, (L & 2) == 2); let lane = select(base.x, base.y, !along) + select(off, P - off, side);
          let dir = select(1.0, -1.0, side); let road = select(c.x, c.y, !along) + select(0, 1, side); let oA = select(ro.x, ro.z, !along); let dA = select(rd.x, rd.z, !along); var a0 = (lane - 1.05 - oA) / dA; var a1 = (lane + 1.05 - oA) / dA; if (a0 > a1) { let s = a0; a0 = a1; a1 = s; } let b0 = -ro.y * inv.y; let b1 = (1.5 - ro.y) * inv.y; let l0 = max(max(a0, min(b0, b1)), ta); let l1 = min(min(a1, max(b0, b1)), tb); if (l0 > l1 || l0 > h.t) { continue; }
          let sp = select(0.0, select(13.0, 11.0, off > 3.0), along); let sh = dir * sp * now; let oB = select(ro.z, ro.x, !along); let dB = select(rd.z, rd.x, !along); let s0 = oB + dB * l0 - sh; let s1 = oB + dB * l1 - sh; let SL = select(8.0, 15.0, along); let k0 = i32(floor((min(s0, s1) - 2.6) / SL)); let k1 = i32(floor((max(s0, s1) + 2.6) / SL));
          for (var k = k0; k <= min(k1, k0 + 8); k++) { let id = vec2i(k, road * 8 + L % 4 + select(0, 4, along)); let dens = select(0.42, 0.58, along); if (hi(id, 101u) > dens) { continue; } let pos = (f32(k) + 0.5 + 0.35 * (hi(id, 102u) - 0.5)) * SL + sh; if (!along) { let m = abs(fract(pos / P + 0.5) - 0.5) * P; if (m < 12.5) { continue; } } let at = select(vec3f(pos, 0.0, lane), vec3f(lane, 0.0, pos), along); if (along && road == 0 && !side && off < 3.0 && abs(pos - heroZ()) < 17.0) { continue; } if (U.p[9].w > 0.0 && along && road == 0 && abs(pos - U.p[9].z) < 26.0) { continue; }
            let r = car(ro, rd, at, dir, select(1, 0, along), h.t); if (r.x > 0.0) { h.t = r.x; h.kind = 3; h.lp = r.yzw; h.cell = id; h.n = unlocal(carN(r.yzw), dir, select(1, 0, along)); if (shadow) { return h; } } } }
      }
    }
    if (nx.x < nx.y) { ta = nx.x; nx.x += dl.x; c.x += st.x; } else { ta = nx.y; nx.y += dl.y; c.y += st.y; }
    if (rd.y > 0.0 && ro.y + rd.y * ta > TOP) { break; }
  }
  return h;
}

fn horizon(mu: f32) -> vec3f { let cold = 1.0 - clamp(U.p[7].w, 0.0, 1.0); let w = mix(vec3f(0.20, 0.27, 0.30), vec3f(1.25, 0.64, 0.28), pow(mu, 5.0) * 0.92) + vec3f(1.3, 0.60, 0.22) * pow(mu, 40.0) * 0.6; return mix(w, lum(w) * vec3f(0.35, 1.1, 1.0), cold); }
fn sky(rd: vec3f, disc: bool) -> vec3f {
  let s = normalize(U.p[0].xyz); let mu = max(dot(rd, s), 0.0); let y = max(rd.y, 0.0); 
  var c = mix(horizon(mu), vec3f(0.035, 0.115, 0.18) + vec3f(0.30, 0.17, 0.09) * pow(mu, 3.0), 1.0 - exp(-y * 3.6));
  if (rd.y > 0.01) { let q = rd.xz / (rd.y + 0.12); let n = fbm3(vec3f(q * vec2f(0.9, 2.1), 3.0), 5); let m = ss(0.5, 0.78, n) * ss(0.01, 0.2, rd.y); c = mix(c, mix(vec3f(0.35, 0.33, 0.36), vec3f(2.3, 1.15, 0.55), pow(mu, 2.0) * 0.8 + 0.12), m * 0.62); }
  if (disc) { c += vec3f(70.0, 42.0, 20.0) * ss(0.99990, 0.99996, mu); } return c * U.p[7].w;
}
fn grainOf(p: vec3f) -> f32 { return vn3(p * 9.0) * 0.5 + vn3(p * 31.0) * 0.5; }
fn facade(h: Hit, p: vec3f, dist: f32) -> Mat {
  var m: Mat; m.n = h.n; m.rough = 0.85; m.f0 = 0.035; let id = h.cell * 4 + vec2i(select(h.k, 1, h.k == 2), 7); let s = hi(id, 201u); let pal = hi(id, 202u);
  var wall = vec3f(0.36, 0.35, 0.335); if (pal < 0.2) { wall = vec3f(0.43, 0.335, 0.245); } else if (pal < 0.36) { wall = vec3f(0.235, 0.105, 0.07); } else if (pal < 0.52) { wall = vec3f(0.085, 0.09, 0.095); } else if (pal < 0.68) { wall = vec3f(0.56, 0.53, 0.48); }
  let near = 1.0 - ss(60.0, 420.0, dist); let big = fbm3(p * vec3f(0.16, 0.05, 0.16), 4); wall *= 0.66 + 0.62 * big; wall *= 1.0 + (0.42 * near + 0.1) * (grainOf(p * 1.3) - 0.5);
  if (abs(h.n.y) > 0.5) { var c = mix(vec3f(0.11, 0.112, 0.118), vec3f(0.26, 0.25, 0.235), hi(id, 203u)); c *= 0.6 + 0.8 * fbm3(p * 0.45, 4); let e = min(h.a.y, 1e9); _ = e; m.col = c; return m; }
  let u = select(p.x - h.a.z, p.z - h.a.w, abs(h.n.x) > 0.5) + 60.0; let v = p.y - h.a.x; if (h.k >= 3 && h.k != 1) { if (hi(h.cell, 5u) < 0.62 || h.k > 3) { m.col = wall * 0.6 * (0.55 + 0.45 * step(0.35, fract(p.y * 3.0))); m.rough = 0.6; return m; } }
  let ground = h.a.x < 0.1 && v < 4.4; let bay = select(mix(1.5, 3.4, hi(id, 204u)), 4.2, ground); let fh = select(3.5, 4.4, ground); let fu = u / bay; let fv = v / fh; let w = vec2i(floor(vec2f(fu, fv))); let f = fract(vec2f(fu, fv)); let face = i32(h.n.x * 2.0 + h.n.z * 3.0) + 9;
  var lo = vec2f(0.05, 0.05); var hh = vec2f(0.95, 0.86); if (s > 0.42) { lo = vec2f(0.22, 0.24); hh = vec2f(0.78, 0.82); } if (s > 0.76) { lo = vec2f(0.0, 0.30); hh = vec2f(1.0, 0.80); } if (ground) { lo = vec2f(0.06, 0.10); hh = vec2f(0.94, 0.80); }
  let edge = min(min(f.x - lo.x, hh.x - f.x) * bay, min(f.y - lo.y, hh.y - f.y) * fh); let inWin = edge > 0.0 && h.a.y - p.y > 0.8;
  if (!inWin) { let joint = min(abs(f.x - 0.5) * bay, f.y * fh); m.col = wall * select(1.0, 0.55, joint < 0.035 && near > 0.2); if (s <= 0.42 && !ground) { m.col = mix(wall, vec3f(0.07, 0.075, 0.08), 0.75); m.rough = 0.4; m.f0 = 0.2; } m.n = normalize(h.n + 0.16 * near * (vec3f(vn3(p * 14.0), vn3(p * 14.0 + 7.0), vn3(p * 14.0 + 13.0)) - 0.5)); return m; }
  // glass: every pane sits a hair differently, so the sky breaks up across a facade
  m.glass = 1.0; m.f0 = select(0.05, 0.16, s <= 0.42); m.rough = 0.015; let tl = 0.016; m.n = normalize(h.n + tl * (vec3f(hi3(vec3i(w, face), 301u), hi3(vec3i(w, face), 302u), hi3(vec3i(w, face), 303u)) - 0.5) + 0.006 * (vec3f(vn3(p * 1.7), vn3(p * 1.7 + 5.0), vn3(p * 1.7 + 9.0)) - 0.5));
  let lit = hi3(vec3i(w.x / 2, w.y, face + id.x * 31 + id.y * 17), 310u); let fl = hi3(vec3i(5, w.y, face + id.x * 31 + id.y * 17), 311u); let prob = U.p[5].w * select(0.55, 1.6, fl < 0.3) + select(0.0, 0.55, ground); m.col = vec3f(0.018, 0.022, 0.026);
  if (lit < prob) { let tone = hi3(vec3i(w.x / 2, w.y, face), 312u); let c = mix(vec3f(1.0, 0.58, 0.25), vec3f(0.85, 0.86, 0.80), step(0.72, tone)); let q = (f - lo) / (hh - lo); var room = 0.35 + 0.9 * q.y * q.y; room *= 0.55 + 0.75 * vn3(vec3f(fu * 2.4, fv * 3.0, f32(face) + tone * 40.0)); room *= 0.65 + 0.35 * step(0.16, abs(fract(q.x * 2.0) - 0.5) * 2.0); m.em = c * room * select(1.5, 2.6, ground) * (0.4 + tone); }
  m.em *= ss(0.0, 0.10, edge); m.col *= ss(0.0, 0.12, edge); return m;
}
fn street(p: vec3f, dist: f32) -> Mat {
  var m: Mat; m.n = vec3f(0.0, 1.0, 0.0); m.f0 = 0.04; let c = vec2i(floor(p.xz / P)); let l = p.xz - vec2f(c) * P; let dr = min(l, vec2f(P) - l); let road = min(dr.x, dr.y); let near = 1.0 - ss(40.0, 260.0, dist); let n = fbm3(p * 0.33, 4); let g = grainOf(p * 2.4);
  if (rise(c) <= 0.0) { m.col = vec3f(0.035, 0.042, 0.046) * (0.7 + 0.6 * n); m.rough = 0.9; return m; }
  if (dr.x < ROAD || dr.y < ROAD) {
    var a = vec3f(0.088, 0.088, 0.092) * (0.6 + 0.85 * n) * (1.0 + 0.7 * near * (g - 0.5)); let cross = dr.x < ROAD && dr.y < ROAD; let wet = ss(0.50, 0.66, fbm3(p * 0.12 + 11.0, 4)); m.rough = mix(0.62, 0.05, ss(0.2, 0.8, wet)); a *= mix(1.0, 0.45, wet); m.n = normalize(vec3f(0.0, 1.0, 0.0) + (0.10 * (1.0 - wet) + 0.006) * near * (vec3f(vn3(p * 21.0), 0.5, vn3(p * 21.0 + 5.0)) - 0.5));
    var mark = 0.0; let al = dr.x < ROAD; let x = select(dr.y, dr.x, al); let z = select(l.x, l.y, al); let toX = select(dr.x, dr.y, al);
    if (!cross) { mark = max(mark, step(abs(x - 0.18), 0.07)); mark = max(mark, step(abs(x - 3.8), 0.06) * step(fract(z / 6.0), 0.5)); mark = max(mark, step(toX, 11.4) * step(8.6, toX) * step(0.5, fract(x / 0.95)) * step(x, 7.5)); mark = max(mark, step(abs(toX - 12.2), 0.18) * step(x, 7.4)); }
    mark *= 0.45 + 0.75 * vn3(p * 5.0); a = mix(a, vec3f(0.62, 0.61, 0.56), clamp(mark, 0.0, 1.0) * 0.8); m.col = a; m.rough = mix(m.rough, 0.6, mark);
  } else {
    let tile = fract(p.xz / 1.5); let j = min(min(tile.x, tile.y), min(1.0 - tile.x, 1.0 - tile.y)); var a = vec3f(0.27, 0.262, 0.25) * (0.62 + 0.7 * n) * (1.0 + 0.4 * near * (g - 0.5)) * select(1.0, 0.6, j < 0.02 && near > 0.1); if (road < ROAD + 0.28) { a = vec3f(0.36, 0.355, 0.34); } a *= 0.8 + 0.2 * ss(0.0, 0.25, road - ROAD); if (kindOf(c) == 2 && road > ROAD + 3.5) { a = vec3f(0.055, 0.085, 0.028) * (0.5 + n); } m.col = a; m.rough = 0.85;
  }
  return m;
}
fn carMat(h: Hit, hero: bool) -> Mat {
  var m: Mat; m.n = h.n; let p = h.lp; let part = carD(p).y; let r = hi(h.cell, 120u); var paint = vec3f(0.42, 0.43, 0.44); if (r < 0.24) { paint = vec3f(0.018, 0.019, 0.022); } else if (r < 0.46) { paint = vec3f(0.62, 0.61, 0.58); } else if (r < 0.58) { paint = vec3f(0.03, 0.06, 0.13); } else if (r < 0.66) { paint = vec3f(0.26, 0.03, 0.022); } else if (r < 0.8) { paint = vec3f(0.13, 0.135, 0.14); }
  if (hero) { paint = vec3f(0.21, 0.50, 0.012); } m.col = paint * (0.92 + 0.16 * vn3(p * 60.0)); m.rough = 0.08; m.f0 = 0.08; m.glass = 1.0;
  if (part == 1.0) { m.col = vec3f(0.012); m.f0 = 0.09; m.rough = 0.02; m.glass = 1.0; } else if (part == 2.0) { m.col = vec3f(0.018); m.rough = 0.8; m.f0 = 0.03; m.glass = 0.0; } else if (part == 3.0) { m.col = vec3f(0.35); m.f0 = 0.5; m.rough = 0.25; }
  else { let x = abs(p.x); if (p.z > 1.9 && p.y > 0.68 && p.y < 0.735) { m.em = vec3f(9.0, 8.6, 7.6) * select(0.25, 1.0, x > 0.45); } if (p.z < -1.95 && p.y > 0.735 && p.y < 0.79) { m.em = vec3f(7.0, 0.16, 0.06); } if (p.z < -2.1 && p.y < 0.50) { m.col = vec3f(0.02); } if (p.y < 0.40) { m.col *= 0.25; m.rough = 0.5; m.glass = 0.0; } let seam = min(abs(p.z - 0.62), abs(p.z + 0.52)); if (seam < 0.008 && p.y < 0.95) { m.col *= 0.2; } if (p.z < -2.1 && x < 0.24 && p.y > 0.55 && p.y < 0.66) { m.col = vec3f(0.6); } }
  return m;
}
// what the car's sensor sees: rings of points that run out over road and walls
fn scan(p: vec3f, n: vec3f) -> vec3f {
  let s = U.p[6].x; if (s <= 0.0) { return vec3f(0.0); } let o = vec3f(HX, 1.7, heroZ()); let d = p - o; let r = length(d); if (r > 85.0) { return vec3f(0.0); } let az = atan2(d.x, d.z); let el = asin(d.y / r); let ch = el * 62.0; let aw = clamp(r * 0.0022, 0.02, 0.3); let line = ss(0.085 + aw, 0.02, abs(fract(ch) - 0.5)); let dots = ss(0.34, 0.12, abs(fract(az * 120.0) - 0.5)); let wave = fract(r / 46.0 - now * 0.95); let front = exp(-(1.0 - wave) * 9.0) + 0.018;
  return mix(GREEN, vec3f(0.5, 0.9, 0.35), 0.35) * s * line * dots * front * 1.5 * ss(85.0, 20.0, r) * ss(2.4, 7.0, length(d.xz));
}
fn path(p: vec3f) -> vec3f { let s = U.p[6].z; if (s <= 0.0) { return vec3f(0.0); } let z = p.z - heroZ() - 2.4; let x = abs(p.x - HX); let end = 62.0 * s; if (z < 0.0 || z > end || x > 1.05) { return vec3f(0.0); } let fade = ss(end, end * 0.35, z); let edge = ss(1.05, 0.98, x) * ss(0.80, 0.90, x); let chev = step(0.45, fract((z - x * 0.9) / 3.2 - now * 1.6)); return GREEN * (edge * 2.0 + 0.10 + chev * 0.30) * fade * (0.75 + 0.5 * vn3(p * 24.0)); }

fn radiance(ro0: vec3f, rd0: vec3f, g: f32) -> vec3f {
  var ro = ro0; var rd = rd0; var th = vec3f(1.0); var L = vec3f(0.0); let sun = normalize(U.p[0].xyz); let sc = vec3f(1.0, 0.56, 0.27) * U.p[0].w; let raw = U.p[7].x; var primary = true; gD = vec3f(0.0); gA = vec3f(0.0); gN = vec4f(0.0, 0.0, 0.0, 9.0); var onD = false; var tA = vec3f(1.0);
  for (var b = 0; b < 4; b++) {
    let h = trace(ro, rd, select(700.0, 5000.0, b == 0), false, select(16, 90, b == 0)); let dist = h.t;
    if (b == 0 || primary) { let tt = min(dist, 3200.0); let y0 = ro.y; let y1 = ro.y + rd.y * tt; let dens = U.p[7].y * exp(-max(min(y0, y1), 0.0) / 90.0); let F = exp(-tt * dens); let mu = max(dot(rd, sun), 0.0); let fc = horizon(mu) * U.p[7].w; if (h.kind >= 0) { L += th * fc * (1.0 - F); th *= F; } }
    if (h.kind < 0) { var s = sky(rd, b == 0); if (b > 0) { s = min(s, vec3f(5.0)); } if (onD) { gD += th * s; } else { L += th * s; } break; }
    if (b == 0) { gN = vec4f(h.n, log(dist)); }
    let p = ro + rd * dist; var m: Mat;
    if (h.kind == 0) { m = street(p, dist); } else if (h.kind == 1) { m = facade(h, p, dist); } else if (h.kind == 3) { m = carMat(h, false); } else if (h.kind == 5) { m = carMat(h, true); }
    else if (h.kind == 4) { m.n = h.n; m.rough = 0.9; m.f0 = 0.02; let k = vn3(p * 1.4); m.col = select(mix(vec3f(0.045, 0.095, 0.018), vec3f(0.17, 0.20, 0.035), k), vec3f(0.06, 0.045, 0.035), h.k == 1); }
    else if (h.kind == 7) { let a = U.p[10].x; let q = vec3f(h.lp.x * cos(a) - h.lp.y * sin(a), h.lp.x * sin(a) + h.lp.y * cos(a), h.lp.z); m.n = h.n; m.rough = 0.22; m.f0 = 0.05; m.col = mix(vec3f(0.50, 0.030, 0.016), vec3f(0.62, 0.58, 0.50), step(abs(q.y + 0.25 * q.x), 0.17)) * (0.85 + 0.3 * vn3(h.lp * 30.0)); }
    else { L += th * GREEN * (0.5 + 3.2 * h.a.y); break; }
    if (b == 0) { // the part of the world that is not computed yet is only grain and light
      let c = vec2i(floor(p.xz / P)); let rr = rise(c); let un = raw * (1.0 - ss(0.55, 1.0, rr)); if (un > 0.0) { let gr = hi3(vec3i(floor(p * 2.2)), 400u + u32(U.frame)); m.col = mix(m.col, select(vec3f(0.34, 0.35, 0.34), vec3f(0.028, 0.034, 0.034), h.kind == 0), un); m.em = mix(m.em, mix(GREEN, vec3f(0.02, 0.35, 0.40), step(0.5, hi3(vec3i(floor(p * 0.02)), 5u))) * 1.1 * step(0.955, gr), un); m.glass *= 1.0 - un; m.f0 = mix(m.f0, 0.02, un); m.rough = mix(m.rough, 0.9, un); if (un > 0.5) { m.n = h.n; } let gl = abs(fract(p.xz / P * 4.0 + 0.5) - 0.5) * 12.0; if (h.kind == 0) { m.em += mix(GREEN, vec3f(0.3, 0.6, 0.2), 0.2) * un * 2.6 * ss(0.16, 0.02, min(gl.x, gl.y)) * ss(0.0, 0.2, rr + 0.12); } }
      let wf = U.p[5].x - length(p.xz - U.p[5].yz); m.em += GREEN * raw * 2.2 * exp(-abs(wf) / 4.0) * step(0.35, hi3(vec3i(floor(p * 3.0)), 410u + u32(U.frame))) * step(5.0, U.p[5].x);
      if (h.kind != 5) { m.em += scan(p, h.n); } if (h.kind == 0) { m.em += path(p); } }
    if (onD) { gD += th * min(m.em, vec3f(2.0)); } else { L += th * select(m.em, min(m.em, vec3f(5.0)), b > 0); }
    var n = m.n; if (dot(n, rd) > 0.0) { n = h.n; if (dot(n, rd) > 0.0) { n = -n; } } let cosi = max(dot(n, -rd), 0.0); let fr = m.f0 + (1.0 - m.f0) * pow(1.0 - cosi, 5.0) * (1.0 - m.rough * 0.8); var ps = clamp(select(fr, max(fr, 0.4), m.glass > 0.5 || m.rough < 0.2), 0.02, 0.95); if (m.rough > 0.35) { ps = 0.0; }
    if (rnd() < ps) { var r = reflect(rd, n); r = normalize(r + m.rough * m.rough * 0.9 * (cosdir(n) - 0.2 * n)); if (dot(r, h.n) <= 0.0 && h.kind != 4) { break; } th *= fr / ps; ro = p + h.n * 0.004; rd = r; primary = primary && m.rough < 0.1; }
    else { if (!onD && primary) { onD = true; gA = th * m.col; gN = vec4f(h.n, gN.w); th = vec3f(1.0 / (1.0 - ps)); } else { th *= m.col / (1.0 - ps); } primary = false; let q = normalize(sun + 0.012 * vec3f(disk(), 0.0)); let nl = dot(n, q); let o = p + h.n * 0.006; if (nl > 0.0 || h.kind == 4) { let s = trace(o, q, 900.0, true, 22); if (s.kind < 0) { let sl = min(th * sc * select(nl, abs(nl) * 0.7 + 0.25, h.kind == 4) / PI * 3.1, vec3f(12.0)); if (onD) { gD += sl; } else { L += sl; } } } ro = o; rd = cosdir(n); }
    if (b > 1) { let q = max(th.x, max(th.y, th.z)); if (rnd() > q) { break; } th /= max(q, 0.05); }
  }
  return min(L, vec3f(40.0));
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = u32(U.res.x); let H = u32(U.res.y); if (g.x >= W || g.y >= H) { return; } seed(g.xy, u32(U.pass0)); var s = vec3f(0.0); var sD = vec3f(0.0); var sA = vec3f(0.0); var sN = vec4f(0.0); var nD = 0.0;
  for (var i = 0; i < i32(U.spp); i++) {
    let k = (rnd() + rnd()) * 0.5; let pos = mix(U.p[1].xyz, U.p[3].xyz, k); let at = mix(U.p[2].xyz, U.p[4].xyz, k); now = U.t + (k - 0.5) * U.shutter;
    let f = normalize(at - pos); let r = normalize(cross(vec3f(0.0, 1.0, 0.0), f)); let u = cross(f, r); let uv = (vec2f(g.xy) + rnd2() - U.res * 0.5) / U.res.x; let sh = U.p[8].xy; let d = normalize(f * U.p[1].w + r * (uv.x + sh.x) - u * (uv.y + sh.y)); let fp = pos + d * (U.p[2].w / dot(d, f)); let l = disk() * U.p[3].w; let o = pos + r * l.x + u * l.y; s += radiance(o, normalize(fp - o), 0.0); sD += min(gD, vec3f(14.0)); if (gA.x + gA.y + gA.z > 0.0) { nD += 1.0; sA += gA; } sN += gN;
  }
  let i = g.x + g.y * W; let N = W * H; let first = U.pass0 == 0.0; acc[i] = select(acc[i] + vec4f(s, U.spp), vec4f(s, U.spp), first); guide[i] = select(guide[i] + vec4f(sD, nD), vec4f(sD, nD), first); guide[i + N] = select(guide[i + N] + vec4f(sA, 0.0), vec4f(sA, 0.0), first); guide[i + 2u * N] = select(guide[i + 2u * N] + sN, sN, first);
}
`;
