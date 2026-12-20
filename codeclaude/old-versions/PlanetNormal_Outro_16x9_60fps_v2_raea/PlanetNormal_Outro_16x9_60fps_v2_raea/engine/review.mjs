#!/usr/bin/env node
// A page to review a finished video: the film next to the same feedback panel as the storyboard.
//   node review.mjs <video.mp4> --out Review.html [--title "Name"] [--film film.js]
// Put the page in the same folder as the video: it plays the file next to it. --film adds the scene names.
import { createHash } from 'node:crypto';
import { createReadStream, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, relative, resolve } from 'node:path';
import { parseArgs } from './args.mjs';
import { css, html, js } from './feedback-panel.js';
const a = parseArgs(process.argv.slice(2)), video = a._[0]; if (!video || !a.out || !existsSync(video)) { console.error('usage: node review.mjs <video.mp4> --out Review.html [--title "Name"] [--film film.js]'); process.exit(2); }
const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=avg_frame_rate', '-select_streams', 'v:0', '-of', 'json', video], { encoding: 'utf8' }), info = JSON.parse(probe.stdout || '{}'), duration = Number(info.format?.duration), fps = ((x) => x[0] / x[1] || 30)(String(info.streams?.[0]?.avg_frame_rate).split('/').map(Number));
if (!duration) { console.error('cannot read this video'); process.exit(1); }
const hash = createHash('sha1'); for await (const c of createReadStream(video)) hash.update(c);
let scenes = null; if (a.film) { const { loadFilm } = await import('./host.mjs'), f = await loadFilm(a.film, 0.1); scenes = f.chapters || f.scenes.map((s) => [s.id, s.from, s.to]); }
scenes ||= Array.from({ length: Math.max(1, Math.ceil(duration / 5 - 0.1)) }, (_, i) => [`${i * 5} to ${Math.min(duration, i * 5 + 5).toFixed(0)} s`, i * 5, Math.min(duration, i * 5 + 5)]);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), q = (o) => JSON.stringify(o).replace(/</g, '\\u003c'), title = a.title || basename(video).replace(/\.\w+$/, '');
const src = relative(dirname(resolve(a.out)), resolve(video)).split('/').map(encodeURIComponent).join('/').replaceAll('%2E%2E', '..');
writeFileSync(a.out, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}: review</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b0b0d;color:#f4f4f5;font:500 15px/1.5 Helvetica,Arial,sans-serif}main{max-width:1180px;margin:0 auto;padding:28px 20px 60px;display:grid;grid-template-columns:minmax(240px,min(440px,46vh)) minmax(0,1fr);gap:36px;align-items:start}.left{position:sticky;top:20px}video{width:100%;border-radius:20px;display:block;background:#000}h1{font-size:30px;line-height:1;letter-spacing:-.04em;margin:0 0 14px}p{color:#b4b4bb;max-width:60ch;margin:0 0 14px}button{font:inherit;color:inherit;background:#1b1b20;border:1px solid #35353d;border-radius:10px;padding:9px 14px;cursor:pointer}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}.row{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}input[type=range]{width:100%}#fb{margin-top:0;border:0;padding:0}
@media(max-width:700px){main{grid-template-columns:minmax(0,1fr)}.left{position:static;max-width:340px;margin:auto}}${css}</style></head><body><main><div class="left"><h1>${esc(title)}</h1><video id="v" src="${esc(src)}" playsinline preload="auto"></video><div class="row"><button id="play">Play</button><button id="back">One frame back</button><button id="next">One frame on</button><button id="slow" aria-pressed="false">Half speed</button></div><input id="bar" type="range" min="0" max="${duration}" step="0.01" value="0" aria-label="Position in the film"><p id="bad" role="status"></p></div><div>${html}</div></main><script>
const FPS = ${fps}, v = document.getElementById('v'), $ = (i) => document.getElementById(i);
window.__film = { title: ${q(title)}, cut: ${q(hash.digest('hex').slice(0, 8))}, duration: ${duration}, scenes: ${q(scenes)}, stage: v, time: () => v.currentTime, seek: (t) => { v.pause(); if (Math.abs(v.currentTime - t) > 0.001) v.currentTime = t; } };
$('play').onclick = () => (v.paused ? v.play() : v.pause()); v.onplay = v.onpause = () => ($('play').textContent = v.paused ? 'Play' : 'Pause'); $('back').onclick = () => __film.seek(Math.max(0, v.currentTime - 1 / FPS)); $('next').onclick = () => __film.seek(v.currentTime + 1 / FPS);
$('slow').onclick = () => { v.playbackRate = v.playbackRate === 1 ? 0.5 : 1; $('slow').textContent = v.playbackRate === 1 ? 'Half speed' : 'Full speed'; }; $('bar').oninput = (e) => __film.seek(Number(e.target.value)); v.ontimeupdate = () => ($('bar').value = v.currentTime); v.onerror = () => ($('bad').textContent = 'The video is not next to this page. Keep both files in one folder.');
${js}</script></body></html>`);
console.log(`review page written: ${a.out}, plays ${src}`);
