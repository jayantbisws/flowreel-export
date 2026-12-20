#!/usr/bin/env node
// Takes a video apart: cuts, pace, camera, colour, light, grain, sound and how sound sits on picture.
// Works for any size and frame rate. Writes numbers, contact sheets and a report with the questions the eye must answer.
//   node video-analysis/analyze.mjs <video> [<video> ...] --out <folder> [--sheets no]
// Needs ffmpeg. The method around it is in METHOD.md.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const OUT = opt('out'), SHEETS = opt('sheets', 'yes') !== 'no', TOOLS = join(dirname(fileURLToPath(import.meta.url)), '../tools');
if (!argv.length || !OUT) { console.error('usage: node analyze.mjs <video> [...] --out <folder> [--sheets no]'); process.exit(2); }
const sh = (c, a) => spawnSync(c, a, { maxBuffer: 1 << 30 }), med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; }, pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1), r1 = (v, n = 2) => +v.toFixed(n), hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

function probe(f) {
  const j = JSON.parse(sh('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).stdout || '{}'), v = j.streams?.find((s) => s.codec_type === 'video'); if (!v) throw new Error(`no picture in ${f}`);
  const [a, b] = v.avg_frame_rate.split('/').map(Number);
  return { width: v.width, height: v.height, fps: a / b, seconds: Number(v.duration || j.format.duration), codec: v.codec_name, audio: j.streams.some((s) => s.codec_type === 'audio'), mbit: r1(Number(j.format.bit_rate) / 1e6) };
}

// One small colour frame at a time. Energy is the mean change per pixel (0 to 255), the same scale as flowreel's pacing check.
function frames(f, p) {
  const k = 96 / Math.max(p.width, p.height), W = Math.max(16, Math.round(p.width * k)), H = Math.max(16, Math.round(p.height * k)), size = W * H * 3, R = 5, F = [], keep = [];
  return new Promise((done, fail) => {
    const ff = spawn('ffmpeg', ['-v', 'error', '-i', f, '-an', '-vf', `scale=${W}:${H}:flags=area,format=rgb24`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
    let buf = Buffer.alloc(0), pg = null, ph = null; const every = Math.max(1, Math.round(p.fps / 4));
    const one = (c) => {
      const n = W * H, g = new Float32Array(n), h = new Float32Array(64); let l = 0, l2 = 0, sat = 0, warm = 0, ctr = 0, cn = 0, cor = 0, on = 0;
      for (let i = 0; i < n; i++) {
        const r = c[i * 3], gg = c[i * 3 + 1], b = c[i * 3 + 2], y = 0.2126 * r + 0.7152 * gg + 0.0722 * b, mx = Math.max(r, gg, b), x = i % W / W - 0.5, yy = Math.floor(i / W) / H - 0.5;
        g[i] = y; l += y; l2 += y * y; sat += mx ? (mx - Math.min(r, gg, b)) / mx : 0; warm += r - b; h[(r >> 6) * 16 + (gg >> 6) * 4 + (b >> 6)] += 1 / n;
        if (Math.abs(x) < 0.2 && Math.abs(yy) < 0.2) { ctr += y; cn++; } else if (Math.abs(x) > 0.38 && Math.abs(yy) > 0.38) { cor += y; on++; }
      }
      let e = 0, hd = 0, dx = 0, dy = 0, rest = 0;
      if (pg) {
        for (let i = 0; i < n; i++) e += Math.abs(g[i] - pg[i]); e /= n; for (let i = 0; i < 64; i++) hd += Math.abs(h[i] - ph[i]) / 2;
        const sad = (sx, sy) => { let s = 0, m = 0; for (let y = R; y < H - R; y++) for (let x = R; x < W - R; x++) { s += Math.abs(pg[y * W + x] - g[(y + sy) * W + x + sx]); m++; } return s / m; };
        let best = sad(0, 0); rest = best; if (e > 0.3) { for (let sy = -R; sy <= R; sy++) for (let sx = -R; sx <= R; sx++) { const v = sx || sy ? sad(sx, sy) : best; if (v < best * 0.85) { best = v; dx = sx; dy = sy; } } rest = best; }
      }
      F.push({ l: l / n, c: Math.sqrt(Math.max(0, l2 / n - (l / n) ** 2)), s: sat / n, w: warm / n, v: cor / (on || 1) - ctr / (cn || 1), e, hd, dx: dx / k, dy: dy / k, rest }); if ((F.length - 1) % every === 0) keep.push({ i: F.length - 1, c: Uint8Array.from(c) }); pg = g; ph = h;
    };
    ff.stdout.on('data', (d) => { buf = buf.length ? Buffer.concat([buf, d]) : d; while (buf.length >= size) { one(buf.subarray(0, size)); buf = buf.subarray(size); } });
    ff.on('close', (code) => (code ? fail(new Error('ffmpeg failed')) : done({ F, keep })));
  });
}

// A hard cut is one frame that changes far more than its neighbours and also changes the mix of colours. A jump changes the
// picture but keeps the colours: a pop, a state change, or a cut hidden behind a matching object. Look at those by eye.
function cutsOf(F, fps) {
  const cuts = [], jumps = [];
  for (let i = 2; i < F.length; i++) {
    const near = [F[i - 2], F[i - 1], F[i + 1], F[i + 2]].filter(Boolean).map((f) => f.e), around = Math.max(...near, 0.15), side = Math.max(F[i - 1].e, F[i + 1]?.e || 0, 0.15);
    if (F[i].e > 6 && F[i].e > 2.5 * around && F[i].hd > 0.18) cuts.push(i); else if (F[i].e > 0.7 && (F[i].e > 2.5 * around || F[i].e > 3 * side)) jumps.push(i);
  }
  // Real movement slows down. If it stops or starts at full speed within one frame, a cut may hide in the movement.
  const stops = []; for (let i = 3; i < F.length - 3; i++) { const b = med([F[i - 2].e, F[i - 1].e, F[i].e]), a = med([F[i + 1].e, F[i + 2].e, F[i + 3].e]); if (!cuts.some((c) => Math.abs(c - i) < 3) && ((F[i].e > 2 && F[i + 1].e < F[i].e / 6 && b > 2 && a < b / 5) || (F[i + 1].e > 2 && F[i].e < F[i + 1].e / 6 && a > 2 && b < a / 5))) stops.push(i); }
  return { stops, cuts: cuts.filter((c, i) => !i || c - cuts[i - 1] > fps * 0.12), jumps };
}

function palette(px, K = 8) { // k-means, seeded by spread so small accents are not lost
  if (!px.length) return []; const cs = [px[0]]; const d = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  while (cs.length < K) { let far = null, fd = 400; for (let i = 0; i < px.length; i += 3) { const m = Math.min(...cs.map((c) => d(c, px[i]))); if (m > fd) { fd = m; far = px[i]; } } if (!far) break; cs.push(far); }
  let N = []; for (let t = 0; t < 10; t++) { const sum = cs.map(() => [0, 0, 0]); N = cs.map(() => 0); for (const p of px) { let b = 0, bd = 1e9; cs.forEach((c, i) => { const v = d(c, p); if (v < bd) { bd = v; b = i; } }); N[b]++; for (let j = 0; j < 3; j++) sum[b][j] += p[j]; } cs.forEach((c, i) => { if (N[i]) cs[i] = sum[i].map((v) => v / N[i]); }); }
  return cs.map((c, i) => ({ hex: hex(c), share: r1(N[i] / px.length * 100, 1) })).filter((c) => c.share > 0.1).sort((a, b) => b.share - a.share);
}
const pixels = (keep, from, to) => { const o = [], k = keep.filter((x) => x.i >= from && x.i < to), step = Math.max(1, Math.floor(k.reduce((s, x) => s + x.c.length / 3, 0) / 24000)); let n = 0; for (const x of k) for (let i = 0; i < x.c.length; i += 3) if (n++ % step === 0) o.push([x.c[i], x.c[i + 1], x.c[i + 2]]); return o; };

// Grain is what still changes at full size when nothing moves. Measured in the calmest pair of frames, in a patch of mid brightness.
function grain(f, p, F) {
  const calm = F.map((x, i) => [x.e, i]).filter(([v, i]) => i > p.fps * 0.3 && i < F.length - 2 && v > 0.005 && F[i].l > 12 && F[i].l < 243).sort((x, y) => x[0] - y[0]), spots = []; for (const [v, i] of calm) if (spots.length < 5 && spots.every(([, q]) => Math.abs(q - i) > p.fps * 0.5)) spots.push([v, i]);
  const n = p.width * p.height, o = []; for (const [, i] of spots) { const d = sh('ffmpeg', ['-v', 'error', '-ss', String((i - 1.5) / p.fps), '-i', f, '-frames:v', '2', '-vf', 'format=gray', '-f', 'rawvideo', '-']).stdout; if (d.length < 2 * n) continue; let q = 0; for (let k = 0; k < n; k += 7) q += (d[n + k] - d[k]) ** 2; o.push(Math.sqrt(q / (n / 7) / 2)); }
  return o.length ? { sigma: r1(med(o)), places: o.length, calm: spots[0][0] < 0.6 } : null;
}

function sound(f, F, p) {
  const e = String(sh('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr), tail = e.slice(e.lastIndexOf('Summary')), g = (re) => Number(re.exec(tail)?.[1]);
  const o = { lufs: g(/I:\s+(-?[\d.]+) LUFS/), range: g(/LRA:\s+(-?[\d.]+) LU/), peak: g(/Peak:\s+(-?[\d.]+) dBFS/) };
  const SR = 24000, raw = sh('ffmpeg', ['-v', 'error', '-i', f, '-map', '0:a:0', '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-']).stdout, x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2), hop = SR / 100, n = Math.floor(x.length / 2 / hop), M = new Float32Array(n), S = new Float32Array(n), HI = new Float32Array(n), LO = new Float32Array(n); let lp = 0, l2 = 0;
  for (let i = 0; i < n; i++) { let m = 0, s = 0, h = 0, b = 0; for (let j = 0; j < hop; j++) { const q = (i * hop + j) * 2, c = (x[q] + x[q + 1]) / 2, d = (x[q] - x[q + 1]) / 2; lp += 0.03 * (c - lp); l2 += 0.6 * (c - l2); m += c * c; s += d * d; h += (c - l2) ** 2; b += lp * lp; } M[i] = 10 * Math.log10(m / hop + 1e-10); S[i] = 10 * Math.log10(s / hop + 1e-10); HI[i] = 10 * Math.log10(h / hop + 1e-10); LO[i] = 10 * Math.log10(b / hop + 1e-10); }
  o.width = r1(mean([...S]) - mean([...M]), 1); o.quiet = []; for (let i = 0, a = -1; i <= n; i++) { const q = i < n && M[i] < -50; if (q && a < 0) a = i; if (!q && a >= 0) { if (i - a > 30) o.quiet.push([r1(a / 100), r1(i / 100)]); a = -1; } }
  o.hits = []; for (let i = 4; i < n - 2; i++) { const up = Math.max(HI[i] - HI[i - 3], LO[i] - LO[i - 3]); if (up > 9 && Math.max(HI[i] + 12, LO[i], M[i]) > -34 && (!o.hits.length || i / 100 - o.hits.at(-1).t > 0.09)) o.hits.push({ t: r1(i / 100), up: r1(up, 1), kind: LO[i] - LO[i - 3] > HI[i] - HI[i - 3] ? 'low' : 'high', db: r1(M[i], 1) }); }
  const t = String(sh('node', [join(TOOLS, 'track-scan.mjs'), f]).stdout).trim().split('\n').slice(0, 4).join(' / '); o.tempo = t;
  const sec = []; for (let i = 0; i < n; i += 100) sec.push(Math.round(Math.max(...M.slice(i, i + 100)))); o.curve = sec;
  const pk = F.map((x2, i) => [x2.e, i]).filter(([v, i]) => v > 4 && v >= (F[i - 1]?.e || 0) && v >= (F[i + 1]?.e || 0)).map(([, i]) => i / p.fps), near = pk.map((q) => { const h = o.hits.map((z) => z.t - q).filter((z) => Math.abs(z) < 0.25).sort((a, b) => Math.abs(a) - Math.abs(b))[0]; return h; }).filter((z) => z !== undefined);
  const T = F.length / p.fps; let luck = 0; for (let q = 0; q < 400; q++) if (o.hits.some((z) => Math.abs(z.t - (q + 0.5) / 400 * T) < 0.1)) luck++; // how often a random moment would match too
  const tight = near.filter((z) => Math.abs(z) < 0.1).length; o.sync = { peaks: pk.length, tight, luck: Math.round(luck / 4), withHit: near.length, offsetMs: near.length ? Math.round(med(near) * 1000) : null }; return o;
}

function sheets(f, p, dir, shots, F) {
  const cell = p.width >= p.height ? 'scale=320:-2' : 'scale=-2:320', run = (a) => { const r = sh('ffmpeg', ['-v', 'error', '-y', ...a]); if (r.status) console.error(String(r.stderr).trim().split('\n')[0]); };
  const stamp = "drawtext=text='%{pts\\:flt}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6", cols = p.width >= p.height ? 5 : 10, want = p.seconds < 12 ? 20 : 40;
  run(['-i', f, '-vf', `fps=${want / p.seconds},${cell},${stamp},tile=${cols}x${Math.ceil(want / cols)}:padding=4:color=gray`, '-frames:v', '1', '-q:v', '4', join(dir, 'overview.jpg')]);
  const by = F.map((x, i) => [x.e, i]).sort((a, b) => b[0] - a[0]), at = []; for (const [v, i] of by) { if (v < 1 || at.length >= 5) break; const t = i / p.fps; if (at.every((q) => Math.abs(q - t) > 0.8) && !shots.some((s) => Math.abs(s.from - t) < 2 / p.fps)) at.push(t); } // the fastest moves that are not cuts
  at.sort((a, b) => a - b).forEach((t, i) => { const a = Math.max(0, t - 0.4); run(['-ss', String(a), '-t', '0.82', '-i', f, '-vf', `fps=${Math.min(p.fps, 24)},${cell},tile=${cols}x${Math.ceil(20 / cols)}:padding=4:color=gray`, '-frames:v', '1', '-q:v', '4', join(dir, `move-${i + 1}-at-${t.toFixed(2)}s.jpg`)]); });
  return at.map((t) => r1(t));
}

const ASK = [
  ['Story', 'What happens in one sentence? Who is it for, what is the turn, what does the last frame ask for?'], ['Idea per shot', 'For each shot: what it shows, why it is there, what links it to the next one.'],
  ['Change between scenes', 'Cut, match, morph, wipe, object crossing, camera move, light change? Which object survives? Check every jump listed above by eye.'], ['Camera and framing', 'Locked, handheld, push, pan, zoom? Lens feel, depth of field, where the subject sits, empty space.'],
  ['Object behaviour', 'How does it arrive, rest, react, leave? Overshoot, squash, delay between parts, what stays alive while still.'], ['Type', 'Typeface, weight, size against the frame, case, spacing, how words enter and leave, how long each line stays.'],
  ['Light', 'Where from, hard or soft, what glows, what it lights, reflections, shadows, how it changes.'], ['Texture', 'Paper, glass, metal, skin, grain, noise, blur, edges, colour fringe, compression.'], ['Colour', 'World colour, accent colour and what it marks, when it changes.'],
  ['Interface', 'Real screen or redrawn? Cursor, highlights, drawings on top, what is hidden.'], ['Sound', 'Music role, effects for which events, silence, what starts and what stops, how it ends. Say if you only measured it and did not listen.'], ['Flaws', 'What breaks the spell: jumps, unreadable words, dead seconds, mismatched light.'], ['To take', 'Three rules worth reusing, in general words, with the number that proves each.'],
];

for (const f of argv) {
  const name = basename(f).replace(/\.\w+$/, ''), dir = join(OUT, name); mkdirSync(dir, { recursive: true }); const p = probe(f), { F, keep } = await frames(f, p), n = F.length, sec = n / p.fps, { cuts, jumps, stops } = cutsOf(F, p.fps), edge = [0, ...cuts, n];
  const shots = edge.slice(0, -1).map((a, i) => { const b = edge[i + 1], x = F.slice(a + 1, b), mv = x.filter((q) => q.dx || q.dy); return { from: r1(a / p.fps), to: r1(b / p.fps), energy: r1(med(x.map((q) => q.e))), light: Math.round(mean(x.map((q) => q.l))), camera: mv.length > x.length * 0.25 ? [Math.round(mean(x.map((q) => q.dx)) * p.fps), Math.round(mean(x.map((q) => q.dy)) * p.fps)] : null, colours: palette(pixels(keep, a, Math.max(b, a + 1)), 4).slice(0, 4).map((c) => c.hex) }; });
  const inner = F.filter((_, i) => i && !cuts.includes(i)).map((x) => x.e), half = Math.max(1, Math.round(p.fps / 2)), hs = []; for (let i = 1; i < n; i += half) hs.push(mean(F.slice(i, i + half).map((x) => x.e)));
  const runs = (t) => { let b = 0, r = 0; for (const v of hs) { r = t(v) ? r + 1 : 0; b = Math.max(b, r); } return b / 2; }, len = shots.map((s) => s.to - s.from);
  const J = { file: basename(f), ...p, frames: n, seconds: r1(sec), shots, jumps: jumps.map((i) => r1(i / p.fps)), stops: stops.map((i) => r1(i / p.fps)), pace: { median: r1(med(inner)), busiest: r1(pct(inner, 0.9)), loud: r1(inner.filter((v) => v > 8).length / (inner.length || 1) * 100, 1), longestCalm: runs((v) => v < 0.5), frozen: runs((v) => v < 0.15), shotMedian: r1(med(len)), shotShortest: r1(Math.min(...len)), shotLongest: r1(Math.max(...len)) }, light: { mean: Math.round(mean(F.map((x) => x.l))), darkest: Math.round(Math.min(...F.map((x) => x.l))), brightest: Math.round(Math.max(...F.map((x) => x.l))), contrast: Math.round(mean(F.map((x) => x.c))), saturation: r1(mean(F.map((x) => x.s))), warmth: Math.round(mean(F.map((x) => x.w))), cornersVsCentre: Math.round(mean(F.map((x) => x.v))) }, palette: palette(pixels(keep, 0, n)), grain: grain(f, p, F), sound: p.audio ? sound(f, F, p) : null };
  J.fastest = SHEETS ? sheets(f, p, dir, shots, F) : []; J.energy = F.map((x) => r1(x.e)); writeFileSync(join(dir, 'report.json'), JSON.stringify(J));
  const s = J.sound, t = [`# ${basename(f)}`, '', `${p.width} x ${p.height}, ${r1(p.fps)} fps, ${J.seconds} s, ${p.codec}, ${p.audio ? 'with sound' : 'no sound track'}`, '', '## Measured', '',
    `- **Cuts:** ${cuts.length} hard cuts${cuts.length ? `, a shot lasts ${J.pace.shotMedian} s in the middle (${J.pace.shotShortest} to ${J.pace.shotLongest})` : ''}. One-frame jumps to check by eye: ${J.jumps.length ? J.jumps.slice(0, 30).join(', ') + (J.jumps.length > 30 ? ` and ${J.jumps.length - 30} more` : '') : 'none'}. Movement that stops or starts dead, where a cut can hide: ${J.stops.slice(0, 20).join(', ') || 'none'}.`,
    `- **Pace:** median energy ${J.pace.median}, busiest tenth ${J.pace.busiest}, loud ${J.pace.loud}% of the time, longest calm ${J.pace.longestCalm} s, frozen ${J.pace.frozen} s. Cuts are left out.`, `- **Fastest moves:** ${J.fastest.length ? J.fastest.join(', ') + ' s' : 'none above the limit'}.`,
    `- **Light:** mean ${J.light.mean} of 255 (${J.light.darkest} to ${J.light.brightest}), contrast ${J.light.contrast}, saturation ${J.light.saturation}, ${J.light.warmth > 4 ? 'warm' : J.light.warmth < -4 ? 'cool' : 'neutral'} (${J.light.warmth}), corners ${Math.abs(J.light.cornersVsCentre)} ${J.light.cornersVsCentre < 0 ? 'darker' : 'brighter'} than the centre.`, `- **Colours:** ${J.palette.map((c) => `${c.hex} ${c.share}%`).join(', ')}.`, `- **Grain:** ${J.grain ? `${J.grain.sigma} levels, middle of ${J.grain.places} calm moments${J.grain.calm ? '' : ' (the picture never rests, so this includes movement)'}` : 'not measurable'}.`,
    s ? `- **Sound:** ${s.lufs} LUFS, range ${s.range} LU, peak ${s.peak} dB, sides ${s.width} dB against the centre, ${s.hits.length} sharp starts (${s.hits.filter((h) => h.kind === 'low').length} low), quiet at ${s.quiet.length ? s.quiet.map((q) => q.join('-')).join(', ') + ' s' : 'no point'}. Tempo scan: ${s.tempo || 'nothing found'}. ${s.sync.peaks < 5 ? 'Too few fast moments to judge whether sound follows picture.' : `${Math.round(s.sync.tight / s.sync.peaks * 100)}% of the ${s.sync.peaks} fast picture moments have a sharp sound within 0.1 s; a random moment would in ${s.sync.luck}% of cases${s.sync.tight / s.sync.peaks * 100 > s.sync.luck + 20 ? ', so effects follow the picture' : ', so this proves nothing'}.`} With speech in the mix, starts and tempo also count syllables.` : '- **Sound:** none.',
    '', '## Shots', '', '| From | To | Energy | Light | Camera px/s | Colours |', '|---|---|---|---|---|---|', ...shots.map((x) => `| ${x.from} | ${x.to} | ${x.energy} | ${x.light} | ${x.camera ? x.camera.join(', ') : 'still or complex'} | ${x.colours.join(' ')} |`), '', '## For the eye', '', 'Open overview.jpg, then the move sheets, then full-size stills of anything unclear.', '', ...ASK.map(([a, b]) => `- **${a}.** ${b}`), ''];
  writeFileSync(join(dir, 'report.md'), t.join('\n')); console.log(t.slice(0, 2).join(' ').trim(), '|', t[2], '\n' + t.slice(6, 13).join('\n'), '\n');
}
