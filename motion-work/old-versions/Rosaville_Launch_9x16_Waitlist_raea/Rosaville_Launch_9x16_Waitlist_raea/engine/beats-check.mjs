#!/usr/bin/env node
// Checks a beat map before anything is drawn.   node beats-check.mjs beats.json
// Format: templates/beats.json
import { readFileSync } from 'node:fs';
const path = process.argv[2]; if (!path) { console.error('usage: node beats-check.mjs beats.json'); process.exit(2); }
const m = JSON.parse(readFileSync(path, 'utf8')), S = m.scenes || [], bad = [], need = (ok, why) => ok || bad.push(why), words = (s) => (s ? s.trim().split(/\s+/).length : 0);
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
need(flips === 1 && !bright[0] && !bright.at(-1), 'one bright stretch in the middle, dark at both ends');
need((m.peaks || []).length >= 2, 'name at least two peaks'); (m.peaks || []).slice(1).forEach((p, i) => need(p - m.peaks[i] >= 2, `peaks at ${m.peaks[i]} and ${p} s are too close`));
need(m.hold >= 1.2, 'the ending holds for at least 1.2 s');
bad.forEach((b) => console.log('FAIL ' + b)); console.log(bad.length ? 'beat map check failed' : 'beat map verification passed'); process.exit(bad.length ? 1 : 0);
