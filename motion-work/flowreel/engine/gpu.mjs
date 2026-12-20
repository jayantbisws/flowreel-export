// A small layer over WebGPU for Node: real 3D light for a film's worlds. Metal on a Mac, Vulkan on Linux.
// Shaders are compute shaders in WGSL. Every shader gets the same uniform block (see COMMON) and names its own bindings.
import { create, globals } from 'webgpu';
Object.assign(globalThis, globals);
const keep = {}; // Dawn stops the process when its instance is collected, so it is held here

export const COMMON = /* wgsl */`
struct Un { res: vec2f, t: f32, frame: f32, spp: f32, pass0: f32, shutter: f32, scale: f32, p: array<vec4f, 62> }
@group(0) @binding(0) var<uniform> U: Un;
const PI = 3.14159265;
var<private> rs: u32;
fn pcg(v: u32) -> u32 { let s = v * 747796405u + 2891336453u; let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
fn rnd() -> f32 { rs = pcg(rs); return f32(rs >> 8u) / 16777216.0; }
fn rnd2() -> vec2f { return vec2f(rnd(), rnd()); }
fn seed(px: vec2u, n: u32) { rs = pcg(px.x + pcg(px.y + pcg(n + 977u * u32(U.frame)))); }
fn hi(a: vec2i, s: u32) -> f32 { return f32(pcg(u32(a.x + 4096) + pcg(u32(a.y + 4096) + pcg(s))) >> 8u) / 16777216.0; }
fn hi3(a: vec3i, s: u32) -> f32 { return f32(pcg(u32(a.x + 8192) + pcg(u32(a.y + 8192) + pcg(u32(a.z + 8192) + pcg(s)))) >> 8u) / 16777216.0; }
fn vn3(p: vec3f) -> f32 { let i = vec3i(floor(p)); let f = fract(p); let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(mix(hi3(i, 1u), hi3(i + vec3i(1,0,0), 1u), u.x), mix(hi3(i + vec3i(0,1,0), 1u), hi3(i + vec3i(1,1,0), 1u), u.x), u.y), mix(mix(hi3(i + vec3i(0,0,1), 1u), hi3(i + vec3i(1,0,1), 1u), u.x), mix(hi3(i + vec3i(0,1,1), 1u), hi3(i + vec3i(1,1,1), 1u), u.x), u.y), u.z); }
const ROT = mat3x3f(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);
fn fbm3(p0: vec3f, oct: i32) -> f32 { var p = p0; var a = 0.5; var s = 0.0; var n = 0.0; for (var i = 0; i < oct; i++) { s += a * vn3(p); n += a; a *= 0.5; p = ROT * p * 2.03; } return s / n; }
fn ss(a: f32, b: f32, x: f32) -> f32 { let t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
fn onb(n: vec3f) -> mat3x3f { let s = select(-1.0, 1.0, n.z >= 0.0); let a = -1.0 / (s + n.z); let b = n.x * n.y * a; return mat3x3f(vec3f(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3f(b, s + n.y * n.y * a, -n.y), n); }
fn cosdir(n: vec3f) -> vec3f { let r = rnd2(); let a = r.x * 2.0 * PI; let q = sqrt(r.y); return onb(n) * vec3f(cos(a) * q, sin(a) * q, sqrt(max(0.0, 1.0 - r.y))); }
fn disk() -> vec2f { let r = rnd2(); let a = r.x * 2.0 * PI; return vec2f(cos(a), sin(a)) * sqrt(r.y); }
fn lum(c: vec3f) -> f32 { return dot(c, vec3f(0.2126, 0.7152, 0.0722)); }
`;

export async function openGpu() {
  if (keep.gpu) return keep.gpu;
  keep.instance = create([`backend=${process.platform === 'darwin' ? 'metal' : 'vulkan'}`]);
  const adapter = await keep.instance.requestAdapter({ powerPreference: 'high-performance' });
  if (!adapter) throw new Error('no graphics processor found: this film draws its worlds with WebGPU');
  const big = Math.min(adapter.limits.maxStorageBufferBindingSize, 1 << 29), device = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: big, maxBufferSize: Math.min(adapter.limits.maxBufferSize, 1 << 29) } });
  device.addEventListener?.('uncapturederror', (e) => { e.preventDefault?.(); keep.error ??= e.error.message; // the first one is the cause, the rest follow from it
  });
  const B = GPUBufferUsage, T = GPUTextureUsage;
  const G = {
    device, adapter, name: `${adapter.info?.description || adapter.info?.device || 'GPU'}`,
    get error() { return keep.error; },
    storage: (bytes) => device.createBuffer({ size: bytes, usage: B.STORAGE | B.COPY_SRC | B.COPY_DST }),
    uniforms: () => device.createBuffer({ size: 1024, usage: B.UNIFORM | B.COPY_DST }),
    // a floating-point picture shaders can write and then read smoothly
    target: (w, h, format = 'rgba16float') => device.createTexture({ size: [w, h], format, usage: T.STORAGE_BINDING | T.TEXTURE_BINDING | T.COPY_SRC }),
    picture: (w, h, layers = 1) => device.createTexture({ size: [w, h, layers], format: 'rgba8unorm', usage: T.TEXTURE_BINDING | T.COPY_DST }),
    upload: (tex, data, w, h, layer = 0) => device.queue.writeTexture({ texture: tex, origin: [0, 0, layer] }, data, { bytesPerRow: w * 4 }, [w, h]),
    smooth: device.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge' }),
    // shader(code, entry) -> { run(bindings, x, y) }; binding 0 is always the uniform block
    async shader(code, entry = 'main', label = entry) {
      const module = device.createShaderModule({ code: COMMON + code, label }), info = await module.getCompilationInfo();
      const bad = info.messages.filter((m) => m.type === 'error'); if (bad.length) { const lines = (COMMON + code).split('\n'); throw new Error(`${label}: ${bad.slice(0, 4).map((m) => `${m.message}\n   ${lines[m.lineNum - 1]?.trim().slice(0, 200)}`).join('\n')}`); }
      const usesU = /\bU\.|\bseed\(/.test(code); // a shader that never reads the uniforms gets no slot for them
      const pipe = await device.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint: entry }, label });
      return (enc, ub, binds, x, y = 1, z = 1) => { const c = enc.beginComputePass(); c.setPipeline(pipe); c.setBindGroup(0, device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [...(usesU ? [{ binding: 0, resource: { buffer: ub } }] : []), ...Object.entries(binds).map(([i, r]) => ({ binding: Number(i), resource: r instanceof GPUBuffer ? { buffer: r } : r instanceof GPUTexture ? r.createView() : r }))] })); c.dispatchWorkgroups(x, y, z); c.end(); };
    },
    async done() { await device.queue.onSubmittedWorkDone(); if (keep.error) throw new Error(`graphics error: ${keep.error}`); },
    // copies a buffer back to ordinary memory
    async read(buffer, bytes) {
      const key = `r${bytes}`, r = (keep[key] ??= device.createBuffer({ size: bytes, usage: B.MAP_READ | B.COPY_DST })), e = device.createCommandEncoder(); e.copyBufferToBuffer(buffer, 0, r, 0, bytes); device.queue.submit([e.finish()]);
      await r.mapAsync(GPUMapMode.READ); const out = new Uint8Array(r.getMappedRange()).slice(); r.unmap(); if (keep.error) throw new Error(`graphics error: ${keep.error}`); return out;
    },
  };
  return (keep.gpu = G);
}
