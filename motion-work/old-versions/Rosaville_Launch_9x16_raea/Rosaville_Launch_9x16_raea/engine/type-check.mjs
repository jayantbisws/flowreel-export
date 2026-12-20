#!/usr/bin/env node
// Reads the type while the film plays: size, edges and number of sizes, for every line that comes to rest.
//   node type-check.mjs <film.js> [--margin 60] [--min 28] [--color "#ffffff"]
// Only text drawn through engine/type.js is seen. --color also demands that all resting text has that colour.
import { loadFilm, makeFrameRenderer, parseArgs } from './host.mjs';
const a = parseArgs(process.argv.slice(2)); if (!a._[0]) { console.error('usage: node type-check.mjs <film.js> [--margin 60] [--min 28] [--color "#ffffff"]'); process.exit(2); }
const K = 0.1, margin = Number(a.margin ?? 60), min = Number(a.min ?? 28), film = await loadFilm(a._[0], K), { spy } = await import('./type.js'), R = makeFrameRenderer(film, K), rest = new Map(); let prev = [];
const hex = (c) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c).toLowerCase();
for (let f = 0; f < film.frames; f += 3) {
  spy.on = true; spy.rows = []; R.frame(f, 1); spy.on = false;
  const now = spy.rows.map((r) => ({ ...r, size: r.size / K, x0: r.x0 / K, x1: r.x1 / K, y: r.y / K }));
  for (const r of now) if (r.alpha > 0.85 && r.upright && r.y > 0 && r.y < film.height && prev.some((p) => p.s === r.s && Math.abs(p.x0 - r.x0) < 2 && Math.abs(p.y - r.y) < 2)) { const k = r.s, o = rest.get(k); if (!o) rest.set(k, { ...r, t: f / film.fps, min: r.size, n: 1 }); else { o.n++; o.x0 = Math.min(o.x0, r.x0); o.x1 = Math.max(o.x1, r.x1); o.min = Math.min(o.min, r.size); } }
  prev = now;
}
const rows = [...rest.values()], bad = [];
for (const r of rows) {
  if (r.x0 < margin || r.x1 > film.width - margin) bad.push(`"${r.s}" at ${r.t.toFixed(1)} s reaches past the side margin (${r.x0.toFixed(0)} to ${r.x1.toFixed(0)})`);
  if (r.min < min) bad.push(`"${r.s}" at ${r.t.toFixed(1)} s is too small (${r.min.toFixed(0)} px)`);
  if (a.color && hex(r.color) !== hex(a.color)) bad.push(`"${r.s}" at ${r.t.toFixed(1)} s is ${r.color}`);
}
const sizes = [...new Set(rows.map((r) => Math.round(r.min / 8) * 8))].sort((x, y) => y - x);
console.log(`${rows.length} resting lines, sizes about ${sizes.join(', ')} px`); bad.forEach((b) => console.log('FAIL ' + b));
console.log(!rows.length ? 'type check failed: no text seen' : bad.length ? 'type check failed' : 'type verification passed'); process.exit(bad.length || !rows.length ? 1 : 0);
