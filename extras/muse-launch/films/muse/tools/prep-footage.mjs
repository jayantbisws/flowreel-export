#!/usr/bin/env node
// prep-footage.mjs: turns footage-plan.json into the pictures and proxies that film.footage points at.
//
//   node tools/prep-footage.mjs [plan.json] [track ...] [--no-sheets]
//
//   plan.json   default ../footage-plan.json next to this script; src_dir is read relative to the plan
//   track ...   only (re)make these tracks; footage.json always lists every track of the plan
//
// For each track, one clip at a time:
//   1. ffprobe gives the clip's real frame rate and decoded frame count.
//   2. Every 20 fps slot k of a span gets a source frame: src*fps + the integral of a linear speed
//      ramp (speed -> speed_end) over the slots so far, floored once at the end (never per step).
//      loop wraps inside the clip; without loop it holds the last frame and the report says so.
//   3. The clip is decoded once, keeping only the needed frames (exact frame numbers, no seeking),
//      into a temp folder: luma only, one gentle level map for the whole track (blacks ~10,
//      whites ~240, soft ends instead of clipping, no sharpening), Lanczos resize to the plan width.
//      Grey JPEGs (quality 90) are copied out as footage/<track>/NNNNN.jpg, index = film slot.
//   4. footage/<track>/proxy.mp4: the whole timeline (0..frames-1) at 20 fps, 480 px wide, holding
//      the nearest earlier picture outside spans, exactly like the engine does.
//   5. footage/footage.json (film.footage) and footage/_sheets/<track>.jpg (6 pictures across the span).
// Source clips are only ever read by ffmpeg/ffprobe. Temp files go to $PREP_FOOTAGE_TMP or the system
// temp folder and are removed afterwards.

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const JPG_QUALITY = 90, BLACK = 10, WHITE = 240, MAX_GAIN = 1.6, MIN_GAIN = 0.85;
const PROXY_W = 480, PROXY_CRF = 30, STATS_W = 256, SHEET_W = 480;

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const planPath = resolve(argv.find((a) => a.endsWith('.json')) ?? join(here, '../footage-plan.json'));
const only = argv.filter((a) => !a.endsWith('.json') && !a.startsWith('--'));
const makeSheets = !argv.includes('--no-sheets');

const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const base = dirname(planPath); // footage.json paths are relative to this folder (films/muse)
const srcDir = resolve(base, plan.src_dir ?? '.');
const FPS = plan.fps ?? 20, FRAMES = Math.round(plan.duration * FPS);
const outRoot = join(base, 'footage'), sheetDir = join(outRoot, '_sheets');
const pad = (n) => String(n).padStart(5, '0');
const slot = (t) => Math.ceil(t * FPS - 1e-9); // first 20 fps slot at or after film time t
const posix = (p) => p.split(sep).join('/');

function run(cmd, args, maxBuffer = 1 << 20) {
  const r = spawnSync(cmd, args, { maxBuffer, stdio: ['ignore', 'pipe', 'pipe'] });
  if (r.error) throw new Error(`${cmd}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} failed: ${String(r.stderr).trim().split('\n').slice(-5).join(' | ')}`);
  return r.stdout;
}

function probe(file) {
  const j = JSON.parse(run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-count_frames',
    '-show_entries', 'stream=width,height,r_frame_rate,nb_read_packets,nb_read_frames', '-of', 'json', file]));
  const s = j.streams?.[0]; if (!s) throw new Error(`no video stream in ${file}`);
  const [a, b] = s.r_frame_rate.split('/').map(Number), fps = a / (b || 1);
  const packets = Number(s.nb_read_packets), count = Number(s.nb_read_frames); // decoded frames: what ffmpeg's select counts
  if (!(fps > 0) || !(count > 0) || !(s.width > 0) || !(s.height > 0)) throw new Error(`cannot read ${file}`);
  return { width: s.width, height: s.height, fps, rate: s.r_frame_rate, count, packets };
}

