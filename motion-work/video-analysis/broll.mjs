#!/usr/bin/env node
// B-roll study: splits a video into shots and measures each shot as a piece of footage. What it is made of, not how it moves in the edit:
// frame inside the frame (letterbox, pillarbox), real sharpness (how far it can be shrunk without loss), noise and grain, black and white,
// grade (black point, white point, split toning by shadows, mids and highlights), vignette, depth of field, frame repeats, still or moving.
//   node video-analysis/broll.mjs <video> [<video> ...] --out <folder> [--report <analysis folder>] [--cols 4]
// With --report it also uses the hard cuts that analyze.mjs found (from <analysis folder>/<name>/report.json).
// Writes per video: broll.json, broll.md, stills/shot-NNN.jpg (mid frame, 960 wide) and sheets/shots-N.jpg (one labelled tile per shot).
// Every tag is a hint for the eye, never a finding. The method around it is in METHOD.md, section "B-roll study".
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf(`--${k}`); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const OUT = opt('out'), REPORT = opt('report'), COLS = Number(opt('cols', 4)), FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
if (!argv.length || !OUT) { console.error('usage: node broll.mjs <video> [...] --out <folder> [--report <analysis folder>] [--cols 4]'); process.exit(2); }
const sh = (c, a, input) => spawnSync(c, a, { maxBuffer: 1 << 30, input }), r1 = (v, n = 2) => +(+v).toFixed(n);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; }, mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };

