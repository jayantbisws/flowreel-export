// Cuts the speaker out of the footage: one grey picture per frame, white where the person is.
//   node matte.mjs <folder of model package> <in folder> <out folder> <from> <to> [--size small|medium]
// The model is ISNet as shipped in the npm package @imgly/background-removal-node; it is a tool here and is not part of the film.
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { join, resolve } from 'node:path';
const [pkg, src, out, from, to, ...rest] = process.argv.slice(2), size = rest[1] || 'medium';
const need = createRequire(resolve(pkg, 'x.js')), ort = need('onnxruntime-node'), { createCanvas, Image } = createRequire(import.meta.url)('/home/jb/motion-work/flowreel/node_modules/@napi-rs/canvas');
const dist = resolve(pkg, 'node_modules/@imgly/background-removal-node/dist'), res = JSON.parse(readFileSync(join(dist, 'resources.json')))[`/models/${size}`];
const model = Buffer.concat(res.chunks.map((c) => readFileSync(join(dist, c.hash ?? c))));
const s = await ort.InferenceSession.create(model, { intraOpNumThreads: 4, graphOptimizationLevel: 'all', enableCpuMemArena: false, enableMemPattern: false }), N = 1024, c = createCanvas(N, N), x = c.getContext('2d'); mkdirSync(out, { recursive: true });
let n = 0, t0 = Date.now();
for (let f = +from; f < +to; f++) {
  const name = String(f).padStart(5, '0'), target = join(out, `${name}.png`); if (existsSync(target) || !existsSync(join(src, `${name}.jpg`))) continue;
  const img = new Image(); img.src = readFileSync(join(src, `${name}.jpg`)); x.drawImage(img, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data, a = new Float32Array(N * N * 3), M = N * N;
  for (let i = 0; i < M; i++) { a[i] = (d[i * 4] - 128) / 256; a[i + M] = (d[i * 4 + 1] - 128) / 256; a[i + 2 * M] = (d[i * 4 + 2] - 128) / 256; }
  const r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', a, [1, 3, N, N]) }), m = r[s.outputNames[0]].data, o = x.createImageData(N, N);
  for (let i = 0; i < M; i++) { const v = Math.max(0, Math.min(255, m[i] * 255 + 0.5)); o.data[i * 4] = o.data[i * 4 + 1] = o.data[i * 4 + 2] = v; o.data[i * 4 + 3] = 255; }
  x.putImageData(o, 0, 0); writeFileSync(target, c.toBuffer('image/png')); n++;
  if (n % 20 === 0 || n === 1) console.log(`${name}: ${((Date.now() - t0) / n / 1000).toFixed(1)} s a frame`);
}
console.log(`${n} frames`);
