#!/usr/bin/env node
// Keeps the answers to questions.json in one file that flowreel reads. No packages needed.
//   node brief.mjs new <project folder> --name "Product" [--url https://...]
//   node brief.mjs next <brief.json>              the next round, ready for the question tool (empty list: all asked)
//   node brief.mjs put <brief.json> < input.json  add {"raw":[],"facts":{},"answers":{},"materials":[],"references":[],"accepted":[],"drop":["path or url to take off the lists"]}
//   node brief.mjs rest <brief.json>              the user said "you decide the rest": hands the unanswered ones to flowreel
//   node brief.mjs check <brief.json>             what is missing and what contradicts itself
//   node brief.mjs card <brief.json>              the whole brief in plain words, to show the user
//   node brief.mjs agree <brief.json>             the user said yes to the card: marks the brief as ready
// An answer is "value", ["a","b"], or {"value":..., "source":..., "note":...}.
// Sources: user (they chose it), delegated (they let us decide), style (filled in by the house style they chose: not asked again, shown on the card),
//          raw or site (found, not yet asked: still gets a question).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
const bank = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../questions.json'), 'utf8')), ALL = bank.rounds.flatMap((r) => r.questions.map((q) => ({ ...q, round: r.name })));
const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(`--${k}`); return i < 0 ? null : argv[i + 1]; }, [cmd, path] = argv, stop = (m, c = 2) => { console.error(m); process.exit(c); };
const load = () => { if (!path || !existsSync(path)) stop('give the path of a brief.json'); return JSON.parse(readFileSync(path, 'utf8')); }, save = (b, p = path) => writeFileSync(p, JSON.stringify(b, null, 2) + '\n');
const val = (b, id) => b.answers[id]?.value, has = (b, id, v) => [val(b, id)].flat().includes(v), SETTLED = ['user', 'delegated', 'style'];
const SDIR = join(dirname(fileURLToPath(import.meta.url)), '../styles'), STYLES = existsSync(SDIR) ? readdirSync(SDIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)) : [];
const styleOf = (id) => JSON.parse(readFileSync(join(SDIR, `${id}.json`), 'utf8')), essay = (b) => has(b, 'style', 'footage-essay');
const applies = (b, q) => !q.when || Object.entries(q.when).every(([id, vs]) => vs.some((v) => has(b, id, v)));
const label = (q, v) => [v].flat().map((x) => x === 'decide' ? 'You decide' : q.options?.find((o) => o[0] === x)?.[1] || x).join(', ');
const open = (b) => ALL.filter((q) => applies(b, q) && !SETTLED.includes(b.answers[q.id]?.source)), isOpen = (v) => [v].flat().includes('decide');
const at = (p) => (p.startsWith('~/') ? join(homedir(), p.slice(2)) : isAbsolute(p) ? p : join(dirname(resolve(path)), p)); // paths in a brief count from the brief's own folder
const STRICT = { length: /^\d+(-\d+)?$/, frame: /^\d{3,4}x\d{3,4}$/, fps: /^(24|25|30|50|60)$/, pace: /^(calm|balanced|driving|essay)$/, world: /^(dark|light|colour|decide)$/ };

