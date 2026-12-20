// Exports film3.html's flat layers and per-frame rows into the raea project (raea/media, raea/timeline.json).
// This is not a video render: it saves the pictures and numbers the raea composition plays back.
//   node tools/bake3.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'raea/media');
fs.rmSync(path.join(OUT, 'mark'), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'mark'), { recursive: true });
for (const f of fs.readdirSync(OUT)) if (/\.(png|jpg)$/.test(f)) fs.rmSync(path.join(OUT, f));

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--force-device-scale-factor=1', '--window-size=1960,1200', '--force-color-profile=srgb'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('http://localhost:8791/film3.html?render');
await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
const save = (name, dataUrl) => fs.writeFileSync(path.join(OUT, name), Buffer.from(dataUrl.split(',')[1], 'base64'));

const { layers, meta } = await page.evaluate('window.exportStatic()');
for (const [k, v] of Object.entries(layers)) save(k + (k === 'bg' ? '.jpg' : '.png'), v);
for (let f = 0; f < meta.markFrames; f++) save(`mark/m_${String(f).padStart(3, '0')}.png`, await page.evaluate(`window.exportMark(${f})`));
fs.writeFileSync(path.join(ROOT, 'raea/timeline.json'), JSON.stringify(meta));
await browser.close();
console.log('baked', Object.keys(layers).length, 'layers,', meta.markFrames, 'mark frames,', meta.rows.length, 'rows');
