// The diagrams under the moving storyboard: what turns into what, the camera against the music, and when the words arrive.
//   node tools/diagrams.mjs  ->  diagrams.png   (key frames are drawn with engine/still.mjs into a temp folder)
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const filmPath = join(root, 'film/duet/film.js');
const { default: film, DIAG } = await import(filmPath);
const beats = JSON.parse(readFileSync(join(root, 'beats.json'), 'utf8'));
GlobalFonts.registerFromPath(join(root, 'fonts/instrument-sans-400.woff2'), 'IS');
GlobalFonts.registerFromPath(join(root, 'fonts/instrument-sans-600.woff2'), 'ISB');

const W = 2400, H = 1740, c = createCanvas(W, H), x = c.getContext('2d');
const ink = '#141413', sub = '#6f6d66', faint = '#d8d3c6', clay = '#d97757', paper = '#f5f4ed';
x.fillStyle = paper; x.fillRect(0, 0, W, H);
const text = (s, px, py, { size = 22, bold = false, color = ink, align = 'left' } = {}) => { x.font = `${size}px ${bold ? 'ISB' : 'IS'}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(s, px, py); };
const arrow = (x0, y0, x1, y1, color = clay) => {
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = 3; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1 - 10, y1); x.stroke();
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x1 - 14, y1 - 8); x.lineTo(x1 - 14, y1 + 8); x.closePath(); x.fill();
};

text('Claude Duet: how it moves', 60, 78, { size: 40, bold: true });
text('One idea: your ink line is pulled apart by everything at once, until Claude’s line of light plays the other part.', 60, 120, { size: 24, color: sub });

// ---------- 1. what turns into what ----------
text('1   What turns into what', 60, 190, { size: 28, bold: true });
const keys = [
  [2.4, 'Your line, calm'], [6.0, 'Pings hang from it'], [9.0, 'The rush'], [13.6, 'It knots'], [16.5, 'Light goes through'],
  [17.45, 'Brightest frame'], [18.3, 'Knot pulls taut'], [26.6, 'Two lines, in turns'], [29.2, 'Done rows fold to ticks'],
  [31.9, 'Ticks ride into the mark'], [34.65, 'The paper was the icon'], [38.5, 'Lockup'],
];
const tmp = mkdtempSync(join(tmpdir(), 'duet-diag-'));
const tw = 160, th = 284, gap = 33, y0 = 220;
for (let i = 0; i < keys.length; i++) {
  const [t, label] = keys[i], out = join(tmp, `k${i}.jpg`);
  execFileSync('node', [join(root, 'engine/still.mjs'), filmPath, '--at', String(t), '--scale', '0.2', '--out', out], { cwd: root, stdio: 'ignore' });
  const img = await loadImage(out), px = 60 + i * (tw + gap);
  x.save(); x.beginPath(); x.roundRect(px, y0, tw, th, 10); x.clip(); x.drawImage(img, px, y0, tw, th); x.restore();
  text(`${t.toFixed(1)} s`, px, y0 + th + 30, { size: 20, bold: true });
  const words = label.split(' '); let line = '', ly = y0 + th + 56;
  for (const w of words) { if (x.measureText(line + w).width > tw && line) { text(line.trim(), px, ly, { size: 19, color: sub }); line = ''; ly += 24; } line += w + ' '; x.font = '19px IS'; }
  text(line.trim(), px, ly, { size: 19, color: sub });
  if (i < keys.length - 1) arrow(px + tw + 4, y0 + th / 2, px + tw + gap - 4, y0 + th / 2);
}

// ---------- 2. the camera against the music ----------
const gy = 690, gh = 560, gx0 = 160, gx1 = W - 60, X = (t) => gx0 + (t / film.duration) * (gx1 - gx0);
text('2   The camera against the music', 60, gy - 20, { size: 28, bold: true });
// scenes
const bright = new Set(beats.scenes.filter((s) => s.bright).map((s) => s.id ?? s.name));
beats.scenes.forEach((s, i) => {
  const a = X(s.from ?? s.start), b = X(s.to ?? s.end);
  x.fillStyle = i % 2 ? '#ebe7dc' : '#e4dfd2'; x.fillRect(a, gy + 10, b - a, 54);
  x.save(); x.beginPath(); x.rect(a, gy + 10, b - a, 54); x.clip(); text(s.name ?? s.id, a + 8, gy + 44, { size: 18, bold: true }); x.restore();
});
// music loudness
const pcm = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', join(root, 'music/duet-cut.wav'), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { maxBuffer: 1 << 26 });
const sm = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1), win = 400, my = gy + 230, mh = 130;
text('music', 60, my - 30, { size: 20, color: sub });
x.fillStyle = '#c9c2b2';
for (let i = 0; i + win < sm.length; i += win) {
  let s = 0; for (let j = 0; j < win; j++) s += (sm[i + j] / 32768) ** 2;
  const db = 20 * Math.log10(Math.sqrt(s / win) + 1e-6), h = Math.max(0, (db + 42) / 34) * mh, t = i / 8000;
  x.fillRect(X(t), my - h / 2, Math.max(1.5, X(win / 8000) - X(0)), h);
}
DIAG.PINGS.forEach((p) => { x.fillStyle = ink; x.fillRect(X(p) - 1, my + mh / 2 + 6, 2, 12); });
text('pings land on these accents', X(DIAG.PINGS[0]), my + mh / 2 + 40, { size: 17, color: sub });
// camera speed
const cy = gy + 520, ch = 170;
text('camera', 60, cy - ch + 10, { size: 20, color: sub });
text('speed', 60, cy - ch + 34, { size: 20, color: sub });
x.strokeStyle = faint; x.lineWidth = 1.5; x.beginPath(); x.moveTo(gx0, cy); x.lineTo(gx1, cy); x.stroke();
const T = DIAG.T, speed = (t) => {
  const d = 1 / 30;
  if (t < T.stop) { const a = DIAG.cam(t), b = DIAG.cam(t + d); return Math.hypot(b.cx - a.cx, b.cy - a.cy) * a.z / d; }
  if (t < T.calm) return 0;
  return Math.hypot(DIAG.PX(t + d) - DIAG.PX(t), DIAG.QY(t + d) - DIAG.QY(t)) / d;
};
x.strokeStyle = clay; x.lineWidth = 3.5; x.beginPath();
for (let t = 0; t <= film.duration; t += 1 / 30) { const v = Math.min(1100, speed(t)), py = cy - (v / 1100) * ch; t ? x.lineTo(X(t), py) : x.moveTo(X(t), py); }
x.stroke();
const note = (t, s, dy = 0) => { x.strokeStyle = ink; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X(t), cy + 8); x.lineTo(X(t), cy + 26 + dy); x.stroke(); text(s, X(t) + 6, cy + 44 + dy, { size: 17 }); };
note(0.1, 'rides beside your pen'); note(7.6, 'rush: about 900 px/s, shakes'); note(10.6, 'brakes, pushes in 1.24×', 34);
note(T.stop, 'music stops: everything freezes'); note(T.flip, 'flip to paper', 34); note(T.calm, 'drifts left, 330 px/s');
note(T.clear, 'pans up to the mark', 34); note(T.tile, 'still: the tile lands'); note(T.name, 'icon shrinks into the lockup', 34);
// one heavy hit
x.fillStyle = clay; x.beginPath(); x.arc(X(T.tile), my - mh / 2 - 14, 8, 0, Math.PI * 2); x.fill();
text('the one heavy hit', X(T.tile) + 14, my - mh / 2 - 8, { size: 17, bold: true, color: clay });
x.beginPath(); x.arc(X(T.hit), my - mh / 2 - 14, 8, 0, Math.PI * 2); x.fill();
text('silence, then the light comes in', X(T.hit) + 14, my - mh / 2 - 8, { size: 17, bold: true, color: clay });

// ---------- 3. the words ----------
const ty = 1400;
text('3   When the words arrive', 60, ty, { size: 28, bold: true });
text('Each word rises a little and turns from pale to dark, one after another. Nothing slams in.', 60, ty + 36, { size: 20, color: sub });
const lines = [['Everything,', T.word1, T.wordsOut + 0.6], ['all at once.', T.word2, T.wordsOut + 0.6], ['You lead.', T.lead, T.clear + 0.6], ['Claude plays', T.plays, T.clear + 0.6], ['the other part.', T.other, T.clear + 0.6], ['Work has a new rhythm.', T.line, film.duration], ['Try Claude Duet', T.button, film.duration]];
for (let t = 0; t <= 40; t += 5) { text(`${t} s`, X(t), cy + 96, { size: 17, color: sub, align: 'center' }); x.fillStyle = faint; x.fillRect(X(t) - 0.75, gy + 70, 1.5, cy + 70 - gy - 70); }
lines.forEach(([s, a, b], i) => {
  const ly = ty + 76 + i * 34, a0 = X(a - 0.1), a1 = X(a + 0.5);
  const g = x.createLinearGradient(a0, 0, a1, 0); g.addColorStop(0, '#d9d3c4'); g.addColorStop(1, ink);
  x.fillStyle = g; x.fillRect(a0, ly - 14, a1 - a0, 18); x.fillStyle = ink; x.fillRect(a1, ly - 14, X(b) - a1, 18);
  text(s, a0 - 12, ly + 1, { size: 19, align: 'right' });
});

writeFileSync(join(root, 'diagrams.png'), c.toBuffer('image/png'));
console.log('diagrams ->', join(root, 'diagrams.png'));
