// The opening pile: a lecture, then nine other apps slammed on top of it, one per hit in the music.
// Six are the apps of the film as they look before anyone helped; three exist only here: a budget, a group chat, an alert.
import * as F from '../../engine/index.js';
import { PI, TAU, rr, grad, path, ring, lift, text, WIN } from './kit.js';
import * as A from './apps.js';
const { hash } = F, I = A.ICO;
const ico = (c, n, x, y, s = 15, col = '#4a4a50', a = 1, width = 1.7) => F.icon(c, n, x, y, s, { color: col, alpha: a, width });
const box = (c, x, y, w, h, r, fill, edge) => { rr(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.lineWidth = 0.6; c.strokeStyle = edge; c.stroke(); } };

// ================= the budget =================
export const SHEET = { w: 640, h: 360, bar: 46 }, COL = [30, 190, 280, 370, 460, 640], ROW = [['', 'planned', 'spent', 'left', 'note'], ['rent', '640', '640', '0', 'due friday'], ['food', '160', '190', '-30', ''], ['phone', '18', '18', '0', ''], ['bus pass', '62', '62', '0', ''], ['books', '50', '74', '-24', 'return one?'], ['printer ink', '15', '41', '-26', 'how'], ['laundry', '20', '24', '-4', ''], ['gifts', '40', '49', '-9', ''], ['all of it', '1,005', '1,098', '-93', ''], ['coming in', '1,060', '1,060', '', ''], ['what is left', '55', '-38', '-93', '???']];
export const sheet = (c, z) => A.frame(c, z, { ...SHEET, fill: '#f3f5f3' }, () => {
  text(c, 'december budget', 82, 17.5, 13, { w: 700, align: 'left', a: 0.88 }); text(c, 'Edited just now', 82, 32, 10, { align: 'left', a: 0.5 });
  [[A.ICO.REPLY, 262], ['chart', 452], [I.SHARE, 590], ['search', 617]].forEach(([d, x]) => ico(c, d, x, 23, 16)); box(c, 290, 12, 142, 22, 6, '#e3e7e3'); ['B', 'I', '$', '%', '.00'].forEach((s, i) => text(c, s, 306 + i * 27.5, 23.3, 12, { w: i ? 500 : 700, a: 0.75 })); box(c, 478, 12, 92, 22, 6, '#1f8f4e'); text(c, 'Add a chart', 524, 23.3, 11, { col: '#fff', w: 600 });
  c.fillStyle = '#fff'; c.fillRect(0, 46, 640, 26); text(c, 'C13', 16, 59.3, 11, { align: 'left', a: 0.75 }); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(52, 51, 0.5, 16); text(c, 'fx', 66, 59.3, 11, { a: 0.4 }); text(c, '=C12-C11', 84, 59.3, 11, { align: 'left', a: 0.85 });
  c.fillStyle = '#f0f1f0'; c.fillRect(0, 72, 640, 18); c.fillRect(0, 72, 30, 300); c.fillStyle = '#d3ecdd'; c.fillRect(COL[2], 72, 90, 18); c.fillRect(0, 90 + 12 * 21, 30, 21); 'ABCDE'.split('').forEach((s, i) => text(c, s, (COL[i] + COL[i + 1]) / 2, 81.3, 9.5, { a: 0.55 }));
  c.fillStyle = 'rgba(0,0,0,0.11)'; for (let i = 0; i < 14; i++) c.fillRect(0, 90 + i * 21, 640, 0.5); COL.slice(0, 5).forEach((x) => c.fillRect(x, 72, 0.5, 300)); c.fillRect(0, 72, 640, 0.5);
  c.fillStyle = '#e8f5ec'; c.fillRect(30.5, 111.5, 610, 20.5); c.fillStyle = '#f6f6f6'; c.fillRect(30.5, 90 + 10 * 21 + 0.5, 610, 20.5);
  for (let r = 0; r < 13; r++) text(c, String(r + 1), 15, 101 + r * 21, 9.5, { a: 0.5 });
  ROW.forEach((v, r) => v.forEach((s, k) => { if (!s) return; const y = 122 + r * 21 - 0, neg = s[0] === '-', bold = !r || r > 8, num = k > 0 && k < 4; text(c, s, num ? COL[k + 1] - 8 : COL[k] + 8, y, 11.5, { align: num ? 'right' : 'left', w: bold ? 700 : 500, a: neg ? 1 : k === 4 && r ? 0.5 : 0.85, col: neg ? '#d0342c' : '#000' }); }));
  c.lineWidth = 1.6; c.strokeStyle = '#1f8f4e'; c.strokeRect(COL[2], 90 + 12 * 21, 90, 21); c.fillStyle = '#1f8f4e'; c.fillRect(COL[3] - 2.5, 90 + 13 * 21 - 2.5, 5, 5);
});

