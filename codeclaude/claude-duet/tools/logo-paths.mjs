// Pull the Duet logo paths out of the site's SVG into a small JS module the film can import.
import { readFileSync, writeFileSync } from 'node:fs';
const s = readFileSync(new URL('../site/duet-wordmark.svg', import.meta.url), 'utf8');
const get = (id) => s.match(new RegExp(`<path id="${id}"[^>]*?\\sd="([^"]+)"`))[1];
const out = { viewBox: [0, 0, 866, 162], tile: get('Vector'), blob: get('Vector_2'), loop: get('Vector_3'), word: get('Vector_4') };
writeFileSync(new URL('../film/duet/logo.js', import.meta.url), `// Claude Duet logo, from claude.com (site/duet-wordmark.svg). Icon box is 0..161.7 x 0..162; the wordmark sits to its right.\nexport const LOGO = ${JSON.stringify(out, null, 1)};\n`);
console.log('logo.js written', Object.fromEntries(Object.entries(out).map(([k, v]) => [k, typeof v === 'string' ? v.length : v])));
