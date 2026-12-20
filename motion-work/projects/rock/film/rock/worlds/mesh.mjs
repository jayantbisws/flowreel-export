// Loads the photo-scanned rock (glTF from Poly Haven, CC0) into plain arrays, centred and scaled to radius 1.
// Optionally splits every triangle into four (subdiv times) and pushes the new points out by the scan's
// displacement map, so the outline stays clean in a close-up. Builds tangents for the normal map.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROCK = {
  dir: new URL('../../../assets/rock2/', import.meta.url).pathname, file: 'moon_rock_06_2k.gltf',
  tex: { diff: 'textures/moon_rock_06_diff_4k.jpg', nor: 'textures/moon_rock_06_nor_gl_4k.jpg', arm: 'textures/moon_rock_06_arm_4k.jpg', disp: null },
  subdiv: 0, dispScale: 0, // in the scan's own units, before scaling to radius 1
};

// heights: { data: Uint8ClampedArray RGBA, w, h } of the displacement map, or null
export function loadMesh(heights = null, R = ROCK) {
  const g = JSON.parse(readFileSync(join(R.dir, R.file), 'utf8')), bin = readFileSync(join(R.dir, g.buffers[0].uri));
  const acc = (i) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], off = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0), n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type];
    const T = a.componentType === 5126 ? Float32Array : a.componentType === 5125 ? Uint32Array : Uint16Array; return new T(bin.buffer.slice(off, off + a.count * n * T.BYTES_PER_ELEMENT)); };
  const p = g.meshes[0].primitives[0];
  let pos = Array.from(acc(p.attributes.POSITION)), nrm = Array.from(acc(p.attributes.NORMAL)), uv = Array.from(acc(p.attributes.TEXCOORD_0)), idx = Array.from(acc(p.indices));
  // split each triangle into four; the new point is the middle of the edge, its normal the mean of the two
  for (let s = 0; s < (heights ? R.subdiv : 0); s++) {
    const mid = new Map(), out = [], m = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let i = mid.get(k); if (i !== undefined) return i;
      i = pos.length / 3; for (let q = 0; q < 3; q++) { pos.push((pos[3 * a + q] + pos[3 * b + q]) / 2); nrm.push(nrm[3 * a + q] + nrm[3 * b + q]); }
      const l = Math.hypot(nrm[3 * i], nrm[3 * i + 1], nrm[3 * i + 2]) || 1; for (let q = 0; q < 3; q++) nrm[3 * i + q] /= l;
      uv.push((uv[2 * a] + uv[2 * b]) / 2, (uv[2 * a + 1] + uv[2 * b + 1]) / 2); mid.set(k, i); return i; };
    for (let f = 0; f < idx.length; f += 3) { const [a, b, c] = [idx[f], idx[f + 1], idx[f + 2]], ab = m(a, b), bc = m(b, c), ca = m(c, a); out.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); }
    idx = out;
  }
  let n = pos.length / 3;
  if (heights) { // push every point along its normal by the map (0.5 = no change)
    const { data, w, h } = heights, at = (u, v) => { const x = Math.min(w - 1.001, Math.max(0, u * (w - 1))), y = Math.min(h - 1.001, Math.max(0, v * (h - 1))), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, P = (X, Y) => data[(Y * w + X) * 4] / 255;
      return (P(x0, y0) * (1 - fx) + P(x0 + 1, y0) * fx) * (1 - fy) + (P(x0, y0 + 1) * (1 - fx) + P(x0 + 1, y0 + 1) * fx) * fy; };
    for (let i = 0; i < n; i++) { const d = (at(uv[2 * i], 1 - uv[2 * i + 1]) - 0.5) * R.dispScale; for (let q = 0; q < 3; q++) pos[3 * i + q] += nrm[3 * i + q] * d; }
  }
  pos = Float32Array.from(pos); nrm = Float32Array.from(nrm); uv = Float32Array.from(uv); idx = Uint32Array.from(idx);
  // centre on the middle of the bounds, radius 1 (furthest vertex)
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[3 * i + k]); hi[k] = Math.max(hi[k], pos[3 * i + k]); }
  const c = lo.map((v, k) => (v + hi[k]) / 2); let r = 0;
  for (let i = 0; i < n; i++) r = Math.max(r, Math.hypot(pos[3 * i] - c[0], pos[3 * i + 1] - c[1], pos[3 * i + 2] - c[2]));
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[3 * i + k] = (pos[3 * i + k] - c[k]) / r;
  // tangents (Lengyel), w = handedness
  const t1 = new Float32Array(3 * n), t2 = new Float32Array(3 * n), tan = new Float32Array(4 * n);
  for (let f = 0; f < idx.length; f += 3) {
    const [a, b, d] = [idx[f], idx[f + 1], idx[f + 2]], P = (i, k) => pos[3 * i + k], U = (i, k) => uv[2 * i + k];
    const e1 = [0, 1, 2].map((k) => P(b, k) - P(a, k)), e2 = [0, 1, 2].map((k) => P(d, k) - P(a, k)), s1 = U(b, 0) - U(a, 0), s2 = U(d, 0) - U(a, 0), q1 = U(b, 1) - U(a, 1), q2 = U(d, 1) - U(a, 1), den = s1 * q2 - s2 * q1;
    if (Math.abs(den) < 1e-12) continue; const rr = 1 / den;
    const sd = e1.map((v, k) => (q2 * v - q1 * e2[k]) * rr), td = e1.map((v, k) => (s1 * e2[k] - s2 * v) * rr);
    for (const i of [a, b, d]) for (let k = 0; k < 3; k++) { t1[3 * i + k] += sd[k]; t2[3 * i + k] += td[k]; }
  }
  for (let i = 0; i < n; i++) {
    const N = [nrm[3 * i], nrm[3 * i + 1], nrm[3 * i + 2]], T = [t1[3 * i], t1[3 * i + 1], t1[3 * i + 2]], d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2];
    let o = T.map((v, k) => v - N[k] * d); const l = Math.hypot(...o) || 1; o = o.map((v) => v / l);
    const cr = [N[1] * o[2] - N[2] * o[1], N[2] * o[0] - N[0] * o[2], N[0] * o[1] - N[1] * o[0]], w = cr[0] * t2[3 * i] + cr[1] * t2[3 * i + 1] + cr[2] * t2[3 * i + 2] < 0 ? -1 : 1;
    tan.set([...o, w], 4 * i);
  }
  const v = new Float32Array(12 * n);
  for (let i = 0; i < n; i++) v.set([pos[3 * i], pos[3 * i + 1], pos[3 * i + 2], nrm[3 * i], nrm[3 * i + 1], nrm[3 * i + 2], uv[2 * i], uv[2 * i + 1], ...tan.subarray(4 * i, 4 * i + 4)], 12 * i);
  const T = R.tex || {}, m = g.materials[0], img = (ti) => join(R.dir, g.images[g.textures[ti].source].uri);
  return { verts: v, idx, count: n, pos, textures: { diff: T.diff ? join(R.dir, T.diff) : img(m.pbrMetallicRoughness.baseColorTexture.index), nor: T.nor ? join(R.dir, T.nor) : img(m.normalTexture.index), arm: T.arm ? join(R.dir, T.arm) : img(m.pbrMetallicRoughness.metallicRoughnessTexture.index), disp: T.disp ? join(R.dir, T.disp) : null } };
}

// RGBA8 mip chain by 2x2 box filter
export function mips(data, w, h) {
  const out = [{ data, w, h }];
  while (w > 1 || h > 1) {
    const W2 = Math.max(1, w >> 1), H2 = Math.max(1, h >> 1), d = new Uint8Array(W2 * H2 * 4), s = out[out.length - 1].data;
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) for (let k = 0; k < 4; k++) {
      const x0 = Math.min(2 * x, w - 1), x1 = Math.min(2 * x + 1, w - 1), y0 = Math.min(2 * y, h - 1), y1 = Math.min(2 * y + 1, h - 1);
      d[(y * W2 + x) * 4 + k] = (s[(y0 * w + x0) * 4 + k] + s[(y0 * w + x1) * 4 + k] + s[(y1 * w + x0) * 4 + k] + s[(y1 * w + x1) * 4 + k] + 2) >> 2;
    }
    out.push({ data: d, w: W2, h: H2 }); w = W2; h = H2;
  }
  return out;
}
