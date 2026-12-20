// Three sheets drawn from the real film: camera and object paths, match cuts, and the type moves.
import { loadFilm, makeFrameRenderer } from '../../engine/host.mjs';
import { createCanvas } from '../../../../flowreel/node_modules/@napi-rs/canvas/index.js';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import * as F from '../../engine/index.js';
import { T } from './film.js';
const K = 0.34, film = await loadFilm('film.js', K), R = makeFrameRenderer(film, K, { maxSamples: 12 }), FW = R.width, FH = R.height, { ease, lerp, clamp } = F;
const shot = (t, blur = true) => { const s = createCanvas(FW, FH); s.getContext('2d').drawImage(R.frame(Math.round(t * 30), blur ? undefined : 1), 0, 0); return s; };
const INK = '#14040f', SUB = '#6a4a5d', PAPER = '#f5eff2', OBJ = '#d8ff3e', CAM = '#4fe3ff', MAG = '#b01d74';
mkdirSync('sheets', { recursive: true });
const f = (o, size, bold = true) => { o.font = F.font(size, bold ? 700 : 500, bold ? 'Helvetica' : 'Inter'); o.letterSpacing = bold ? `${-0.045 * size}px` : '0px'; };
const tx = (o, s, x, y, size, { bold = true, col = INK, w = 1e9, lh = 1.28, align = 'left' } = {}) => { f(o, size, bold); o.fillStyle = col; o.textAlign = align; o.textBaseline = 'alphabetic'; let line = '', n = 0; for (const v of s.split(' ')) { const j = line ? line + ' ' + v : v; if (o.measureText(j).width > w && line) { o.fillText(line, x, y + n++ * size * lh); line = v; } else line = j; } o.fillText(line, x, y + n++ * size * lh); return y + n * size * lh; };
const put = (o, c, x, y, w, dim = 0) => { const h = w * FH / FW; o.save(); F.rr(o, x, y, w, h, 14); o.clip(); o.imageSmoothingQuality = 'high'; o.drawImage(c, x, y, w, h); if (dim) { o.fillStyle = `rgba(8,2,6,${dim})`; o.fillRect(x, y, w, h); } o.restore(); return h; };
// one arrow along film coordinates, bending by `b` pixels
function arrow(o, x, y, k, [x0, y0, x1, y1, b = 0], col, lw = 5, dash = null) {
  const P = (a, q) => [x + a * k, y + q * k], [ax, ay] = P(x0, y0), [bx, by] = P(x1, y1), dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), mx = (ax + bx) / 2 - dy / L * b * k, my = (ay + by) / 2 + dx / L * b * k;
  o.save(); o.strokeStyle = o.fillStyle = col; o.lineWidth = lw; o.lineCap = 'round'; o.lineJoin = 'round'; if (dash) o.setLineDash(dash); const a = Math.atan2(by - my, bx - mx), h = lw * 3.4; o.beginPath(); o.moveTo(ax, ay); o.quadraticCurveTo(mx, my, bx - Math.cos(a) * h * 0.8, by - Math.sin(a) * h * 0.8); o.stroke(); o.setLineDash([]);
  o.beginPath(); o.moveTo(bx, by); o.lineTo(bx - Math.cos(a - 0.45) * h, by - Math.sin(a - 0.45) * h); o.lineTo(bx - Math.cos(a + 0.45) * h, by - Math.sin(a + 0.45) * h); o.closePath(); o.fill(); o.restore();
}
const tag = (o, x, y, k, [s, a, q, col = OBJ, al = 'left']) => { f(o, 19); const w = o.measureText(s).width + 18, X = x + a * k - (al === 'right' ? w : al === 'center' ? w / 2 : 0), Y = y + q * k; o.fillStyle = col; F.rr(o, X, Y - 15, w, 30, 8); o.fill(); o.fillStyle = '#0a0307'; o.textAlign = 'left'; o.textBaseline = 'middle'; o.fillText(s, X + 9, Y + 1); };
const box = (o, x, y, k, [a, q, w, h, r = 20], dash = [9, 7]) => { o.save(); o.strokeStyle = OBJ; o.lineWidth = 3; o.setLineDash(dash); F.rr(o, x + (a - w / 2) * k, y + (q - h / 2) * k, w * k, h * k, r * k); o.stroke(); o.restore(); };
const circ = (o, x, y, k, [a, q, r], dash = [9, 7]) => { o.save(); o.strokeStyle = OBJ; o.lineWidth = 3; o.setLineDash(dash); o.beginPath(); o.arc(x + a * k, y + q * k, r * k, 0, 7); o.stroke(); o.restore(); };
const sheet = (w, h, title, sub) => { const s = createCanvas(w, h), o = s.getContext('2d'); o.fillStyle = PAPER; o.fillRect(0, 0, w, h); tx(o, title, 48, 92, 62); tx(o, sub, 48, 138, 26, { bold: false, col: SUB }); return [s, o]; };

