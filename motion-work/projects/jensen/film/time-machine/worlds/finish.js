// The last step for every picture: light spills (bloom, halation), film tone curve, colour grade, grain.
// grade p40: exposure, contrast, saturation, grain | p41 shadow tint, vignette | p42 highlight tint, bloom
// Smooths the light on surfaces along those surfaces, without touching their texture. Wider every step (p43.x = step).
export const SMOOTH = /* wgsl */`
@group(0) @binding(1) var<storage, read_write> guide: array<vec4f>; @group(0) @binding(2) var s: texture_2d<f32>; @group(0) @binding(3) var o: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) { let W = i32(U.res.x); let H = i32(U.res.y); let p = vec2i(g.xy); if (p.x >= W || p.y >= H) { return; } let N = W * H; let st = i32(U.p[43].x); let c = textureLoad(s, p, 0).rgb; let gn = guide[p.x + p.y * W + 2 * N] / max(U.p[43].y, 1.0); let lc = lum(c); var sum = vec3f(0.0); var w = 0.0; let sl = U.p[43].z * (0.12 + lc);
  for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) { let q = p + vec2i(x, y) * st; if (q.x < 0 || q.y < 0 || q.x >= W || q.y >= H) { continue; } let d = textureLoad(s, q, 0).rgb; let n = guide[q.x + q.y * W + 2 * N] / max(U.p[43].y, 1.0); let k = exp(-f32(x * x + y * y) * 0.35) * pow(max(dot(gn.xyz, n.xyz) / max(length(gn.xyz) * length(n.xyz), 1e-4), 0.0), 24.0) * exp(-abs(gn.w - n.w) * 14.0 / f32(st)) * exp(-abs(lum(d) - lc) / sl) + 1e-5; sum += d * k; w += k; } } textureStore(o, p, vec4f(sum / w, 1.0)); }
`;
export const LIGHT = /* wgsl */`
@group(0) @binding(1) var<storage, read_write> guide: array<vec4f>; @group(0) @binding(2) var o: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) { let W = u32(U.res.x); let H = u32(U.res.y); if (g.x >= W || g.y >= H) { return; } var v: array<f32, 9>; var c: array<vec3f, 9>; var n = 0; for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let q = vec2i(g.xy) + vec2i(x, y); if (q.x < 0 || q.y < 0 || q.x >= i32(W) || q.y >= i32(H)) { continue; } let a = guide[u32(q.x) + u32(q.y) * W]; c[n] = a.rgb / max(a.w, 1.0); v[n] = lum(c[n]); n++; } }
  let a = guide[g.x + g.y * W]; var m = a.rgb / max(a.w, 1.0); var hi2 = 0.0; for (var i = 0; i < n; i++) { var above = 0; for (var j = 0; j < n; j++) { if (v[j] > v[i]) { above++; } } if (above == 2) { hi2 = max(hi2, v[i]); } } let l = lum(m); if (hi2 > 0.0 && l > hi2) { m *= hi2 / l; } textureStore(o, g.xy, vec4f(m, 1.0)); } // lone bright specks come down to their neighbours
`;
export const JOIN = /* wgsl */`
@group(0) @binding(1) var<storage, read_write> acc: array<vec4f>; @group(0) @binding(2) var<storage, read_write> guide: array<vec4f>; @group(0) @binding(3) var s: texture_2d<f32>; @group(0) @binding(4) var o: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) { let W = u32(U.res.x); let H = u32(U.res.y); if (g.x >= W || g.y >= H) { return; } let i = g.x + g.y * W; let a = acc[i]; let n = max(a.w, 1.0); var m = a.rgb / n; var v: array<f32, 8>; var k = 0; for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let q = vec2i(g.xy) + vec2i(x, y); if ((x == 0 && y == 0) || q.x < 0 || q.y < 0 || q.x >= i32(W) || q.y >= i32(H)) { continue; } let b = acc[u32(q.x) + u32(q.y) * W]; v[k] = lum(b.rgb) / max(b.w, 1.0); k++; } } var top = 0.0; for (var a1 = 0; a1 < k; a1++) { var above = 0; for (var b1 = 0; b1 < k; b1++) { if (v[b1] > v[a1]) { above++; } } if (above >= 2 && above <= 3) { top = max(top, v[a1]); } } let l = lum(m); if (top > 0.0 && l > top * 1.5 + 0.02) { m *= (top * 1.5 + 0.02) / l; }
  textureStore(o, g.xy, vec4f(m + textureLoad(s, g.xy, 0).rgb * guide[i + W * H].rgb / n, 1.0)); }
`;
export const RESOLVE = /* wgsl */`
@group(0) @binding(1) var<storage, read_write> acc: array<vec4f>;
@group(0) @binding(2) var o: texture_storage_2d<rgba16float, write>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) { let W = u32(U.res.x); if (g.x >= W || g.y >= u32(U.res.y)) { return; } let a = acc[g.x + g.y * W]; textureStore(o, g.xy, vec4f(a.rgb / max(a.w, 1.0), 1.0)); }
`;
export const DOWN = /* wgsl */`
@group(0) @binding(1) var s: texture_2d<f32>; @group(0) @binding(2) var o: texture_storage_2d<rgba16float, write>; @group(0) @binding(3) var sm: sampler;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) { let d = vec2f(textureDimensions(o)); if (f32(g.x) >= d.x || f32(g.y) >= d.y) { return; } let px = 1.0 / vec2f(textureDimensions(s)); let uv = (vec2f(g.xy) + 0.5) / d; var c = vec3f(0.0); var w = 0.0;
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let v = textureSampleLevel(s, sm, uv + vec2f(f32(x), f32(y)) * px * 1.5, 0.0).rgb; let k = f32((2 - abs(x)) * (2 - abs(y))) / (1.0 + lum(v) * 0.25); c += v * k; w += k; } } textureStore(o, g.xy, vec4f(c / w, 1.0)); }
`;
export const UP = /* wgsl */`
@group(0) @binding(1) var s: texture_2d<f32>; @group(0) @binding(2) var o: texture_storage_2d<rgba16float, write>; @group(0) @binding(3) var sm: sampler; @group(0) @binding(4) var base: texture_2d<f32>;
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) { let d = vec2f(textureDimensions(o)); if (f32(g.x) >= d.x || f32(g.y) >= d.y) { return; } let px = 1.0 / vec2f(textureDimensions(s)); let uv = (vec2f(g.xy) + 0.5) / d; var c = vec3f(0.0);
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { c += textureSampleLevel(s, sm, uv + vec2f(f32(x), f32(y)) * px, 0.0).rgb * f32((2 - abs(x)) * (2 - abs(y))) / 16.0; } } textureStore(o, g.xy, vec4f(mix(textureLoad(base, g.xy, 0).rgb, c, 0.62), 1.0)); }
`;
export const GRADE = /* wgsl */`
@group(0) @binding(1) var s: texture_2d<f32>; @group(0) @binding(2) var bl: texture_2d<f32>; @group(0) @binding(3) var sm: sampler; @group(0) @binding(4) var<storage, read_write> o: array<u32>;
fn curve(x: vec3f) -> vec3f { let a = x * (x * 2.43 + 0.03); return clamp(a / (x * (x * 2.35 + 0.62) + 0.14), vec3f(0.0), vec3f(1.0)); }
fn gn(p: vec2f, s: u32) -> f32 { let i = vec2i(floor(p)); let f = fract(p); let u = f * f * (3.0 - 2.0 * f); let z = s + u32(U.frame) * 13u; return mix(mix(hi(i, z), hi(i + vec2i(1, 0), z), u.x), mix(hi(i + vec2i(0, 1), z), hi(i + vec2i(1, 1), z), u.x), u.y) - 0.5; }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = u32(U.res.x); if (g.x >= W || g.y >= u32(U.res.y)) { return; } let uv = (vec2f(g.xy) + 0.5) / U.res; let e = U.p[40]; var c = textureLoad(s, g.xy, 0).rgb; let b = textureSampleLevel(bl, sm, uv, 0.0).rgb; c = mix(c, b, U.p[42].w) + b * vec3f(1.0, 0.42, 0.20) * U.p[42].w * 0.35;
  let q = (uv - 0.5) * vec2f(0.9, 1.0); c *= 1.0 - U.p[41].w * ss(0.28, 0.80, length(q) * 1.25); c = curve(c * e.x); let l = lum(c); c = mix(vec3f(l), c, e.z); c = pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.2)); let l2 = lum(c);
  c = mix(c, c * c * (3.0 - 2.0 * c), e.y); c += U.p[41].rgb * (1.0 - l2) * (1.0 - l2) + U.p[42].rgb * l2 * l2;
  let px = vec2f(g.xy) / U.scale; let gr = gn(px / 1.45, 1u) * 1.1 + gn(px / 2.7, 2u) * 0.7 + gn(px / 6.0, 5u) * 0.25; let gc = vec3f(gn(px / 1.8, 3u), gn(px / 1.8, 4u), gn(px / 1.8, 7u)); c += (vec3f(gr) + gc * 0.45) * e.w * (0.35 + 1.3 * sqrt(max(l2, 0.0)) * (1.0 - l2 * 0.75));
  let z = vec3u(clamp(c, vec3f(0.0), vec3f(1.0)) * 255.0 + 0.5); o[g.x + g.y * W] = z.x | (z.y << 8u) | (z.z << 16u) | 0xff000000u;
}
`;
