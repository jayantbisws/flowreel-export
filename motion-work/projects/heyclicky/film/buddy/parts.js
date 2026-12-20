// Every window on its own, to check the details: one a second.   node ../../engine/still.mjs parts.js --at 0.5,1.5 --scale 1 --out dir/
import * as F from '../../engine/index.js'; import * as K from './kit.js'; import * as A from './apps.js';
const { W, H, Z } = K, put = (c, w, h, fn) => { c.save(); c.translate(W / 2 - w * Z / 2, 94); c.scale(Z, Z); fn(); c.restore(); };
const P = [
  (c) => put(c, A.BEAT.w, A.BEAT.h, () => A.beats(c, { lit: 3, press: 2 })), (c) => put(c, A.CAL.w, A.CAL.h, () => { A.calendar(c); [2, 3].forEach((r) => { const d = A.day(r, 0); A.event(c, d.x, d.y, A.CAL.cw, 'quiz me', ['#3380ff', '#ffffff']); }); }),
  (c) => { c.save(); c.scale(Z, Z); A.FILES.forEach((_, i) => { c.save(); c.translate(40 + (i % 8) * 105 - 0, 60 + Math.floor(i / 8) * 90); A.icon(c, i); c.restore(); }); A.FOLDERS.forEach((s, i) => { c.save(); c.translate(120 + i * 130, 380); A.folder(c, 0, 0, 1, i === 1 ? 1 : 0); A.named(c, s); c.restore(); }); c.restore(); },
  (c) => put(c, A.PDF.w, A.PDF.h, () => A.pdf(c)), (c) => put(c, A.WEB.w, A.WEB.h, () => A.web(c)), (c) => put(c, A.NOTE.w, A.NOTE.h, () => A.notes(c, [1, 1, 1, 1, 0.6])), (c) => put(c, A.MAIL.w, A.MAIL.h, () => A.mail(c, [1, 0, 0])),
  (c) => [0, 1, 2].forEach((n) => { c.save(); c.translate(40 + n * 620, 200 + n * 90); c.scale(Z, Z); A.letter(c, n, 0.4 + n * 0.3); c.restore(); }),
];
const images = { land: 'assets/land.jpg' }; for (let i = 0; i < 6; i++) images['photo' + i] = `assets/photo${i}.jpg`;
export const fonts = [['TeX', 400, 'MathJax_Main-Regular.otf'], ['TeX Italic', 400, 'MathJax_Math-Italic.otf'], ['Paper', 400, 'LiberationSerif-Regular.ttf'], ['Paper', 700, 'LiberationSerif-Bold.ttf'], ['World', 400, 'DroidSansFallbackFull.ttf'], ['World2', 400, 'DejaVuSans.ttf']].map(([family, weight, f]) => ({ family, weight, path: 'assets/' + f }));
export default F.defineFilm({ title: 'parts', duration: P.length, fps: 60, seed: 1, width: W, height: H, images, fonts, scenes: [{ id: 'p', from: 0, to: 99, draw: (c, t) => { K.land(c, 0); c.save(); c.scale(Z, Z); A.menuBar(c, 'Beats', ['File', 'Edit', 'View', 'Track', 'Window', 'Help']); A.notch(c); c.restore(); P[Math.floor(t)](c); } }] });
