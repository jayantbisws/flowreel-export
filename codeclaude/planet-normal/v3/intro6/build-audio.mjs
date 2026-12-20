// Builds the intro soundtrack: the 5-to-1 countdown cut, with a podcast line after each number, then the theme's
// tail runs on and fades into the episode.
// node build-audio.mjs plan.json   -> music/intro.wav (the mix), music/stem_voices.wav, music/stem_music.wav, timing.json
//
// plan.json: { count: wav of the countdown cut, theme: the full theme, bed: [from, to] of the theme used under the
//   lines, cuts: [{ at: count-clock seconds, src: podcast file, from, to, who, text }], tail: { from, fadeAt, end } }
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const SR = 48000;
const planFile = resolve(process.argv[2] || 'plan.json'), here = dirname(planFile);
const P = JSON.parse(readFileSync(planFile, 'utf8'));
const at = (p) => resolve(here, p);

// stereo float audio, interleaved
function load(file, from = 0, len = 0, extra = []) {
  const args = ['-v', 'error', ...(from ? ['-ss', String(from)] : []), ...(len ? ['-t', String(len)] : []), '-i', file, ...extra, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'];
  const r = spawnSync('ffmpeg', args, { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error(String(r.stderr));
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
}
// loudness (LUFS) of a stretch of audio
function lufs(file, from, len) {
  const r = spawnSync('ffmpeg', ['-v', 'info', '-ss', String(from), '-t', String(len), '-i', file, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = /I:\s+(-?[\d.]+) LUFS/.exec(r.stderr.split('Summary:').pop()); return m ? Number(m[1]) : -30;
}
const frames = (s) => Math.round(s * SR);
const db = (x) => Math.pow(10, x / 20);
// add src into dst at frame d, with gain g and short fades (seconds) at both ends
function mixIn(dst, src, d, g = 1, fin = 0.01, fout = 0.01) {
  const n = src.length / 2, a = frames(fin), b = frames(fout);
  for (let i = 0; i < n; i++) {
    const k = g * Math.min(1, a ? i / a : 1, b ? (n - 1 - i) / b : 1);
    const j = (d + i) * 2; if (j + 1 >= dst.length) break;
    dst[j] += src[2 * i] * k; dst[j + 1] += src[2 * i + 1] * k;
  }
}

const count = load(at(P.count)), countLen = count.length / 2 / SR;
// the spoken numbers in the theme are uneven (Five loud, Three and Two soft): countGain evens them out.
// [{ at: count-clock s, len: s, db }], each with 0.12 s ramps, so only the word is moved
for (const g of P.countGain ?? []) {
  const a = frames(g.at), n = frames(g.len), r = frames(0.12), k = db(g.db);
  for (let i = -r; i < n + r; i++) {
    const w = i < 0 ? (i + r) / r : i >= n ? (n + r - i) / r : 1, m = 1 + (k - 1) * w, j = (a + i) * 2;
    if (j >= 0 && j + 1 < count.length) { count[j] *= m; count[j + 1] *= m; }
  }
}
const cuts = [...P.cuts].sort((a, b) => a.at - b.at);

// lines: cut out with a little air, brought to the same loudness as the countdown voice
// Every line goes through the same chain first (low cut, a gentle compressor that tames the loud first words), then
// is levelled on what came out of the chain, so the five voices sit at one level. trim: a per-line nudge in dB.
const CHAIN = P.chain ?? 'highpass=f=80,acompressor=threshold=-24dB:ratio=3:attack=5:release=150:makeup=1';
const tmpWav = '/tmp/pn-line.wav';
const lines = cuts.map((c) => {
  const pre = c.pre ?? 0.08, post = c.post ?? 0.25;
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(c.from - pre), '-t', String(c.to - c.from + pre + post), '-i', at(c.src), '-af', CHAIN, '-ac', '2', '-ar', String(SR), tmpWav]);
  if (r.status) throw new Error(String(r.stderr));
  const pcm = load(tmpWav);
  const gain = db((P.voiceLufs ?? -19) + (c.trim ?? 0) - lufs(tmpWav, pre, c.to - c.from));
  // word times: the words are spread over the moments the voice is actually sounding (pauses take no words)
  const hop = Math.round(SR * 0.02), env = [];
  for (let i = 0; i + hop <= pcm.length / 2; i += hop) { let e = 0; for (let j = i; j < i + hop; j++) e += pcm[2 * j] ** 2; env.push(10 * Math.log10(e / hop + 1e-12)); }
  const top = Math.max(...env), voiced = env.map((e) => e > top - 30);
  const words = c.text.split(/\s+/).filter(Boolean), chars = words.map((w) => w.length + 1), sum = chars.reduce((a, b) => a + b, 0);
  const vt = []; voiced.forEach((v, i) => { if (v) vt.push(i * 0.02 - pre); }); // voiced moments, in seconds from the line's start
  let acc = 0; const wordAt = chars.map((ch) => { const k = Math.min(vt.length - 1, Math.floor((acc / sum) * vt.length)); acc += ch; return +vt[Math.max(0, k)].toFixed(3); });
  return { ...c, pcm, len: pcm.length / 2 / SR, gain, words, wordAt };
});

// the timeline: countdown pieces with the lines between them
const gapIn = P.gapIn ?? 0.12, gapOut = P.gapOut ?? 0.1; // breaths of bed before and after each line
const pieces = []; let t = 0, c0 = 0;
for (const l of lines) {
  pieces.push({ kind: 'count', from: c0, to: l.at, start: t }); t += l.at - c0; c0 = l.at;
  pieces.push({ kind: 'line', line: l, start: t, len: gapIn + l.len + gapOut }); t += gapIn + l.len + gapOut;
}
pieces.push({ kind: 'count', from: c0, to: countLen, start: t }); t += countLen - c0;
const countEnd = t;
const tail = P.tail; // the theme runs on after the cut ends: from the matching point of the theme
const total = countEnd + (tail.end - tail.from);

const music = new Float32Array(frames(total + 0.5) * 2), voice = new Float32Array(music.length);
const bed = load(at(P.theme), P.bed[0], P.bed[1] - P.bed[0]);
for (const p of pieces) {
  if (p.kind === 'count') {
    const seg = count.subarray(frames(p.from) * 2, frames(p.to) * 2);
    // the music dips out into each line and picks up again after it
    mixIn(music, seg, frames(p.start), 1, p.from === 0 ? 0 : 0.06, p.to >= countLen ? 0.004 : 0.18);
  } else {
    const L = p.line, n = frames(p.len);
    mixIn(music, bed.subarray(0, Math.min(bed.length, n * 2)), frames(p.start), db(P.bedGain ?? 6), 0.15, 0.2);
    mixIn(voice, L.pcm, frames(p.start + gapIn), L.gain, 0.02, 0.06);
    L.start = +(p.start + gapIn + (L.pre ?? 0.08)).toFixed(3); L.end = +(L.start + (L.to - L.from)).toFixed(3);
  }
}
// the tail: picks up where the countdown cut ends, then fades out into the episode
const tailPcm = load(at(P.theme), tail.from, tail.end - tail.from);
{ const n = tailPcm.length / 2, f0 = frames(tail.fadeAt - tail.from);
  for (let i = 0; i < n; i++) { const k = i < f0 ? 1 : Math.cos(((i - f0) / (n - f0)) * Math.PI / 2) ** 2; tailPcm[2 * i] *= k; tailPcm[2 * i + 1] *= k; } }
mixIn(music, tailPcm, frames(countEnd - 0.03), 1, 0.03, 0.01);

const mix = music.map((x, i) => x + voice[i]);
function wav(file, f) {
  let peak = 0; for (const x of f) peak = Math.max(peak, Math.abs(x));
  const k = peak > db(-1) ? db(-1) / peak : 1, n = f.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(f[i] * k * 32767))), 44 + i * 2);
  writeFileSync(at(file), b); return k;
}
const k = wav(P.out ?? 'music/intro.wav', mix);
wav('music/stem_voices.wav', voice.map((x) => x * k)); wav('music/stem_music.wav', music.map((x) => x * k));

// the timing for the film: how the film's clock maps to the countdown's clock, and where each line is
const timing = {
  total: +total.toFixed(3), countEnd: +countEnd.toFixed(3),
  map: pieces.map((p) => (p.kind === 'count' ? { kind: 'count', start: +p.start.toFixed(3), from: p.from, to: p.to } : { kind: 'line', start: +p.start.toFixed(3), len: +p.len.toFixed(3), at: p.line.at })),
  lines: lines.map((l) => ({ who: l.who, role: l.role, text: l.text, start: l.start, end: l.end, at: l.at, words: l.words, wordAt: l.wordAt.map((w) => +(l.start + w).toFixed(3)) })),
};
writeFileSync(at('timing.json'), JSON.stringify(timing, null, 1));
writeFileSync(at('timing.js'), `// made by build-audio.mjs from plan.json: do not edit by hand\nexport default ${JSON.stringify(timing, null, 1)};\n`);
console.log(JSON.stringify({ total: timing.total, countEnd: timing.countEnd, lines: timing.lines.map((l) => [l.who, l.start, l.end]) }));
