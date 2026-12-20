#!/usr/bin/env node
// Make one self-contained web page that plays the film: scrub, loop a scene, slow down, diagrams below.
//   node player.mjs <film.js> --out Storyboard.html [--sheets a.png,b.png]
// Scene buttons come from film.chapters: [['Name', from, to], ...], or from film.scenes.
// Music and cues are mixed as in the final render and play in time with the picture (needs ffmpeg; --no-audio leaves them out).
// No motion blur here: a browser has to draw it live.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { makeSoundtrack, master } from './audio.mjs';
import { loadFilm, parseArgs, DEFAULT_FONTS } from './host.mjs';
import { createHash } from 'node:crypto';
import * as panel from './feedback-panel.js';
const a = parseArgs(process.argv.slice(2), { 'no-audio': 'bool' }); if (!a._[0] || !a.out) { console.error('usage: node player.mjs <film.js> --out page.html [--sheets a.png,b.png] [--no-audio]'); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url)), path = resolve(a._[0]), film = await loadFilm(path, 0.1), dir = dirname(path);
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', otf: 'font/otf', ttf: 'font/ttf', woff2: 'font/woff2' }, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const data = (f) => `data:${MIME[f.split('.').pop().toLowerCase()]};base64,${readFileSync(f).toString('base64')}`;
const fonts = [...DEFAULT_FONTS, ...film.fonts].map((f) => ({ family: f.family, weight: f.weight, url: data(resolve(dir, f.path)) })), images = Object.fromEntries(Object.entries(film.images || {}).map(([n, f]) => [n, data(resolve(dir, f))]));
const clips = Object.fromEntries(Object.entries(film.footage || {}).map(([n, s]) => { if (!s.proxy) throw new Error(`footage "${n}" needs a proxy video for this page`); const { dir: _, proxy, ...rest } = s; return [n, { ...rest, url: `data:video/mp4;base64,${readFileSync(resolve(dir, proxy)).toString('base64')}` }]; }));
// plates cannot be drawn in a page: one frame in every few is drawn here, small, and shown in time with the rest
async function plateStills() {
  const n = Math.max(1, film.plates.every || 4), w = Math.round(film.width * 0.2) * 2, h = Math.round(film.height * 0.2) * 2, P = await film.plates.make(w, h), list = []; for (let f = 0; f < film.frames; f += n) list.push(f);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', String(film.fps / n), '-i', '-', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-g', '6', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(tmp, 'plates.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), end = new Promise((ok, no) => ff.on('close', (c) => (c ? no(new Error('ffmpeg could not store the stills')) : ok())));
  for (const f of list) { const c = await P.frame(f); if (!ff.stdin.write(c.data())) await new Promise((ok) => ff.stdin.once('drain', ok)); } ff.stdin.end(); await end; console.log(`${list.length} stills of the worlds, ${film.fps / n} a second, ${w}x${h}`);
  return `data:video/mp4;base64,${readFileSync(join(tmp, 'plates.mp4')).toString('base64')}`;
}
const scenes = film.chapters || film.scenes.map((s) => [s.id, s.from, s.to]), tmp = mkdtempSync(join(tmpdir(), 'player-')), q = JSON.stringify;
// the same mix the Mac makes, as a small MP3 inside the page
function soundtrack() {
  const ff = (...args) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.error || r.status) throw new Error(`sound: ${r.error?.message || r.stderr.trim()}`); };
  const wav = join(tmp, 'sound.wav'), mp3 = join(tmp, 'sound.mp3'); makeSoundtrack(film, wav);
  let music = null;
  if (film.music?.path) { music = { path: join(tmp, 'music.wav'), gain: film.music.gain ?? 0.8, start: film.music.start || 0 }; ff('-i', resolve(dir, film.music.path), '-ar', '48000', '-c:a', 'pcm_s16le', music.path); }
  const m = master(wav, { music }); ff('-i', wav, '-b:a', '128k', mp3); console.log(`sound: ${m.lufs.toFixed(1)} LUFS, peak ${m.peak.toFixed(1)} dB`);
  return `data:audio/mpeg;base64,${readFileSync(mp3).toString('base64')}`;
}
const stills = film.plates ? await plateStills() : null;
const sound = a['no-audio'] ? null : soundtrack();
writeFileSync(join(tmp, 'entry.js'), `import film from ${q(path)}; import * as F from ${q(join(here, 'index.js'))};
const FONTS = ${q(fonts)}, IMAGES = ${q(images)}, CLIPS = ${q(clips)}, PLATES = ${q(stills)}, SC = ${q(scenes)}, K = 0.5, $ = (i) => document.getElementById(i), cv = $('film'); cv.width = film.width * K; cv.height = film.height * K;
F.setRenderScale(K); const c = cv.getContext('2d'); let t = 0, on = true, speed = 1, loop = null, last = 0;
const vids = []; // footage follows the film's clock: it plays along and is put right when it drifts
const follow = () => { for (const v of vids) { const end = (v.duration || film.duration) - 0.06, run = on && t < end - 0.05, at = Math.min(t, end) + 0.004, off = Math.abs(v.currentTime - at); if (run) { v.playbackRate = speed; if (v.paused) v.play().catch(() => {}); if (off > 0.12 && !v.seeking) v.currentTime = at; } else { if (!v.paused) v.pause(); if (off > 0.02 && !v.seeking) v.currentTime = at; } } };
const paint = () => { follow(); F.setFrameTime(Math.floor(t * film.fps + 1e-3) / film.fps); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height); c.setTransform(K, 0, 0, K, 0, 0); film.draw(c, Math.min(t, film.duration - 1e-3)); film.finish(c, t); $('bar').value = t; $('time').textContent = t.toFixed(1) + ' s'; document.querySelectorAll('[data-s]').forEach((b, i) => b.classList.toggle('now', t >= SC[i][1] && t < SC[i][2])); };
const au = $('sound'); let heard = false; // with sound on, the sound is the clock: the picture can drop frames but never drifts from the music
const sync = () => { if (!au) return; au.playbackRate = speed; if (heard && on && t < film.duration) { au.currentTime = t; au.play().catch(() => { heard = false; label(); }); } else au.pause(); };
const frame = (n) => { const dt = Math.min(0.1, (n - last) / 1000); last = n; if (on) { if (heard && !au.paused && !au.ended) t = au.currentTime; else t += dt * speed; const [x, y] = loop ? [loop[1], loop[2]] : [0, film.duration + 0.8]; if (t >= y) { t = x; sync(); } paint(); } requestAnimationFrame(frame); };
const label = () => { $('play').textContent = on ? 'Pause' : 'Play'; document.querySelectorAll('[data-s]').forEach((b, i) => b.setAttribute('aria-pressed', loop === SC[i])); document.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.v) === speed)); $('all').setAttribute('aria-pressed', !loop); if (au) { $('hear').textContent = heard ? 'Sound on' : 'Sound off'; $('hear').setAttribute('aria-pressed', heard); } };
(async () => {
  for (const f of FONTS) { const bold = f.weight >= 700, face = new FontFace(F.faceName(f.family, f.weight), (f.family === 'Helvetica' && bold ? 'local("Helvetica-Bold"), local("Helvetica Bold"), ' : '') + 'url(' + f.url + ')', { weight: String(f.weight) }); await face.load(); document.fonts.add(face); F.addFace(f.family, f.weight); }
  for (const [n, u] of Object.entries(IMAGES)) { const i = new Image(); i.src = u; await i.decode(); const k = document.createElement('canvas'); k.width = i.naturalWidth; k.height = i.naturalHeight; k.getContext('2d').drawImage(i, 0, 0); F.setPicture(n, k); }
  for (const [n, s] of Object.entries(CLIPS)) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = s.url; await new Promise((ok) => { v.onloadeddata = ok; v.onerror = ok; }); v.onseeked = () => { if (!on) paint(); }; vids.push(v); F.setFootage(n, s, () => (v.readyState >= 2 ? { img: v, w: v.videoWidth, h: v.videoHeight, box: [0, 0, s.width, s.height] } : null)); }
  if (PLATES) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = PLATES; await new Promise((ok) => { v.onloadeddata = ok; v.onerror = ok; }); v.onseeked = () => { if (!on) paint(); }; vids.push(v); F.setPlate(v); }
  SC.forEach((s, i) => { const b = document.createElement('button'); b.dataset.s = i; b.textContent = (i + 1) + '. ' + s[0]; b.onclick = () => { loop = loop === s ? null : s; t = s[1]; on = true; label(); sync(); }; $('scenes').append(b); });
  $('all').onclick = () => { loop = null; t = 0; on = true; label(); sync(); }; $('play').onclick = () => { on = !on; label(); sync(); }; document.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { speed = Number(b.dataset.v); label(); sync(); }));
  if (au) $('hear').onclick = () => { heard = !heard; label(); sync(); };
  $('bar').max = film.duration; $('bar').oninput = (e) => { t = Number(e.target.value); on = false; loop = null; label(); sync(); paint(); };
  label(); window.__film = { title: film.title, cut: window.__cut, duration: film.duration, scenes: SC, stage: cv, time: () => Math.min(t, film.duration), seek: (x) => { t = x; on = false; label(); sync(); paint(); } }; dispatchEvent(new Event('film-ready')); requestAnimationFrame((n) => { last = n; frame(n); });
})();`);
const js = (await build({ entryPoints: [join(tmp, 'entry.js')], bundle: true, format: 'iife', minify: true, write: false })).outputFiles[0].text.replace(/<\/script/g, '<\\/script'); rmSync(tmp, { recursive: true });
const cut = createHash('sha1').update(js).digest('hex').slice(0, 8); // names this exact version, so feedback never lands on the wrong one
const sheets = (a.sheets || '').split(',').filter(Boolean).map((f) => `<img src="${data(resolve(f))}" alt="">`).join('');
writeFileSync(a.out, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(film.title)}: moving storyboard</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b0b0d;color:#f4f4f5;font:500 15px/1.5 Helvetica,Arial,sans-serif}main{max-width:1240px;margin:0 auto;padding:28px 20px 60px}.top{display:grid;grid-template-columns:minmax(240px,min(440px,46vh)) 1fr;gap:36px;align-items:start}canvas{width:100%;border-radius:20px;display:block;background:#000}
h1{font-size:clamp(30px,4.4vw,54px);line-height:.98;letter-spacing:-.05em;margin:4px 0 14px}p{color:#b4b4bb;max-width:52ch;margin:0 0 20px}button{font:inherit;color:inherit;background:#1b1b20;border:1px solid #35353d;border-radius:10px;padding:9px 14px;cursor:pointer;text-align:left}button:hover{background:#2a2a31}button:focus-visible,input:focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}button[aria-pressed=true]{background:#f4f4f5;color:#0b0b0d}.now{border-color:#f4f4f5}
#scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;margin:0 0 18px}.row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}input{width:100%}#time{font-variant-numeric:tabular-nums;color:#b4b4bb}section img{width:100%;display:block;border-radius:16px;margin-top:28px}@media(max-width:700px){.top{grid-template-columns:1fr}.fb-stage{max-width:340px;margin:auto}}${panel.css}@media(min-width:701px){.top>.fb-stage{position:sticky;top:16px}}</style></head><body><main><div class="top"><canvas id="film" aria-label="Moving storyboard"></canvas><div><h1>${esc(film.title)}</h1><p>${film.duration.toFixed(1)} seconds. Click a scene to loop it, or slow it down to see how each move works. ${sound ? 'Turn the sound on to hear the music and cues in time with the picture. The final render adds motion blur and full sharpness.' : 'The final render adds motion blur, sound and full sharpness.'}</p>${sound ? `<audio id="sound" preload="auto" src="${sound}"></audio>` : ''}<div class="row"><button id="play">Pause</button>${sound ? '<button id="hear">Sound off</button>' : ''}<button id="all">Whole film</button><button data-v="1">Full speed</button><button data-v="0.5">Half</button><button data-v="0.25">Quarter</button></div><div id="scenes"></div><input id="bar" type="range" min="0" max="1" step="0.01" aria-label="Position in the film"><div id="time">0.0 s</div>${panel.html}</div></div><section>${sheets}</section></main><script>window.__cut = '${cut}'; addEventListener('film-ready', () => { ${panel.js} }, { once: true });</script><script>${js}</script></body></html>`);
console.log(`player written: ${a.out}, cut ${cut}`);
