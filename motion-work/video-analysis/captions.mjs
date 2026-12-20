#!/usr/bin/env node
// Burned-in captions, made readable: crops the caption band, keeps the last frame of each caption build (before it resets), and tiles the crops
// with their times, so the spoken words can be read by eye when there is no caption track and no speech-to-text.
//   node video-analysis/captions.mjs <video> --out <folder> [--band 0.45,0.58] [--width 0.7] [--cols 3]
// band: top and bottom of the caption band as a share of the height. width: share of the width, centred.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const OUT = opt('out'), [B0, B1] = opt('band', '0.45,0.58').split(',').map(Number), BW = Number(opt('width', '0.7')), COLS = Number(opt('cols', 3)), FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
if (!argv.length || !OUT) { console.error('usage: node captions.mjs <video> --out <folder> [--band 0.45,0.58] [--width 0.7]'); process.exit(2); }

for (const f of argv) {
  const j = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', f]).stdout), v = j.streams.find((s) => s.codec_type === 'video'), [a, b] = v.avg_frame_rate.split('/').map(Number), fps = a / b;
  const cw = Math.round(v.width * BW / 2) * 2, ch = Math.round(v.height * (B1 - B0) / 2) * 2, cx = Math.round((v.width - cw) / 2), cy = Math.round(v.height * B0), W = Math.round(cw / 2), H = Math.round(ch / 2), size = W * H;
  const name = basename(f).replace(/\.[^.]+$/, ''), dir = join(OUT, name, 'captions'), tdir = join(dir, 'tiles'); rmSync(dir, { recursive: true, force: true }); mkdirSync(tdir, { recursive: true });
  // Text mask: bright, nearly grey pixels that stand out from the pixels 3 above and 3 below (the shadow or the picture).
  const kept = await new Promise((done) => {
    const ff = spawn('ffmpeg', ['-v', 'error', '-i', f, '-an', '-vf', `crop=${cw}:${ch}:${cx}:${cy},scale=${W}:${H}:flags=area,format=gray`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-']);
    let parts = [], have = 0, i = 0, last = null, lastOn = 0; const out = [];
    ff.stdout.on('data', (d) => {
      parts.push(d); have += d.length;
      while (have >= size) {
        const all = Buffer.concat(parts, have), g = all.subarray(0, size), m = new Uint8Array(size); let on = 0;
        for (let y = 3; y < H - 3; y++) for (let x = 0; x < W; x++) { const k = y * W + x, l = g[k]; if (l > 215 && (l - g[k - 3 * W] > 35 || l - g[k + 3 * W] > 35)) { m[k] = 1; on++; } }
        // Captions build word by word and then reset. Keep the last frame of each build: the frame before most of its text goes.
        if (last && lastOn > 12) { let same = 0; for (let k = 0; k < size; k++) if (m[k] && last[k]) same++; if (same / lastOn < 0.5 && (!out.length || i - 1 - out[out.length - 1] > fps * 0.15)) out.push(i - 1); }
        last = m; lastOn = on;
        parts = [all.subarray(size)]; have -= size; i++;
      }
    });
    ff.on('close', () => done(out));
  });
  const picks = kept, lines = [];
  for (let g = 0; g < picks.length; g += 20) {
    const grp = picks.slice(g, g + 20), from = Math.max(0, grp[0] / fps - 2), half = (0.45 / fps).toFixed(5), expr = grp.map((n) => `lt(abs(t-${(n / fps).toFixed(5)})\\,${half})`).join('+');
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(from), '-to', String(grp[grp.length - 1] / fps + 0.5), '-copyts', '-i', f, '-an', '-vf', `select='${expr}',crop=${cw}:${ch}:${cx}:${cy},scale=600:-2`, '-fps_mode', 'passthrough', '-start_number', String(g + 1), join(tdir, 'c%04d.png')]);
  }
  picks.forEach((n, k) => {
    const t = (n / fps).toFixed(2), txt = join(tdir, `l${k + 1}.txt`); writeFileSync(txt, `${t}s`); lines.push(t);
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', join(tdir, `c${String(k + 1).padStart(4, '0')}.png`), '-vf', `pad=iw+70:ih:70:0:color=0x303030,drawtext=fontfile=${FONT}:textfile=${txt}:x=4:y=(h-th)/2:fontsize=14:fontcolor=yellow`, join(tdir, `d${String(k + 1).padStart(4, '0')}.png`)]);
  });
  const per = COLS * 30;
  for (let s = 0; s * per < picks.length; s++) spawnSync('ffmpeg', ['-v', 'error', '-y', '-start_number', String(s * per + 1), '-i', join(tdir, 'd%04d.png'), '-frames:v', '1', '-vf', `tile=${COLS}x30:padding=3:color=gray`, '-q:v', '3', join(dir, `captions-${s + 1}.jpg`)]);
  rmSync(tdir, { recursive: true, force: true }); writeFileSync(join(dir, 'times.json'), JSON.stringify(lines));
  console.log(`${name}: ${picks.length} caption changes, ${Math.ceil(picks.length / per)} sheets`);
}
