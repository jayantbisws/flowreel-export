#!/usr/bin/env node
// Keeps the user's feedback as numbered notes until each one is answered, and remembers what holds for every film.
//   node feedback.mjs add <film folder> <feedback.json | ->   take in a round (from the page, or typed up from chat)
//   node feedback.mjs list <film folder> [--all]              the worklist: what to protect, then must, should, idea
//   node feedback.mjs done <film folder> R1-02 --how "..."    answered; use "skip" instead of "done" to decline, with the reason
//   node feedback.mjs check <film folder>                     fails while a must or should note has no answer
//   node feedback.mjs learn "<rule>" --topic type [--from "Film R1-02"]   keep a rule for all later films
//   node feedback.mjs taste                                   the standing rules, and topics that keep coming back
//   node feedback.mjs forget <rule number>
// Rounds live in <film folder>/feedback.json. Standing rules live in ~/.flowreel/taste.json, outside the skill, so an update never erases them.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { parseArgs } from './args.mjs';
import { TOPICS, KINDS, WEIGHTS, VERDICTS } from './feedback-panel.js';
const a = parseArgs(process.argv.slice(2), { all: 'bool' }), [cmd, where, what] = a._, HOME = process.env.FLOWREEL_HOME || join(homedir(), '.flowreel'), TASTE = join(HOME, 'taste.json');
const stop = (m, code = 2) => { console.error(m); process.exit(code); }, read = (p, d) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : d), write = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
const taste = () => read(TASTE, { format: 'flowreel-taste/1', rules: [], seen: [] }), saveTaste = (t) => { mkdirSync(HOME, { recursive: true }); write(TASTE, t); };
const folder = () => { if (!where || !existsSync(where)) stop('give the folder that holds film.js'); return join(resolve(where), 'feedback.json'); };
const log = () => read(folder(), { format: 'flowreel-feedback-log/1', rounds: [] });
const line = (n) => `${n.id}  ${n.at == null ? 'whole film' : n.at.toFixed(1) + ' s'}${n.scene ? `, ${n.scene}` : ''}  [${n.topic}, ${n.kind}]  ${n.says}${n.spot ? `  (pin at ${n.spot.map((v) => Math.round(v * 100) + '%').join(' across, ')} down)` : ''}`;

