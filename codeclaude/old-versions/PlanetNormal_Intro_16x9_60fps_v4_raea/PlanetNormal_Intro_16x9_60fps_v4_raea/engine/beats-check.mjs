#!/usr/bin/env node
// Checks a beat map before anything is drawn.   node beats-check.mjs beats.json [--brief brief.json]
// Format: templates/beats.json
import { readFileSync } from 'node:fs';
import { parseArgs } from './args.mjs';
import { readBrief } from './brief.mjs';
import { loadStyle, essayBeats } from './style.mjs';
const a = parseArgs(process.argv.slice(2)), path = a._[0]; if (!path) { console.error('usage: node beats-check.mjs beats.json'); process.exit(2); }
const m = JSON.parse(readFileSync(path, 'utf8')), S = m.scenes || [], bad = [], need = (ok, why) => ok || bad.push(why), words = (s) => (s ? s.trim().split(/\s+/).length : 0);
const brief = a.brief ? readBrief(a.brief) : null; if (brief?.style && m.style !== brief.style) { console.log(`FAIL the brief asks for the style "${brief.style}": start from its own beat map template (style: "${brief.style}")`); console.log('beat map check failed'); process.exit(1); }
if (m.style) { // a house style has its own beat map: acts of short shots instead of scenes that turn into each other
  let st; try { st = loadStyle(m.style); } catch (e) { console.log(`FAIL ${e.message}`); process.exit(1); }
  const r = essayBeats(m, st); if (brief) { const [lo, hi] = brief.seconds; if (r.n.seconds < lo || r.n.seconds > hi) r.bad.push(`length: ${r.n.seconds} s, the brief asks for ${lo} to ${hi}`); }
  console.log(`${st.name}: ${Object.entries(r.n).map(([k, v]) => `${k.replaceAll('_', ' ')} ${v}`).join(', ')}`); r.bad.forEach((b) => console.log('FAIL ' + b));
  console.log(r.bad.length ? 'beat map check failed' : 'beat map verification passed'); process.exit(r.bad.length ? 1 : 0);
}
need(m.idea && words(m.idea) <= 30, 'idea: one sentence, 30 words at most');
need(S.length >= 4, 'at least four scenes'); need(S[0]?.from === 0, 'the first scene starts at 0');
S.forEach((s, i) => {
  const n = s.name || `scene ${i + 1}`, next = S[i + 1];
  if (next) { need(Math.abs(s.to - next.from) < 0.02, `${n}: the next scene must start where this one ends`); need(s.becomes?.object && s.becomes?.into && s.becomes?.move, `${n}: says which object turns into what, and with which move (becomes)`); }
  need(s.to - s.from >= 0.9 && s.to - s.from <= 4.6, `${n}: lasts ${(s.to - s.from).toFixed(1)} s, should be 0.9 to 4.6`);
  for (const l of s.says || []) need(words(l) <= 6, `${n}: "${l}" is longer than 6 words`);
  need(s.sees, `${n}: describe the picture (sees)`); need(s.camera, `${n}: describe the camera`);
});
const bright = S.map((s) => !!s.bright), flips = bright.filter((b, i) => i && b && !bright[i - 1]).length + (bright[0] ? 1 : 0);
need(['dark', 'light', undefined].includes(m.mode), 'mode: "dark" or "light"');
if (m.mode !== 'light') need(flips === 1 && !bright[0] && !bright.at(-1), 'one bright stretch in the middle, dark at both ends (a film on paper sets "mode": "light")');
need((m.peaks || []).length >= 2, 'name at least two peaks'); (m.peaks || []).slice(1).forEach((p, i) => need(p - m.peaks[i] >= 2, `peaks at ${m.peaks[i]} and ${p} s are too close`));
need(m.hold >= 1.2, 'the ending holds for at least 1.2 s');
if (brief) { const { seconds: [lo, hi], mode, b } = brief, end = S.at(-1)?.to || 0; need(end >= lo && end <= hi, `length: ${end} s, the brief asks for ${lo} to ${hi}`); need(!mode || (m.mode || 'dark') === mode, `mode: ${m.mode || 'dark'}, the brief asks for ${mode}`); if (b.answers.words?.value === 'few') need(S.reduce((n, s) => n + (s.says || []).length, 0) <= 3, 'the brief asks for almost no words: three lines at most'); }
bad.forEach((b) => console.log('FAIL ' + b)); console.log(bad.length ? 'beat map check failed' : 'beat map verification passed'); process.exit(bad.length ? 1 : 0);
