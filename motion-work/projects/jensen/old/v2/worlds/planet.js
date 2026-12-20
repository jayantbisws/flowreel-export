// A planet with weather on it. p0 sun direction, strength | p1 camera position, field of view | p2 look-at, roll | p10 storm centre, storm strength | p11 spin, weather time, night lights, lightning | p12 forecast path amount, path length, veil, stars
export const PLANET = /* wgsl */`
@group(0) @binding(1) var<storage, read_write> acc: array<vec4f>;
const GREEN = vec3f(0.181, 0.485, 0.0);
fn spin(p: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
struct Wx { d: f32, eye: f32, r: f32 }
fn weather(q: vec3f, oct: i32) -> Wx { // how thick the cloud is above a point
  let T = U.p[11].y; let C = normalize(U.p[10].xyz); let up = vec3f(0.0, 1.0, 0.0); let e = normalize(cross(up, C)); let n = cross(C, e); var x = vec2f(dot(q, e), dot(q, n)); let front = step(0.0, dot(q, C)); let r = length(x) + (1.0 - front) * 4.0; let st = U.p[10].w;
  let tw = st * (1.35 * log(r + 0.035) * ss(0.75, 0.25, r) + T * 0.075 / (r + 0.10) * ss(0.7, 0.1, r)); let c = cos(tw); let s = sin(tw); let xr = vec2f(x.x * c - x.y * s, x.x * s + x.y * c); let k = ss(0.72, 0.30, r) * st; let qs = normalize(mix(q, C * sqrt(max(0.0, 1.0 - min(r * r, 1.0))) + e * xr.x + n * xr.y, k));
  let w = vec3f(fbm3(qs * 2.3 + T * 0.02, 3), fbm3(qs * 2.3 + 9.0, 3), fbm3(qs * 2.3 + 17.0 - T * 0.015, 3)) - 0.5; let band = 0.5 + 0.5 * sin(q.y * 9.0 + w.x * 5.0); let a = fbm3(qs * vec3f(3.2, 4.4, 3.2) + w * 2.3, oct); let b = fbm3(qs * 15.0 + w * 5.0, oct - 2); var d = ss(0.49, 0.80, a * 0.80 + b * 0.24 + band * 0.07);
  if (st > 0.0) { let arms = fbm3(vec3f(xr * vec2f(7.0, 7.0), 2.0) + w, oct); let fine = fbm3(vec3f(xr * 34.0, 5.0), oct - 2); let env = ss(0.52, 0.10, r); let storm = ss(0.40, 0.92, arms * 0.74 + fine * 0.42 + 0.22 * ss(0.30, 0.03, r) + 0.07 * sin(atan2(x.y, x.x) * 2.0 + 9.0 * log(r + 0.03)) * ss(0.02, 0.08, r)); d = mix(d, storm, env * st); d *= mix(1.0, ss(0.011, 0.030, r + 0.006 * (fine - 0.5)), st); }
  var o: Wx; o.d = d; o.eye = ss(0.4, 0.05, r) * st; o.r = r; return o;
}
fn ground(q: vec3f) -> vec4f { let w = vec3f(fbm3(q * 1.6 + 3.0, 4), fbm3(q * 1.6 + 31.0, 4), fbm3(q * 1.6 + 57.0, 4)) - 0.5; let h = fbm3(q * 1.35 + w * 1.5 + 5.2, 9); let m = fbm3(q * 11.0 + w * 3.0, 6); let land = ss(0.528, 0.534, h); let dry = ss(0.40, 0.62, fbm3(q * 2.7 + 70.0, 5)) * ss(0.62, 0.25, abs(q.y));
  var g = mix(vec3f(0.030, 0.062, 0.018), vec3f(0.19, 0.125, 0.060), dry) * (0.45 + 1.1 * m); g = mix(g, vec3f(0.16, 0.135, 0.11), ss(0.60, 0.74, h + m * 0.08)); let shelf = ss(0.480, 0.530, h); let sea = mix(vec3f(0.0035, 0.013, 0.030), vec3f(0.012, 0.085, 0.085), shelf * shelf); let ice = ss(0.84, 0.90, abs(q.y) + 0.10 * (m - 0.5)); return vec4f(mix(mix(sea, g, land), vec3f(0.62, 0.68, 0.72), ice), land); }
fn track(u: f32) -> vec3f { let a = normalize(U.p[13].xyz); let b = normalize(U.p[14].xyz); let m = normalize(a + b + normalize(cross(a, b)) * 0.16); return normalize(mix(mix(a, m, u), mix(m, b, u), u)); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = u32(U.res.x); if (g.x >= W || g.y >= u32(U.res.y)) { return; } seed(g.xy, u32(U.pass0)); var sum = vec3f(0.0); let sun = normalize(U.p[0].xyz); let f = normalize(U.p[2].xyz - U.p[1].xyz); let r0 = normalize(cross(vec3f(0.0, 1.0, 0.0), f)); let u0 = cross(f, r0); let cr = cos(U.p[2].w); let sr = sin(U.p[2].w); let rr = r0 * cr + u0 * sr; let uu = u0 * cr - r0 * sr; let a = U.p[11].x;
  for (var i = 0; i < i32(U.spp); i++) {
    let uv = (vec2f(g.xy) + rnd2() - U.res * 0.5) / U.res.x; let ro = U.p[1].xyz; let rd = normalize(f * U.p[1].w + rr * uv.x - uu * uv.y); let b = dot(ro, rd); let cc = dot(ro, ro) - 1.0; let D = b * b - cc; var c = vec3f(0.0); let air = vec3f(0.16, 0.42, 0.62);
    if (D > 0.0) {
      let p = ro + rd * (-b - sqrt(D)); let q = spin(p, a); let sq = spin(sun, a); let nl = dot(p, sun); let nv = max(dot(p, -rd), 0.0); let gr = ground(q); let w = weather(q, 7); let tan_ = normalize(sq - q * dot(sq, q)); let len = 0.010 / max(nl + 0.22, 0.16);
      let w1 = weather(normalize(q + tan_ * len), 6); let w2 = weather(normalize(q + tan_ * len * 2.6), 5); let shadow = exp(-(w1.d * 0.9 + w2.d * 0.8) * 1.0); let day = ss(-0.10, 0.24, nl); let warm = mix(vec3f(1.3, 0.50, 0.20), vec3f(1.0, 0.95, 0.88), ss(0.0, 0.42, nl)); let key = max(nl, 0.0) * U.p[0].w;
      var s = gr.rgb * (warm * key * shadow * 1.05 + vec3f(0.02, 0.035, 0.05) * day); if (gr.w < 0.5) { let h = normalize(sun - rd); s += warm * pow(max(dot(p, h), 0.0), 90.0) * 1.5 * shadow * day * U.p[0].w * 0.12; }
      let relief = clamp(1.0 + (w.d - w1.d) * 2.3 + (w.d - w2.d) * 1.1, 0.16, 1.9); let spk = 0.86 + 0.28 * vn3(q * 420.0); let cl = warm * (key * 0.80 * relief * mix(1.0, shadow, 0.5) + 0.03 * day) * spk + vec3f(0.018, 0.03, 0.045) * day; c = mix(s, cl, clamp(w.d * 1.06, 0.0, 1.0));
      let nightK = 1.0 - ss(-0.14, 0.06, nl); let moon = max(dot(p, normalize(vec3f(-0.5, 0.55, -0.7))), 0.0) * nightK; c += (mix(gr.rgb * 1.4, vec3f(0.20) * relief, w.d)) * vec3f(0.10, 0.16, 0.24) * moon;
      let pop = fbm3(q * 7.0 + 40.0, 5); let town = ss(0.50, 0.70, pop) * gr.w; let dots = pow(vn3(q * 260.0), 5.0) * 2.2 + pow(vn3(q * 90.0 + 3.0), 4.0) * 0.8; c += vec3f(1.0, 0.56, 0.20) * town * dots * nightK * (1.0 - w.d * 0.85) * U.p[11].z;
      if (U.p[11].w > 0.0) { let cell = floor(U.t * 11.0); let bolt = normalize(normalize(U.p[10].xyz) + 0.22 * (vec3f(hi(vec2i(i32(cell), 1), 5u), hi(vec2i(i32(cell), 2), 5u), hi(vec2i(i32(cell), 3), 5u)) - 0.5) * 2.0); let on = step(0.45, hi(vec2i(i32(cell), 4), 5u)) * exp(-fract(U.t * 11.0) * 4.0); c += vec3f(0.62, 0.80, 1.0) * on * U.p[11].w * nightK * w.d * exp(-length(q - bolt) * 34.0) * 7.0; }
      let fr = pow(1.0 - nv, 2.6); c = mix(c, air * (0.95 * ss(-0.18, 0.45, nl)) + vec3f(0.65, 0.23, 0.07) * exp(-pow((nl + 0.02) * 8.0, 2.0)) * 0.7, clamp(fr * 0.95 + 0.07, 0.0, 1.0) * ss(-0.35, 0.12, nl));
      if (U.p[12].x > 0.0) { var dm = 9.0; var um = 0.0; for (var k = 0; k <= 26; k++) { let uu2 = f32(k) / 26.0; let dd = length(q - track(uu2)); if (dd < dm) { dm = dd; um = uu2; } } let on = ss(U.p[12].x + 0.02, U.p[12].x - 0.04, um) * step(U.p[12].y, um); let wd = 0.010 + 0.075 * um; let line = ss(0.0032, 0.0012, abs(dm - wd)); let fill = ss(wd, wd - 0.01, dm); c += GREEN * on * (line * 2.4 + fill * 0.34 * (0.5 + vn3(q * 300.0))); }
    } else { let tc = -b; if (tc > 0.0) { let q = ro + rd * tc; let h = length(q) - 1.0; let nl = dot(normalize(q), sun); c = air * exp(-h * 46.0) * ss(-0.25, 0.35, nl) * 1.25 + vec3f(0.75, 0.28, 0.08) * exp(-h * 60.0) * exp(-pow((nl + 0.04) * 6.0, 2.0)) * 0.9; } let sc = vec3i(floor(rd * 210.0)); let st = hi3(sc, 9u); if (st > 0.9965) { let o = (vec3f(sc) + 0.5) / 210.0; c += vec3f(0.85, 0.92, 1.0) * ss(0.0016, 0.0003, length(rd - normalize(o))) * (st - 0.9965) * 420.0 * U.p[12].w; } }
    sum += min(c, vec3f(30.0));
  }
  let i = g.x + g.y * W; acc[i] = select(acc[i] + vec4f(sum, U.spp), vec4f(sum, U.spp), U.pass0 == 0.0);
}
`;
