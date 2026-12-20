#!/usr/bin/env node
// Builds the film's sound from the downloaded track, as edit.json says. Needs ffmpeg and ffprobe on the PATH.
//   node films/muse/audio/build-audio.mjs                  writes music.wav, then soundtrack.wav
//   node films/muse/audio/build-audio.mjs --print-filter   only prints the ffmpeg filter for the music cut
// Options: --mp3 <file>    the original track (default: "source" in edit.json)
//          --voice <file>  the voice-over, lined up with the film from 0 s (default: voice.wav next to this script)
//          --out <folder>  where music.wav and soundtrack.wav go (default: next to this script)
// soundtrack.wav = the music ducked under the voice, plus the voice. With no voice yet, it is a copy of music.wav.
import { readFileSync, existsSync, copyFileSync, renameSync, rmSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const opt = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === '--print-filter') opt.printFilter = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = process.argv[++i];
}
const edit = JSON.parse(readFileSync(join(here, 'edit.json'), 'utf8'));
const SR = edit.sampleRate, N = Math.round(edit.duration * SR);

// ---- the music cut, as one filter ----
function musicFilter(e) {
  const cuts = e.pieces.filter((p) => !('silence' in p)), letters = 'abcdefghijklmnopqrstuvwxyz';
  const parts = [`[0:a]aresample=${SR},asplit=${cuts.length}${cuts.map((_, i) => `[${letters[i]}]`).join('')}`], labels = [];
  let k = 0, s = 0;
  for (const p of e.pieces) {
    if ('silence' in p) {
      const name = s++ ? `sil${s}` : 'sil';
      parts.push(`aevalsrc=0:c=stereo:s=${SR}:d=${p.silence}[${name}]`); labels.push(`[${name}]`);
      continue;
    }
    let f = `[${letters[k]}]atrim=start=${p.from.toFixed(3)}:end=${p.to.toFixed(3)},asetpts=PTS-STARTPTS`;
    if (p.fadeIn) f += `,afade=t=in:d=${p.fadeIn}`;
    if (p.fadeOut) f += `,afade=t=out:st=${p.fadeOut.at}:d=${p.fadeOut.length}`;
    parts.push(`${f}[s${++k}]`); labels.push(`[s${k}]`);
  }
  return `${parts.join(';')};${labels.join('')}concat=n=${e.pieces.length}:v=0:a=1[out]`;
}
const filter = musicFilter(edit);
if (opt.printFilter) { console.log(filter); process.exit(0); }

// the pieces must add up to the film, to the sample
const total = edit.pieces.reduce((n, p) => n + ('silence' in p ? Math.round(p.silence * SR) : Math.round(p.to * SR) - Math.round(p.from * SR)), 0);
if (total !== N) stop(`the pieces in edit.json add up to ${(total / SR).toFixed(3)} s, not ${edit.duration} s`);

const mp3 = resolve(here, opt.mp3 || edit.source), outDir = resolve(opt.out || here), voice = resolve(opt.voice || join(here, 'voice.wav'));
if (!existsSync(mp3)) stop(`the music track is missing: ${mp3}\nRun "node render/fetch-assets.mjs" first: it downloads it.`);
mkdirSync(outDir, { recursive: true });
const music = join(outDir, 'music.wav'), soundtrack = join(outDir, 'soundtrack.wav');

console.log('Cutting the music bed...');
ff(['-i', mp3, '-filter_complex', filter, '-map', '[out]', '-c:a', 'pcm_s16le', '-fflags', '+bitexact', join(outDir, 'music.new.wav')]);
renameSync(join(outDir, 'music.new.wav'), music);
check(music);
console.log(`  music.wav: ${edit.duration.toFixed(3)} s, ${SR} Hz, 16-bit stereo, loudest peak ${peak(music).toFixed(1)} dB`);

