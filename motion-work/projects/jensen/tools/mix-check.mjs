// How loud is each part before the final mix? node mix-check.mjs <film.js>
import { loadFilm } from '../engine/host.mjs'; import { makeSoundtrack } from '../engine/audio.mjs'; import { spawnSync } from 'node:child_process'; import { resolve, dirname } from 'node:path';
const film = await loadFilm(process.argv[2], 0.1), lufs = (p) => /I:\s+(-?[\d.]+) LUFS[\s\S]*?Peak:\s+(-?[\d.]+)/.exec(spawnSync('ffmpeg', ['-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:')[1]).slice(1).join(' LUFS, peak ') + ' dB';
console.log('voice', lufs(resolve(dirname(process.argv[2]), film.music.path)));
for (const [n, f] of [['bed', { ...film, cues: [] }], ['effects', { ...film, sound: { ...film.sound, bed: false } }]]) { makeSoundtrack(f, '/tmp/claude-1000/s/761618492738/scratchpad/m.wav'); console.log(n, lufs('/tmp/claude-1000/s/761618492738/scratchpad/m.wav')); }
