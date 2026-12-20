// Draws the scanned rock on the graphics processor: a real textured mesh, rasterised with 4x multisampling,
// soft studio light (no floor, no cast shadow, like a product shot on paper), and up to 8 flat drawings
// stuck on its skin as stickers. The stickers are projected in the rock's own space, so they turn,
// foreshorten and disappear with the face they are stuck on.
//   const R = await createRock({ W, H, loadImage, createCanvas })
//   R.render(samples: [{ pose, decals }], atlasCanvas | null) -> Uint8ClampedArray RGBA, straight alpha
import { openGpu } from '../../../engine/gpu.mjs';
import { loadMesh, mips, ROCK } from './mesh.mjs';
import { CAM } from '../pose.js';

export const MAX_DECALS = 8, ATLAS = 512;

const SHADER = /* wgsl */`
struct Decal { c: vec4f, n: vec4f, r: vec4f, a: vec4f }
struct RU { m0: vec4f, m1: vec4f, m2: vec4f, ps: vec4f, cam: vec4f, look: vec4f, key: vec4f, tone: vec4f, d: array<Decal, ${MAX_DECALS}> }
@group(0) @binding(0) var<uniform> U: RU;
@group(0) @binding(1) var smp: sampler;
@group(0) @binding(2) var tDiff: texture_2d<f32>;
@group(0) @binding(3) var tNor: texture_2d<f32>;
@group(0) @binding(4) var tArm: texture_2d<f32>;
@group(0) @binding(5) var tAtlas: texture_2d_array<f32>;
struct VI { @location(0) p: vec3f, @location(1) n: vec3f, @location(2) uv: vec2f, @location(3) t: vec4f }
struct VO { @builtin(position) clip: vec4f, @location(0) po: vec3f, @location(1) no: vec3f, @location(2) uv: vec2f, @location(3) to: vec4f, @location(4) pw: vec3f }
fn rot(v: vec3f) -> vec3f { return vec3f(dot(U.m0.xyz, v), dot(U.m1.xyz, v), dot(U.m2.xyz, v)); }
@vertex fn vs(i: VI) -> VO {
  var o: VO; let w = U.ps.xyz + U.ps.w * rot(i.p); let d = U.cam.x - w.z; // cam: z, tanHalf, aspect, far
  let n = 0.1; let f = U.cam.w;
  o.clip = vec4f(w.x / (U.cam.y * U.cam.z), w.y / U.cam.y, d * f / (f - n) - f * n / (f - n), d);
  o.po = i.p; o.no = i.n; o.uv = i.uv; o.to = i.t; o.pw = w; return o;
}
fn lin(c: vec3f) -> vec3f { return pow(max(c, vec3f(0.0)), vec3f(2.2)); }
@fragment fn fs(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let uv = vec2f(i.uv.x, 1.0 - i.uv.y);
  var alb = lin(textureSample(tDiff, smp, uv).rgb); alb = mix(vec3f(dot(alb, vec3f(0.2126, 0.7152, 0.0722))), alb, U.tone.w);
  let arm = textureSample(tArm, smp, uv).rgb;
  let nm = textureSample(tNor, smp, uv).rgb * 2.0 - 1.0;
  var ng = normalize(i.no); if (!ff) { ng = -ng; }
  let tg = normalize(i.to.xyz - ng * dot(i.to.xyz, ng)); let bt = cross(ng, tg) * i.to.w;
  var no = normalize(tg * nm.x + bt * nm.y + ng * nm.z);
  var rough = arm.g; var ao = mix(1.0, arm.r, 0.85); var stick = 0.0; var sc = vec3f(0.0);
  // stickers, in the rock's own space
  for (var k = 0; k < ${MAX_DECALS}; k++) {
    let D = U.d[k]; if (D.a.x <= 0.0) { continue; }
    let rel = i.po - D.c.xyz; let up = cross(D.n.xyz, D.r.xyz);
    let x = dot(rel, D.r.xyz) / D.c.w + 0.5; let y = 0.5 - dot(rel, up) / (D.c.w * D.r.w); let w = dot(rel, D.n.xyz);
    let face = smoothstep(0.25, 0.55, dot(ng, D.n.xyz)) * (1.0 - smoothstep(D.c.w * 0.35, D.c.w * 0.5, abs(w)));
    if (x < 0.0 || x > 1.0 || y < 0.0 || y > 1.0 || face <= 0.0) { continue; }
    let s = textureSampleLevel(tAtlas, smp, vec2f(x, y), i32(D.n.w), 0.0); let a = s.a * D.a.x * step(0.5, face);
    alb = mix(alb, lin(s.rgb), a); rough = mix(rough, 0.55, a); ao = mix(ao, 1.0, a * 0.7);
    no = normalize(mix(no, ng, a * 0.75)); sc = mix(sc, s.rgb, a); stick = max(stick, a);
  }
  let N = rot(no); let V = normalize(vec3f(0.0, 0.0, U.cam.x) - i.pw);
  // studio: a big soft warm key from the upper left, a cool weak fill from the right,
  // warm bounce from the paper below, the room all round
  let L = normalize(U.key.xyz); let wrap = 0.18;
  let dk = max(0.0, (dot(N, L) + wrap) / (1.0 + wrap));
  let L2 = normalize(vec3f(0.95, 0.05, 0.45)); let df = max(0.0, (dot(N, L2) + 0.2) / 1.2);
  let bounce = max(0.0, -N.y);
  let hemi = mix(vec3f(0.78, 0.80, 0.86), vec3f(1.0, 0.99, 0.97), N.y * 0.5 + 0.5);
  let H = normalize(L + V); let a2 = max(0.04, rough * rough); let nh = max(0.0, dot(N, H));
  let dd = nh * nh * (a2 * a2 - 1.0) + 1.0; let spec = a2 * a2 / (3.14159 * dd * dd) * 0.035 * max(0.0, dot(N, L));
  let fres = pow(1.0 - max(0.0, dot(N, V)), 4.0);
  var col = alb * (U.key.w * vec3f(1.0, 0.95, 0.88) * dk + 0.30 * vec3f(0.80, 0.88, 1.0) * df + 0.22 * vec3f(1.0, 0.95, 0.86) * bounce + U.tone.y * hemi * ao)
    + spec * U.key.w + fres * 0.10 * vec3f(0.95, 0.96, 1.0) * ao;
  col = col * U.tone.x;
  col = col / (1.0 + col * U.tone.z); // soft shoulder
  var outc = pow(clamp(col, vec3f(0.0), vec3f(1.0)), vec3f(1.0 / 2.2));
  // a drawn note keeps its own colour on the stone: only a little of the stone's light reaches it
  let shade = 0.80 + 0.22 * dk;
  outc = mix(outc, clamp(sc / max(stick, 0.001) * shade, vec3f(0.0), vec3f(1.0)), stick * 0.75);
  return vec4f(outc, 1.0);
}`;