if (!existsSync(voice)) {
  copyFileSync(music, soundtrack);
  console.log('  no voice.wav yet, so soundtrack.wav = music.wav');
} else {
  // Ducking: a copy of the voice, boosted 40 dB and clipped flat, drives a compressor on the music. While she speaks
  // that key sits at full scale (0 dB) whatever her level, so the music goes down by about underVoiceDb (measured:
  // median 8.9 dB for 9); between phrases it comes back over the release time. Room noise under -40 dB does not duck.
  const d = edit.duck, ratio = 20;
  const thresholdDb = -d.underVoiceDb / (1 - 1 / ratio), threshold = (10 ** (thresholdDb / 20)).toFixed(4);
  const mix = `[1:a]aresample=${SR},aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=end_sample=${N},asplit=2[v][k];` +
    `[k]volume=40dB,asoftclip=type=hard[key];` +
    `[0:a]aformat=sample_fmts=fltp:channel_layouts=stereo[m];` +
    `[m][key]sidechaincompress=threshold=${threshold}:ratio=${ratio}:attack=${d.attackMs}:release=${d.releaseMs}:knee=2:detection=peak:link=maximum[duck];` +
    `[duck][v]amix=inputs=2:normalize=0:duration=first[out]`;
  console.log('Ducking the music under the voice...');
  const tmp = join(outDir, 'soundtrack.mix.wav');
  ff(['-i', music, '-i', voice, '-filter_complex', mix, '-map', '[out]', '-c:a', 'pcm_f32le', tmp]);
  const top = peak(tmp), gain = Math.min(0, d.peakDb - 0.3 - top); // keep the loudest peak under peakDb
  ff(['-i', tmp, '-af', `volume=${gain.toFixed(3)}dB`, '-c:a', 'pcm_s16le', '-fflags', '+bitexact', join(outDir, 'soundtrack.new.wav')]);
  rmSync(tmp, { force: true });
  renameSync(join(outDir, 'soundtrack.new.wav'), soundtrack);
  check(soundtrack);
  const p = peak(soundtrack);
  if (p >= d.peakDb) stop(`soundtrack.wav peaks at ${p.toFixed(2)} dB, above ${d.peakDb} dB`);
  console.log(`  soundtrack.wav: music about ${d.underVoiceDb} dB down under the voice, loudest peak ${p.toFixed(1)} dB`);
}
console.log(`Sound ready: ${soundtrack}`);

// ---- helpers ----
function stop(msg) { console.error(`\nbuild-audio: ${msg}`); process.exit(1); }
function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.error) stop(r.error.code === 'ENOENT' ? `${cmd} was not found. Install ffmpeg (it comes with ${cmd}) and put it on the PATH.` : String(r.error));
  return r;
}
function ff(args) {
  const r = run('ffmpeg', ['-v', 'error', '-y', '-nostdin', ...args]);
  if (r.status !== 0) stop(`ffmpeg failed:\n${r.stderr}`);
}
function check(file) { // exactly the film's length, 48 kHz, 16-bit stereo
  const r = run('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,channels,duration_ts', '-of', 'json', file]);
  const s = JSON.parse(r.stdout || '{}').streams?.[0] || {};
  if (s.codec_name !== 'pcm_s16le' || Number(s.sample_rate) !== SR || s.channels !== 2 || Number(s.duration_ts) !== N) {
    stop(`${file} came out wrong: ${JSON.stringify(s)}; expected pcm_s16le, ${SR} Hz, 2 channels, ${N} samples (${edit.duration} s)`);
  }
}
function peak(file) { // loudest sample, in dB
  const r = run('ffmpeg', ['-v', 'info', '-nostdin', '-i', file, '-af', 'astats', '-f', 'null', '-']);
  const all = [...r.stderr.matchAll(/Peak level dB:\s*(-?[\d.]+|-inf)/g)];
  if (!all.length) stop(`could not measure the peak of ${file}`);
  const v = all[all.length - 1][1]; // the last one is the overall figure
  return v === '-inf' ? -Infinity : Number(v);
}
