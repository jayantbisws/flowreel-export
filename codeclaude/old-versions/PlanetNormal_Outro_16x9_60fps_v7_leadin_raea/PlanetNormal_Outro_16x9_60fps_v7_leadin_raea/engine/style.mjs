// House styles: a brief may name one (styles/<id>.json). A style replaces parts of the one-shot rules with its own measured numbers.
//   loadStyle(id)                  the style file, or an error naming the styles there are
//   essayBeats(map, style)         the checks for a footage-essay beat map: list of failures, plus the numbers
//   essayChanges(energy, fps)      picture changes (cuts and flashes) found in a measured video
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = join(dirname(fileURLToPath(import.meta.url)), '../styles');
export const styles = () => (existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)) : []);
export function loadStyle(id) {
  if (!styles().includes(id)) throw new Error(`no style "${id}": the styles are ${styles().join(', ') || 'none'}`);
  return JSON.parse(readFileSync(join(DIR, `${id}.json`), 'utf8'));
}
const words = (s) => (s ? s.trim().split(/\s+/).filter(Boolean).length : 0), median = (a) => { const q = [...a].sort((x, y) => x - y); return q.length ? q[Math.floor((q.length - 1) / 2)] : 0; };
const SOURCES = ['real', 'standin', 'graphic', 'type', 'fiction', 'ai'], FOOTAGE = ['real', 'standin', 'fiction', 'ai'], JOBS = ['hook', 'frame', 'turn', 'evidence', 'thesis', 'offer', 'mark'];
const within = (v, [lo, hi]) => v >= lo - 1e-9 && v <= hi + 1e-9, r2 = (x) => Math.round(x * 100) / 100;

