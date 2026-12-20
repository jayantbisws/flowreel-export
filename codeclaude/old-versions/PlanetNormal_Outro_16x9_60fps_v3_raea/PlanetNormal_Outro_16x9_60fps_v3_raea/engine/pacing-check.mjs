#!/usr/bin/env node
// Does the film breathe? Loud moments must be short, calm must follow, and the end must rest.
//   node pacing-check.mjs <video.mp4> [--pace calm|balanced|driving|essay]     or --brief brief.json, which names the pace
import { measure, summary } from './measure.mjs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from './args.mjs';
import { readBrief } from './brief.mjs';
import { loadStyle, essayChanges } from './style.mjs';
const LOUD = 8, STILL = 0.15;
// typical frame from..to, longest stillness in seconds. Calm is for films on paper with one small subject.
const PACE = { calm: [0.5, 2, 2], balanced: [1.5, 3.5, 1], driving: [2, 3.5, 1] };
// essay: a voice-led film over footage that cuts on almost every phrase. Its limits come from five measured films (styles/footage-essay.json).
const E = loadStyle('footage-essay').pace; PACE.essay = [...E.median_energy, E.still_max];
const runs = (a, ok) => { let best = 0, n = 0; for (const v of a) { n = ok(v) ? n + 1 : 0; best = Math.max(best, n); } return best; };
export function judge(m, pace = 'balanced') {
  const [lo, hi, rests] = PACE[pace];
  const essay = pace === 'essay', loudMax = essay ? E.loud_max : 0.18, runMax = essay ? E.loud_run_max : 1.5;
  const s = summary(m), w = s.half, loud = w.filter((v) => v > LOUD).length / w.length, body = w.slice(0, -5), tail = m.energy.slice(-Math.round(m.fps * 0.8)), rest = tail.reduce((a, b) => a + b, 0) / tail.length;
  return { s, tests: [
    [`the typical frame moves: median energy ${lo} to ${hi} (${pace})`, s.median.toFixed(1), s.median >= lo && s.median <= hi],
    [`loud for at most ${loudMax * 100}% of the film`, `${(loud * 100).toFixed(0)}%`, loud <= loudMax],
    [`never loud for longer than ${runMax} s`, `${runs(w, (v) => v > LOUD) / 2} s`, runs(w, (v) => v > LOUD) <= runMax * 2],
    ['at least two real peaks', `${s.half.filter((v) => v > 5).length} half seconds above 5`, s.half.filter((v) => v > 5).length >= 2],
    [`never frozen for longer than ${rests} s before the ending`, `${runs(body, (v) => v < STILL) / 2} s`, runs(body, (v) => v < STILL) <= rests * 2],
    ['the last 0.8 s rests', `energy ${rest.toFixed(2)}`, rest < 0.6],
    ...(essay ? (({ a_minute, gap_median }) => [
      [`the picture changes ${E.changes_a_minute.join(' to ')} times a minute`, a_minute, a_minute >= E.changes_a_minute[0] && a_minute <= E.changes_a_minute[1]],
      [`a typical change comes every ${E.change_gap_median.join(' to ')} s`, `${gap_median} s`, gap_median >= E.change_gap_median[0] && gap_median <= E.change_gap_median[1]],
    ])(essayChanges(m.energy, m.fps)) : []),
  ] };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = parseArgs(process.argv.slice(2)), pace = a.brief ? readBrief(a.brief).pace : a.pace || 'balanced'; if (!a._[0] || !(pace in PACE)) { console.error('usage: node pacing-check.mjs <video> [--pace calm|balanced|driving|essay | --brief brief.json]'); process.exit(2); }
  const { s, tests } = judge(await measure(a._[0]), pace); console.log(`${s.seconds.toFixed(1)} s, busiest tenth ${s.p90.toFixed(1)}`);
  for (const [n, v, ok] of tests) console.log(`${ok ? 'ok  ' : 'FAIL'} ${n} (${v})`);
  const bad = tests.some((x) => !x[2]); console.log(bad ? 'pacing check failed' : 'pacing verification passed'); process.exit(bad ? 1 : 0);
}
