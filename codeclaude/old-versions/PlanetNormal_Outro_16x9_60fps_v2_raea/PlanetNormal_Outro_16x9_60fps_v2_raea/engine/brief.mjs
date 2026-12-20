#!/usr/bin/env node
// Reads the brief.json made by the flowreel-brief skill: what is fixed, what is open, and the numbers the film must meet.
//   node brief.mjs brief.json [--beats beats.json]     --beats writes an empty beat map with the right mode and length
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from './args.mjs';
import { loadStyle } from './style.mjs';
export function readBrief(path) {
  if (!existsSync(path)) throw new Error(`no brief at ${path}`);
  const b = JSON.parse(readFileSync(path, 'utf8')); if (b.format !== 'flowreel-brief/1') throw new Error('this is not a flowreel-brief/1 file'); if (!b.ready) throw new Error('the user has not agreed to this brief yet: finish it with the flowreel-brief skill');
  const v = (id) => b.answers[id]?.value, [width, height] = String(v('frame') || '1080x1920').split('x').map(Number), len = String(v('length') || '15-25').split('-').map(Number), tight = len.length === 1;
  const style = v('style') && v('style') !== 'none' ? v('style') : null;
  return { b, style, film: { width, height, fps: Number(v('fps') || 30) }, seconds: tight ? [len[0] - 1, len[0] + 1] : len, pace: v('pace') || 'balanced', mode: v('world') === 'light' ? 'light' : v('world') === 'dark' ? 'dark' : null };
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = parseArgs(process.argv.slice(2)); if (!a._[0]) { console.error('usage: node brief.mjs brief.json [--beats beats.json]'); process.exit(2); }
  let r; try { r = readBrief(a._[0]); } catch (e) { console.error(e.message); process.exit(1); }
  const { b, film, seconds, pace, mode, style } = r, rows = Object.entries(b.answers), by = (s) => rows.filter(([, x]) => x.source === s).map(([id, x]) => `  ${id}: ${x.says}${x.note ? ` (${x.note})` : ''}`).join('\n');
  console.log(`${b.facts.name}: ${b.facts.does}\n\nFixed, the user chose it\n${by('user')}\n\nFrom the house style, binding unless the user changes them\n${by('style') || '  nothing'}\n\nOpen, yours to decide\n${by('delegated') || '  nothing'}\n\nFacts\n${Object.entries(b.facts).filter(([k]) => !['name', 'does'].includes(k)).map(([k, x]) => `  ${k}: ${typeof x === 'string' ? x : JSON.stringify(x)}`).join('\n')}`);
  if (b.materials.length) console.log(`\nFiles\n${b.materials.map((m) => `  ${m.kind}: ${m.path || m.url}${m.rights ? ` (${m.rights})` : ''}`).join('\n')}`); if (b.references.length) console.log(`\nExamples to learn from, never to copy\n${b.references.map((x) => '  ' + JSON.stringify(x)).join('\n')}`); if (b.accepted.length) console.log(`\nContradictions the user wants to keep: ${b.accepted.join(', ')}`);
  if (style) { const st = loadStyle(style); console.log(`\nHouse style: ${st.name}. ${st.summary}\nRead ${st.guide} before anything else. It replaces:\n${st.replaces.map((x) => `  - ${x}`).join('\n')}\nThe user's fixed answers and the standing taste rules still come first.`); }
  console.log(`\nFilm settings: width ${film.width}, height ${film.height}, fps ${film.fps}, ${seconds.join(' to ')} s, pace ${pace}, mode ${mode || 'open'}`);
  if (!style && (film.width !== 1080 || film.height !== 1920)) console.log('The grid and safe margins in type.md are for 1080 x 1920: work out new ones for this shape first.');
  if (a.beats && style) { if (existsSync(a.beats)) { console.error(`${a.beats} exists already`); process.exit(1); } const t = JSON.parse(readFileSync(new URL(`../${loadStyle(style).beats.template}`, import.meta.url), 'utf8')); writeFileSync(a.beats, JSON.stringify({ ...t, idea: b.answers.idea?.source === 'user' ? b.answers.idea.says : '' }, null, 2) + '\n'); console.log(`beat map started from the style's template: ${a.beats}`); }
  else if (a.beats) { if (existsSync(a.beats)) { console.error(`${a.beats} exists already`); process.exit(1); } writeFileSync(a.beats, JSON.stringify({ idea: b.answers.idea?.source === 'user' ? b.answers.idea.says : '', mode: mode || 'dark', bpm: 120, peaks: [], hold: 1.4, scenes: [] }, null, 2) + '\n'); console.log(`beat map started: ${a.beats}`); }
}