export function problems(f) {
  const bad = [], need = (ok, why) => ok || bad.push(why);
  need(f.format === 'flowreel-feedback/1', 'format must be "flowreel-feedback/1"'); need(f.film, 'film: the title'); need(f.made, 'made: date and time'); need(f.verdict in VERDICTS, `verdict: one of ${Object.keys(VERDICTS).join(', ')}`); need(Array.isArray(f.notes), 'notes: a list');
  (Array.isArray(f.notes) ? f.notes : []).forEach((n, i) => { const w = `note ${i + 1}`; need(n.says?.trim(), `${w}: says is empty`); need(n.kind in KINDS, `${w}: kind is one of ${Object.keys(KINDS).join(', ')}`); need(n.topic in TOPICS, `${w}: topic is one of ${Object.keys(TOPICS).join(', ')}`); need(n.weight in WEIGHTS, `${w}: weight is one of ${Object.keys(WEIGHTS).join(', ')}`); need(n.at == null || Number.isFinite(n.at), `${w}: at is seconds, or left out for the whole film`); });
  return bad;
}
const C = {
  add() {
    const raw = what === '-' ? readFileSync(0, 'utf8') : what && existsSync(what) ? readFileSync(what, 'utf8') : stop('give a feedback file, or - to read it from the input');
    let f; try { f = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch (e) { stop(`this is not complete feedback: ${e.message}`); }
    const bad = problems(f); if (bad.length) stop(bad.map((b) => 'FAIL ' + b).join('\n'), 1);
    const l = log(); if (l.rounds.some((r) => r.made === f.made)) stop('this round is already in', 1);
    const round = l.rounds.length + 1, notes = f.notes.map((n, i) => ({ id: `R${round}-${String(i + 1).padStart(2, '0')}`, ...n, says: n.says.trim(), status: n.kind === 'keep' ? 'protect' : 'open' }));
    l.rounds.push({ round, ...f, notes }); write(folder(), l);
    const t = taste(); t.seen.push(...notes.filter((n) => n.kind !== 'keep').map((n) => ({ topic: n.topic, film: f.film, id: n.id }))); saveTaste(t);
    console.log(`round ${round}: ${notes.length} notes, verdict: ${VERDICTS[f.verdict]}\n`); C.list();
  },
  list() {
    const l = log(), last = l.rounds.at(-1); if (!last) return console.log('no feedback yet');
    const all = l.rounds.flatMap((r) => r.notes), show = (title, rows) => rows.length && console.log(`${title}\n${rows.map((n) => '  ' + line(n) + (n.how ? `\n         ${n.status}: ${n.how}` : '')).join('\n')}\n`);
    if (last.overall) console.log(`Overall: ${last.overall}\n`);
    const weak = Object.entries(last.scenes || {}).filter(([, v]) => v === 'weak').map(([k]) => k); if (weak.length) console.log(`Scenes marked weak: ${weak.join(', ')}\n`);
    show('Protect, do not change', all.filter((n) => n.status === 'protect'));
    for (const w of Object.keys(WEIGHTS)) show(WEIGHTS[w], all.filter((n) => n.status === 'open' && n.weight === w));
    if (a.all) show('Answered', all.filter((n) => n.status === 'done' || n.status === 'skipped'));
  },
  mark(status) {
    const l = log(), n = l.rounds.flatMap((r) => r.notes).find((x) => x.id === what); if (!n) stop(`no note ${what}`); if (!a.how) stop('say what was done, or why not: --how "..."');
    n.status = status; n.how = a.how; n.answered = new Date().toISOString(); write(folder(), l); console.log(`${n.id} ${status}: ${a.how}`);
  },
  done() { C.mark('done'); }, skip() { C.mark('skipped'); },
  check() {
    const open = log().rounds.flatMap((r) => r.notes).filter((n) => n.status === 'open'), hard = open.filter((n) => n.weight !== 'idea');
    hard.forEach((n) => console.log('FAIL ' + line(n))); console.log(hard.length ? 'feedback check failed: answer these first' : `feedback verification passed${open.length ? `, ${open.length} ideas left open` : ''}`); process.exit(hard.length ? 1 : 0);
  },
  learn() {
    if (!where || !(a.topic in TOPICS)) stop(`give the rule and --topic, one of ${Object.keys(TOPICS).join(', ')}`);
    const t = taste(), same = t.rules.find((r) => r.rule.toLowerCase() === where.toLowerCase()); if (same) same.times++; else t.rules.push({ rule: where, topic: a.topic, from: a.from || '', since: new Date().toISOString().slice(0, 10), times: 1 });
    saveTaste(t); console.log(same ? `already a rule, now confirmed ${same.times} times` : `rule ${t.rules.length} kept for all later films`);
  },
  forget() { const t = taste(), i = Number(where) - 1; if (!t.rules[i]) stop(`no rule ${where}`); const [r] = t.rules.splice(i, 1); saveTaste(t); console.log(`forgotten: ${r.rule}`); },
  taste() {
    const t = taste(); console.log(t.rules.length ? 'Standing rules\n' + t.rules.map((r, i) => `  ${i + 1}. [${r.topic}] ${r.rule}${r.from ? ` (${r.from})` : ''}`).join('\n') : 'no standing rules yet');
    const n = {}; for (const s of t.seen) (n[s.topic] ||= new Set()).add(`${s.film} ${s.id.split('-')[0]}`); // the same topic in separate rounds
    const back = Object.entries(n).filter(([k, v]) => v.size >= 2 && !t.rules.some((r) => r.topic === k)); if (back.length) console.log(`\nKeeps coming back, with no rule yet. Ask the user whether one should hold for every film:\n${back.map(([k, v]) => `  ${TOPICS[k]}: ${v.size} rounds`).join('\n')}`);
  },
};
if (!cmd || !(cmd in C) || cmd === 'mark') stop(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 11).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
C[cmd]();