function probe(f) {
  const j = JSON.parse(sh('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).stdout || '{}'), v = j.streams?.find((s) => s.codec_type === 'video');
  const [a, b] = v.avg_frame_rate.split('/').map(Number); return { width: v.width, height: v.height, fps: a / b, seconds: Number(v.duration || j.format.duration) };
}

// Pass A: every frame, small. Change, colour mix, and how much of the change one rigid move (shift or zoom) explains.
function small(f, p) {
  const W = 160, H = Math.max(16, Math.round(p.height * W / p.width / 2) * 2), size = W * H * 3, F = [];
  const warp = (src, dx, dy, z) => { // src sampled at a shifted and scaled grid, nearest neighbour; NaN outside
    const o = new Float32Array(W * H), cx = W / 2, cy = H / 2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = Math.round(cx + (x - cx) / z - dx), sy = Math.round(cy + (y - cy) / z - dy); o[y * W + x] = sx < 0 || sy < 0 || sx >= W || sy >= H ? NaN : src[sy * W + sx]; }
    return o;
  };
  const diff = (a, b) => { let s = 0, n = 0; for (let i = 0; i < a.length; i++) if (a[i] === a[i]) { s += Math.abs(a[i] - b[i]); n++; } return n > a.length * 0.6 ? s / n : 1e9; };
  return new Promise((done, fail) => {
    const ff = spawn('ffmpeg', ['-v', 'error', '-i', f, '-an', '-vf', `scale=${W}:${H}:flags=area,format=rgb24`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
    let buf = Buffer.alloc(0), pg = null, ph = null;
    const one = (c) => {
      const n = W * H, g = new Float32Array(n), h = new Float32Array(64);
      for (let i = 0; i < n; i++) { const r = c[i * 3], gg = c[i * 3 + 1], b = c[i * 3 + 2]; g[i] = 0.2126 * r + 0.7152 * gg + 0.0722 * b; h[(r >> 6) * 16 + (gg >> 6) * 4 + (b >> 6)] += 1 / n; }
      let e = 0, hd = 0, rest = 0, dx = 0, dy = 0, z = 1;
      if (pg) {
        for (let i = 0; i < n; i++) e += Math.abs(g[i] - pg[i]); e /= n; for (let i = 0; i < 64; i++) hd += Math.abs(h[i] - ph[i]) / 2; rest = e;
        if (e > 0.3) for (const zz of [1, 1.008, 1.016, 1.03, 1 / 1.008, 1 / 1.016, 1 / 1.03]) for (let sy = -3; sy <= 3; sy++) for (let sx = -3; sx <= 3; sx++) {
          if (zz !== 1 && (sx || sy)) continue; const v = diff(warp(pg, sx, sy, zz), g); if (v < rest * 0.97) { rest = v; dx = sx; dy = sy; z = zz; }
        }
      }
      F.push({ e, hd, rest, dx: dx * p.width / W, dy: dy * p.width / W, z }); pg = g; ph = h;
    };
    ff.stdout.on('data', (d) => { buf = buf.length ? Buffer.concat([buf, d]) : d; while (buf.length >= size) { one(buf.subarray(0, size)); buf = buf.subarray(size); } });
    ff.on('close', (code) => (code ? fail(new Error('ffmpeg failed')) : done(F)));
  });
}

// A cut changes far more than its neighbours, changes the colour mix, and is not explained by one rigid move.
function cutsOf(F, extra) {
  const c = [];
  for (let i = 1; i < F.length; i++) {
    const around = Math.max(...[F[i - 2], F[i - 1], F[i + 1], F[i + 2]].filter(Boolean).map((x) => x.e), 0.5);
    if ((F[i].e > 7 && F[i].e > 2.2 * around && F[i].hd > 0.1 && F[i].rest > 0.5 * F[i].e) || (F[i].hd > 0.5 && F[i].e > 4)) c.push(i);
  }
  for (const i of extra) if (!c.some((x) => Math.abs(x - i) < 2)) c.push(i);
  return c.sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] >= 2);
}

// Pass B: chosen frames at full size, measured as footage.
function measure(c, W, H) {
  const n = W * H, Y = new Float32Array(n);
  for (let i = 0; i < n; i++) Y[i] = 0.2126 * c[i * 3] + 0.7152 * c[i * 3 + 1] + 0.0722 * c[i * 3 + 2];
  // Bars: rows or columns that are flat black or flat white from the edge in.
  const line = (get, len) => { let s = 0, s2 = 0; for (let k = 0; k < len; k += 2) { const v = get(k); s += v; s2 += v * v; } const m = s / (len / 2); return [m, Math.sqrt(Math.max(0, s2 / (len / 2) - m * m))]; };
  const isBar = ([m, sd]) => (m < 14 && sd < 5) || (m > 243 && sd < 5), barCol = ([m]) => (m < 128 ? 'black' : 'white');
  let top = 0, bot = 0, lef = 0, rig = 0, colour = null;
  while (top < H / 3 && isBar(line((k) => Y[top * W + k], W))) { colour ??= barCol(line((k) => Y[top * W + k], W)); top++; }
  while (bot < H / 3 && isBar(line((k) => Y[(H - 1 - bot) * W + k], W))) { colour ??= barCol(line((k) => Y[(H - 1 - bot) * W + k], W)); bot++; }
  while (lef < W / 3 && isBar(line((k) => Y[k * W + lef], H))) { colour ??= barCol(line((k) => Y[k * W + lef], H)); lef++; }
  while (rig < W / 3 && isBar(line((k) => Y[k * W + W - 1 - rig], H))) { colour ??= barCol(line((k) => Y[k * W + W - 1 - rig], H)); rig++; }
  const small = (v, d) => (v < d * 0.012 ? 0 : v); top = small(top, H); bot = small(bot, H); lef = small(lef, W); rig = small(rig, W);
  const x0 = lef, x1 = W - rig, y0 = top, y1 = H - bot, bw = Math.max(8, x1 - x0), bh = Math.max(8, y1 - y0);
  // Tone and colour inside the picture.
  const hist = new Float64Array(256), band = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let sat = 0, chroma = 0, cn = 0, R = 0, G = 0, B = 0; const chs = [];
  for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
    const i = y * W + x, r = c[i * 3], g = c[i * 3 + 1], b = c[i * 3 + 2], l = Y[i], mx = Math.max(r, g, b), mn = Math.min(r, g, b), k = l < 70 ? 0 : l < 180 ? 1 : 2;
    hist[Math.round(l)]++; sat += mx > 40 ? (mx - mn) / mx : 0; chroma += mx - mn; if (cn % 7 === 0) chs.push(mx - mn); cn++; R += r; G += g; B += b;
    band[k][0] += r - b; band[k][1] += g - (r + b) / 2; band[k][2]++;
  }
  const q = (p) => { let s = 0; for (let v = 0; v < 256; v++) { s += hist[v]; if (s >= p * cn) return v; } return 255; };
  const tone = band.map(([w, gm, k]) => (k > cn * 0.03 ? [r1(w / k, 1), r1(gm / k, 1)] : null));
  // Noise: the 3x3 Laplacian-of-Laplacian response in the flattest places, robust spread (Immerkaer). Same for colour noise on b - g.
  const noise = (val) => {
    const M = [], Gr = [];
    for (let y = y0 + 1; y < y1 - 1; y += 2) for (let x = x0 + 1; x < x1 - 1; x += 2) {
      const i = y * W + x, l = Y[i]; if (l < 16 || l > 235) continue;
      const v = (o) => val(i + o), m = v(-W - 1) - 2 * v(-W) + v(-W + 1) - 2 * v(-1) + 4 * v(0) - 2 * v(1) + v(W - 1) - 2 * v(W) + v(W + 1);
      M.push(Math.abs(m)); Gr.push(Math.abs(Y[i + 1] - Y[i - 1]) + Math.abs(Y[i + W] - Y[i - W]));
    }
    if (M.length < 500) return null; const lim = pct(Gr, 0.3), flat = M.filter((_, k) => Gr[k] <= lim); return r1(Math.sqrt(Math.PI / 2) * mean(flat) / 6);
  };
  const sigma = noise((i) => Y[i]), sigmaC = noise((i) => c[i * 3 + 2] - c[i * 3 + 1]);
  // Real sharpness: shrink a centre crop by 2, 3 and 4 and blow it back up. The largest shrink that loses nothing (in the sharpest
  // tiles, so a soft background does not count) gives the real resolution. The spread between sharp and soft tiles hints at depth of field.
  // The crop is cut into 6 x 6 tiles; the two middle rows are left out of the sharpness reading, because burned-in captions sit there
  // and are always pin-sharp, which would make a soft upscaled source read as full resolution.
  const cw = Math.min(bw, 960), chh = Math.min(bh, 540), cx0 = x0 + ((bw - cw) >> 1), cy0 = y0 + ((bh - chh) >> 1), TX = 6, TY = 6, noText = (a) => a.filter((_, i) => { const r = Math.floor(i / TX); return r !== 2 && r !== 3; });
  const loss = (k) => {
    const w = Math.floor(cw / k), h = Math.floor(chh / k), d = new Float32Array(w * h), t = new Float64Array(TX * TY), tn = new Float64Array(TX * TY);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s += Y[(cy0 + y * k + j) * W + cx0 + x * k + i]; d[y * w + x] = s / (k * k); }
    for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
      const fx = Math.min(w - 1.001, Math.max(0, (x + 0.5) / k - 0.5)), fy = Math.min(h - 1.001, Math.max(0, (y + 0.5) / k - 0.5)), ix = Math.floor(fx), iy = Math.floor(fy), ax = fx - ix, ay = fy - iy;
      const u = d[iy * w + ix] * (1 - ax) * (1 - ay) + d[iy * w + ix + 1] * ax * (1 - ay) + d[(iy + 1) * w + ix] * (1 - ax) * ay + d[(iy + 1) * w + ix + 1] * ax * ay, e = Y[(cy0 + y) * W + cx0 + x] - u, ti = Math.min(TY - 1, Math.floor(y / (h * k) * TY)) * TX + Math.min(TX - 1, Math.floor(x / (w * k) * TX));
      t[ti] += e * e; tn[ti]++;
    }
    return [...t].map((s, i) => Math.sqrt(s / (tn[i] || 1)));
  };
  const L = { 2: loss(2), 3: loss(3), 4: loss(4) }, top85 = (a) => pct(a, 0.85), thr = 1.0 + 1.3 * (sigma || 0);
  let k = 1; for (const kk of [2, 3, 4]) if (top85(noText(L[kk])) < thr) k = kk;
  const detail = r1(top85(noText(L[2]))), dof = r1(pct(noText(L[2]), 0.85) / Math.max(0.3, pct(noText(L[2]), 0.15)), 1);
  // Vignette and flat backgrounds.
  const patch = (px, py, s) => { let a = 0, m = 0; for (let y = Math.floor(py); y < py + s; y += 2) for (let x = Math.floor(px); x < px + s; x += 2) { a += Y[y * W + x]; m++; } return a / m; };
  const s = Math.min(bw, bh) * 0.12, corners = mean([patch(x0, y0, s), patch(x1 - s, y0, s), patch(x0, y1 - s, s), patch(x1 - s, y1 - s, s)]), centre = patch(x0 + bw / 2 - s, y0 + bh / 2 - s, 2 * s);
  let mode = 0; for (let v = 1; v < 256; v++) if (hist[v] > hist[mode]) mode = v; let flat = 0; for (let v = Math.max(0, mode - 2); v <= Math.min(255, mode + 2); v++) flat += hist[v];
  return {
    bars: { top, bottom: bot, left: lef, right: rig, colour }, picture: [bw, bh], aspect: r1(bw / bh), black: q(0.01), p5: q(0.05), mid: q(0.5), p95: q(0.95), white: q(0.99),
    crushed: r1(hist.slice(0, 6).reduce((a, v) => a + v, 0) / cn * 100, 1), clipped: r1(hist.slice(250).reduce((a, v) => a + v, 0) / cn * 100, 1),
    sat: r1(sat / cn), chroma: r1(chroma / cn, 1), chromaP95: pct(chs, 0.95), cast: [r1(R / cn, 0), r1(G / cn, 0), r1(B / cn, 0)], tone,
    sigma, sigmaC, sharpLines: Math.round(bh / k), shrink: k, detail, dof, vignette: r1(centre - corners, 0), flat: r1(flat / cn * 100, 0),
  };
}

