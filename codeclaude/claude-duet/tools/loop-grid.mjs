// Draw the logo's loop line big, with a grid, to read its centre line by eye.
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { LOGO } from '../film/duet/logo.js';
const K = 6, c = createCanvas(162 * K, 162 * K), o = c.getContext('2d');
o.fillStyle = '#fafaf8'; o.fillRect(0, 0, c.width, c.height);
o.scale(K, K);
o.fillStyle = '#e6a58c'; o.fill(new Path2D(LOGO.blob));
o.fillStyle = 'rgba(20,20,19,0.8)'; o.fill(new Path2D(LOGO.loop), 'evenodd');
o.lineWidth = 0.15; o.strokeStyle = 'rgba(0,90,255,0.5)'; o.font = '3px sans-serif'; o.fillStyle = '#0050ff';
for (let v = 0; v <= 160; v += 5) { o.beginPath(); o.moveTo(v, 0); o.lineTo(v, 162); o.moveTo(0, v); o.lineTo(162, v); o.lineWidth = v % 10 ? 0.08 : 0.2; o.stroke(); if (v % 10 === 0) { o.fillText(String(v), v + 0.5, 4); o.fillText(String(v), 0.5, v - 0.5); } }
// my centre line on top, to compare
const { LOOP, LOOP_WIDTH } = await import('../film/duet/loopline.js');
o.lineCap = 'round'; o.lineJoin = 'round';
const path = () => { o.beginPath(); LOOP.forEach(([x, y], i) => (i ? o.lineTo(x, y) : o.moveTo(x, y))); };
path(); o.lineWidth = LOOP_WIDTH; o.strokeStyle = 'rgba(0,200,120,0.35)'; o.stroke();
path(); o.lineWidth = 0.35; o.strokeStyle = '#00c070'; o.stroke();
writeFileSync(process.argv[2] || 'loop-grid.png', c.toBuffer('image/png'));