// ================= the group chat =================
export const CHAT = { w: 600, h: 372, bar: 46 }, GROUPS = [['study group', 'it is TUESDAY', '9:41', 24, '#8f7bff'], ['flat 4b', 'who ate my rice', '9:40', 7, '#ff8a3d'], ['landlord', 'did you get my email', '9:22', 2, '#e8863a'], ['mum', 'call me tonight x', '9:05', 3, '#ff5d8f'], ['football', 'no keeper again', 'Sun', 0, '#2f8a42']];
export const SAID = [['m', 'has anyone done question 4', '#8f7bff'], ['s', 'there is a question 4?', '#e8863a'], ['a', 'when is the test', '#2f8a42'], ['m', 'tuesday', '#8f7bff'], ['s', 'THIS tuesday??', '#e8863a'], ['m', 'it is TUESDAY', '#8f7bff']];
const face = (c, x, y, r, s, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); text(c, s, x, y + 0.3, r * 1.05, { col: '#fff', w: 700 }); };
// one message, where it lies in the window. box() of it is BUBBLE
export const bubbleBox = (c, i) => { c.font = F.font(12.5, 500); return { x: 220, y: 56 + i * 37, w: c.measureText(SAID[i][1]).width + 55, h: 35 }; };
export const said = (c, i) => { const [who, s, col] = SAID[i], y = 60 + i * 37, same = SAID[i + 1]?.[0] === who; c.font = F.font(12.5, 500); const w = c.measureText(s).width + 24; if (!same) face(c, 231, y + 18, 9, who, col); box(c, 247, y, w, 27, 13.5, '#e9e9ec'); text(c, s, 259, y + 13.9, 12.5, { align: 'left', a: 0.9 }); };
export const chat = (c, z, full = true) => A.frame(c, z, { ...CHAT, fill: '#f7f7f8' }, () => {
  c.fillStyle = '#eeeef0'; c.fillRect(0, 0, 208, CHAT.h); c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(207.5, 0, 0.5, CHAT.h); ico(c, I.PEN, 188, 23, 16); box(c, 12, 54, 184, 22, 6, '#e0e0e3'); ico(c, 'search', 24, 65, 12); text(c, 'Search', 35, 65.3, 11, { align: 'left', a: 0.42 });
  GROUPS.forEach(([n, s, at, k, col], i) => { const y = 84 + i * 55, on = !i; if (on) box(c, 8, y, 192, 50, 8, '#3380ff'); const ink = on ? '#fff' : '#000'; face(c, 33, y + 25, 16, n[0], on ? '#6a55e0' : col); text(c, n, 58, y + 17, 12.5, { w: 700, align: 'left', col: ink, a: 0.95 }); text(c, at, 192, y + 17, 10, { align: 'right', col: ink, a: on ? 0.85 : 0.45 }); text(c, s, 58, y + 34, 11, { align: 'left', col: ink, a: on ? 0.9 : 0.55 }); if (k) { const w = k > 9 ? 20 : 15; box(c, 193 - w, y + 26.5, w, 15, 7.5, on ? '#fff' : '#ff3b30'); text(c, String(k), 193 - w / 2, y + 34.4, 9.5, { col: on ? '#3380ff' : '#fff', w: 700 }); } });
  text(c, 'study group', 224, 17.5, 13, { w: 700, align: 'left', a: 0.88 }); text(c, '11 people, 3 typing', 224, 32, 10, { align: 'left', a: 0.5 }); ico(c, 'phone', 544, 23, 16); ico(c, 'M3.5 7h11v10h-11zM14.500 10.500l6-3v9l-6-3', 573, 23, 17);
  if (full) SAID.forEach((_, i) => said(c, i));
  face(c, 231, 300, 9, 'a', '#2f8a42'); box(c, 247, 284, 50, 25, 12.5, '#e9e9ec'); [0.6, 0.4, 0.25].forEach((a, i) => { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.arc(262 + i * 10, 296.5, 3, 0, TAU); c.fill(); });
  box(c, 252, 329, 310, 28, 14, '#fff', 'rgba(0,0,0,0.2)'); text(c, 'Message', 266, 343.3, 12, { align: 'left', a: 0.35 }); ico(c, A.ICO.PLUS, 232, 343, 16, '#77777d'); ico(c, 'mic', 580, 343, 15, '#77777d');
});