// Which source frame each slot of a span shows.
function mapSpan(sp, src) {
  const k0 = slot(sp.from), k1 = slot(sp.to), n = k1 - k0;
  if (!(n > 0)) throw new Error(`span ${sp.from}..${sp.to} has no frames`);
  const s0 = sp.speed ?? 1, s1 = sp.speed_end ?? s0, start = (sp.src ?? 0) * src.fps, N = src.count;
  const at = (m) => start + s0 * m + (s1 - s0) * m * m / (2 * n); // integral of s0 + (s1 - s0) * u, u = m / n
  const slots = []; let clamped = 0;
  for (let k = k0; k < k1; k++) {
    let f = Math.floor(at(k - k0) + 1e-6);
    if (sp.loop) f = ((f % N) + N) % N;
    else if (f > N - 1) { f = N - 1; clamped++; }
    slots.push({ k, frame: Math.max(0, f) });
  }
  const used = (at(n) - start) / src.fps; // source seconds travelled during the span
  return { k0, k1, slots, clamped, used, srcFrom: start / src.fps, wraps: sp.loop ? Math.floor(at(n) / N) : 0 };
}

// ffmpeg select expression for a sorted list of frame numbers, with runs merged. The terms are added
// as a balanced tree: a flat a+b+c+... of more than ~100 terms is refused by ffmpeg's parser.
function selectExpr(frames) {
  const parts = []; let a = frames[0], b = a;
  for (const f of [...frames.slice(1), Infinity]) { if (f === b + 1) { b = f; continue; } parts.push(a === b ? `eq(n,${a})` : `between(n,${a},${b})`); a = b = f; }
  const sum = (l) => (l.length === 1 ? l[0] : `(${sum(l.slice(0, l.length >> 1))}+${sum(l.slice(l.length >> 1))})`);
  return `select='${sum(parts)}'`;
}

// One level map per track from the luma of the frames it uses: 0.5% -> BLACK, 99.5% -> WHITE, linear
// in between, gain kept gentle, and the ends bend softly towards 0 and 255 instead of clipping.
function levels(hist) {
  const total = hist.reduce((s, v) => s + v, 0), pct = (p) => { let acc = 0; for (let v = 0; v < 256; v++) if ((acc += hist[v]) >= p * total) return v; return 255; };
  const lo = pct(0.005), hi = pct(0.995), gain = Math.min(MAX_GAIN, Math.max(MIN_GAIN, (WHITE - BLACK) / Math.max(1, hi - lo)));
  const off = (BLACK + WHITE) / 2 - gain * (lo + hi) / 2, L = `(${off.toFixed(4)}+val*${gain.toFixed(6)})`, top = 255 - WHITE;
  const expr = `floor(0.5+if(lt(${L},${BLACK}),${BLACK}*exp((${L}-${BLACK})/${BLACK}),if(gt(${L},${WHITE}),255-${top}*exp((${WHITE}-${L})/${top}),${L})))`;
  return { lo, hi, gain, expr };
}

// The engine's rule: in a gap the last frame before it stays; before the first span, the first frame.
function pick(i, spans) {
  let s = null; for (const x of spans) if (x.from <= i) s = x;
  s ??= spans[0]; return Math.max(s.from, Math.min(s.to - 1, i));
}

// ---- read the plan ---------------------------------------------------------------------------
const tracks = {};
for (const [name, t] of Object.entries(plan.tracks)) {
  if (!/^[A-Za-z0-9_-]+$/.test(name)) throw new Error(`track name "${name}" must be letters, digits, _ or -`);
  const clip = resolve(srcDir, t.clip); if (!existsSync(clip)) throw new Error(`${name}: clip not found: ${clip}`);
  tracks[name] = { name, clip, plan: t };
}
for (const n of only) if (!tracks[n]) throw new Error(`no track called "${n}" in ${planPath}`);
const todo = only.length ? only : Object.keys(tracks);

function describe(tr) {
  if (tr.src) return tr;
  const src = probe(tr.clip), W = Math.min(tr.plan.width ?? src.width, src.width), H = Math.round(W * src.height / src.width);
  const spans = tr.plan.spans.map((sp) => mapSpan(sp, src)).sort((a, b) => a.k0 - b.k0);
  for (let i = 1; i < spans.length; i++) if (spans[i].k0 < spans[i - 1].k1) throw new Error(`${tr.name}: spans overlap`);
  if (spans.at(-1).k1 > FRAMES) throw new Error(`${tr.name}: a span runs past the film's ${plan.duration} s`);
  return Object.assign(tr, { src, W, H, spans, upscaleAsked: (tr.plan.width ?? 0) > src.width });
}