export function review(b) {
  const missing = [], clash = [], need = (ok, why) => ok || missing.push(why), file = (kind) => b.materials.some((m) => m.kind === kind), say = (id, bad, why) => bad && !b.accepted.includes(id) && clash.push({ id, why });
  need(b.facts.name, 'the product name (facts.name)'); need(b.facts.does, 'what it does, in one sentence (facts.does)'); need(b.raw.length, 'the raw input, word for word (raw)');
  for (const q of ALL) if (applies(b, q)) need(SETTLED.includes(b.answers[q.id]?.source), `${q.round}: ${q.question} (${q.id})`);
  for (const [id, re] of Object.entries(STRICT)) if (val(b, id) != null) need(re.test(String(val(b, id))), `${id}: "${val(b, id)}" must be translated, for example ${ALL.find((q) => q.id === id).options.map((o) => o[0]).join(', ')}`);
  need(!has(b, 'music', 'mine') || file('music'), 'the music file (materials, kind music)'); need(!has(b, 'logo', 'file') || file('logo'), 'the logo file (materials, kind logo)'); need(!has(b, 'type', 'own') || file('font'), 'the font file (materials, kind font)');
  need(!has(b, 'voice', 'track') || file('voice'), 'the voice recording (materials, kind voice)'); need(!has(b, 'clips', 'mine') || file('footage'), 'the clips (materials, kind footage)');
  need(!has(b, 'palette', 'guide') || file('colours') || b.facts.colours, 'the brand colours (materials, kind colours, or facts.colours)'); need(!has(b, 'screens', 'shots') || file('screen'), 'the screenshots (materials, kind screen)'); need(!has(b, 'photos', 'mine') || file('photo'), 'the photos (materials, kind photo)');
  need(!has(b, 'references', 'yes') || b.references.length, 'the links or files of the example films (references)'); need(!has(b, 'proof', 'mine') || b.facts.numbers, 'the numbers that may be shown (facts.numbers)'); need(!has(b, 'words', 'exact') || b.facts.lines, 'the exact words (facts.lines)');
  b.materials.forEach((m) => need(m.url || (m.path && existsSync(at(m.path))), `${m.kind}: ${m.path ? `there is no file at ${m.path}` : 'where it is (path or url)'}`)); b.materials.filter((m) => ['music', 'photo', 'font', 'footage', 'voice'].includes(m.kind)).forEach((m) => need(m.rights, `${m.kind}: who allows its use (rights)`));
  const max = Number(String(val(b, 'length') || 0).split('-').pop()), tall = String(val(b, 'frame') || '').split('x').map(Number), wide = tall[0] > tall[1];
  say('wide-reels', wide && has(b, 'place', 'reels'), 'A wide film fills only a strip of the phone in Reels.'); say('tall-event', !wide && tall[0] && has(b, 'place', 'event') && [val(b, 'place')].flat().length === 1, 'A tall or square film leaves most of an event screen empty.');
  say('glass-light', has(b, 'world', 'light') && has(b, 'surface', 'glass'), 'Glass turns grey on paper. It works if it only appears over the colourful moments.'); say('busy-driving', has(b, 'pace', 'driving') && has(b, 'avoid', 'busy'), 'You want a driving pace but no constant movement. Balanced fits both.');
  say('calm-whip', has(b, 'pace', 'calm') && has(b, 'camera', 'whip'), 'Diving and whipping is the opposite of calm. One single whip at the big moment would still fit.'); say('long-driving', has(b, 'pace', 'driving') && max > 35, 'A driving pace for more than 35 seconds tires people.');
  say('silent', has(b, 'music', 'none') && has(b, 'effects', 'none'), 'With neither music nor effects the film is silent.'); say('voice-words', has(b, 'voice', 'later') && has(b, 'words', 'exact'), 'A voice and your full text on screen compete. Keep only the key words on screen.'); say('numbers', has(b, 'proof', 'none') && Boolean(b.facts.numbers), 'You gave numbers but chose to show none.'); say('people', has(b, 'private', 'people') && has(b, 'photos', 'mine'), 'You want no real people, so your photos must not show any.');
  say('essay-voice', essay(b) && has(b, 'voice', 'none'), 'The footage essay is cut to a spoken voice. Without one it is a different film: choose a voice, or another style.');
  say('essay-stock', essay(b) && has(b, 'avoid', 'stock'), 'The footage essay shows a stock picture for every idea. Without stock, ideas need graphics or AI, which the style keeps rare.');
  say('essay-people', essay(b) && has(b, 'private', 'people'), 'The footage essay shows the real person whenever one is named. Keeping people out leaves it with stand-ins only.');
  say('essay-pace', essay(b) && b.answers.pace?.source !== 'style' && !has(b, 'pace', 'essay'), 'The footage essay cuts about every half second. A different pace makes its checks fail; keep the essay pace or choose another style.');
  say('button', has(b, 'after', 'remember') && has(b, 'ending', 'button'), 'A button on the last screen, but nothing the viewer should do.'); say('nothing-private', has(b, 'private', 'nothing') && [val(b, 'private')].flat().length > 1, 'You chose "nothing special" together with things to keep out.');
  return { missing, clash };
}
const C = {
  new() {
    if (!path || !opt('name')) stop('usage: node brief.mjs new <project folder> --name "Product" [--url https://...]'); const p = join(resolve(path), 'brief.json'); if (existsSync(p)) stop(`${p} exists already: continue with it, or choose another folder`, 1);
    mkdirSync(resolve(path), { recursive: true }); save({ format: 'flowreel-brief/1', made: new Date().toISOString(), ready: false, raw: [], facts: { name: opt('name'), ...(opt('url') ? { url: opt('url') } : {}) }, answers: {}, materials: [], references: [], accepted: [] }, p); console.log(p);
    const t = join(process.env.FLOWREEL_HOME || join(homedir(), '.flowreel'), 'taste.json'), rules = existsSync(t) ? JSON.parse(readFileSync(t, 'utf8')).rules : []; if (rules.length) console.log(`Standing rules from earlier films. Use them to choose which option comes first:\n${rules.map((r) => `- [${r.topic}] ${r.rule}`).join('\n')}`);
  },
  next() {
    const b = load(), todo = new Set(open(b).map((q) => q.id)), left = (r) => r.questions.filter((q) => todo.has(q.id)), i = bank.rounds.findIndex((r) => left(r).length), r = bank.rounds[i]; if (!r) return console.log('[]');
    console.error(`round ${i + 1} of ${bank.rounds.length}: ${r.name}`);
    console.log(JSON.stringify(left(r).slice(0, 4).map((q) => ({ id: q.id, question: q.question, header: q.header, multiSelect: Boolean(q.multi), ...(q.open ? { write_options: q.open } : { options: q.options.filter(([v]) => b.facts.url || !(q.needs_site || []).includes(v)).map(([value, l, d]) => ({ value, label: l, description: d })) }), why: q.why, ...(b.answers[q.id] ? { found: { value: b.answers[q.id].value, where: b.answers[q.id].source, note: b.answers[q.id].note } } : {}) })), null, 1));
  },
  put() {
    const b = load(); let n; try { n = JSON.parse(readFileSync(0, 'utf8')); } catch (e) { stop(`the input is not valid JSON: ${e.message}`); }
    const extra = Object.keys(n).filter((k) => !['raw', 'facts', 'answers', 'materials', 'references', 'accepted', 'drop'].includes(k)); if (extra.length) stop(`unknown part: ${extra.join(', ')}`, 1);
    for (const [id, a] of Object.entries(n.answers || {})) {
      const q = ALL.find((x) => x.id === id); if (!q) stop(`unknown question "${id}"`, 1); const own = [], o = a && typeof a === 'object' && !Array.isArray(a) ? a : { value: a }; if (o.value == null || o.value === '' || (Array.isArray(o.value) && !o.value.length)) stop(`${id}: no value`, 1);
      const value = q.multi ? [o.value].flat() : [o.value].flat()[0]; if (q.options && !(id in STRICT)) own.push(...[value].flat().filter((v) => v !== 'decide' && !q.options.some((x) => x[0] === v))); if (own.length) console.log(`${id}: kept as the user's own words: "${own.join('", "')}". If you meant an option, use its value: ${q.options.map((x) => x[0]).join(', ')}`);
      const source = o.source || 'user'; if (!['user', 'delegated', 'raw', 'site'].includes(source)) stop(`${id}: source is user, delegated, raw or site`, 1);
      b.answers[id] = { value, says: label(q, value), source: source === 'user' && isOpen(value) ? 'delegated' : source, ...(o.note ? { note: o.note } : {}) };
    }
    if (n.answers && 'style' in n.answers) { // a house style fills in its answers; what the user chose or wrote themselves stays
      const id = val(b, 'style'); if (id !== 'none' && id !== 'decide' && !STYLES.includes(id)) stop(`style: "${id}" is not a style here: ${['none', ...STYLES].join(', ')}`, 1);
      for (const [k, a] of Object.entries(b.answers)) if (a.source === 'style') delete b.answers[k];
      if (STYLES.includes(id)) { const st = styleOf(id); for (const [k, a] of Object.entries(st.answers)) if (!b.answers[k] || b.answers[k].source === 'site') b.answers[k] = { value: a.value, says: a.says, source: 'style' }; console.log(`style ${st.name}: ${Object.keys(st.answers).length} answers filled in, each can still be changed`); }
    }
    for (const q of ALL) if (b.answers[q.id] && b.answers[q.id].source !== 'style' && !applies(b, q)) delete b.answers[q.id]; // an earlier answer changed and this question fell away (a style's answers wait until their question applies)
    Object.assign(b.facts, n.facts || {}); for (const k of ['raw', 'accepted']) b[k].push(...[n[k] || []].flat());
    const ONE = ['logo', 'music', 'colours'], where = (m) => m.path || m.url; // a new logo, track or palette replaces the old one; the same file is listed once
    for (const k of ['materials', 'references']) for (const m of [n[k] || []].flat()) { b[k] = b[k].filter((x) => where(x) !== where(m) && !(k === 'materials' && ONE.includes(m.kind) && x.kind === m.kind)); b[k].push(m); }
    for (const w of [n.drop || []].flat()) for (const k of ['materials', 'references']) b[k] = b[k].filter((x) => where(x) !== w); b.ready = false; save(b);
    console.log(`saved, ${open(b).length} questions left`);
  },
  rest() {
    const b = load(), FIX = { length: '15-25', frame: '1080x1920', fps: '30', pace: 'balanced', review: 'all' }; let n = 0, kept = []; // reviews stay with the user: letting us choose is not the same as not wanting to look
    for (let q; (q = open(b)[0]);) { const f = b.answers[q.id]; if (f?.source === 'raw' && !isOpen(f.value)) { f.source = 'user'; kept.push(q.id); } else { const v = f?.value ?? FIX[q.id] ?? (q.multi ? ['decide'] : 'decide'); b.answers[q.id] = { ...f, value: v, says: label(q, v), source: 'delegated' }; n++; } }
    b.ready = false; save(b); console.log(`${n} questions handed to flowreel${kept.length ? `; still the user's own, from their text: ${kept.join(', ')}` : ''}`);
  },
  check() { const { missing, clash } = review(load()); missing.forEach((m) => console.log('MISSING ' + m)); clash.forEach((c) => console.log(`CLASH ${c.id}: ${c.why}`)); console.log(missing.length || clash.length ? 'brief check failed' : 'brief verification passed'); process.exit(missing.length || clash.length ? 1 : 0); },
  card() {
    const b = load(), f = b.facts, cell = (x) => String(x).replaceAll('|', '/').replaceAll('\n', ' '), WHO = { user: 'you', style: 'the style (say if you want it changed)', delegated: 'open, flowreel decides', raw: 'your text, not confirmed', site: 'the site, not confirmed' };
    const out = [`## ${f.name}`, f.does || '', '', '| | Choice | Chosen by |', '|---|---|---|', ...ALL.filter((q) => b.answers[q.id] && applies(b, q)).map((q) => { const a = b.answers[q.id]; return `| ${q.header} | ${cell(a.says)}${a.note ? ` (${cell(a.note)})` : ''} | ${WHO[a.source]} |`; })];
    if (b.materials.length) out.push('', '**Files**', ...b.materials.map((m) => `- ${m.kind}: ${m.path || m.url}${m.rights ? ` (${m.rights})` : ''}`)); if (b.references.length) out.push('', '**Examples**', ...b.references.map((r) => `- ${r.url || r.path}${r.take ? `: ${[r.take].flat().join(', ')}` : ''}`)); console.log(out.join('\n'));
  },
  agree() { const b = load(), { missing, clash } = review(b); if (missing.length || clash.length) stop('not complete yet: run check', 1); b.ready = true; b.agreed = new Date().toISOString(); save(b); console.log(`ready: ${resolve(path)}`); },
};
if (!cmd || !(cmd in C)) stop(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 11).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
C[cmd]();
