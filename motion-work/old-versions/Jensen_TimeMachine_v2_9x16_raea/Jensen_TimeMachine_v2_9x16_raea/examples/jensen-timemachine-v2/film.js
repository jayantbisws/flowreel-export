// "Time machine": Jensen Huang on why a fast enough computer brings the future early. 1080x1920, 24 fps like the footage.
// The picture under the type comes from worlds/plates.mjs: the footage, the speakers cut out of it, and the worlds they talk about.
// This file holds the words, the few labels and the sound. Every word lands when it is said (clip.js).
import * as F from '../../engine/index.js';
import { WORDS, TOTAL } from './clip.js';
import { ringAt } from './worlds/ring.js';
const { ease, tween, clamp, smooth, rgba, type: Ty } = F, W = 1080, H = 1920, M = 90, FAM = 'Helvetica', FPS = 24, GREEN = '#76b900', WHITE = '#ffffff';
Ty.setType({ family: FAM, weight: 700, track: -0.06, color: WHITE });
const CAP = 78, BIG = 116, LABEL = 32;

// ---------- words ----------
// l: lines, each [text, size, green words, move]. out: when it leaves. Words take their time from the voice, in order.
const groups = [
  { l: [["I've heard you say", CAP], ['that GPUs were a', CAP]], y: 1440, out: 2.4 },
  { l: [['time machine?', BIG, 'time machine?']], y: 1480, out: 3.1 },
  { l: [['A GPU is like a', CAP], ['time machine,', BIG, 'time machine,']], y: 1430, out: 5.45 },
  { l: [['because it lets you', CAP], ['see the future', CAP], ['sooner.', BIG, 'sooner.', 'rush']], y: 1380, out: 7.75 },
  { l: [['One of the most', CAP], ['amazing things', CAP]], y: 1460, out: 9.55 },
  { l: [["anybody's ever said", CAP], ['to me was a', CAP]], y: 1460, out: 12.48 },
  { l: [['quantum chemistry', CAP, 'quantum chemistry'], ['scientist.', CAP]], y: 1460, out: 15.1 },
  { l: [['He said, Jensen,', CAP]], y: 1500, out: 16.72 },
  { l: [["because of NVIDIA's", CAP, "NVIDIA's"], ['work,', CAP]], y: 1460, out: 18.5 },
  { l: [['I can do my', CAP], ["life's work", BIG, "life's work"], ['in my lifetime.', CAP]], y: 1410, out: 21.95 },
  { l: [["That's time travel.", CAP]], y: 1500, out: 22.98 },
  { l: [['He was able to do', CAP], ['something that was', CAP]], y: 1460, out: 24.86 },
  { l: [['beyond', BIG, 'beyond', 'spread'], ['his lifetime,', CAP]], y: 1460, out: 26.6 },
  { l: [['within', BIG, 'within', 'gather'], ['his lifetime.', CAP]], y: 1460, out: 27.95 },
  { l: [['And this is because', CAP], ['we make applications', CAP]], y: 1460, out: 30.24 },
  { l: [['run so much', CAP], ['faster,', BIG, '', 'rush']], y: 1450, out: 31.95 },
  { l: [['and you get to', CAP], ['see the future.', CAP, 'future.']], y: 1460, out: 33.6 },
  { l: [["And so when you're", CAP], ['doing weather', CAP], ['prediction,', CAP]], y: 1400, out: 35.46 },
  { l: [["for example, you're", CAP], ['seeing the future.', CAP, 'future.']], y: 1460, out: 37.45 },
  { l: [["When you're doing", CAP], ['a simulation,', CAP]], y: 1460, out: 39.98 },
  { l: [['a virtual city', CAP, 'virtual city'], ['with virtual traffic,', CAP]], y: 1460, out: 42.5 },
  { l: [["and we're simulating", CAP], ['our self-driving car', CAP, 'self-driving car']], y: 1460, out: 45.05 },
  { l: [['through that', CAP], ['virtual city,', CAP]], y: 1460, out: 46.6 },
  { l: [["we're doing", CAP], ['time travel.', BIG, 'time travel.']], y: 1430, out: 99, end: 1 },
];
const bare = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
{ let k = 0; for (const g of groups) g.words = g.l.map(([s, , key = '']) => { const from = key ? s.indexOf(key) : -1; let at = 0; return s.split(' ').map((w) => { while (k < WORDS.length && bare(WORDS[k][1]) !== bare(w)) k++; if (k >= WORDS.length) throw new Error(`"${w}" is not said where the film expects it`); const green = from >= 0 && at >= from && at < from + key.length; const o = { w, t: WORDS[k++][0], at, green }; at += w.length + 1; return o; }); }); groups[0].words[0][0].t = groups[0].words[0][1].t = -1; } // the first frame already has words
const rows = groups.map((g) => { let y = g.y, last = 0; return g.l.map(([, z]) => { y += last ? Math.max(last * 0.2 + z * 0.84, z * 1.02) : 0; last = z; return y; }); });
const start = groups.map((g) => g.words[0][0].t);
groups.forEach((g, n) => { if (n < groups.length - 1) g.out = Math.min(g.out, start[n + 1] - 0.14); }); // a line is gone before the next one is said
// how single letters move in the few words whose meaning is a movement
const MOVES = {
  spread: (t, t0) => (i) => ({ dx: i * 15 * tween(t, t0 + 0.06, t0 + 0.8, ease.expoOut) }), // beyond: it needs more room than it has
  gather: (t, t0) => (i) => ({ dx: i * 44 * (1 - tween(t, t0, t0 + 0.6, ease.expoOut)) }), // within: it comes together
  rush: (t, t0) => (i) => ({ dx: (i * 40 + 260) * (1 - tween(t, t0 - 0.1, t0 + 0.26, ease.expoOut)) }), // sooner, faster: here before you expect it
};
function captions(c, t) {
  groups.forEach((g, n) => {
    if (t < start[n] - 0.16 || t > g.out + 0.2) return; const gone = g.end ? 0 : tween(t, g.out, g.out + 0.14, ease.leave); if (gone >= 1) return;
    g.l.forEach(([s, z, , move], i) => { const L = Ty.lay(c, s, z), y = rows[n][i];
      for (const { w, t: w0, at, green } of g.words[i]) { const p = tween(t, w0 - 0.08, w0 + 0.34, ease.expoOut), a = clamp(tween(t, w0 - 0.08, w0 + 0.08)) * (1 - gone); if (a <= 0.004) continue;
        Ty.letters(c, w, { x: M + L.xs[at], y: y + z * 0.24 * (1 - p) - 14 * gone, size: z, align: 'left', alpha: a, color: green ? GREEN : WHITE }, move ? MOVES[move](t, w0) : undefined); } });
  });
}

