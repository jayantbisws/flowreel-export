// Optics test card: the same kind of subject as the reference crops.
import * as F from '../../flowreel/engine/index.js';
let film; const W = { colors: ['#1f9488', '#eeb08c', '#f3e6cf'], shadow: '#04110f', angle: 0.5, seed: 3 };
film = F.defineFilm({ width: 900, height: 600, duration: 4, post: (c) => F.bloom(c, { amount: 0.5 }), scenes: [
  { from: 0, to: 1, draw(ctx) { // coloured blocks behind dark glass
    F.setLight({ x: 200, y: -200 }); F.stage(ctx, film, {});
    const r = F.rng(4), cols = ['#f2a679', '#e87f95', '#f7c3ae', '#35c6ad', '#6cc3ee'];
    for (let i = 0; i < 150; i++) { const x = Math.floor(r() * 18) * 50 + 8, y = Math.floor(r() * 12) * 50 + 8, c = x < 430 ? cols[r.int(0, 2)] : cols[r.int(3, 4)]; const g = ctx.createLinearGradient(x, y, x + 42, y + 42); g.addColorStop(0, F.rgba(F.mixColor(c, '#ffffff', 0.25))); g.addColorStop(1, F.rgba(F.mixColor(c, '#000000', 0.2))); ctx.fillStyle = g; ctx.fillRect(x, y, 42, 42); }
    F.card(ctx, { x: 230, y: 290, w: 390, h: 200, r: 30, see: 1, light: '#f2a679' }); F.label(ctx, 'Receipts', 230, 310, { size: 42 });
    F.card(ctx, { x: 670, y: 290, w: 390, h: 200, r: 30, see: 1, light: '#35c6ad' }); F.label(ctx, 'Bank', 670, 310, { size: 42 });
  } },
  { from: 1, to: 2, draw(ctx, t) { F.setLight({ x: 100, y: -300 }); F.world(ctx, film, t, W); F.grain(ctx, 0.18, 3); F.drawOn(ctx, [[0, 420], [900, 180]], 1, { width: 10, alpha: 1 }); F.glass(ctx, { x: 470, y: 300, w: 640, h: 300, r: 40, tint: '#06302c' }); F.label(ctx, '$1,284.60', 470, 290, { size: 92, weight: 600 }); } },
  { from: 2, to: 4, draw(ctx, t) { F.stage(ctx, film, {}); F.setLight({ x: 300, y: -300 }); F.flyInto(ctx, film, 0.45, { x: 450, y: 330, r0: 90 }, (c) => { F.world(c, film, t, W); F.grain(c, 0.18, 3); F.bubble(c, { x: 450, y: 300, w: 600, h: 90 }); }); } },
] });
export default film;