// ================= the alert =================
const ALERT = { w: 264, h: 236, bar: 0 };
const alert = (c, z) => { const { w, h } = ALERT; c.save(); lift(c, 0.4, 34, 14, z); c.fillStyle = '#f2f2f4'; rr(c, 0, 0, w, h, 16); c.fill(); c.restore(); rr(c, 0.25, 0.25, w - 0.5, h - 0.5, 16); c.lineWidth = 0.5; c.strokeStyle = 'rgba(0,0,0,0.28)'; c.stroke(); rr(c, 0.8, 0.8, w - 1.6, h - 1.6, 15.4); c.lineWidth = 0.6; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.stroke();
  c.save(); lift(c, 0.22, 5, 2, z); c.lineJoin = 'round'; c.lineWidth = 9; const tri = () => { c.beginPath(); c.moveTo(w / 2, 29); c.lineTo(w / 2 + 25, 71); c.lineTo(w / 2 - 25, 71); c.closePath(); }; tri(); c.strokeStyle = '#f5b301'; c.stroke(); c.restore(); tri(); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = c.fillStyle = grad(c, 0, 25, 0, 76, [[0, '#ffd84a'], [1, '#f7b200']]); c.stroke(); c.fill(); c.fillStyle = '#3a2c00'; rr(c, w / 2 - 2.6, 37, 5.2, 19, 2.6); c.fill(); c.beginPath(); c.arc(w / 2, 64, 3.1, 0, TAU); c.fill();
  text(c, 'Restart to finish updating', w / 2, 100, 13, { w: 700, a: 0.9 }); text(c, 'This computer will restart by itself', w / 2, 122, 11, { a: 0.75 }); text(c, 'in 59 seconds. Save your work.', w / 2, 137, 11, { a: 0.75 });
  box(c, 16, 158, w - 32, 28, 7, grad(c, 0, 158, 0, 186, [[0, '#3f97ff'], [1, '#1a78f5']])); text(c, 'Restart now', w / 2, 172.4, 13, { col: '#fff' }); box(c, 16, 193, w - 32, 28, 7, '#dfdfe3'); text(c, 'Remind me in a minute', w / 2, 207.4, 13, { a: 0.85 }); };

// ================= the notes, before anyone helped =================
const todo = (c) => { A.notes(c, []); ['find the right room', 'learn eleven names', 'pay the deposit', 'answer everyone', 'sleep'].forEach((s, i) => { const y = A.NOTE.ey + 2 + i * 33; ring(c, A.NOTE.ex + 8, y, 7, 1.2, i ? '#b0b0b6' : '#e0a100'); if (!i) { c.fillStyle = '#e0a100'; c.beginPath(); c.arc(A.NOTE.ex + 8, y, 4.6, 0, TAU); c.fill(); } text(c, s, A.NOTE.ex + 24, y + 0.5, 15, { align: 'left', a: i ? 0.88 : 0.4 }); }); };

// where each one lands: the middle, in film pixels; the turn; where it comes from
export const WINDOWS = [
  { key: 'lecture', ...WIN, x: 1335, y: 540, r: 0 },
  { key: 'mail', ...A.MAIL, draw: (c) => A.mail(c), x: 1392, y: 452, r: 0.035, from: [430, -1010] },
  { key: 'calendar', ...A.CAL, draw: (c) => A.calendar(c), x: 1452, y: 648, r: -0.045, from: [700, -900] },
  { key: 'lease', ...A.PDF, draw: (c) => A.pdf(c), x: 1372, y: 520, r: 0.055, from: [520, -980] },
  { key: 'beat', ...A.BEAT, draw: (c) => A.beats(c, {}), x: 1478, y: 596, r: -0.03, from: [820, -760], dark: true },
  { key: 'sheet', ...SHEET, draw: sheet, x: 1404, y: 410, r: -0.06, from: [380, -900] },
  { key: 'chat', ...CHAT, draw: (c, z) => chat(c, z), x: 1366, y: 690, r: 0.05, from: [860, -640] },
  { key: 'web', ...A.WEB, draw: (c) => A.web(c), x: 1512, y: 500, r: 0.028, from: [460, -980] },
  { key: 'notes', ...A.NOTE, draw: todo, x: 1400, y: 610, r: -0.05, from: [760, -860] },
  { key: 'alert', ...ALERT, draw: alert, x: 1378, y: 520, r: 0.04, from: [240, -860] },
];
const DULL = { beat: ['#2b2c30', '#55555a'], web: ['#dfe1e6', '#c3c6cc'], mail: ['#f1f1f3', '#cfcfd1'] };
export function show(c, w, front) { // a kept picture of the window; its three buttons go grey once something lies on top
  A.kept(c, 'pile ' + w.key, w.w, w.h, w.draw, 1); if (front || !w.bar) return;
  for (let i = 0; i < 3; i++) { c.fillStyle = (DULL[w.key] || ['', '#cfcfd1'])[1]; c.beginPath(); c.arc(16 + i * 20, w.bar / 2, 6.15, 0, TAU); c.fill(); }
}
