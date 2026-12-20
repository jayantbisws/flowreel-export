// Planet Normal outro renderer: drives film.html?render frame by frame in a visible Chrome window.
//   node tools/render.mjs probe 0.3 0.8 ...   -> out/probe/p_XX.png + out/probe/sheet.png
//   node tools/render.mjs full                -> out/sub/*.png (SUB subframes per frame, 180 degree shutter)
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const URL_ = `http://localhost:8791/${process.env.FILM || 'film.html'}?render`;
const FPS = 30, T = 5.8, SUB = 6, SHUTTER = 0.5;

async function open() {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome', headless: false,
    args: ['--force-device-scale-factor=1', '--window-size=1960,1200', '--force-color-profile=srgb', '--font-render-hinting=none'],
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.goto(URL_);
  await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
  await page.evaluate('document.fonts.ready');
  return { browser, page, errs };
}
async function shot(page, t, file) {
  await page.evaluate(`window.seek(${t})`);
  await page.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
  await page.screenshot({ path: file, type: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080 } });
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'probe') {
  const dir = path.join(ROOT, 'out/probe'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const { browser, page, errs } = await open();
  const times = rest.map(Number);
  for (let i = 0; i < times.length; i++) await shot(page, times[i], path.join(dir, `p_${String(i).padStart(2, '0')}.png`));
  await browser.close();
  if (errs.length) console.log('PAGE ERRORS:', errs.slice(0, 8));
  const cols = Math.min(4, times.length), rows = Math.ceil(times.length / cols);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, 'p_%02d.png'), '-vf', `scale=640:-1,tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', path.join(dir, 'sheet.png')]);
  console.log('probe ->', path.join(dir, 'sheet.png'));
} else if (cmd === 'tail') {
  // re-render only frames from `rest[0]` seconds on; one capture per frame (slow motion only), copied to all 6 subframe slots
  const dir = path.join(ROOT, 'out/sub'), n = Math.round(T * FPS), first = Math.round(Number(rest[0]) * FPS);
  const { browser, page } = await open();
  for (let i = first; i < n; i++) {
    const f0 = path.join(dir, `s_${String(i * SUB).padStart(5, '0')}.png`);
    await shot(page, i / FPS, f0);
    for (let j = 1; j < SUB; j++) fs.copyFileSync(f0, path.join(dir, `s_${String(i * SUB + j).padStart(5, '0')}.png`));
  }
  await browser.close();
  console.log('tail frames:', n - first);
} else if (cmd === 'full') {
  const dir = path.join(ROOT, 'out/sub'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const n = Math.round(T * FPS); let k = 0, tries = 0;
  // if the visible window gets closed or the browser drops out, reopen it and carry on from the same subframe
  while (k < n * SUB && tries < 12) {
    let browser;
    try {
      const o = await open(); browser = o.browser;
      for (; k < n * SUB; k++) {
        const i = Math.floor(k / SUB), j = k % SUB;
        const t = Math.min(T - 1e-3, Math.max(0, i / FPS + (j - (SUB - 1) / 2) * SHUTTER / (FPS * SUB)));
        await shot(o.page, t, path.join(dir, `s_${String(k).padStart(5, '0')}.png`));
        if (k % (30 * SUB) === 0) console.log(`frame ${i}/${n}`);
      }
    } catch (e) { tries++; console.log(`restart at subframe ${k}: ${String(e).split('\n')[0]}`); }
    try { await browser?.close(); } catch (e) {}
  }
  console.log('subframes:', k);
}
