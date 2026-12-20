#!/usr/bin/env node
// Render a film to video. Frames are piped straight into ffmpeg: nothing but short video chunks touches the disk.
//   node render.mjs film.js --out out.mp4               full quality, with sound
//   node render.mjs film.js --out draft.mp4 --draft     half size, light motion blur: for checking motion
//   node render.mjs film.js --out part.mp4 --from 8 --to 11
// Options: --scale n, --samples n (cap on motion-blur samples), --workers n, --crf n, --no-audio
import { fork, spawn } from 'node:child_process';
import { once } from 'node:events';
import { cpus, freemem } from 'node:os';
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFilm, makeFrameRenderer, parseArgs } from './host.mjs';

const CHUNK = 30; // frames per work unit

if (process.send && process.env.FLOWREEL_WORKER) {
  // ---- worker: renders one chunk at a time ----
  const { filmPath, scale, samples, crf, preset } = JSON.parse(process.env.FLOWREEL_WORKER);
  const film = await loadFilm(filmPath, scale);
  const R = makeFrameRenderer(film, scale, { maxSamples: samples });
  process.on('message', async ({ id, f0, f1, file }) => {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${R.width}x${R.height}`, '-r', String(film.fps), '-i', '-',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', preset, '-crf', String(crf), '-threads', '1',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = once(ff, 'close');
    try {
      for (let f = f0; f < f1; f++) {
        await R.prepare(f); const d = R.frame(f).data();
        // copy: the canvas memory is reused for the next frame while ffmpeg is still reading this one
        if (!ff.stdin.write(Buffer.from(d))) await once(ff.stdin, 'drain');
      }
      ff.stdin.end();
      const [code] = await done;
      process.send({ id, ok: code === 0, error: code ? `ffmpeg exit ${code}` : null });
    } catch (e) { process.send({ id, ok: false, error: e.stack || String(e) }); }
  });
  process.send({ ready: true });
} else {
  // ---- main: hands out chunks, joins them, adds sound ----
  const a = parseArgs(process.argv.slice(2), { draft: 'bool', 'no-audio': 'bool', 'render-here': 'bool' });
  if (!a._[0] || !a.out) {
    console.error('usage: node render.mjs <film.js> --out <file.mp4> [--draft] [--scale n] [--samples n] [--from s] [--to s] [--workers n] [--crf n] [--no-audio]');
    process.exit(2);
  }
  if (process.platform !== 'darwin' && !a['render-here']) {
    console.error('This draws every frame. Films are rendered on the user\'s Mac: see references/delivery.md. Only if the user asks for a render on this machine, add --render-here.');
    process.exit(2);
  }
  const t0 = Date.now();
  const scale = Number(a.scale || (a.draft ? 0.5 : 1)), samples = Number(a.samples || (a.draft ? 5 : 24));
  const film = await loadFilm(a._[0], scale);
  const from = Number(a.from || 0), to = Math.min(film.duration, Number(a.to || film.duration));
  const F0 = Math.round(from * film.fps), F1 = Math.round(to * film.fps);
  const out = resolve(a.out), work = join(dirname(out), `.${basename(out)}.parts`);
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });

  // about 600 MB per full-size worker (canvas + its ffmpeg): stay inside free memory
  const perWorker = 250e6 + 350e6 * scale * scale;
  let free = freemem();
  try { free = Number(/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1]) * 1024; } catch { /* not Linux */ }
  const workers = Math.max(1, Number(a.workers || Math.min(cpus().length, Math.floor((free * 0.8) / perWorker))));

  const jobs = [];
  for (let f = F0; f < F1; f += CHUNK) jobs.push({ id: jobs.length, f0: f, f1: Math.min(F1, f + CHUNK), file: join(work, `c${String(jobs.length).padStart(4, '0')}.mp4`) });
  console.log(`${F1 - F0} frames at ${Math.round(film.width * scale)}x${Math.round(film.height * scale)}, ${workers} worker(s), up to ${samples} motion-blur samples`);
  const queue = [...jobs];
  let finished = 0, shown = -1;
  await new Promise((ok, fail) => {
    const kids = [];
    const stop = (e) => { kids.forEach((k) => k.kill()); fail(e); };
    for (let i = 0; i < Math.min(workers, jobs.length); i++) {
      const kid = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, FLOWREEL_WORKER: JSON.stringify({ filmPath: film.path, scale, samples, crf: Number(a.crf || (a.draft ? 23 : 16)), preset: a.draft ? 'veryfast' : 'medium' }) } });
      kids.push(kid);
      let clean = false;
      kid.on('message', (m) => {
        if (m.id !== undefined) {
          if (!m.ok) return stop(new Error(`chunk ${m.id} failed: ${m.error}`));
          finished++;
          const pct = Math.floor((finished / jobs.length) * 10) * 10;
          if (pct !== shown) { shown = pct; console.log(`${pct}%  ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
          if (finished === jobs.length) { kids.forEach((k) => k.kill()); return ok(); }
        }
        const next = queue.shift();
        if (next) kid.send(next); else { clean = true; kid.disconnect(); kid.kill(); }
      });
      kid.on('exit', (code) => { if (!clean && finished < jobs.length) stop(new Error(`a worker stopped early (exit ${code}); try --workers ${Math.max(1, workers - 1)}`)); });
    }
  });

  writeFileSync(join(work, 'list.txt'), jobs.map((j) => `file '${j.file.replace(/'/g, "'\\''")}'`).join('\n'));
  const args = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(work, 'list.txt')];
  const len = (F1 - F0) / film.fps;
  if (!a['no-audio']) {
    const wav = join(work, 'sound.wav');
    const { makeSoundtrack } = await import('./audio.mjs');
    makeSoundtrack(film, wav);
    args.push('-ss', String(from), '-t', String(len), '-i', wav);
    let mix = '[1:a]';
    if (film.music?.path) { // the product's own or a licensed track replaces the synthetic bed
      const m = resolve(dirname(film.path), film.music.path);
      if (!existsSync(m)) throw new Error(`music not found: ${m}`);
      args.push('-ss', String(from + (film.music.start || 0)), '-t', String(len), '-i', m);
      args.push('-filter_complex', `[2:a]volume=${film.music.gain ?? 0.8}[m];[1:a][m]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=7,afade=t=out:st=${Math.max(0, len - 1)}:d=1[a]`);
    } else args.push('-filter_complex', `${mix}loudnorm=I=-14:TP=-1.5:LRA=7,afade=t=out:st=${Math.max(0, len - 1)}:d=1[a]`);
    args.push('-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000');
  }
  args.push('-c:v', 'copy', '-t', String(len), '-movflags', '+faststart', out);
  const ff = spawn('ffmpeg', args, { stdio: 'inherit' });
  const [code] = await once(ff, 'close');
  if (code) { console.error(`joining failed, parts kept in ${work}`); process.exit(1); }
  rmSync(work, { recursive: true, force: true });
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${out}`);
  process.exit(0);
}
