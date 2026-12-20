// Finds the rock's flattest, largest faces: the places where a note can be stuck.
// Triangles are grouped by normal into 98 directions; each big group gives a face with a centre on the skin.
//   node faces.mjs   prints them, to be copied into scene.js (the film itself never runs this)
import { loadMesh } from './mesh.mjs';
import { pathToFileURL } from 'node:url';

export function findFaces(mesh, n = 8) {
  const { pos, idx } = mesh, dirs = [];
  for (let i = 0; i < 98; i++) { const y = 1 - 2 * (i + 0.5) / 98, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)); dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const bins = dirs.map(() => ({ area: 0, c: [0, 0, 0], nn: [0, 0, 0] }));
  for (let f = 0; f < idx.length; f += 3) {
    const P = (i) => [pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]], a = P(idx[f]), b = P(idx[f + 1]), c = P(idx[f + 2]);
    const e1 = b.map((v, k) => v - a[k]), e2 = c.map((v, k) => v - a[k]), cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], ar = Math.hypot(...cr) / 2;
    if (!ar) continue; const nn = cr.map((v) => v / (2 * ar)), m = a.map((v, k) => (v + b[k] + c[k]) / 3);
    if (nn[0] * m[0] + nn[1] * m[1] + nn[2] * m[2] < 0) nn.forEach((v, k) => (nn[k] = -v)); // outward
    let best = 0, bd = -2; dirs.forEach((d, i) => { const q = d[0] * nn[0] + d[1] * nn[1] + d[2] * nn[2]; if (q > bd) { bd = q; best = i; } });
    const B = bins[best]; B.area += ar; for (let k = 0; k < 3; k++) { B.c[k] += m[k] * ar; B.nn[k] += nn[k] * ar; }
  }
  const out = bins.map((B) => { const l = Math.hypot(...B.nn) || 1; return { n: B.nn.map((v) => v / l), c: B.c.map((v) => v / (B.area || 1)), area: B.area, flat: l / (B.area || 1) }; })
    .filter((B) => B.area > 0).sort((a, b) => b.area * b.flat - a.area * a.flat);
  // keep faces that point well apart
  const pick = []; for (const f of out) { if (pick.every((g) => g.n[0] * f.n[0] + g.n[1] * f.n[1] + g.n[2] * f.n[2] < 0.6)) pick.push(f); if (pick.length >= n) break; }
  return pick.map((f) => ({ n: f.n.map((v) => +v.toFixed(3)), c: f.c.map((v) => +v.toFixed(3)), area: +f.area.toFixed(3) }));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) console.log(JSON.stringify(findFaces(loadMesh()), null, 1));
