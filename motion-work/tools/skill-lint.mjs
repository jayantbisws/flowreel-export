// The skill folder is complete: front matter, every file it names exists, no reference film or client named.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { basename } from 'node:path';
const root = process.argv[2], bad = [], s = readFileSync(`${root}/SKILL.md`, 'utf8'), fm = new RegExp(`^---\nname: ${basename(root)}\ndescription: (.+)\n---\n`).exec(s);
if (!fm) bad.push('front matter'); else if (fm[1].length > 1024) bad.push(`description is ${fm[1].length} characters`);
const md = ['SKILL.md', ...['references', 'styles', 'templates'].flatMap((d) => (existsSync(`${root}/${d}`) ? readdirSync(`${root}/${d}`) : []).map((f) => `${d}/${f}`))];
for (const f of md) { const t = readFileSync(`${root}/${f}`, 'utf8'); for (const m of t.matchAll(/\b((?:references|engine|templates|raea|examples|scripts|styles)\/[\w./-]+\.(?:md|mjs|json|js|sh))\b/g)) if (!/\.\.\/$/.test(t.slice(0, m.index)) && !existsSync(`${root}/${m[1]}`)) bad.push(`${f} names ${m[1]}, which does not exist`); if (/instagram|Dejo2d9|V01|rosaville|capitaljayant|metro ?media/i.test(t)) bad.push(`${f} names a reference, client or person`); }
if (existsSync(`${root}/engine`)) {
const api = await import(`${process.cwd()}/${root}/engine/index.js`), eng = readFileSync(`${root}/references/engine.md`, 'utf8').split('## Parts')[1].split('## Traps')[0];
for (const m of eng.matchAll(/`(?:F\.type\.)?(\w+)`/g)) if (!(m[1] in api) && !(m[1] in api.type)) bad.push(`engine.md names ${m[1]}, which the engine does not have`);
}
bad.forEach((b) => console.log('FAIL ' + b)); console.log(bad.length ? 'skill lint failed' : 'skill lint passed'); process.exit(bad.length ? 1 : 0);