// Keep only a 960-wide copy of the frames that become stills, so memory stays small.
const scaled = (c, W, H) => sh('ffmpeg', ['-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-i', '-', '-vf', 'scale=960:-2', '-q:v', '3', '-f', 'mjpeg', '-'], c).stdout;

// Frames are picked by time in groups of 20 after a seek, because ffmpeg cannot parse one long list.
async function full(f, p, picks, keepRaw) {
  const W = p.width, H = p.height, size = W * H * 3, out = [];
  for (let g = 0; g < picks.length; g += 20) {
    const grp = picks.slice(g, g + 20), from = Math.max(0, grp[0] / p.fps - 2), half = (0.45 / p.fps).toFixed(5);
    const expr = grp.map((n) => `lt(abs(t-${(n / p.fps).toFixed(5)})\\,${half})`).join('+');
    const got = await new Promise((done, fail) => {
      const ff = spawn('ffmpeg', ['-v', 'error', '-ss', String(from), '-to', String(grp[grp.length - 1] / p.fps + 0.5), '-copyts', '-i', f, '-an', '-vf', `select='${expr}',format=rgb24`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
      const res = []; let parts = [], have = 0;
      ff.stdout.on('data', (d) => {
        parts.push(d); have += d.length;
        while (have >= size) { const all = Buffer.concat(parts, have), c = all.subarray(0, size), n = grp[res.length]; res.push({ n, m: measure(c, W, H), raw: keepRaw.has(n) ? scaled(c, W, H) : null }); parts = [all.subarray(size)]; have -= size; }
      });
      ff.on('close', (code) => (code ? fail(new Error('ffmpeg failed')) : done(res)));
    });
    if (got.length !== grp.length) console.error(`warning: wanted ${grp.length} frames from ${grp[0]}, got ${got.length}`);
    out.push(...got.filter((x) => x.n != null));
  }
  return out;
}

function tags(s, film) {
  const t = [], m = s.m;
  if (m.mono) t.push('black and white'); else if (m.sat < 0.15) t.push('washed out'); else if (m.sat > 0.5) t.push('vivid');
  if (m.bars.top + m.bars.bottom > 0 && m.aspect >= 1.9) t.push(`letterbox ${m.aspect}:1`); else if (m.aspect < 1.6) t.push(`pillarbox ${m.aspect}:1`); else if (m.bars.top + m.bars.bottom + m.bars.left + m.bars.right > 0) t.push('thin border');
  if (m.sharpLines <= 380) t.push(`soft, about ${m.sharpLines} lines`); else if (m.sharpLines <= 560) t.push(`about ${m.sharpLines} lines`);
  if (m.sigma != null && m.sigma >= Math.max(1.4, 1.8 * film.sigma)) t.push('grainy'); if (m.sigmaC != null && m.sigma && m.sigmaC > 1.5 * m.sigma && m.sigmaC > 1.2) t.push('colour noise');
  if (m.black >= 22) t.push('lifted blacks'); if (m.crushed >= 20) t.push('crushed blacks'); if (m.clipped >= 6) t.push('clipped whites');
  const [sh, , hi] = m.tone; if (sh && hi && sh[0] < -4 && hi[0] > 6) t.push('teal and orange'); else if (m.warm > 12) t.push('warm'); else if (m.warm < -10) t.push('cool');
  if (sh && sh[1] > 5) t.push('green shadows'); if (m.vignette >= 25) t.push('vignette'); if (m.dof >= 6) t.push('shallow focus?'); if (m.flat >= 35) t.push('flat background');
  t.push(s.motion); if (s.repeats >= 15) t.push(`repeats ${s.repeats}%`);
  return t;
}

for (const f of argv) {
  const p = probe(f), name = basename(f).replace(/\.[^.]+$/, ''), dir = join(OUT, name); mkdirSync(join(dir, 'stills'), { recursive: true }); rmSync(join(dir, 'sheets'), { recursive: true, force: true }); mkdirSync(join(dir, 'sheets'), { recursive: true });
  const F = await small(f, p), rep = REPORT && join(REPORT, name, 'report.json'), extra = rep && existsSync(rep) ? JSON.parse(readFileSync(rep, 'utf8')).shots.slice(1).map((x) => Math.round(x.from * p.fps)) : [];
  const edge = [0, ...cutsOf(F, extra), F.length], shots = [];
  for (let i = 0; i < edge.length - 1; i++) {
    const a = edge[i], b = edge[i + 1], L = b - a, inner = F.slice(a + 1, b), mv = inner.filter((x) => x.e > 0.3), em = med(inner.map((x) => x.e));
    const rigid = mv.length ? mv.filter((x) => x.rest < 0.4 * x.e).length / mv.length : 0, zoom = med(mv.map((x) => x.z)), pan = [med(mv.map((x) => x.dx)) * p.fps, med(mv.map((x) => x.dy)) * p.fps];
    const repeats = em > 0.8 && inner.length > 5 ? Math.round(inner.filter((x) => x.e < 0.08).length / inner.length * 100) : 0;
    const motion = !inner.length || (em < 0.12 && Math.max(...inner.map((x) => x.e), 0) < 0.6) ? 'held still' : rigid > 0.7 && em < 3 ? (Math.abs(zoom - 1) > 0.002 ? (zoom > 1 ? 'slow push on a still or locked frame' : 'slow pull on a still or locked frame') : 'slide or pan, little inside motion') : rigid > 0.4 ? 'camera move with motion inside' : 'live motion';
    const picks = L >= 6 ? [a + Math.round(L * 0.25), a + (L >> 1), a + Math.round(L * 0.75)] : [a + (L >> 1)];
    shots.push({ n: shots.length + 1, from: r1(a / p.fps), to: r1(b / p.fps), length: r1(L / p.fps), frames: L, energy: r1(em), rigid: r1(rigid), pan: pan.map((v) => Math.round(v)), zoom: r1(zoom, 4), repeats, motion, picks, mid: a + (L >> 1) });
  }
  const picks = [...new Set(shots.flatMap((s) => s.picks))].sort((x, y) => x - y), got = await full(f, p, picks, new Set(shots.map((s) => s.picks[s.picks.length >> 1]))), byN = new Map(got.map((g) => [g.n, g]));
  for (const s of shots) {
    const ms = s.picks.map((n) => byN.get(n)?.m).filter(Boolean), M = (k) => med(ms.map((m) => m[k]).filter((v) => v != null)), tone = [0, 1, 2].map((b) => { const v = ms.map((m) => m.tone[b]).filter(Boolean); return v.length ? [med(v.map((x) => x[0])), med(v.map((x) => x[1]))] : null; });
    const mid = ms[ms.length >> 1];
    s.m = { bars: mid.bars, picture: mid.picture, aspect: M('aspect'), black: M('black'), p5: M('p5'), mid: M('mid'), p95: M('p95'), white: M('white'), crushed: M('crushed'), clipped: M('clipped'), sat: M('sat'), chroma: M('chroma'), mono: M('chroma') < 6 && M('chromaP95') < 16, warm: r1(mean(ms.map((m) => m.cast[0] - m.cast[2])), 1), cast: mid.cast, tone, sigma: M('sigma'), sigmaC: M('sigmaC'), sharpLines: M('sharpLines'), detail: M('detail'), dof: M('dof'), vignette: M('vignette'), flat: M('flat') };
    const jpg = byN.get(s.picks[s.picks.length >> 1])?.raw;
    if (jpg?.length) writeFileSync(join(dir, 'stills', `shot-${String(s.n).padStart(3, '0')}.jpg`), jpg);
  }
  const film = { sigma: med(shots.map((s) => s.m.sigma).filter((v) => v != null)) || 0.5 };
  for (const s of shots) s.tags = tags(s, film);
  // Labelled tiles, then sheets of COLS x 6.
  const tdir = join(dir, 'sheets', 'tiles'); mkdirSync(tdir, { recursive: true });
  for (const s of shots) {
    const m = s.m, txt = join(tdir, `t${s.n}.txt`), still = join(dir, 'stills', `shot-${String(s.n).padStart(3, '0')}.jpg`);
    writeFileSync(txt, `#${s.n}  ${s.from}s  ${s.length}s  ${m.picture.join('x')}  ${m.sharpLines} lines  noise ${m.sigma}\n${s.tags.join(', ').replace(/[:%]/g, (c) => (c === ':' ? '/' : ' pct'))}`);
    sh('ffmpeg', ['-v', 'error', '-y', '-i', still, '-vf', `scale=480:270:force_original_aspect_ratio=decrease,pad=480:322:(ow-iw)/2:0:color=0x202020,drawtext=fontfile=${FONT}:textfile=${txt}:x=6:y=276:fontsize=13:fontcolor=white:line_spacing=4`, '-q:v', '3', join(tdir, `t${String(s.n).padStart(3, '0')}.jpg`)]);
  }
  const per = COLS * 6, nSheets = Math.ceil(shots.length / per);
  for (let k = 0; k < nSheets; k++) sh('ffmpeg', ['-v', 'error', '-y', '-start_number', String(k * per + 1), '-i', join(tdir, 't%03d.jpg'), '-frames:v', '1', '-vf', `tile=${COLS}x6:padding=4:color=gray`, '-q:v', '3', join(dir, 'sheets', `shots-${k + 1}.jpg`)]);
  rmSync(tdir, { recursive: true, force: true });
  for (const s of shots) { delete s.picks; delete s.mid; }

  // Summary of the film's footage.
  const share = (fn) => r1(shots.filter(fn).reduce((a, s) => a + s.length, 0) / p.seconds * 100, 0), N = shots.length, cnt = (fn) => shots.filter(fn).length;
  const sum = {
    shots: N, medianShot: med(shots.map((s) => s.length)),
    blackAndWhite: share((s) => s.m.mono), letterbox: share((s) => s.tags.some((t) => t.startsWith('letterbox'))), pillarbox: share((s) => s.tags.some((t) => t.startsWith('pillarbox'))),
    soft: share((s) => s.m.sharpLines <= 560), heldStill: share((s) => s.motion === 'held still'), moveOnStill: share((s) => s.motion.startsWith('slow') || s.motion.startsWith('slide')), live: share((s) => s.motion === 'live motion' || s.motion.startsWith('camera')),
    grainy: share((s) => s.tags.includes('grainy')), vignette: share((s) => s.m.vignette >= 25), flat: share((s) => s.m.flat >= 35),
    noise: { median: film.sigma, p90: r1(pct(shots.map((s) => s.m.sigma ?? 0), 0.9)) }, sharpLines: { median: med(shots.map((s) => s.m.sharpLines)) },
    blackPoint: med(shots.map((s) => s.m.black)), whitePoint: med(shots.map((s) => s.m.white)), sat: med(shots.map((s) => s.m.sat)), warm: med(shots.map((s) => s.m.warm)),
    shadowTint: med(shots.map((s) => s.m.tone[0]?.[0]).filter((v) => v != null)), highlightTint: med(shots.map((s) => s.m.tone[2]?.[0]).filter((v) => v != null)), vignetteMedian: med(shots.map((s) => s.m.vignette)),
  };
  writeFileSync(join(dir, 'broll.json'), JSON.stringify({ file: basename(f), ...p, summary: sum, shots }, null, 1));
  const md = [`# B-roll study: ${basename(f)}`, '', `${p.width} x ${p.height}, ${r1(p.fps)} fps, ${r1(p.seconds)} s. ${N} shots (cuts found again at shot level, so more than analyze.mjs finds), median ${sum.medianShot} s.`, '',
    '## Share of running time', '', `- Black and white ${sum.blackAndWhite}%, letterboxed wide ${sum.letterbox}%, pillarboxed ${sum.pillarbox}%.`,
    `- Soft (real sharpness 560 lines or less) ${sum.soft}%. Median real sharpness ${sum.sharpLines.median} lines of ${p.height}.`,
    `- Held still ${sum.heldStill}%, a slow move on a still or locked frame ${sum.moveOnStill}%, live motion ${sum.live}%.`,
    `- Grainy against this film's own median ${sum.grainy}%. Noise median ${sum.noise.median}, top tenth ${sum.noise.p90} levels.`,
    `- Grade: black point ${sum.blackPoint}, white point ${sum.whitePoint}, saturation ${sum.sat}, warmth (red minus blue) ${sum.warm}, shadows ${sum.shadowTint}, highlights ${sum.highlightTint}. Vignette (centre minus corners) median ${sum.vignetteMedian}, strong in ${sum.vignette}%. Flat background ${sum.flat}%.`,
    '', '## Shots', '', '| # | From | Len | Picture | Lines | Noise (colour) | Black/White | Sat | Warm | Shadows / Highlights | Vign | DoF | Motion | Tags |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...shots.map((s) => { const m = s.m; return `| ${s.n} | ${s.from} | ${s.length} | ${m.picture.join('x')} | ${m.sharpLines} | ${m.sigma} (${m.sigmaC}) | ${m.black}/${m.white} | ${m.sat} | ${m.warm} | ${m.tone[0]?.[0] ?? '-'} / ${m.tone[2]?.[0] ?? '-'} | ${m.vignette} | ${m.dof} | ${s.motion}${s.repeats >= 15 ? `, repeats ${s.repeats}%` : ''} | ${s.tags.filter((t) => t !== s.motion).join(', ')} |`; }),
    '', '## How to read it', '', '- **Lines:** how many lines of real detail the picture holds. 1078 means sharp to the pixel; 539 means it can be halved with no loss (an upscale, a soft lens, or heavy compression at the source).',
    '- **Noise:** spread of fine noise in flat areas, in levels of 255. Web video removes most grain, so compare shots with each other, not with a camera.',
    '- **Shadows / Highlights:** red minus blue in the dark and bright parts. Negative shadows with positive highlights is teal and orange.',
    '- **DoF:** sharpest tiles against softest. High means a sharp subject on a soft background.',
    '- **Motion:** "held still" may be a photo or a freeze; "slow push on a still" may be a photo with a move or a locked shot with a digital zoom. The eye decides.', ''];
  writeFileSync(join(dir, 'broll.md'), md.join('\n'));
  console.log(`${name}: ${N} shots, median ${sum.medianShot} s | b&w ${sum.blackAndWhite}% letterbox ${sum.letterbox}% soft ${sum.soft}% still ${sum.heldStill}% move-on-still ${sum.moveOnStill}% grainy ${sum.grainy}% | black ${sum.blackPoint} white ${sum.whitePoint} sat ${sum.sat} warm ${sum.warm} sh ${sum.shadowTint} hi ${sum.highlightTint} vign ${sum.vignetteMedian}`);
}
