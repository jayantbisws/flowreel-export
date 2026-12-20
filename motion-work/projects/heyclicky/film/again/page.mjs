// Writes ../../Storyboard.html: the engine's player, with the picture wide and at full detail (the engine's page is laid out for upright films).
//   node page.mjs
import { spawnSync } from 'node:child_process'; import { readFileSync, writeFileSync } from 'node:fs';
const out = '../../Storyboard.html', r = spawnSync('node', ['../../engine/player.mjs', 'film.js', '--out', out, '--sheets', 'diagram-1.png,diagram-2.png,diagram-3.png'], { stdio: 'inherit' }); if (r.status) process.exit(1);
let s = readFileSync(out, 'utf8'); const swap = (a, b) => { if (s.split(a).length !== 2) throw new Error(`expected once: ${a}`); s = s.replace(a, () => b); };
swap('grid-template-columns:minmax(240px,min(440px,46vh)) 1fr', 'grid-template-columns:1fr'); swap('main{max-width:1240px', 'main{max-width:1400px');
swap('</style>', '.top>.fb-stage{position:relative!important;top:0!important}</style>');
const before = s; s = s.replace(/=\.5,(\w+=\w+=>document\.getElementById)/, '=.75,$1'); if (s === before) throw new Error('drawing size not found'); // 1440 x 810 instead of 960 x 540
writeFileSync(out, s); console.log(`page ready: ${(s.length / 1e6).toFixed(1)} MB`);