// ========== sheet 1: scenes with motion paths ==========
{
  const S = [
    ['1', 'The pile gets punched down', '0.0 to 3.2 s', 2.22, 'Every line lands in the same place and knocks the pile toward the bottom. "You post and post and post."', { a: [[200, 60, 200, 900], [880, 60, 880, 700], [960, 1180, 960, 1560]], t: [['next line falls in', 240, 560], ['pile drops', 940, 1640, OBJ, 'right']] }, [0.5, 2.7]],
    ['2', 'One worked', '3.2 to 5.0 s', 4.14, 'One post stays lit and grows. Its likes, views, saves, shares and graphs fly out from behind it and settle on the grid.', { a: [[420, 620, 230, 420], [680, 620, 850, 420], [420, 1060, 230, 1230], [680, 1060, 860, 1230]], b: [[540, 802, 440, 550]], t: [['numbers fly out', 540, 560, OBJ, 'center']] }, [3.5, 4.85]],
    ['3', 'Camera whip: WHY?', '5.0 to 6.1 s', 5.27, 'The camera tears sideways past a blur of posts and stops dead on WHY?. The letters catch up one after another.', { c: [[90, 960, 990, 960]], t: [['camera whips right', 540, 880, CAM, 'center']] }, [5.17, 5.5]],
    ['4', 'The dot falls', '6.1 to 9.5 s', 8.2, 'The question mark\'s own square dot rounds off, comes loose and drops, pulling a line. Four reasons shoot out of it.', { a: [[540, 1130, 540, 1700], [620, 900, 980, 900]], c: [[60, 420, 60, 1700]], t: [['camera dives', 90, 1780, CAM], ['words shoot out', 620, 830]] }, [6.05, 6.45]],
    ['5', 'Inside the sphere: the product', '9.5 to 12.7 s', 11.25, 'The sphere opens onto a Rosaville screen. A bar steps down the list, the score is measured again each time, and it stops on Hook.', { a: [[1010, 1000, 1010, 1270], [850, 830, 850, 600]], b: [[540, 1142, 900, 137]], t: [['bar steps down', 975, 1360, OBJ, 'right'], ['score re-measures', 975, 560, OBJ, 'right']] }, [9.95, 12.1]],
    ['6', 'Know what to film, say, post', '12.7 to 16.1 s', 14.2, 'The chosen row stretches into a line. Its dot opens into four tiles that turn with every word, then slam into a new post.', { a: [[640, 900, 720, 820, -50], [960, 1290, 880, 1370, -50]], c: [[90, 1640, 990, 1640]], t: [['camera right', 90, 1560, CAM], ['tiles turn', 770, 1460, OBJ, 'center'], ['word swaps', 520, 620]] }, [13.2, 15.6]],
    ['7', 'Words become a wheel', '16.1 to 18.3 s', 17.55, 'Dark closes in around the post. Four white words and four coloured arcs circle it, faster and faster, until they blur into a ring.', { a: [[860, 640, 900, 1130, -90], [220, 1160, 180, 670, -90]], ci: [[540, 900, 470]], t: [['spin speeds up', 540, 330, OBJ, 'center']] }, [16.4, 18.2]],
    ['8', 'Ring to logo', '18.3 to 21.6 s', 18.8, 'The ring breaks into four arcs and the arcs curl into petals. The mark slides to the left margin and opens into the name.', { a: [[200, 560, 400, 760, 30], [880, 560, 680, 760, -30], [880, 1240, 680, 1040, 30], [200, 1240, 400, 1040, -30]], t: [['four petals lock', 540, 420, OBJ, 'center']] }, [19.2, 21.0]],
  ];
  const BW = 330, SWd = 158, CW = BW + SWd + 16, G = 44, M = 48, BH = BW * FH / FW, wT = M * 2 + CW * 3 + G * 2, hT = 190 + 3 * (BH + 260) + 10, [s, o] = sheet(wT, hT, 'One shot, eight scenes, 21.6 seconds', 'Blue is the camera. Yellow is what moves in the picture. Every frame is taken from the moving storyboard.');
  S.forEach(([n, title, time, t, text, D, small], i) => {
    const x = M + (i % 3) * (CW + G), y = 190 + Math.floor(i / 3) * (BH + 260), k = BW / 1080; put(o, shot(t), x, y, BW, 0.3);
    (D.b || []).forEach((b) => box(o, x, y, k, b)); (D.ci || []).forEach((b) => circ(o, x, y, k, b)); (D.c || []).forEach((a) => arrow(o, x, y, k, a, CAM, 9)); (D.a || []).forEach((a) => arrow(o, x, y, k, a, OBJ, 5)); (D.t || []).forEach((a) => tag(o, x, y, k, a));
    small.forEach((q, j) => put(o, shot(q), x + BW + 16, y + j * (SWd * FH / FW + 24), SWd));
    tx(o, `${n}. ${title}`, x, y + BH + 46, 32); tx(o, time, x, y + BH + 78, 21, { bold: false, col: MAG }); tx(o, text, x, y + BH + 110, 22, { bold: false, col: SUB, w: CW });
  });
  // the eighth cell: measured rhythm
  const { e, l } = JSON.parse(readFileSync('energy.json')), x = M + 2 * (CW + G), y = 190 + 2 * (BH + 260), w = CW, h = 250, N = e.length, sm = (a, i, r = 4) => { let q = 0, n = 0; for (let j = Math.max(0, i - r); j <= Math.min(N - 1, i + r); j++) { q += a[j]; n++; } return q / n; };
  tx(o, 'Rhythm, measured', x, y + 30, 32); tx(o, 'How much the picture moves', x, y + 68, 21, { bold: false, col: SUB });
  const top = y + 90; o.fillStyle = '#e9dde4'; F.rr(o, x, top, w, h, 12); o.fill(); o.beginPath(); o.moveTo(x, top + h); for (let i = 0; i < N; i++) o.lineTo(x + i / (N - 1) * w, top + h - Math.min(1, sm(e, i) / 26) * (h - 24)); o.lineTo(x + w, top + h); o.closePath(); o.fillStyle = MAG; o.fill();
  [['punch', 2.2], ['whip', 5.27], ['dive', 10.05], ['pan', 13.1], ['dark', 16.4]].forEach(([q, t]) => { const X = x + t / 21.6 * w; tx(o, q, X, top + h - Math.min(1, sm(e, Math.round(t * 30)) / 26) * (h - 24) - 8, 18, { align: 'center', col: INK }); });
  tx(o, 'How bright the picture is', x, top + h + 44, 21, { bold: false, col: SUB }); const t2 = top + h + 60; for (let i = 0; i < w; i++) { const v = Math.round(clamp(sm(l, Math.floor(i / w * N), 3) / 80) * 255); o.fillStyle = F.rgba(F.mixColor('#0a0307', '#ff9fd0', v / 255)); o.fillRect(x + i, t2, 1.5, 56); }
  tx(o, '0 s', x, t2 + 84, 18, { bold: false, col: SUB }); tx(o, '21.6 s', x + w, t2 + 84, 18, { bold: false, col: SUB, align: 'right' });
  writeFileSync('sheets/1-scenes-and-motion.png', s.toBuffer('image/png'));
}
// ========== sheet 2: match cuts ==========
{
  const X = [
    ['Tile to post', 'The last tile to land is the post that worked.', [3.3, 3.52, 3.72], [['box', [540, 1085, 120, 130]], ['box', [540, 1030, 190, 220]], ['box', [540, 802, 470, 580]]]],
    ['Whip to WHY?', 'The camera tears sideways. Speed hides the cut.', [5.14, 5.27, 5.4], [['none'], ['none'], ['box', [510, 945, 700, 190]]]],
    ['Dot to line', 'The dot of the question mark is the dot that falls.', [5.6, 6.04, 6.5], [['circ', [540, 997, 50]], ['circ', [540, 1020, 60]], ['circ', [540, 1010, 60]]]],
    ['Line to world', 'The sphere at the end of the line is the next scene.', [9.2, 9.87, 10.02], [['circ', [540, 1120, 140]], ['circ', [540, 960, 270]], ['none']]],
    ['Row to line', 'The chosen row stretches into a line. Its dot opens into tiles.', [12.75, 13.3, 13.72], [['box', [540, 1300, 1000, 150]], ['circ', [880, 1040, 70]], ['box', [760, 1035, 470, 470]]]],
    ['Tiles to post', 'Four tiles slam shut and become the next post.', [15.2, 15.56, 15.78], [['box', [760, 1030, 480, 480]], ['box', [770, 1000, 480, 560]], ['box', [770, 985, 490, 600]]]],
    ['Words to logo', 'A wheel of words, a ring, four petals, the mark.', [17.55, 18.2, 19.05], [['circ', [540, 900, 440]], ['circ', [540, 900, 440]], ['circ', [540, 900, 270]]]],
  ];
  const w = 246, h = w * FH / FW, G = 62, M = 48, g = 10, W2 = M * 2 + 7 * w + 6 * 30, [s, o] = sheet(W2, 190 + 3 * (h + g) + 150, 'Seven scene changes, no plain cuts', 'Read each column from top to bottom. Yellow marks the shape that carries you across. In the whip, speed does it.');
  X.forEach(([title, text, ts, marks], i) => { const x = M + i * (w + 30), k = w / 1080; ts.forEach((t, j) => { const y = 190 + j * (h + g); put(o, shot(t), x, y, w, 0.12); const [a, v] = marks[j]; if (a === 'box') box(o, x, y, k, [...v, 30], []); if (a === 'circ') circ(o, x, y, k, v, []); }); const y = 190 + 3 * (h + g) + 32; tx(o, `${i + 1}. ${title}`, x, y, 27); tx(o, text, x, y + 32, 19, { bold: false, col: SUB, w }); });
  writeFileSync('sheets/2-match-cuts.png', s.toBuffer('image/png'));
}
// ========== sheet 3: type ==========
{
  const Y = [ // name, what, times, crop [x, y, w, h] in film pixels, letters, gap s, length s, curve
    ['Drop', 'Letters fall under gravity and land on the left margin.', [0.28, 0.36, 0.42, 0.48, 0.66], [40, 820, 800, 560], 'You post', 0.028, 0.3, ease.leave],
    ['Tighten', 'Letters rush in from far apart until the spacing locks at -60.', [3.63, 3.67, 3.7, 3.77, 4.0], [0, 1380, 1080, 260], 'One worked.', 0, 0.5, ease.expoOut],
    ['Drag', 'The camera stops first. The letters pile in behind it.', [5.32, 5.36, 5.4, 5.45, 5.6], [0, 740, 1080, 440], 'WHY?', 0.03, 0.48, ease.expoOut],
    ['Shoot', 'Letters fire out of the line like a tape, stretched by speed.', [8.04, 8.07, 8.1, 8.16, 8.3], [320, 700, 760, 560], 'Hook', 0.022, 0.45, ease.expoOut],
    ['Re-measure', 'The score rolls to a new value each time the bar moves.', [10.8, 11.05, 11.2, 11.45, 11.9], [530, 330, 520, 560], '1.6×', 0, 0.55, ease.arriveLong],
    ['Swap', 'The sentence stays. The last word is pushed out by the next.', [14.0, 14.14, 14.2, 14.26, 14.5], [40, 320, 860, 340], 'film. say. post.', 0.024, 0.42, ease.expoOut],
    ['Orbit', 'Words run around a circle until they smear into a ring.', [16.8, 17.4, 17.75, 18.0, 18.2], [0, 360, 1080, 1080], 'Format Topic Hook Style', 0, 1.5, ease.leaveHard],
  ];
  const M = 48, cw = 300, rowH = 238, left = 400, right = 330, W3 = M * 2 + left + 5 * (cw + 10) + right, [s, o] = sheet(W3, 200 + Y.length * (rowH + 22) + 20, 'Seven ways the type moves', 'Helvetica Bold, letter spacing -60, always white. Rows read left to right. The curve shows how the move speeds up or settles, the bars show when each letter goes.');
  Y.forEach(([name, what, ts, [a, q, cW, cH], word, gap, len, curve], i) => {
    const y = 190 + i * (rowH + 22); tx(o, name, M, y + 62, 62); tx(o, what, M, y + 102, 23, { bold: false, col: SUB, w: left - 50 });
    ts.forEach((t, j) => { const c = shot(t), x = M + left + j * (cw + 10), k = Math.min(cw / cW, rowH / cH) < cw / cW ? rowH / cH : cw / cW; o.save(); F.rr(o, x, y, cw, rowH, 12); o.clip(); o.fillStyle = '#0a0307'; o.fillRect(x, y, cw, rowH); const z = Math.max(cw / cW, rowH / cH), vw = cw / z, vh = rowH / z, zz = cH * cw / cW >= rowH ? rowH / cH : cw / cW; const dw = cW * zz, hh = rowH / zz, ww = cw / zz, sx = a + cW / 2 - ww / 2, sy = q + cH / 2 - hh / 2; o.drawImage(c, sx * K, sy * K, ww * K, hh * K, x, y, cw, rowH); o.restore(); });
    const x = M + left + 5 * (cw + 10) + 24, pw = right - 30, ph = 106; o.strokeStyle = '#d9c8d1'; o.lineWidth = 2; F.rr(o, x, y, pw, ph, 10); o.stroke(); o.strokeStyle = MAG; o.lineWidth = 5; o.lineCap = 'round'; o.beginPath(); for (let n = 0; n <= 60; n++) { const u = n / 60; o[n ? 'lineTo' : 'moveTo'](x + 12 + u * (pw - 24), y + ph - 12 - curve(u) * (ph - 24)); } o.stroke();
    const ch = [...word].filter((v) => v !== ' ').slice(0, 10), tot = len + gap * (ch.length - 1), bh = Math.min(11, 92 / ch.length - 2); ch.forEach((_, n) => { o.fillStyle = INK; F.rr(o, x + n * gap / tot * pw, y + ph + 14 + n * (bh + 2), len / tot * pw, bh, 3); o.fill(); }); tx(o, `${Math.round(tot * 30)} frames`, x + pw, y + rowH, 19, { bold: false, col: MAG, align: 'right' });
  });
  writeFileSync('sheets/3-type-moves.png', s.toBuffer('image/png'));
}
// ========== sheet 4: the grid ==========
{
  const X = [[2.7, 'Pile', 'Words and posts share one left edge.'], [4.98, 'One worked', 'Every card is one or two columns wide.'], [5.8, 'WHY?', 'The word sets the size: its dot sits on the centre line.'], [10.72, 'Product', 'The post and the meter take two columns each.'], [14.0, 'Know what', 'Words top left, tiles bottom right, air between.'], [21, 'Logo', 'Everything hangs from the left margin.']];
  const w = 360, h = w * FH / FW, g = 30, M0 = 48, k = w / 1080, [s, o] = sheet(M0 * 2 + 6 * w + 5 * g, 190 + h + 170, 'One grid under everything', 'Four columns, wide margins, type flush left. The space around the words is part of the layout.');
  X.forEach(([t, title, text], i) => { const x = M0 + i * (w + g); put(o, shot(t, false), x, 190, w); o.save(); F.rr(o, x, 190, w, h, 14); o.clip(); for (let j = 0; j < 4; j++) { const X0 = x + (90 + j * 230) * k; o.fillStyle = 'rgba(79,227,255,0.13)'; o.fillRect(X0, 190, 210 * k, h); o.fillStyle = 'rgba(79,227,255,0.7)'; o.fillRect(X0, 190, 1.5, h); o.fillRect(X0 + 210 * k - 1.5, 190, 1.5, h); } o.restore(); tx(o, title, x, 190 + h + 44, 32); tx(o, text, x, 190 + h + 78, 22, { bold: false, col: SUB, w }); });
  writeFileSync('sheets/4-grid.png', s.toBuffer('image/png'));
}
