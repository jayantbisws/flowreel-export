// How loud is every sound effect next to the music at its moment? (dB, 60 ms around the loudest point)
import { loadFilm } from '../../engine/host.mjs';
import { makeSoundtrack } from '../../engine/audio.mjs';
import { spawnSync } from 'node:child_process';
const film = await loadFilm('film.js', 0.1), out = process.argv[2]; makeSoundtrack(film, out);
const pcm = (f) => { const b = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], { maxBuffer: 1 << 29 }).stdout; return new Float32Array(b.buffer, b.byteOffset, b.length >> 2); };
const fx = pcm(out), mu = pcm('assets/music.wav'), rms = (a, t, w = 0.03) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round((t - w) * 48000)); i < (t + w) * 48000 && i < a.length; i++, n++) s += a[i] ** 2; return 10 * Math.log10(s / n + 1e-12); };
const G = 20 * Math.log10(film.music.gain); let line = '';
for (const c of [...film.cues].sort((a, b) => a.t - b.t)) { let best = -99, at = c.t; for (let d = -0.1; d <= 0.1; d += 0.01) { const v = rms(fx, c.t + d); if (v > best) { best = v; at = c.t + d; } } line += `${c.t.toFixed(2)} ${c.type} ${(best - rms(mu, at) - G).toFixed(0)}  `; }
console.log(line); console.log('music around the join:', [6.6, 6.8, 7, 7.2, 7.3, 7.4, 7.45, 7.5, 7.6, 7.8, 8, 8.2].map((t) => `${t}: ${rms(mu, t, 0.05).toFixed(0)}`).join('  '));