// ---------- labels: few, small, always in the same place ----------
const label = (c, s, x, y, a, color = WHITE, size = LABEL) => { if (a > 0.004) Ty.letters(c, s, { x, y, size, align: 'left', alpha: a, color, track: -0.06 }); };
const shown = (t, a, b) => tween(t, a, a + 0.35, smooth) * (1 - tween(t, b - 0.25, b, smooth));
const TOP = 190;
function labels(c, t) {
  let a = shown(t, 0.5, 3.1); label(c, 'Cleo Abram', M, 1620, a); label(c, 'Host, Huge Conversations', M, 1662, a * 0.72);
  a = shown(t, 8.2, 11.1); label(c, 'Jensen Huang', M, 1620, a); label(c, 'Founder and CEO, NVIDIA', M, 1662, a * 0.72);
  a = shown(t, 21.6, 28.75); if (a > 0.004) { const { x, y, r } = ringAt(t); Ty.arc(c, 'One lifetime', { x, y, r: r + 20, size: LABEL + 2, angle: -Math.PI / 2, alpha: a }); }
  label(c, 'One at a time', M, TOP, shown(t, 29.65, 30.95)); label(c, 'All at once', M, TOP, shown(t, 31.0, 32.0));
  label(c, 'Now', M, TOP, shown(t, 33.9, 35.3)); label(c, 'Tomorrow', M, TOP, shown(t, 36.1, 37.2), GREEN);
  label(c, 'Where it will be next', M, TOP, shown(t, 44.5, 46.25));
  a = tween(t, 48.3, 49.0, smooth); label(c, 'Jensen Huang with Cleo Abram', M, 1620, a); label(c, 'From Huge Conversations, January 2025', M, 1662, a * 0.72);
}

