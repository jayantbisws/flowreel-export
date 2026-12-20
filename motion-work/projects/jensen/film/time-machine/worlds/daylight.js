// Sunlight in the real room. The footage stays as it was filmed; a patch of sun from an unseen window crosses the wall behind the speaker.
// The cut-out is only used to keep that light behind the person and to let the person throw a shadow in it. Nothing is ever replaced.
// Positions are in stored pixels of the footage, so the light stays on the wall when the camera moves.
// p44 stored point in the middle of the screen (x, y), stored pixels per screen pixel | p52 stored width, height
// p30 patch centre x y, lean, size | p31 sun colour, strength | p32 room level, leaves, shadow shift x y | p33 room colour, shade under the words | p34 softness, rim on the person, sway
// p35 weight of the earlier moments of the shutter (0: none), this one is number p35.y
export const DAYLIGHT = /* wgsl */`
@group(0) @binding(1) var pic: texture_2d<f32>; @group(0) @binding(2) var cut: texture_2d<f32>; @group(0) @binding(3) var sm: sampler; @group(0) @binding(7) var o: texture_storage_2d<rgba16float, write>; @group(0) @binding(8) var prev: texture_2d<f32>;
fn uncurve(y0: vec3f) -> vec3f { let y = min(y0, vec3f(0.97)); let A = 2.43 - 2.35 * y; let B = 0.03 - 0.62 * y; return (-B + sqrt(B * B + 4.0 * A * 0.14 * y)) / (2.0 * A); }
fn light(c: vec3f) -> vec3f { return uncurve(pow(max(c, vec3f(0.0)), vec3f(2.2))); }
fn box(x: f32, a: f32, b: f32, s: f32) -> f32 { return ss(a - s, a + s, x) * ss(b + s, b - s, x); }
fn cutAt(uv: vec2f, r: f32) -> f32 { var s = 0.0; let turn = rnd() * 6.283; for (var i = 0; i < 40; i++) { let a = f32(i) * 2.399963 + turn; let d = sqrt((f32(i) + 0.5) / 40.0) * r; s += textureSampleLevel(cut, sm, clamp(uv + vec2f(cos(a), sin(a)) * d / U.p[52].xy, vec2f(0.001), vec2f(0.999)), 0.0).r; } return s / 40.0; }
// four tall panes of a window, thrown on the wall at a slant, with a plant moving in front of it
fn window(q: vec2f, z: f32) -> f32 { let soft = U.p[34].x; let d = (q - U.p[30].xy) / U.p[30].w; let p = vec2f(d.x + d.y * U.p[30].z, d.y - d.x * 0.10); let s = (soft + 3.0 * z) / U.p[30].w;
  let v = box(p.x, -1.0, -0.04, s) + box(p.x, 0.04, 1.0, s); let h = box(p.y, -1.7, -0.62, s) + box(p.y, -0.54, 0.54, s) + box(p.y, 0.62, 1.7, s); var w = v * h;
  let sway = U.p[34].z; var leaf = 0.0; for (var i = 0; i < 9; i++) { let fi = f32(i); let a = -1.25 + fi * 0.36 + 0.05 * sin(sway + fi * 1.7); let l = 0.75 + 0.5 * fract(fi * 0.618); let b = vec2f(0.75, 1.9); let dir = vec2f(sin(a), -cos(a)); let r = p - b; let al = dot(r, dir) / l; let ac = dot(r, vec2f(-dir.y, dir.x)) - 0.22 * al * al * sign(a); let wd = 0.16 * sqrt(max(al * (1.0 - al), 0.0)) * 2.0; leaf = max(leaf, ss(wd + s, wd - s, abs(ac)) * step(0.0, al) * step(al, 1.0)); }
  return w * (1.0 - leaf * U.p[32].y); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let W = U.res.x; if (f32(g.x) >= W || f32(g.y) >= U.res.y) { return; } seed(g.xy, 3u); let K = W / 1080.0; let size = U.p[52].xy; let q = (vec2f(g.xy) + 0.5) / K; let z = U.p[44].z; let s = (q - vec2f(540.0, 960.0)) * z + U.p[44].xy; let uv = clamp(s / size, vec2f(0.001), vec2f(0.999));
  let src = light(textureSampleLevel(pic, sm, uv, 0.0).rgb); let m = ss(0.04, 0.9, textureSampleLevel(cut, sm, uv, 0.0).r);
  let shade = cutAt(uv + U.p[32].zw / size, 64.0); let sun = window(s, z) * (1.0 - ss(0.1, 0.9, shade)); let room = U.p[32].x * U.p[33].rgb;
  // the person keeps the light they were filmed in; only the side that faces the window warms up a little
  let e1 = cutAt(uv + normalize(vec2f(-U.p[32].z, U.p[32].w * 0.4 - 30.0)) * 34.0 * z / size, 16.0 * z); let rim = clamp(m - e1, 0.0, 1.0) * U.p[34].y * U.p[31].w * 0.3;
  let wall = src * (room + U.p[31].rgb * U.p[31].w * sun); let person = src * (mix(room, vec3f(1.0), 0.45) + U.p[31].rgb * rim);
  var r = mix(wall, person, m); r *= 1.0 - U.p[33].w * ss(960.0, 1560.0, q.y); r = max(r, vec3f(0.0)); if (U.p[35].x > 0.0) { r = mix(textureLoad(prev, g.xy, 0).rgb, r, 1.0 / (U.p[35].y + 1.0)); } textureStore(o, g.xy, vec4f(r, 1.0));
}
`;
