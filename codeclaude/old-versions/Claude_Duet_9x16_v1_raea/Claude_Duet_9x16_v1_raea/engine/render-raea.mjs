#!/usr/bin/env node
// Render a film with raea as the encoder. No ffmpeg needed, and nothing is compressed twice.
// The film is drawn by this engine on several CPU cores; the raw frames go, in order, down a pipe into
// `raea media encode`, which writes the finished MP4 (on a Mac with the hardware encoder) with its sound.
//   node render-raea.mjs film.js --out out.mp4              full quality, with sound
//   node render-raea.mjs film.js --out draft.mp4 --draft    half size, light motion blur
// Options: --quality draft|high|master|0..1, --scale n, --samples n, --workers n, --from s, --to s, --raea path, --no-audio
import { fork, spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { cpus, totalmem, freemem, tmpdir } from 'node:os';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, renameSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFilm, makeFrameRenderer, parseArgs } from './host.mjs';

if (process.send && process.env.FLOWREEL_WORKER) {
  // ---- worker: draws one frame at a time into a raw file ----
  const { filmPath, scale, samples, work } = JSON.parse(process.env.FLOWREEL_WORKER);
  const film = await loadFilm(filmPath, scale);
  const R = makeFrameRenderer(film, scale, { maxSamples: samples });
  process.on('message', async ({ f }) => {
    try {
      await R.prepare(f);
      const file = join(work, `${f}.rgba`);
      writeFileSync(`${file}.part`, R.frame(f).data());
      renameSync(`${file}.part`, file);
      process.send({ f });
    } catch (e) { process.send({ f, error: e.stack || String(e) }); }
  });
  process.on('disconnect', () => process.exit(0));
  process.send({ ready: true });
} else {
  const a = parseArgs(process.argv.slice(2), { draft: 'bool', 'no-audio': 'bool' });
  if (!a._[0] || !a.out) {
    console.error('usage: node render-raea.mjs <film.js> --out <file.mp4> [--draft] [--quality draft|high|master] [--scale n] [--samples n] [--from s] [--to s] [--workers n] [--raea path] [--no-audio]');
    process.exit(2);
  }
  const t0 = Date.now(), secs = () => (Date.now() - t0) / 1000;
  const raea = a.raea || process.env.RAEA || 'raea';
  if (spawnSync(raea, ['--version']).error) { console.error(`raea not found (${raea}). Install: curl -fsSL https://raea.io/install | sh`); process.exit(1); }
  const scale = Number(a.scale || (a.draft ? 0.5 : 1)), samples = Number(a.samples || (a.draft ? 5 : 48));
  const film = await loadFilm(a._[0], scale);
  const W = Math.round(film.width * scale / 2) * 2, H = Math.round(film.height * scale / 2) * 2;
  const from = Number(a.from || 0), to = Math.min(film.duration, Number(a.to || film.duration));
  const F0 = Math.round(from * film.fps), F1 = Math.round(to * film.fps), total = F1 - F0;
  const out = resolve(a.out);
  mkdirSync(dirname(out), { recursive: true });
  const work = mkdtempSync(join(tmpdir(), 'flowreel-'));
  const clean = () => rmSync(work, { recursive: true, force: true });
  process.on('exit', clean);
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));

  // about 450 MB per full-size worker. macOS reports almost no "free" memory even when idle, so use half of the total there
  const perWorker = 150e6 + 300e6 * scale * scale;
  let room = process.platform === 'darwin' ? totalmem() * 0.5 : freemem();
  try { room = Number(/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1]) * 1024 * 0.8; } catch { /* not Linux */ }
  const workers = Math.max(1, Math.min(total, Number(a.workers || Math.min(film.plates ? 2 : Math.max(1, cpus().length - 1), Math.floor(room / perWorker)))));
  const ahead = workers * 4; // how far drawing may run ahead of the encoder: bounds the temporary files

  const args = ['media', 'encode', '--size', `${W}x${H}`, '--fps', String(film.fps), '--quality', a.quality || (a.draft ? 'draft' : '0.85')];
  if (!a['no-audio']) {
    const { makeSoundtrack, master } = await import('./audio.mjs');
    const wav = join(work, 'sound.wav');
    makeSoundtrack(film, wav);
    let music = null;
    if (film.music?.path) { // any format raea can read becomes a 48 kHz WAV first
      const src = resolve(dirname(film.path), film.music.path);
      if (!existsSync(src)) { console.error(`music not found: ${src}`); process.exit(1); }
      music = { path: join(work, 'music.wav'), gain: film.music.gain ?? 0.8, start: film.music.start || 0 };
      if (/\.wav$/i.test(src)) music.path = src; // already sound data: 16-bit, 48 kHz
      else {
        const r = spawnSync(raea, ['media', 'audio', src, '--rate', '48000', '-o', music.path], { stdio: ['ignore', 'ignore', 'inherit'] });
        if (r.status) { console.error('raea could not read the music file'); process.exit(1); }
      }
    }
    const m = master(wav, { from, to, music });
    console.log(`sound: ${m.lufs.toFixed(1)} LUFS, peak ${m.peak.toFixed(1)} dB`);
    args.push('--audio', wav);
  }
  args.push('-o', out);

  console.log(`${total} frames at ${W}x${H}, ${film.fps} fps, ${workers} worker(s), up to ${samples} motion-blur samples, encoded by raea`);
  for (const f of film.fonts) if (f.installed) console.log(film.installed === f.installed ? `type: the ${f.installed} on this Mac` : `type: bundled ${f.family} stand-in (same widths)`);
  const enc = spawn(raea, args, { stdio: ['pipe', 'pipe', 'inherit'] });
  let said = '';
  enc.stdout.on('data', (d) => { said += d; });
  const closed = once(enc, 'close');
  let gone = false;
  enc.stdin.on('error', () => { gone = true; }); // the exit code below says why
  closed.then(() => { gone = true; });

  const ready = new Set(), idle = [], kids = [];
  let next = F0, want = F0, failed = null, wake = () => {};
  const give = () => { while (idle.length && next < F1 && next < want + ahead) idle.shift().send({ f: next++ }); };
  for (let i = 0; i < workers; i++) {
    const kid = fork(fileURLToPath(import.meta.url), [], { env: { ...process.env, FLOWREEL_WORKER: JSON.stringify({ filmPath: film.path, scale, samples, work }) } });
    kids.push(kid);
    kid.on('message', (m) => {
      if (m.error) failed = new Error(`frame ${m.f} failed: ${m.error}`);
      else if (m.f !== undefined) ready.add(m.f);
      idle.push(kid); give(); wake();
    });
    kid.on('exit', (code, sig) => { if (want < F1 && !failed) { failed = new Error(`a worker stopped early (${sig || code}); try --workers ${Math.max(1, workers - 1)}`); wake(); } });
  }
  let shown = 0;
  while (want < F1 && !failed && !gone) {
    if (!ready.has(want)) { await Promise.race([new Promise((r) => { wake = r; }), closed]); continue; }
    const file = join(work, `${want}.rgba`), buf = readFileSync(file);
    rmSync(file); ready.delete(want);
    if (!enc.stdin.write(buf)) await Promise.race([once(enc.stdin, 'drain').catch(() => {}), closed]);
    want++; give();
    const n = want - F0, pct = Math.floor((n / total) * 20) * 5;
    if (pct > shown) { shown = pct; console.log(`${String(pct).padStart(3)}%  ${n}/${total} frames, ${secs().toFixed(0)} s, about ${((secs() / n) * (total - n)).toFixed(0)} s left`); }
  }
  kids.forEach((k) => k.kill());
  if (failed) { enc.kill(); console.error(failed.message); process.exit(1); }
  enc.stdin.end();
  const [code] = await closed;
  if (code || want < F1 || !existsSync(out)) { console.error(`raea stopped with exit ${code} after ${want - F0} of ${total} frames\n${said}`); process.exit(1); }
  console.log(`done in ${secs().toFixed(0)} s, ${(statSync(out).size / 1e6).toFixed(1)} MB -> ${out}`);
  process.exit(0);
}