const cue = (t, type, gain = 1, pan = 0) => ({ t, type, gain: gain * 2, pan }); // doubled: sound.gain below turns the bed and the cues down together
export default F.defineFilm({
  title: 'Jensen Huang: time machine', width: W, height: H, fps: FPS, duration: TOTAL, seed: 7,
  plates: { path: './worlds/plates.mjs', rays: 1, every: 4 },
  fonts: [[700, 'Bold']].map(([weight, n]) => ({ family: FAM, weight, path: `fonts/NimbusSans-${n}.otf`, installed: 'Helvetica' })),
  chapters: [['A time machine?', 0, 3.2], ['The future, sooner', 3.2, 7.92], ['The scientist', 7.92, 14.88], ["A life's work", 14.88, 22.15], ['Beyond, then within', 22.15, 28.9], ['So much faster', 28.9, 32.1], ['Into the glasses', 32.1, 33.5], ['Weather', 33.5, 37.6], ['Virtual city', 37.6, 43.4], ['The car', 43.4, 46.4], ['Time travel', 46.4, TOTAL]],
  scenes: [{ id: 'film', from: 0, to: TOTAL + 1, draw(c, t) { if (!F.plate(c, W, H)) { c.fillStyle = '#0a0f10'; c.fillRect(0, 0, W, H); } } }],
  overlay(c, t) { captions(c, t); labels(c, t); },
  peaks: [{ from: 7.05, to: 7.5, samples: 8 }, { from: 26.65, to: 27.2, samples: 6 }, { from: 31.05, to: 31.5, samples: 8 }],
  music: { path: 'voice.wav', gain: 1 }, // the voice is the main track; the quiet bed below is made by the engine
  sound: { bed: true, bpm: 80, root: 45, gain: 0.135, chords: [[0, 7, 12, 16, 19], [-4, 3, 8, 12, 15], [-7, 0, 5, 9, 12], [-5, 2, 7, 11, 14]] },
  cues: [cue(4.3, 'whoosh', 0.7), cue(6.5, 'rise', 0.9), cue(7.35, 'whoosh', 1.2), cue(7.9, 'thud', 0.8), cue(11.6, 'whoosh', 0.5), cue(12.7, 'shimmer', 1.1), cue(18.35, 'whoosh', 1.0), cue(19.6, 'shimmer', 0.7), cue(21.6, 'chime', 0.9), cue(22.3, 'whoosh', 0.5), cue(24.95, 'whoosh', 0.8, 0.5), cue(26.7, 'rise', 0.8), cue(27.6, 'thud', 1.0), cue(29.2, 'whoosh', 0.9),
    ...[29.5, 29.8, 30.1, 30.4, 30.68].map((t, i) => cue(t, 'tick', 1.5, i % 2 ? 0.3 : -0.3)), cue(30.9, 'thud', 1.2), cue(30.95, 'shimmer', 1.1), cue(32.0, 'whoosh', 0.6), cue(32.85, 'whoosh', 1.3), cue(35.2, 'rise', 0.7), cue(37.2, 'whoosh', 1.2), cue(39.0, 'pop', 0.8), cue(40.3, 'rise', 0.9), cue(40.75, 'shimmer', 0.9), cue(43.5, 'whoosh', 0.9), cue(45.1, 'whoosh', 0.7, 0.4), cue(46.65, 'whoosh', 1.3), cue(47.55, 'thud', 1.1), cue(47.6, 'chime', 1.1)],
  post(c, t) { F.grain(c, 0.018, Math.round(t * FPS)); },
});
