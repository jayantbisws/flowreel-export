#!/usr/bin/env node
// Does the film breathe? Loud moments must be short, calm must follow, and the end must rest.
//   node pacing-check.mjs <film.js | video.mp4>
import { measure, summary } from './measure.mjs';
import { pathToFileURL } from 'node:url';
const LOUD = 8, STILL = 0.15;
const runs = (a, ok) => { let best = 0, n = 0; for (const v of a) { n = ok(v) ? n + 1 : 0; best = Math.max(best, n); } return best; };
export function judge(m) {
  const s = summary(m), w = s.half, loud = w.filter((v) => v > LOUD).length / w.length, body = w.slice(0, -5), tail = m.energy.slice(-Math.round(m.fps * 0.8)), rest = tail.reduce((a, b) => a + b, 0) / tail.length;
  return { s, tests: [
    ['loud for at most 18% of the film', `${(loud * 100).toFixed(0)}%`, loud <= 0.18],
    ['never loud for longer than 1.5 s', `${runs(w, (v) => v > LOUD) / 2} s`, runs(w, (v) => v > LOUD) <= 3],
    ['at least two real peaks', `${s.half.filter((v) => v > 5).length} half seconds above 5`, s.half.filter((v) => v > 5).length >= 2],
    ['never frozen for longer than 1 s before the ending', `${runs(body, (v) => v < STILL) / 2} s`, runs(body, (v) => v < STILL) <= 2],
    ['the last 0.8 s rests', `energy ${rest.toFixed(2)}`, rest < 0.6],
  ] };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  if (!process.argv[2]) { console.error('usage: node pacing-check.mjs <film.js | video>'); process.exit(2); }
  const { s, tests } = judge(await measure(process.argv[2])); console.log(`${s.seconds.toFixed(1)} s, busiest tenth ${s.p90.toFixed(1)}`);
  for (const [n, v, ok] of tests) console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} (${v})`);
  const bad = tests.some((x) => !x[2]); console.log(bad ? 'pacing check failed' : 'pacing verification passed'); process.exit(bad ? 1 : 0);
}
