#!/usr/bin/env node
// Reads the type while the film plays: size, edges and number of sizes, for every line that comes to rest.
//   node type-check.mjs <film.js> [--margin 40] [--min 28] [--color "#ffffff"]
// Only text drawn through engine/type.js is seen. --color also demands that all resting text has that colour.
import { loadFilm, makeFrameRenderer, parseArgs } from './host.mjs';
const a = parseArgs(process.argv.slice(2)); if (!a._[0]) { console.error('usage: node type-check.mjs <film.js> [--margin 40] [--min 28] [--color "#ffffff"]'); process.exit(2); }
const K = 0.1, margin = Number(a.margin ?? 40), min = Number(a.min ?? 28), film = await loadFilm(a._[0], K), { spy } = await import('./type.js'), R = makeFrameRenderer(film, K), rest = new Map(); let prev = [];
const hex = (c) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c).toLowerCase();
// looks at two neighbouring moments every half second, drawn at a tenth of the size: enough to see what rests where
for (let f = 0; f + 2 < film.frames; f = f % 15 ? f + 13 : f + 2) {
  if (f % 15 === 0) prev = [];
  spy.on = true; spy.rows = []; R.frame(f, 1); spy.on = false;
  const now = spy.rows.map((r) => ({ ...r, size: r.size / K, x0: r.x0 / K, x1: r.x1 / K, y: r.y / K }));
  for (const r of now) if (r.alpha > 0.85 && r.upright && r.y > 0 && r.y < film.height && prev.some((p) => p.s === r.s && Math.abs(p.x0 - r.x0) < 2 && Math.abs(p.y - r.y) < 2)) { const o = rest.get(r.s); if (!o || r.size > o.size * 1.05) rest.set(r.s, { ...r, t: f / film.fps }); else if (r.size > o.size * 0.95) { o.x0 = Math.min(o.x0, r.x0); o.x1 = Math.max(o.x1, r.x1); } } // a line is judged where it is largest: a world seen small inside a sphere is not for reading
  prev = now;
}
const rows = [...rest.values()], bad = [];
for (const r of rows) {
  if (r.x0 < margin || r.x1 > film.width - margin) bad.push(`"${r.s}" at ${r.t.toFixed(1)} s reaches past the side margin (${r.x0.toFixed(0)} to ${r.x1.toFixed(0)})`);
  if (r.size < min) bad.push(`"${r.s}" at ${r.t.toFixed(1)} s is too small (${r.size.toFixed(0)} px)`);
  if (a.color && hex(r.color) !== hex(a.color)) bad.push(`"${r.s}" at ${r.t.toFixed(1)} s is ${r.color}`);
}
const sizes = [...new Set(rows.map((r) => Math.round(r.size / 8) * 8))].sort((x, y) => y - x);
console.log(`${rows.length} resting lines, sizes about ${sizes.join(', ')} px`); bad.forEach((b) => console.log('FAIL ' + b));
console.log(!rows.length ? 'type check failed: no text seen' : bad.length ? 'type check failed' : 'type verification passed'); process.exit(bad.length || !rows.length ? 1 : 0);
