// Bakes the film into plain layers for the raea project (raea/media): PNG layers + a per-frame timeline table.
// raea's page engine is not Chrome, so everything that needs masks, blur or canvas is baked here once.
//   node tools/bake.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'raea/media');
fs.mkdirSync(path.join(OUT, 'mark'), { recursive: true });

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--force-device-scale-factor=1', '--window-size=1960,1200', '--force-color-profile=srgb'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('http://localhost:8791/film.html?render');
await page.waitForFunction('window.ready === true', null, { timeout: 120000 });

const save = (name, dataUrl) => fs.writeFileSync(path.join(OUT, name), Buffer.from(dataUrl.split(',')[1], 'base64'));

// static layers
const layers = await page.evaluate(() => {
  const FPS = 30, N = Math.round(T * FPS), S = 0.75;           // S: baked layer scale relative to the working canvases
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
  const out = {};
  // rocket, cropped to its box
  const rk = $('rocket'), rd = rk.getContext('2d').getImageData(0, 0, W0, SPLIT_Y).data;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < SPLIT_Y; y++) for (let x = 0; x < W0; x++) if (rd[(y * W0 + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 -= 2; y0 = Math.max(0, y0 - 2); x1 = Math.min(W0 - 1, x1 + 2); y1 += 2;
  const rc = mk(x1 - x0 + 1, y1 - y0 + 1); rc.getContext('2d').drawImage(rk, -x0, -y0);
  out.rocket = rc.toDataURL('image/png');
  // wordmark lines
  for (const id of ['word1', 'word2']) out[id] = $(id).toDataURL('image/png');
  // subscribe line as a picture (no font needed on the render machine)
  const uc = mk(1400, 90), ug = uc.getContext('2d'); ug.font = '400 62px Outfit'; ug.fillStyle = '#152266'; ug.textAlign = 'center'; ug.textBaseline = 'middle';
  ug.letterSpacing = '2.8px'; ug.fillText('Subscribe at www.PlanetNormal.co.uk', 700, 45);
  out.url = uc.toDataURL('image/png');
  // glow and haze, blur baked in (unit radius = 256 px)
  const gc = mk(1024, 1024), gg = gc.getContext('2d'); gg.filter = 'blur(8px)';
  let gr = gg.createRadialGradient(512, 512, 0, 512, 512, 456);
  [[0, 'rgba(255,90,115,.95)'], [.54, 'rgba(236,52,80,.9)'], [.63, 'rgba(222,50,74,.5)'], [.80, 'rgba(230,70,95,.18)'], [1, 'rgba(230,70,95,0)']].forEach(([p, c]) => gr.addColorStop(p, c));
  gg.fillStyle = gr; gg.fillRect(0, 0, 1024, 1024); out.glow = gc.toDataURL('image/png');
  const hc = mk(512, 512), hg = hc.getContext('2d'); gr = hg.createRadialGradient(256, 256, 0, 256, 256, 256);
  [[0, 'rgba(70,90,220,.16)'], [.5, 'rgba(90,100,220,.07)'], [1, 'rgba(90,100,220,0)']].forEach(([p, c]) => gr.addColorStop(p, c));
  hg.fillStyle = gr; hg.fillRect(0, 0, 512, 512); out.haze = hc.toDataURL('image/png');
  // background with vignette
  const bc = mk(1920, 1080), bg = bc.getContext('2d');
  bg.save(); bg.translate(960, 497); bg.scale(1920 * .70, 1080 * .85); gr = bg.createRadialGradient(0, 0, 0, 0, 0, 1);
  [[0, '#FCFAF3'], [.45, '#F5F1E6'], [1, '#E9E2D1']].forEach(([p, c]) => gr.addColorStop(p, c)); bg.fillStyle = gr; bg.fillRect(-2, -2, 4, 4); bg.restore();
  bg.save(); bg.translate(960, 540); bg.scale(1920 * .72, 1080 * .72); gr = bg.createRadialGradient(0, 0, 0, 0, 0, 1);
  [[0, 'rgba(120,96,60,0)'], [.55, 'rgba(120,96,60,0)'], [1, 'rgba(120,96,60,.20)']].forEach(([p, c]) => gr.addColorStop(p, c)); bg.fillStyle = gr; bg.fillRect(-2, -2, 4, 4); bg.restore();
  out.bg = bc.toDataURL('image/jpeg', 0.97);
  // grain sheet, larger than the frame so it can be shifted every frame
  const nc = mk(2176, 1336), ng = nc.getContext('2d'), im = ng.createImageData(nc.width, nc.height), rn = mulberry32(99);
  for (let i = 0; i < im.data.length; i += 4) { const v = rn(), dark = rn() < .6; im.data[i] = im.data[i + 1] = im.data[i + 2] = dark ? 30 : 255; im.data[i + 3] = v * v * (dark ? 52 : 44) * .9; }
  ng.putImageData(im, 0, 0); out.grain = nc.toDataURL('image/png');

  // per-frame numbers, all in 1920x1080 frame pixels
  const tl = [];
  for (let f = 0; f < N; f++) {
    const t = f / FPS, c = camAt(t), px = c.tx + cx * c.s, py = c.ty + cy * c.s, Rf = R * c.s;
    const flare = hit(t, T_HIT, 3.2) + 0.45 * hit(t, 3.7, 2.6);
    const gI = Math.min(1, 0.66 * out3(seg(t, 0, T_HIT)) + 0.5 * flare), gR = Rf * 1.78 * (1 + 0.07 * flare);
    const u = io(seg(t, T_ORBIT0, T_ORBIT1));
    let rocket = null;
    if (t >= T_ORBIT0) {
      const p = pathAt(u), rot = (p.ang - PATH[PATH.length - 1].ang) * Math.PI / 180, sc = (u < 1 ? 0.22 + 0.78 * smooth(u) : 1) * c.s;
      // matrix placing the cropped rocket picture: frame = cam( p + R(rot)*sc0*(local + crop - anchor) )
      const a = Math.cos(rot) * sc, b = Math.sin(rot) * sc, ox = x0 - AX, oy = y0 - AY;
      rocket = { m: [a, b, -b, a, c.tx + p.x * c.s + a * ox - b * oy, c.ty + p.y * c.s + b * ox + a * oy].map(v => +v.toFixed(4)), o: +(u < 1 ? seg(u, 0, 0.05) : 1).toFixed(3) };
    }
    const h1 = LINE_Y - SPLIT_Y, h2 = H0 - LINE_Y, eu = out3(seg(t, T_URL, T_URL + .55)), g2 = mulberry32(1000 + f);
    tl.push({
      cam: [c.s, c.tx, c.ty].map(v => +v.toFixed(5)), z: +c.z.toFixed(5),
      planet: [px, py, Rf].map(v => +v.toFixed(3)),
      glow: [px + Rf * .075, py + Rf * .075, gR, gI].map(v => +v.toFixed(4)), haze: +(0.9 * out3(seg(t, 0, 1))).toFixed(4),
      rocket,
      w1: +((1 - expo(seg(t, T_W1, T_W1 + .8))) * h1 * 1.05).toFixed(2), w2: +((1 - expo(seg(t, T_W2, T_W2 + .8))) * h2 * 1.05).toFixed(2),
      url: [c.tx + W0 / 2 * c.s, c.ty + (H0 + 150) * c.s + (1 - eu) * 16, 0.86 * eu].map(v => +v.toFixed(3)),
      fade: +(1 - out3(seg(t, 0, .3))).toFixed(4), grain: [Math.floor(g2() * 256), Math.floor(g2() * 256)],
    });
  }
  out.meta = { fps: FPS, frames: N, W0, H0, SPLIT_Y, LINE_Y, S, markFrames: Math.round(T_ORBIT1 * FPS) + 1, rocketSize: [rc.width, rc.height], timeline: tl };
  return out;
});
for (const k of ['rocket', 'word1', 'word2', 'url', 'glow', 'haze', 'grain']) save(k + '.png', layers[k]);
save('bg.jpg', layers.bg);

// planet + ring for each frame until the ring is complete (light sweep, ring draw-on, slot opening): one PNG per frame
const { markFrames, S } = layers.meta;
for (let f = 0; f < markFrames; f++) {
  const url = await page.evaluate(([f, S]) => {
    const t = f / 30, c = document.createElement('canvas'); c.width = Math.round(W0 * S); c.height = Math.round(SPLIT_Y * S);
    const g = c.getContext('2d'); g.scale(S, S);
    const lit = out3(seg(t, T_HIT, T_HIT + 0.48)), u = io(seg(t, T_ORBIT0, T_ORBIT1));
    const wedge = (from, to) => { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 4000, from * Math.PI / 180, to * Math.PI / 180); g.closePath(); g.clip(); };
    let th = 198;
    if (t >= T_ORBIT0 && u < 1) { const p = pathAt(u); th = Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI; if (th < -90) th += 360; th -= 1; }
    if (u >= 1) th = -162;
    // slotted planet where the ring has passed, whole planet elsewhere
    g.drawImage($('planet'), 0, 0);
    if (u < 1) { g.save(); wedge(198 - 360, th); g.drawImage($('pfull'), 0, 0); g.restore(); }
    if (lit < 1) {   // light sweep, same gradient as the CSS mask (to top left)
      const w = W0, h = H0, hyp = Math.hypot(w, h), dx = -h / hyp, dy = -w / hyp, L = 2 * w * h / hyp;
      const p0 = lerp(-25, 125, lit) / 100, q = L * 2;   // gradient line extended both ways so stops outside 0..1 stay exact
      const gr = g.createLinearGradient(w / 2 - dx * (L / 2 + q), h / 2 - dy * (L / 2 + q), w / 2 + dx * (L / 2 + q), h / 2 + dy * (L / 2 + q));
      const pos = p => clamp((p * L + q) / (L + 2 * q));
      gr.addColorStop(0, '#000'); gr.addColorStop(pos(p0), '#000'); gr.addColorStop(pos(p0 + .22), 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, W0, SPLIT_Y); g.globalCompositeOperation = 'source-over';
    }
    if (t >= T_ORBIT0) { g.save(); wedge(th, 198); g.drawImage($('ring'), 0, 0); g.restore(); }
    return c.toDataURL('image/png');
  }, [f, S]);
  save(`mark/m_${String(f).padStart(3, '0')}.png`, url);
}
fs.writeFileSync(path.join(ROOT, 'raea/timeline.json'), JSON.stringify(layers.meta));
await browser.close();
console.log('baked', markFrames, 'mark frames ->', OUT);