export function essayBeats(m, style) {
  const B = style.beats, bad = [], need = (ok, why) => ok || bad.push(why), A = m.acts || [], S = A.flatMap((a) => (a.shots || []).map((s) => ({ ...s, act: a })));
  need(m.idea && words(m.idea) <= 30, 'idea: one sentence, 30 words at most');
  need(A.length >= 4, 'at least four acts'); need(A[0]?.from === 0, 'the first act starts at 0');
  A.forEach((a, i) => {
    const n = a.name || `act ${i + 1}`, sh = a.shots || [];
    need(JOBS.includes(a.job), `${n}: job is one of ${JOBS.join(', ')}`);
    if (A[i + 1]) need(Math.abs(a.to - A[i + 1].from) < 0.02, `${n}: the next act must start where this one ends`);
    need(sh.length, `${n}: has no shots`); need(sh[0]?.from === a.from && Math.abs((sh.at(-1)?.to ?? -1) - a.to) < 0.02, `${n}: its shots must fill it from ${a.from} to ${a.to} s`);
    sh.forEach((s, k) => { if (sh[k + 1]) need(Math.abs(s.to - sh[k + 1].from) < 0.02, `${n}, shot at ${s.from} s: the next shot must start where this one ends`); });
  });
  const end = A.at(-1)?.to || 0, len = (s) => s.to - s.from, at = (s) => `shot at ${s.from} s`;
  for (const s of S) {
    need(SOURCES.includes(s.source), `${at(s)}: source is one of ${SOURCES.join(', ')}`); need(s.sees, `${at(s)}: describe the picture (sees)`); need(len(s) > 0.05, `${at(s)}: has no length`);
    need(words(s.says) <= B.words_a_line, `${at(s)}: "${s.says}" is longer than ${B.words_a_line} words: split it over two shots`);
    if ((s.names || []).length) need(s.source === 'real', `${at(s)}: names ${s.names.join(', ')}, so it shows the real thing, not ${s.source}`);
    if (FOOTAGE.includes(s.source)) need(s.from_where, `${at(s)}: say where the clip comes from (from_where), the rights must be cleared`);
    if (len(s) > B.hold_over) need(B.hold_reasons.includes(s.hold), `${at(s)}: holds ${len(s).toFixed(1)} s, so give the reason (hold: ${B.hold_reasons.join(', ')})`);
    if (s.flash) need(s === S.find((x) => x.act === s.act), `${at(s)}: a flash only opens an act`);
  }
  const body = S.filter((s) => s.act.job !== 'mark'), spoken = body.filter((s) => words(s.says)), ft = (k) => S.filter((s) => s.source === k).reduce((n, s) => n + len(s), 0), foot = FOOTAGE.reduce((n, k) => n + ft(k), 0);
  const turn = A.find((a) => a.job === 'turn'), offer = A.find((a) => a.job === 'offer'), mark = A.at(-1), hook = A[0];
  const n = { seconds: r2(end), shots: S.length, shot_median: r2(median(body.map(len))), shots_a_minute: Math.round(S.length / end * 60), words_a_shot: r2(median(spoken.map((s) => words(s.says)))), real_share: r2(foot ? ft('real') / foot : 0), fiction: r2(ft('fiction') / end), ai: r2(ft('ai') / end), big: S.filter((s) => s.big).length, flashes: S.filter((s) => s.flash).length };
  need(within(n.shot_median, B.shot_median), `median shot ${n.shot_median} s, the style cuts at ${B.shot_median.join(' to ')} s`);
  need(within(n.shots_a_minute, B.shots_a_minute), `${n.shots_a_minute} shots a minute, the style has ${B.shots_a_minute.join(' to ')}`);
  need(within(n.words_a_shot, B.words_a_shot), `${n.words_a_shot} spoken words a shot, the style has ${B.words_a_shot.join(' to ')}`);
  need(within(n.real_share, B.real_share), `real footage is ${Math.round(n.real_share * 100)}% of the footage time, the style has ${B.real_share.map((x) => x * 100).join(' to ')}%`);
  need(n.fiction <= B.fiction_max, `fiction is ${Math.round(n.fiction * 100)}% of the film, at most ${B.fiction_max * 100}%`); need(n.ai <= B.ai_max, `AI-made pictures are ${Math.round(n.ai * 100)}%, at most ${B.ai_max * 100}%`);
  need(within(n.big, B.big_type), `${n.big} moments of big type, the style has ${B.big_type.join(' to ')}`); need(n.flashes <= B.flash_max && n.flashes <= Math.max(0, A.length - 1), `${n.flashes} flashes: at most one per act turn and ${B.flash_max} in all`);
  need(hook?.job === 'hook' && hook.to <= B.answer_by, `the first act is the hook and its question is answered by ${B.answer_by} s`); need(['real'].includes(S[0]?.source), 'the film opens on a real face, not an object or a card');
  need(turn, 'one act is the turn'); if (turn) need(!S.some((s) => s.source === 'fiction' && s.from >= turn.from), 'no fiction after the turn');
  if (turn) need(turn.from >= end * 0.12 && turn.from <= end * 0.5, `the turn starts at ${turn.from} s, between ${r2(end * 0.12)} and ${r2(end * 0.5)} s`);
  need(offer, 'one act is the offer'); if (offer) need(offer.from >= end * B.offer_after - 0.05, `the offer starts at ${offer.from} s, not before ${r2(end * B.offer_after)} s`);
  need(mark?.job === 'mark' && within(mark.to - mark.from, B.mark), `the film ends on the mark, held ${B.mark.join(' to ')} s`);
  return { bad, n };
}

// A change is a frame much busier than the frames around it, at least 4 frames (0.13 s at 30 fps) after the last one.
// Tuned on five measured films: it finds cuts and flashes, a little more often than a shot list counts them.
export function essayChanges(e, fps = 30) {
  const out = [];
  for (let i = 2; i < e.length - 2; i++) {
    const near = [e[i - 4], e[i - 3], e[i - 2], e[i + 2], e[i + 3], e[i + 4]].filter((v) => v != null).sort((a, b) => a - b), base = near[Math.floor(near.length / 2)];
    if (e[i] > 12 && e[i] >= e[i - 1] && e[i] >= e[i + 1] && e[i] > 3 * base + 1 && (!out.length || i - out.at(-1) >= 4)) out.push(i);
  }
  const gaps = out.slice(1).map((x, k) => (x - out[k]) / fps);
  return { count: out.length, a_minute: Math.round(out.length / (e.length / fps) * 60), gap_median: r2(median(gaps)) };
}
