// Puts the filmed people and the worlds into one picture, in light, before the grade.
// p44 / p45: where the footage sits when the shutter opens / closes: point of the stored picture (x, y) in the middle of the screen, stored pixels per screen pixel, (p44.w) how much of the footage is there
// p46 wall kept, where the wall starts to go (x, y in screen pixels), light of the world on the person
// p47 colour the world throws on the person, shade under the words
// p48 lens centre (x, y in stored pixels) and half size | p49 lens turn, how far the world fills the lens, stored pixels the world's width covers in the lens, how far the lens has opened past its rim
// p50 gain of the world, of its front layer, person, blur of the world | p51 colour of the wall behind the person (linear), hair clean-up
// p52 stored width, height, embers at the edge of a dissolve, how much higher the world is looked at inside the lens
export const COMPOSE = /* wgsl */`
@group(0) @binding(1) var pic: texture_2d<f32>; @group(0) @binding(2) var cut: texture_2d<f32>; @group(0) @binding(3) var sm: sampler;
@group(0) @binding(4) var back: texture_2d<f32>; @group(0) @binding(5) var front: texture_2d<f32>; @group(0) @binding(6) var soft: texture_2d<f32>; @group(0) @binding(7) var o: texture_storage_2d<rgba16float, write>;
fn uncurve(y0: vec3f) -> vec3f { let y = min(y0, vec3f(0.97)); let A = 2.43 - 2.35 * y; let B = 0.03 - 0.62 * y; return (-B + sqrt(B * B + 4.0 * A * 0.14 * y)) / (2.0 * A); }
fn light(c: vec3f) -> vec3f { return uncurve(pow(max(c, vec3f(0.0)), vec3f(2.2))); }
fn fold(u: vec2f) -> vec2f { return select(clamp(u, vec2f(0.002), vec2f(0.998)), mirror(u), U.p[53].x > 0.5); }
fn mirror(u: vec2f) -> vec2f { return 1.0 - abs(1.0 - (u - 2.0 * floor(u * 0.5))); }
fn gone(amount: f32, p: vec2f, from_: vec2f) -> f32 { // 1 where the old picture is still there. It goes grain by grain, outwards from a point
  if (amount >= 1.0) { return 1.0; } if (amount <= 0.0) { return 0.0; } let d = clamp(length((p - from_) * vec2f(1.0, 0.75)) / 1250.0, 0.0, 1.0); let n = fbm3(vec3f(p * 0.0042, 3.0), 4); let g = hi(vec2i(floor(p / 2.2)), 61u); let th = d * 0.46 + n * 0.34 + g * 0.20; let k = (1.0 - amount) * 0.86 + 0.08; return ss(k - 0.05, k + 0.05, th); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = U.res.x; if (f32(g.x) >= W || f32(g.y) >= U.res.y) { return; } seed(g.xy, 5u); let K = W / 1080.0; let size = U.p[52].xy; let q0 = (vec2f(g.xy) + 0.5) / K; let uv0 = q0 / vec2f(1080.0, 1920.0);
  let moving = abs(U.p[44].z - U.p[45].z) / U.p[44].z + length(U.p[44].xy - U.p[45].xy) / 900.0; let N = select(1, 14, moving > 0.004); var sum = vec3f(0.0);
  let wide = textureSampleLevel(soft, sm, uv0, 0.0).rgb; let b0 = mix(textureLoad(back, g.xy, 0).rgb, wide, U.p[50].w) * U.p[50].x; let f0 = textureLoad(front, g.xy, 0).rgb * U.p[50].y;
  for (var i = 0; i < N; i++) {
    let k = (f32(i) + rnd()) / f32(N); let A = mix(U.p[44].xyz, U.p[45].xyz, select(0.5, k, N > 1)); let s = (q0 - vec2f(540.0, 960.0)) * A.z + A.xy; let uv = s / size; let inside = ss(-0.002, 0.004, uv.x) * ss(1.002, 0.996, uv.x) * ss(-0.002, 0.004, uv.y);
    var c = b0; let here = gone(U.p[44].w, q0, U.p[46].yz);
    if (here > 0.0 && inside > 0.0) {
      let src = light(textureSampleLevel(pic, sm, clamp(uv, vec2f(0.001), vec2f(0.999)), 0.0).rgb); var all = src; var m = 1.0; let wall = gone(U.p[46].x, q0, U.p[46].yz);
      if (wall < 1.0) { let raw = textureSampleLevel(cut, sm, uv, 0.0).r; m = ss(0.06, 0.78, raw) * inside; let clean = max((src - (1.0 - raw) * U.p[51].rgb * U.p[51].w) / max(raw, 0.12), vec3f(0.0)); let px = 1.0 / size; let e1 = textureSampleLevel(cut, sm, uv + vec2f(-26.0, -20.0) * px, 0.0).r; let e2 = textureSampleLevel(cut, sm, uv + vec2f(26.0, -16.0) * px, 0.0).r; let e3 = textureSampleLevel(cut, sm, uv + vec2f(0.0, -60.0) * px, 0.0).r; let rim = clamp(3.0 - e1 - e2 - e3, 0.0, 1.5) * m; let l = lum(clean);
        var person = clean * U.p[50].z * mix(vec3f(1.0), U.p[47].rgb, U.p[46].w); person += wide * U.p[46].w * (rim * (0.10 + 1.1 * l) + 0.012 + 0.05 * l); let cutout = mix(b0, person, m);
        c = mix(cutout, src, wall); let edge = wall * (1.0 - wall) * 4.0; c += (vec3f(0.22, 0.5, 0.04) + wide) * edge * (1.0 - m) * U.p[52].z * (0.4 + 1.6 * hi(vec2i(floor(q0 / 2.2)), 62u + u32(U.frame))); }
      else { c = src * U.p[50].z; }
      if (U.p[49].y > 0.0) { let r = U.p[49].x; let d0 = s - U.p[48].xy; let d = vec2f(d0.x * cos(r) + d0.y * sin(r), d0.y * cos(r) - d0.x * sin(r)); let n = pow(pow(abs(d.x / U.p[48].z), 3.2) + pow(abs(d.y / U.p[48].w), 3.2), 1.0 / 3.2); let open = U.p[49].w; let lens = max(ss(1.02 + open * 8.0, 0.97, n), ss(0.7, 1.0, open)); let wuv = fold(vec2f(0.5, 0.5 - U.p[52].w) + d0 / (vec2f(1.0, 1920.0 / 1080.0) * U.p[49].z)); let w = textureSampleLevel(back, sm, wuv, 0.0).rgb * U.p[50].x; let glint = ss(0.72, 1.0, n) * ss(1.06, 0.98, n) * (1.0 - open); let amt = U.p[49].y * lens; c = mix(c, w + c * 0.16 * (1.0 - open) + vec3f(0.5, 0.62, 0.6) * glint * 0.25, amt * mix(0.80, 1.0, open)); }
      c = mix(b0, c, inside); let e = here * (1.0 - here) * 4.0; c = mix(b0, c, here) + (vec3f(0.22, 0.5, 0.04) + wide) * e * U.p[52].z * (0.4 + 1.6 * hi(vec2i(floor(q0 / 2.2)), 63u + u32(U.frame)));
    }
    sum += c + f0;
  }
  var r = sum / f32(N); if (U.p[53].y > 0.0) { let a = U.p[53].y; let w = fbm3(vec3f(q0 * 0.0026 * (1.0 + 0.4 * a), U.t * 0.5), 6); let m = ss(1.0 - a * 1.25, 1.35 - a * 1.25, w * 0.9 + 0.1); r = mix(r, (vec3f(0.30, 0.34, 0.35) + 0.55 * w * w) * U.p[53].z, clamp(m, 0.0, 1.0)); } r *= 1.0 - U.p[47].w * ss(960.0, 1500.0, q0.y) * (0.72 + 0.28 * ss(1500.0, 1920.0, q0.y)); textureStore(o, g.xy, vec4f(max(r, vec3f(0.0)), 1.0));
}
`;
// nothing behind: deep, slightly uneven dark, so that type and grain have something to sit in
export const DARK = /* wgsl */`
@group(0) @binding(1) var a: texture_2d<f32>; @group(0) @binding(2) var o: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) { if (f32(g.x) >= U.res.x || f32(g.y) >= U.res.y) { return; } let q = (vec2f(g.xy) + 0.5) / U.res; let n = fbm3(vec3f(q * vec2f(2.2, 3.4), U.t * 0.06), 4); let gl = exp(-dot((q - vec2f(0.5, 0.40)) * vec2f(1.5, 1.9), (q - vec2f(0.5, 0.40)) * vec2f(1.5, 1.9)) * 3.0); let base = mix(vec3f(0.0035, 0.0062, 0.0075), vec3f(0.010, 0.030, 0.027), n * gl) * 1.5; textureStore(o, g.xy, vec4f(textureLoad(a, g.xy, 0).rgb + base, 1.0)); }
`;
