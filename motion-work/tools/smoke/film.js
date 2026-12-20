// Engine smoke test: one dark scene, one bright scene and a fly-into transition. Not part of the skill.
import * as F from '../../flowreel/engine/index.js';

const { ease, tween, move } = F;
let film;

const bright = (ctx, t) => {
  F.world(ctx, film, t);
  F.bubble(ctx, { x: 500, y: 860, w: 760, h: 190 });
  F.wordsReveal(ctx, 'Your invoice was paid this morning', 170, 805, { size: 46, maxWidth: 660, progress: tween(t, 2.4, 3.6, ease.linear) });
  F.blurLayer(ctx, 12, (c) => F.bubble(c, { x: 760, y: 1320, w: 900, h: 230, fill: '#1b2436', alpha: 0.75 }));
  F.glass(ctx, { x: 540, y: 1080, w: 800, h: 170 });
  F.grain(ctx, 0.14, Math.round(t * 30));
};

const dark = (ctx, t) => {
  F.stage(ctx, film);
  ['Invoices', 'Payroll', 'Expenses'].forEach((s, i) => {
    const t0 = F.stagger(0.2, i);
    F.card(ctx, { x: 220 + i * 320, y: move(t, t0, t0 + 0.6, 1100, 620 + i * 50), w: 300, h: 110, light: ['#7a5cc8', '#d0708f', '#8fd8c0'][i], alpha: tween(t, t0, t0 + 0.3) });
    F.label(ctx, s, 220 + i * 320, move(t, t0, t0 + 0.6, 1100, 620 + i * 50) + 8, { size: 32, alpha: tween(t, t0, t0 + 0.3) });
  });
  F.iconTile(ctx, { x: 540, y: 960, size: 170, name: 'bank', lit: 1 });
  F.drawOn(ctx, F.segment([540, 1045], [540, 1290]), tween(t, 0.6, 1.1), { tip: 5 });
  F.orb(ctx, { x: 540, y: 1380, r: 90, t, lit: tween(t, 1.3, 1.6) });
};

film = F.defineFilm({
  duration: 4,
  peaks: [{ from: 1.7, to: 2.3, samples: 8 }],
  scenes: [
    { from: 0, to: 2.3, draw: dark },
    { from: 1.7, to: 4, draw: (ctx, t) => F.flyInto(ctx, film, tween(t, 1.7, 2.25, ease.leave), { x: 540, y: 1380, r0: 90 }, (c) => bright(c, t)) },
  ],
});
export default film;
