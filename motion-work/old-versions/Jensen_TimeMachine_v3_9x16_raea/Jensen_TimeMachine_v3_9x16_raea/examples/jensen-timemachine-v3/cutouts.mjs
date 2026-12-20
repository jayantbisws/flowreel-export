// Cuts the speakers out of the footage where sunlight falls behind them: one grey picture per frame, white where a person is.
//   node cutouts.mjs --count            how many are still missing
//   node cutouts.mjs <tool folder> <package folder>
// The model is ISNet as shipped in the npm package @imgly/background-removal-node; it is a tool here and is not part of the film.
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'; import { join, resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), SPANS = [[55, 190], [357, 447], [531, 804], [1123, 1153]], want = SPANS.flatMap(([a, b]) => Array.from({ length: b - a }, (_, i) => a + i)), name = (f) => String(f).padStart(5, '0');
const left = want.filter((f) => existsSync(join(here, 'footage', `${name(f)}.jpg`)) && !existsSync(join(here, 'matte', `${name(f)}.png`)));
if (process.argv[2] === '--count') { console.log(left.length); process.exit(0); }
const [tool, pack] = process.argv.slice(2), need = createRequire(resolve(tool, 'x.js')), ort = need('onnxruntime-node'), { createCanvas, Image } = createRequire(resolve(pack, 'x.js'))('@napi-rs/canvas');
const dist = resolve(tool, 'node_modules/@imgly/background-removal-node/dist'), res = JSON.parse(readFileSync(join(dist, 'resources.json')))['/models/medium'], model = Buffer.concat(res.chunks.map((c) => readFileSync(join(dist, c.hash ?? c))));
const s = await ort.InferenceSession.create(model, { graphOptimizationLevel: 'all' }), N = 1024, c = createCanvas(N, N), x = c.getContext('2d'); mkdirSync(join(here, 'matte'), { recursive: true });
let n = 0; const t0 = Date.now();
for (const f of left) {
  const img = new Image(); img.src = readFileSync(join(here, 'footage', `${name(f)}.jpg`)); x.drawImage(img, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data, M = N * N, a = new Float32Array(M * 3); for (let i = 0; i < M; i++) { a[i] = (d[i * 4] - 128) / 256; a[i + M] = (d[i * 4 + 1] - 128) / 256; a[i + 2 * M] = (d[i * 4 + 2] - 128) / 256; }
  const r = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', a, [1, 3, N, N]) }), m = r[s.outputNames[0]].data, o = x.createImageData(N, N);
  for (let i = 0; i < M; i++) { const v = Math.max(0, Math.min(255, m[i] * 255 + 0.5)); o.data[i * 4] = o.data[i * 4 + 1] = o.data[i * 4 + 2] = v; o.data[i * 4 + 3] = 255; }
  x.putImageData(o, 0, 0); writeFileSync(join(here, 'matte', `${name(f)}.png`), c.toBuffer('image/png')); n++;
  if (n % 20 === 0) console.log(`     ${n}/${left.length}, ${((Date.now() - t0) / n / 1000).toFixed(1)} s a frame`);
}
console.log(`     ${n} cut-outs made`);
