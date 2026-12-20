// Makes the clean folder the Mac render needs: the film and its helpers, the fonts and the music cut,
// with every path pointing inside it. Then pack it with the skill's raea/pack.mjs.
//   node tools/pack.mjs  ->  pack/claude-duet/
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'film/duet'), out = join(root, 'pack/claude-duet');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });
mkdirSync(join(out, 'music'), { recursive: true });

for (const f of ['film.js', 'look.js', 'ui.js', 'logo.js', 'loopline.js']) {
  const s = readFileSync(join(src, f), 'utf8').replaceAll("'../../fonts/", "'./fonts/").replaceAll("'../../music/", "'./music/");
  writeFileSync(join(out, f), s);
}
const fonts = [...readFileSync(join(src, 'ui.js'), 'utf8').matchAll(/'\.\.\/\.\.\/fonts\/([\w.-]+)'/g)].map((m) => m[1]);
for (const f of [...new Set(fonts)]) copyFileSync(join(root, 'fonts', f), join(out, 'fonts', f));
for (const f of ['Newsreader-LICENSE.txt', 'InstrumentSans-LICENSE.txt']) copyFileSync(join(root, 'fonts', f), join(out, 'fonts', f));
copyFileSync(join(root, 'music/duet-cut.wav'), join(out, 'music/duet-cut.wav'));
copyFileSync(join(root, 'music/SOURCES.md'), join(out, 'music/CREDITS.md'));
console.log(`clean folder -> ${out} (${fonts.length} fonts, music cut, credits)`);
