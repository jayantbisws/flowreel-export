import { loadFilm, makeFrameRenderer } from '../flowreel/engine/host.mjs';
for (const scale of [1, 0.5]) {
  const film = await loadFilm('tools/smoke/film.js', scale), R = makeFrameRenderer(film, scale);
  for (const [n, f, s] of [['dark', 30, 1], ['transition x8', 60, 8], ['bright', 100, 1]]) {
    const t = process.hrtime.bigint();
    for (let i = 0; i < 5; i++) R.frame(f + i, s).data();
    console.log('scale', scale, n, (Number(process.hrtime.bigint() - t) / 5e6).toFixed(0) + ' ms/frame');
  }
}
console.log('rss MB', (process.memoryUsage().rss / 1e6).toFixed(0));
