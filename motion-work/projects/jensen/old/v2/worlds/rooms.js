// Two small path-traced places. Both end in the same sums as the city, so the same noise filter works on them.
const HEAD = /* wgsl */`
@group(0) @binding(1) var<storage, read_write> acc: array<vec4f>; @group(0) @binding(4) var<storage, read_write> guide: array<vec4f>;
const GREEN = vec3f(0.181, 0.485, 0.0);
struct Hit { t: f32, n: vec3f, k: i32, uv: vec2f }
struct Mat { col: vec3f, em: vec3f, n: vec3f, rough: f32, f0: f32 }
var<private> now: f32;
fn ramp(x: f32) -> vec3f { let k = clamp(x, 0.0, 1.0) * 5.0; let c0 = vec3f(0.010, 0.045, 0.14); let c1 = vec3f(0.006, 0.17, 0.20); let c2 = vec3f(0.05, 0.30, 0.07); let c3 = vec3f(0.21, 0.50, 0.015); let c4 = vec3f(0.62, 0.80, 0.22); let c5 = vec3f(1.0, 0.93, 0.70); if (k < 1.0) { return mix(c0, c1, k); } if (k < 2.0) { return mix(c1, c2, k - 1.0); } if (k < 3.0) { return mix(c2, c3, k - 2.0); } if (k < 4.0) { return mix(c3, c4, k - 3.0); } return mix(c4, c5, k - 4.0); }
`;
const TAIL = /* wgsl */`
var<private> gD: vec3f; var<private> gA: vec3f; var<private> gN: vec4f;
fn radiance(ro0: vec3f, rd0: vec3f) -> vec3f {
  var ro = ro0; var rd = rd0; var th = vec3f(1.0); var L = vec3f(0.0); gD = vec3f(0.0); gA = vec3f(0.0); gN = vec4f(0.0, 0.0, 0.0, 9.0); var onD = false;
  for (var b = 0; b < 4; b++) { let h = trace(ro, rd); if (h.k < 0) { var s = air(rd); if (b == 0) { s = haze(rd); } if (onD) { gD += th * s; } else { L += th * s; } break; } if (b == 0) { gN = vec4f(h.n, log(h.t)); let F = exp(-h.t * U.p[7].y); L += haze(rd) * (1.0 - F); th *= F; }
    let p = ro + rd * h.t; let m = matOf(h, p, b); if (onD) { gD += th * min(m.em, vec3f(6.0)); } else { L += th * m.em; } var n = m.n; if (dot(n, rd) > 0.0) { n = h.n; } let c = max(dot(n, -rd), 0.0); let fr = m.f0 + (1.0 - m.f0) * pow(1.0 - c, 5.0) * (1.0 - m.rough * 0.7); let ps = clamp(max(fr, 0.25), 0.05, 0.9);
    if (rnd() < ps) { var r = reflect(rd, n); r = normalize(r + m.rough * m.rough * (cosdir(n) - 0.15 * n)); if (dot(r, h.n) <= 0.0) { break; } th *= fr / ps; ro = p + h.n * 0.002; rd = r; }
    else { if (!onD && b == 0) { onD = true; gA = th * m.col; th = vec3f(1.0 / (1.0 - ps)); } else { th *= m.col / (1.0 - ps); } ro = p + h.n * 0.002; rd = cosdir(n); } }
  return min(L, vec3f(30.0));
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = u32(U.res.x); let H = u32(U.res.y); if (g.x >= W || g.y >= H) { return; } seed(g.xy, u32(U.pass0)); var s = vec3f(0.0); var sD = vec3f(0.0); var sA = vec3f(0.0); var sN = vec4f(0.0); var nD = 0.0;
  for (var i = 0; i < i32(U.spp); i++) { let k = (rnd() + rnd()) * 0.5; let pos = mix(U.p[1].xyz, U.p[3].xyz, k); let at = mix(U.p[2].xyz, U.p[4].xyz, k); now = U.t + (k - 0.5) * U.shutter; let f = normalize(at - pos); let r = normalize(cross(vec3f(0.0, 1.0, 0.0), f)); let u = cross(f, r); let uv = (vec2f(g.xy) + rnd2() - U.res * 0.5) / U.res.x; let d = normalize(f * U.p[1].w + r * uv.x - u * uv.y); let fp = pos + d * (U.p[2].w / dot(d, f)); let l = disk() * U.p[3].w; let o = pos + r * l.x + u * l.y; s += radiance(o, normalize(fp - o)); sD += min(gD, vec3f(10.0)); if (gA.x + gA.y + gA.z > 0.0) { nD += 1.0; sA += gA; } sN += gN; }
  let i = g.x + g.y * W; let N = W * H; let first = U.pass0 == 0.0; acc[i] = select(acc[i] + vec4f(s, U.spp), vec4f(s, U.spp), first); guide[i] = select(guide[i] + vec4f(sD, nD), vec4f(sD, nD), first); guide[i + N] = select(guide[i + N] + vec4f(sA, 0.0), vec4f(sA, 0.0), first); guide[i + 2u * N] = select(guide[i + 2u * N] + sN, sN, first);
}
`;
// ---- the corridor of moments: every panel is the film itself, further and further ahead.
// p10..p21: one panel each (x, z, turn, brightness); p22 count, picture aspect, end light, floor wetness
export const MOMENTS = HEAD + /* wgsl */`
@group(0) @binding(2) var pics: texture_2d_array<f32>; @group(0) @binding(3) var sm: sampler;
fn haze(rd: vec3f) -> vec3f { let g = exp(-dot(rd.xy - vec2f(0.0, 0.02), rd.xy - vec2f(0.0, 0.02)) * 7.0) * step(0.0, rd.z); return (vec3f(0.006, 0.016, 0.018) + ramp(0.30 + 0.5 * g) * g * 0.36 * U.p[22].z); }
fn air(rd: vec3f) -> vec3f { return haze(rd); }
fn trace(ro: vec3f, rd: vec3f) -> Hit {
  var h: Hit; h.t = 200.0; h.k = -1; if (rd.y < 0.0) { let t = (-1.78 - ro.y) / rd.y; if (t > 0.0 && t < h.t) { h.t = t; h.k = 100; h.n = vec3f(0.0, 1.0, 0.0); } }
  for (var i = 0; i < i32(U.p[22].x); i++) { let q = U.p[10 + i]; let c = cos(q.z); let s = sin(q.z); let o = vec3f((ro.x - q.x) * c - (ro.z - q.y) * s, ro.y, (ro.x - q.x) * s + (ro.z - q.y) * c); let d = vec3f(rd.x * c - rd.z * s, rd.y, rd.x * s + rd.z * c); let hs = vec3f(1.0, 1.0 / U.p[22].y, 0.02); let iv = 1.0 / d; let a = (-hs - o) * iv; let b = (hs - o) * iv; let lo = min(a, b); let hi_ = max(a, b); let t0 = max(lo.x, max(lo.y, lo.z)); let t1 = min(hi_.x, min(hi_.y, hi_.z));
    if (t0 < t1 && t0 > 0.001 && t0 < h.t) { h.t = t0; h.k = i; let p = o + d * t0; var n = vec3f(0.0, 0.0, -sign(d.z)); h.uv = vec2f(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5 * U.p[22].y); if (lo.x > lo.z && lo.x > lo.y) { n = vec3f(-sign(d.x), 0.0, 0.0); h.uv = vec2f(-1.0); } else if (lo.y > lo.z) { n = vec3f(0.0, -sign(d.y), 0.0); h.uv = vec2f(-1.0); } if (n.z > 0.0) { h.uv = vec2f(1.0 - h.uv.x, -h.uv.y - 2.0); } h.n = vec3f(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); } }
  return h;
}
fn uncurve(y0: vec3f) -> vec3f { let y = min(y0, vec3f(0.97)); let A = 2.43 - 2.35 * y; let B = 0.03 - 0.62 * y; return (-B + sqrt(B * B + 4.0 * A * 0.14 * y)) / (2.0 * A); }
fn matOf(h: Hit, p: vec3f, b: i32) -> Mat { var m: Mat; m.n = h.n;
  if (h.k == 100) { let w = ss(0.42, 0.62, fbm3(vec3f(p.x * 0.7, 0.0, p.z * 0.7), 4)); let g = vn3(p * 60.0); m.col = vec3f(0.020, 0.024, 0.024) * (0.7 + 0.6 * g); m.rough = mix(0.42, 0.10, w * U.p[22].w); m.f0 = 0.06; m.n = normalize(h.n + 0.018 * (vec3f(vn3(p * 26.0), 0.5, vn3(p * 26.0 + 7.0)) - 0.5)); return m; }
  m.rough = 0.12; m.f0 = 0.04; m.col = vec3f(0.012); let br = U.p[10 + h.k].w; if (h.uv.x >= 0.0) { let back = h.uv.y < -0.5; let uv = select(h.uv, vec2f(h.uv.x, -(h.uv.y + 2.0)), back); let c = pow(textureSampleLevel(pics, sm, uv, h.k, 0.0).rgb, vec3f(2.2)); m.em = uncurve(c) * br * select(1.0, 0.12, back); m.f0 = 0.0; m.rough = 0.9; m.col = vec3f(0.0); } else if (h.uv.x < -0.5) { m.em = mix(GREEN, vec3f(0.8, 0.95, 0.6), 0.5) * 0.7 * br; } return m; }
` + TAIL;
// ---- many at once: a floor of small machines. First one works, then the next, then the next. Then all of them.
// p5: how many are done one by one, when all start, rise, glow
export const MANY = HEAD + /* wgsl */`
fn haze(rd: vec3f) -> vec3f { return vec3f(0.004, 0.010, 0.011) + ramp(0.35) * 0.05 * exp(-max(rd.y, 0.0) * 6.0); }
fn air(rd: vec3f) -> vec3f { let k = max(dot(rd, normalize(vec3f(-0.6, 0.55, 0.5))), 0.0); return haze(rd) + vec3f(0.55, 0.70, 0.75) * pow(k, 5.0) * 0.35 + vec3f(0.9, 0.85, 0.7) * pow(max(dot(rd, normalize(vec3f(0.8, 0.35, 0.3))), 0.0), 18.0) * 0.6; }
fn heat(c: vec2i) -> f32 { let one = c.x + 3 + (c.y) * 7; var k = 0.0; if (c.x >= -3 && c.x <= 3 && c.y >= 0) { let a = U.p[5].x + (now - U.t) * 3.6 - f32(one); k = ss(0.0, 0.8, a) * (0.30 + 0.70 * exp(-max(a - 1.0, 0.0) * 1.4)); } let s = now - U.p[5].y - 0.010 * length(vec2f(c) - vec2f(0.0, 4.0)) - 0.13 * hi(c, 7u); let all = ss(0.0, 0.05, s) * (0.50 + 0.9 * exp(-max(s, 0.0) * 5.0) + 0.16 * sin(now * 21.0 + hi(c, 8u) * 40.0)); return max(k, all); }
fn trace(ro: vec3f, rd: vec3f) -> Hit {
  var h: Hit; h.t = 300.0; h.k = -1; let inv = 1.0 / rd; if (rd.y < 0.0) { let g = -ro.y * inv.y; if (g < h.t) { h.t = g; h.k = 1; h.n = vec3f(0.0, 1.0, 0.0); } } var t0 = 0.0; if (ro.y > 0.9) { if (rd.y >= 0.0) { return h; } t0 = (0.9 - ro.y) * inv.y; } let q = ro + rd * t0; var c = vec2i(floor(q.xz)); let st = select(vec2i(-1), vec2i(1), rd.xz > vec2f(0.0)); let dl = abs(inv.xz); var nx = (vec2f(c) + select(vec2f(0.0), vec2f(1.0), rd.xz > vec2f(0.0)) - ro.xz) * inv.xz; var ta = t0;
  for (var i = 0; i < 90; i++) { if (ta > h.t) { break; } let y = ro.y + rd.y * ta; if (rd.y > 0.0 && y > 0.9) { break; } let e = heat(c); let top = 0.26 + 0.10 * hi(c, 3u) + U.p[5].z * min(e, 1.0); let hs = vec3f(0.445, top * 0.5, 0.445); let cc = vec3f(f32(c.x) + 0.5, top * 0.5, f32(c.y) + 0.5); let a = (cc - hs - ro) * inv; let b = (cc + hs - ro) * inv; let lo = min(a, b); let hh = max(a, b); let s0 = max(lo.x, max(lo.y, lo.z)); let s1 = min(hh.x, min(hh.y, hh.z));
    if (s0 < s1 && s0 > 0.0004 && s0 < h.t) { h.t = s0; h.k = 2; let pp = (ro + rd * s0 - cc) / hs; let ap = abs(pp); h.n = select(select(vec3f(0.0, 0.0, sign(pp.z)), vec3f(0.0, sign(pp.y), 0.0), ap.y > ap.z && ap.y > ap.x), vec3f(sign(pp.x), 0.0, 0.0), ap.x > ap.y && ap.x > ap.z); h.uv = vec2f(e, top); return h; }
    if (nx.x < nx.y) { ta = nx.x; nx.x += dl.x; c.x += st.x; } else { ta = nx.y; nx.y += dl.y; c.y += st.y; } } return h;
}
fn matOf(h: Hit, p: vec3f, b: i32) -> Mat { var m: Mat; m.n = h.n; let g = vn3(p * 90.0) * 0.6 + vn3(p * 33.0) * 0.4; if (h.k == 1) { m.col = vec3f(0.015); m.rough = 0.7; m.f0 = 0.03; return m; }
  let c = vec2i(floor(p.xz)); let f = fract(p.xz) - 0.5; let a = abs(f); let edge = 0.445 - max(a.x, a.y); let brush = vn3(vec3f(p.x * 4.0, p.y * 120.0, p.z * 160.0)); m.col = vec3f(0.050, 0.056, 0.058) * (0.55 + 0.9 * g) * (0.8 + 0.4 * hi(c, 12u)); m.rough = 0.30 + 0.22 * brush; m.f0 = 0.22;
  if (h.n.y > 0.5) { m.n = normalize(h.n + 0.05 * (vec3f(brush, 0.5, g) - 0.5) + select(vec3f(0.0), vec3f(sign(f.x) * step(a.y, a.x), 0.0, sign(f.y) * step(a.x, a.y)) * 0.8, edge < 0.018)); let e = h.uv.x; let w = f * 2.3; let cell = fract(p.xz * 16.0) - 0.5; let dots = ss(0.42, 0.30, max(abs(cell.x), abs(cell.y))); let inset = ss(0.075, 0.085, edge); let t = clamp(0.48 + 0.24 * sin(f32(c.x) * 0.21 + f32(c.y) * 0.13 + w.x * 0.5) + 0.22 * (vn3(vec3f(p.xz * 0.55, 1.0)) - 0.5) - 0.18 * w.y + 0.06 * (g - 0.5), 0.0, 1.0);
    m.col = mix(m.col, vec3f(0.018, 0.022, 0.022) * (0.6 + g), inset); m.rough = mix(m.rough, 0.16, inset); m.em = ramp(t) * e * inset * U.p[5].w * (0.45 + 0.85 * dots) * (0.70 + 0.65 * g); if (inset > 0.5 && e < 0.02) { m.em += vec3f(0.010, 0.020, 0.016) * dots * 0.5; } }
  return m; }
` + TAIL;