// ---- make one track ----------------------------------------------------------------------------
function makeTrack(tr, tmpRoot) {
  const t0 = Date.now(), work = mkdtempSync(join(tmpRoot, `${tr.name}-`));
  const slots = tr.spans.flatMap((s) => s.slots), uniq = [...new Set(slots.map((s) => s.frame))].sort((a, b) => a - b);
  const sel = selectExpr(uniq), common = ['-v', 'error', '-nostdin', '-i', tr.clip, '-an', '-sn', '-dn'];

  // a. level statistics of exactly the frames we keep (small, straight into memory)
  const sh = Math.max(2, Math.round(STATS_W * tr.src.height / tr.src.width));
  const raw = run('ffmpeg', [...common, '-vf', `${sel},extractplanes=y,scale=${STATS_W}:${sh}:flags=area`, '-fps_mode', 'passthrough', '-frames:v', String(uniq.length), '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], 1 << 30);
  if (raw.length !== uniq.length * STATS_W * sh) throw new Error(`${tr.name}: expected ${uniq.length} frames from the clip, got ${raw.length / (STATS_W * sh)}`);
  const hist = new Float64Array(256); for (const v of raw) hist[v]++;
  const lv = levels(hist);

  // b. decode once more, the same frames, into grey pictures at the planned size
  const png = join(work, 'png'), jpg = join(work, 'jpg'); mkdirSync(png); mkdirSync(jpg);
  const vf = [sel, 'extractplanes=y', ...(tr.W !== tr.src.width ? [`scale=${tr.W}:${tr.H}:flags=lanczos+accurate_rnd`] : []), `lut=c0='${lv.expr}'`].join(',');
  run('ffmpeg', [...common, '-vf', vf, '-fps_mode', 'passthrough', '-frames:v', String(uniq.length), '-start_number', '0', '-y', join(png, '%05d.png')]);
  const pngs = readdirSync(png).filter((f) => f.endsWith('.png')).sort();
  if (pngs.length !== uniq.length) throw new Error(`${tr.name}: decoded ${pngs.length} pictures, needed ${uniq.length}`);
  run('magick', ['mogrify', '-path', jpg, '-format', 'jpg', '-colorspace', 'Gray', '-type', 'Grayscale', '-strip', '-quality', String(JPG_QUALITY), ...pngs.map((f) => join(png, f))]);
  rmSync(png, { recursive: true, force: true });

  // c. replace the track folder: one picture per slot, named by film slot
  const dir = join(outRoot, tr.name), index = new Map(uniq.map((f, i) => [f, i]));
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  for (const { k, frame } of slots) copyFileSync(join(jpg, `${pad(index.get(frame))}.jpg`), join(dir, `${pad(k)}.jpg`));

  // d. proxy of the whole timeline
  const seq = join(work, 'seq'), spans = tr.spans.map((s) => ({ from: s.k0, to: s.k1 })); mkdirSync(seq);
  for (let i = 0; i < FRAMES; i++) symlinkSync(join(dir, `${pad(pick(i, spans))}.jpg`), join(seq, `${pad(i)}.jpg`));
  // a key frame at each span start and every second inside spans (quick seeks), only every 10 s in still holds (small file)
  const ph = 2 * Math.round(PROXY_W * tr.src.height / tr.src.width / 2), inSpan = spans.map((s) => `between(n,${s.from},${s.to - 1})`).join('+');
  const keys = `expr:gte(${spans.map((s) => `eq(n,${s.from})`).join('+')}+(${inSpan})*gte(t-prev_forced_t,1),1)`;
  run('ffmpeg', ['-v', 'error', '-nostdin', '-framerate', String(FPS), '-start_number', '0', '-i', join(seq, '%05d.jpg'),
    '-vf', `scale=${PROXY_W}:${ph}:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p,setparams=range=tv`, '-c:v', 'libx264', '-preset', 'medium',
    '-crf', String(PROXY_CRF), '-g', String(FPS * 10), '-force_key_frames', keys, '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-r', String(FPS), '-an',
    '-movflags', '+faststart', '-y', join(dir, 'proxy.mp4')]);

  // e. contact sheet: 6 pictures evenly across the span(s)
  if (makeSheets) {
    mkdirSync(sheetDir, { recursive: true });
    const ks = [0, 1, 2, 3, 4, 5].map((i) => slots[Math.round(i * (slots.length - 1) / 5)].k);
    run('magick', [...ks.map((k) => join(dir, `${pad(k)}.jpg`)), '-resize', `${SHEET_W}x`, '-bordercolor', '#808080', '-border', '3', '+append', '-quality', '85', join(sheetDir, `${tr.name}.jpg`)]);
  }
  rmSync(work, { recursive: true, force: true });

  // f. report
  const files = readdirSync(dir), size = (f) => statSync(join(dir, f)).size;
  const picMB = files.filter((f) => f.endsWith('.jpg')).reduce((s, f) => s + size(f), 0) / 1e6, proxyMB = size('proxy.mp4') / 1e6;
  const clamped = tr.spans.reduce((s, x) => s + x.clamped, 0), wraps = tr.spans.reduce((s, x) => s + x.wraps, 0);
  const used = tr.spans.map((s) => `${s.srcFrom.toFixed(2)}s +${s.used.toFixed(2)}s`).join(', ');
  console.log(`${tr.name.padEnd(9)} ${String(slots.length).padStart(4)} pictures ${tr.W}x${tr.H}  ${picMB.toFixed(1).padStart(5)} MB + proxy ${proxyMB.toFixed(2)} MB` +
    `  source ${used} of ${(tr.src.count / tr.src.fps).toFixed(2)}s (${uniq.length} distinct frames)` +
    `${wraps ? `  looped ${wraps}x` : ''}  levels ${lv.lo}..${lv.hi} x${lv.gain.toFixed(2)}` +
    `${clamped ? `  RAN OFF CLIP END: ${clamped} slots hold the last frame` : '  stays in clip'}` +
    `${tr.upscaleAsked ? `  (plan asked ${tr.plan.width} px, kept source ${tr.W} px)` : ''}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  return picMB + proxyMB;
}

// ---- run -----------------------------------------------------------------------------------------
const tmpRoot = mkdtempSync(join(process.env.PREP_FOOTAGE_TMP || tmpdir(), 'prep-footage-'));
const cleanup = () => rmSync(tmpRoot, { recursive: true, force: true });
process.on('SIGINT', () => { cleanup(); process.exit(130); });
let total = 0;
try {
  for (const name of todo) {
    const tr = describe(tracks[name]);
    if (tr.src.packets !== tr.src.count) console.log(`${name}: note, ${tr.src.packets} packets but ${tr.src.count} decoded frames; using decoded frames`);
    total += makeTrack(tr, tmpRoot);
  }
} finally { cleanup(); }

// footage.json lists every track, made now or earlier
const footage = {};
for (const tr of Object.values(tracks)) {
  describe(tr);
  const dir = posix(relative(base, join(outRoot, tr.name)));
  footage[tr.name] = { fps: FPS, frames: FRAMES, width: tr.src.width, height: tr.src.height, dir, proxy: `${dir}/proxy.mp4`,
    spans: tr.spans.map((s) => ({ from: s.k0, to: s.k1, box: [0, 0, tr.src.width, tr.src.height] })) };
  const missing = tr.spans.flatMap((s) => [s.k0, s.k1 - 1]).filter((k) => !existsSync(join(outRoot, tr.name, `${pad(k)}.jpg`)));
  if (missing.length || !existsSync(join(outRoot, tr.name, 'proxy.mp4'))) console.log(`warning: ${tr.name} is not made yet (run this script for it)`);
}
mkdirSync(outRoot, { recursive: true });
const body = Object.entries(footage).map(([n, v]) => `  ${JSON.stringify(n)}: ${JSON.stringify(v)}`).join(',\n');
writeFileSync(join(outRoot, 'footage.json'), `{\n${body}\n}\n`);
console.log(`made ${todo.length} track(s), ${total.toFixed(1)} MB; wrote ${posix(relative(process.cwd(), join(outRoot, 'footage.json')))}`);