export async function createRock({ W, H, loadImage, createCanvas }) {
  const G = await openGpu(), dev = G.device, BU = GPUBufferUsage, TU = GPUTextureUsage;
  const dimg = ROCK.tex?.disp ? await loadImage(ROCK.dir + ROCK.tex.disp) : null, dcv = dimg && createCanvas(dimg.width, dimg.height); if (dcv) dcv.getContext('2d').drawImage(dimg, 0, 0);
  const mesh = loadMesh(dcv ? { data: dcv.getContext('2d').getImageData(0, 0, dimg.width, dimg.height).data, w: dimg.width, h: dimg.height } : null);
  const vb = dev.createBuffer({ size: mesh.verts.byteLength, usage: BU.VERTEX | BU.COPY_DST }); dev.queue.writeBuffer(vb, 0, mesh.verts);
  const ib = dev.createBuffer({ size: mesh.idx.byteLength, usage: BU.INDEX | BU.COPY_DST }); dev.queue.writeBuffer(ib, 0, mesh.idx);
  const tex = async (path) => {
    const img = await loadImage(path), c = createCanvas(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    const chain = mips(new Uint8Array(x.getImageData(0, 0, img.width, img.height).data.buffer), img.width, img.height);
    const t = dev.createTexture({ size: [img.width, img.height], format: 'rgba8unorm', mipLevelCount: chain.length, usage: TU.TEXTURE_BINDING | TU.COPY_DST });
    chain.forEach((m, l) => dev.queue.writeTexture({ texture: t, mipLevel: l }, m.data, { bytesPerRow: m.w * 4 }, [m.w, m.h])); return t;
  };
  const [tDiff, tNor, tArm] = [await tex(mesh.textures.diff), await tex(mesh.textures.nor), await tex(mesh.textures.arm)];
  const tAtlas = dev.createTexture({ size: [ATLAS, ATLAS, MAX_DECALS], format: 'rgba8unorm', usage: TU.TEXTURE_BINDING | TU.COPY_DST });
  const smp = dev.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', maxAnisotropy: 8, addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge' });
  const ub = dev.createBuffer({ size: 256 + MAX_DECALS * 64, usage: BU.UNIFORM | BU.COPY_DST });
  const module = dev.createShaderModule({ code: SHADER }), info = await module.getCompilationInfo(), bad = info.messages.filter((m) => m.type === 'error');
  if (bad.length) throw new Error('rock shader: ' + bad.map((m) => `${m.lineNum}: ${m.message}`).join('\n'));
  const pipe = await dev.createRenderPipelineAsync({ layout: 'auto',
    vertex: { module, entryPoint: 'vs', buffers: [{ arrayStride: 48, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'float32x3' }, { shaderLocation: 2, offset: 24, format: 'float32x2' }, { shaderLocation: 3, offset: 32, format: 'float32x4' }] }] },
    fragment: { module, entryPoint: 'fs', targets: [{ format: 'rgba8unorm' }] },
    primitive: { topology: 'triangle-list', cullMode: 'none' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' }, multisample: { count: 4 } });
  const bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ub } }, { binding: 1, resource: smp }, { binding: 2, resource: tDiff.createView() }, { binding: 3, resource: tNor.createView() }, { binding: 4, resource: tArm.createView() }, { binding: 5, resource: tAtlas.createView({ dimension: '2d-array' }) }] });
  const msaa = dev.createTexture({ size: [W, H], format: 'rgba8unorm', sampleCount: 4, usage: TU.RENDER_ATTACHMENT });
  const depth = dev.createTexture({ size: [W, H], format: 'depth24plus', sampleCount: 4, usage: TU.RENDER_ATTACHMENT });
  const out = dev.createTexture({ size: [W, H], format: 'rgba8unorm', usage: TU.RENDER_ATTACHMENT | TU.COPY_SRC });
  const row = Math.ceil(W * 4 / 256) * 256, rb = dev.createBuffer({ size: row * H, usage: BU.MAP_READ | BU.COPY_DST });
  const tanH = Math.tan(CAM.fovY / 2);

  const uniforms = ({ pose: P, decals = [], light = {} }) => {
    const u = new Float32Array(64 + MAX_DECALS * 16), R = P.R;
    u.set([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, ...P.p, P.s, CAM.z, tanH, W / H, CAM.far, 0, 0, 0, 0]);
    const key = light.key || [-0.65, 0.7, 0.55], ki = light.keyI ?? 1.9; u.set([...key, ki], 24);
    u.set([light.exposure ?? 1.12, light.ambient ?? 0.34, light.shoulder ?? 0.12, light.saturation ?? 0.95], 28);
    decals.slice(0, MAX_DECALS).forEach((d, k) => u.set([...d.c, d.size, ...d.n, d.layer ?? k, ...d.r, d.aspect ?? 1, d.alpha ?? 1, 0, 0, 0], 32 + 16 * k));
    return u;
  };
  return {
    mesh,
    // atlas: a canvas of ATLAS x (ATLAS * MAX_DECALS), one sticker drawing per row of 512
    setAtlas(canvas) { const d = canvas.getContext('2d').getImageData(0, 0, ATLAS, ATLAS * MAX_DECALS).data; for (let l = 0; l < MAX_DECALS; l++) dev.queue.writeTexture({ texture: tAtlas, origin: [0, 0, l] }, d.subarray(l * ATLAS * ATLAS * 4, (l + 1) * ATLAS * ATLAS * 4), { bytesPerRow: ATLAS * 4 }, [ATLAS, ATLAS]); },
    // samples: moments inside one frame (motion blur); the result is their average
    async render(samples) {
      const acc = new Float32Array(W * H * 4);
      for (const s of samples) {
        dev.queue.writeBuffer(ub, 0, uniforms(s));
        const e = dev.createCommandEncoder(), p = e.beginRenderPass({ colorAttachments: [{ view: msaa.createView(), resolveTarget: out.createView(), clearValue: [0, 0, 0, 0], loadOp: 'clear', storeOp: 'discard' }], depthStencilAttachment: { view: depth.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' } });
        p.setPipeline(pipe); p.setBindGroup(0, bind); p.setVertexBuffer(0, vb); p.setIndexBuffer(ib, 'uint32'); p.drawIndexed(mesh.idx.length); p.end();
        e.copyTextureToBuffer({ texture: out }, { buffer: rb, bytesPerRow: row }, [W, H]); dev.queue.submit([e.finish()]);
        await rb.mapAsync(GPUMapMode.READ); const b = new Uint8Array(rb.getMappedRange());
        for (let y = 0; y < H; y++) { const so = y * row, d0 = y * W * 4; for (let x = 0; x < W * 4; x++) acc[d0 + x] += b[so + x]; }
        rb.unmap();
      }
      if (G.error) throw new Error('graphics error: ' + G.error);
      // resolved edges are premultiplied (cleared to transparent black): give the canvas straight alpha
      const px = new Uint8ClampedArray(W * H * 4), n = samples.length;
      for (let i = 0; i < W * H * 4; i += 4) { const a = acc[i + 3] / n; if (a <= 0) continue; const k = 255 / a; px[i] = acc[i] / n * k; px[i + 1] = acc[i + 1] / n * k; px[i + 2] = acc[i + 2] / n * k; px[i + 3] = a; }
      return px;
    },
  };
}
