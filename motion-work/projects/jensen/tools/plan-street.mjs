// Key frames of the ball in the road: node tools/plan-street.mjs outdir scale spp
import { looker } from '../film/time-machine/worlds/look.mjs'; import { CITY, LAYOUT } from '../film/time-machine/worlds/city.js';
const [out, sc, sp] = process.argv.slice(2), L = await looker(CITY, +sc, async (G) => { const N = 121 * 141, cells = G.storage(N * 16), boxes = G.storage(N * 8 * 32), s = await G.shader(LAYOUT, 'main', 'layout'); return { binds: { 2: cells, 3: boxes }, run: (e, ub) => s(e, ub, { 1: cells, 2: boxes }, 16, 18) }; }), n = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };
const grade = { 40: [1.1, 0.36, 1.14, 0.044], 41: [-0.008, 0.010, 0.018, 0.36], 42: [0.022, 0.006, -0.020, 0.12] }, hz = 12, base = { guide: 1, 5: [3000, 0, 60, 0.28], 7: [0, 0.0012, hz, 1], ...grade };
// the ball, close, and behind it the car that has already stopped
await L({ ...base, 0: [...n([-0.62, 0.22, -0.75]), 13], 1: [3.35, 0.42, hz + 8.3, 1.55], 2: [2.30, 0.62, hz, 3.0], 3: [3.35, 0.42, hz + 8.3, 0.010], 4: [2.30, 0.62, hz, 0], 6: [0.14, 0, 0.066, 1], 9: [2.62, 0.17, hz + 5.9, 0.17], 10: [0.7, 0, 0, 0], 8: [0, 0.06, 0, 0] }, `${out}/ball.png`, { t: 3.4, spp: +sp });
if (process.argv[5]) process.exit(0);
// from behind the car: the path on the road ends before the ball is there
await L({ ...base, 0: [...n([0.30, 0.24, 0.93]), 12], 1: [4.9, 2.7, hz - 7.6, 1.15], 2: [2.2, 0.7, hz + 8, 9], 3: [4.9, 2.7, hz - 7.6, 0.02], 4: [2.2, 0.7, hz + 8, 0], 6: [0.8, 0, 0.11, 1], 9: [4.6, 0.16, hz + 10.5, 0.16], 10: [0.2, 0, 0, 0], 8: [0, 0.06, 0, 0] }, `${out}/ahead.png`, { t: 3, spp: +sp });
process.exit(0);
