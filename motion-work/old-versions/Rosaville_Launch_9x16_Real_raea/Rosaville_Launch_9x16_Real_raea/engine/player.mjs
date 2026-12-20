#!/usr/bin/env node
// Make one self-contained web page that plays the film: scrub, loop a scene, slow down, diagrams below.
//   node player.mjs <film.js> --out Storyboard.html [--sheets a.png,b.png]
// Scene buttons come from film.chapters: [['Name', from, to], ...], or from film.scenes.
// No motion blur here: a browser has to draw it live.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { build } from 'esbuild';
import { loadFilm, parseArgs, DEFAULT_FONTS } from './host.mjs';
const a = parseArgs(process.argv.slice(2)); if (!a._[0] || !a.out) { console.error('usage: node player.mjs <film.js> --out page.html [--sheets a.png,b.png]'); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url)), path = resolve(a._[0]), film = await loadFilm(path, 0.1), dir = dirname(path);
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', otf: 'font/otf', ttf: 'font/ttf', woff2: 'font/woff2' }, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const data = (f) => `data:${MIME[f.split('.').pop().toLowerCase()]};base64,${readFileSync(f).toString('base64')}`;
const fonts = [...DEFAULT_FONTS, ...film.fonts].map((f) => ({ family: f.family, weight: f.weight, url: data(resolve(dir, f.path)) })), images = Object.fromEntries(Object.entries(film.images || {}).map(([n, f]) => [n, data(resolve(dir, f))]));
const scenes = film.chapters || film.scenes.map((s) => [s.id, s.from, s.to]), tmp = mkdtempSync(join(tmpdir(), 'player-')), q = JSON.stringify;
writeFileSync(join(tmp, 'entry.js'), `import film from ${q(path)}; import * as F from ${q(join(here, 'index.js'))};
const FONTS = ${q(fonts)}, IMAGES = ${q(images)}, SC = ${q(scenes)}, K = 0.5, $ = (i) => document.getElementById(i), cv = $('film'); cv.width = film.width * K; cv.height = film.height * K;
F.setRenderScale(K); const c = cv.getContext('2d'); let t = 0, on = true, speed = 1, loop = null, last = 0;
const paint = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height); c.setTransform(K, 0, 0, K, 0, 0); film.draw(c, Math.min(t, film.duration - 1e-3)); film.finish(c, t); $('bar').value = t; $('time').textContent = t.toFixed(1) + ' s'; document.querySelectorAll('[data-s]').forEach((b, i) => b.classList.toggle('now', t >= SC[i][1] && t < SC[i][2])); };
const frame = (n) => { const dt = Math.min(0.1, (n - last) / 1000); last = n; if (on) { t += dt * speed; const [x, y] = loop ? [loop[1], loop[2]] : [0, film.duration + 0.8]; if (t >= y) t = x; paint(); } requestAnimationFrame(frame); };
const label = () => { $('play').textContent = on ? 'Pause' : 'Play'; document.querySelectorAll('[data-s]').forEach((b, i) => b.setAttribute('aria-pressed', loop === SC[i])); document.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.v) === speed)); $('all').setAttribute('aria-pressed', !loop); };
(async () => {
  for (const f of FONTS) { const bold = f.weight >= 700, face = new FontFace(F.faceName(f.family, f.weight), (f.family === 'Helvetica' && bold ? 'local("Helvetica-Bold"), local("Helvetica Bold"), ' : '') + 'url(' + f.url + ')', { weight: String(f.weight) }); await face.load(); document.fonts.add(face); F.addFace(f.family, f.weight); }
  for (const [n, u] of Object.entries(IMAGES)) { const i = new Image(); i.src = u; await i.decode(); const k = document.createElement('canvas'); k.width = i.naturalWidth; k.height = i.naturalHeight; k.getContext('2d').drawImage(i, 0, 0); F.setPicture(n, k); }
  SC.forEach((s, i) => { const b = document.createElement('button'); b.dataset.s = i; b.textContent = (i + 1) + '. ' + s[0]; b.onclick = () => { loop = loop === s ? null : s; t = s[1]; on = true; label(); }; $('scenes').append(b); });
  $('all').onclick = () => { loop = null; t = 0; on = true; label(); }; $('play').onclick = () => { on = !on; label(); }; document.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { speed = Number(b.dataset.v); label(); }));
  $('bar').max = film.duration; $('bar').oninput = (e) => { t = Number(e.target.value); on = false; loop = null; label(); paint(); };
  label(); window.__film = { duration: film.duration, seek: (x) => { t = x; on = false; label(); paint(); } }; requestAnimationFrame((n) => { last = n; frame(n); });
})();`);
const js = (await build({ entryPoints: [join(tmp, 'entry.js')], bundle: true, format: 'iife', minify: true, write: false })).outputFiles[0].text.replace(/<\/script/g, '<\\/script'); rmSync(tmp, { recursive: true });
const sheets = (a.sheets || '').split(',').filter(Boolean).map((f) => `<img src="${data(resolve(f))}" alt="">`).join('');
writeFileSync(a.out, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(film.title)}: moving storyboard</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b0b0d;color:#f4f4f5;font:500 15px/1.5 Helvetica,Arial,sans-serif}main{max-width:1240px;margin:0 auto;padding:28px 20px 60px}.top{display:grid;grid-template-columns:minmax(240px,min(440px,46vh)) 1fr;gap:36px;align-items:start}canvas{width:100%;border-radius:20px;display:block;background:#000}
h1{font-size:clamp(30px,4.4vw,54px);line-height:.98;letter-spacing:-.05em;margin:4px 0 14px}p{color:#b4b4bb;max-width:52ch;margin:0 0 20px}button{font:inherit;color:inherit;background:#1b1b20;border:1px solid #35353d;border-radius:10px;padding:9px 14px;cursor:pointer;text-align:left}button:hover{background:#2a2a31}button:focus-visible,input:focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}button[aria-pressed=true]{background:#f4f4f5;color:#0b0b0d}.now{border-color:#f4f4f5}
#scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;margin:0 0 18px}.row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}input{width:100%}#time{font-variant-numeric:tabular-nums;color:#b4b4bb}section img{width:100%;display:block;border-radius:16px;margin-top:28px}@media(max-width:700px){.top{grid-template-columns:1fr}canvas{max-width:340px;margin:auto}}</style></head><body><main><div class="top"><canvas id="film" aria-label="Moving storyboard"></canvas><div><h1>${esc(film.title)}</h1><p>${film.duration.toFixed(1)} seconds. Click a scene to loop it, or slow it down to see how each move works. The final render adds motion blur, sound and full sharpness.</p><div class="row"><button id="play">Pause</button><button id="all">Whole film</button><button data-v="1">Full speed</button><button data-v="0.5">Half</button><button data-v="0.25">Quarter</button></div><div id="scenes"></div><input id="bar" type="range" min="0" max="1" step="0.01" aria-label="Position in the film"><div id="time">0.0 s</div></div></div><section>${sheets}</section></main><script>${js}</script></body></html>`);
console.log(`player written: ${a.out}`);
