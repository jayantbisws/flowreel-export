import film, { T } from './film.js';
import * as F from '../../engine/index.js';
import assets from './assets-inline.js';
const $ = (id) => document.getElementById(id), cv = $('film'), K = 0.5; cv.width = 540; cv.height = 960;
F.setRenderScale(K); F.addFace('Helvetica', 700);
const SC = [['The pile', 0, 3.2], ['One worked', 3.2, 5.0], ['Whip to WHY?', 5.0, 6.1], ['The dot falls', 6.1, 9.5], ['The product', 9.5, 12.7], ['Know what to post', 12.7, 16.1], ['The wheel', 16.1, 18.3], ['The logo', 18.3, 21.6]];
let t = 0, on = true, speed = 1, loop = null, last = 0; const c = cv.getContext('2d');
const paint = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 540, 960); c.setTransform(K, 0, 0, K, 0, 0); film.draw(c, Math.min(t, film.duration - 1e-3)); film.finish(c, t); $('bar').value = t; $('time').textContent = `${t.toFixed(1)} s`; document.querySelectorAll('[data-s]').forEach((b, i) => b.classList.toggle('now', t >= SC[i][1] && t < SC[i][2])); };
const frame = (n) => { const dt = Math.min(0.1, (n - last) / 1000); last = n; if (on) { t += dt * speed; const [a, b] = loop ? [loop[1], loop[2]] : [0, film.duration + 0.8]; if (t >= b) t = a; paint(); } requestAnimationFrame(frame); };
const label = () => { $('play').textContent = on ? 'Pause' : 'Play'; document.querySelectorAll('[data-s]').forEach((b, i) => b.setAttribute('aria-pressed', loop === SC[i])); document.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.v) === speed)); $('all').setAttribute('aria-pressed', !loop); };
(async () => {
  const face = new FontFace('Helvetica 700', `local("Helvetica-Bold"), local("Helvetica Bold"), url(${assets.font})`, { weight: '700' }); await face.load(); document.fonts.add(face);
  for (const [n, u] of Object.entries(assets.images)) { const i = new Image(); i.src = u; await i.decode(); const q = document.createElement('canvas'); q.width = i.naturalWidth; q.height = i.naturalHeight; q.getContext('2d').drawImage(i, 0, 0); F.setPicture(n, q); }
  SC.forEach((s, i) => { const b = document.createElement('button'); b.dataset.s = i; b.textContent = `${i + 1}. ${s[0]}`; b.onclick = () => { loop = loop === s ? null : s; t = s[1]; on = true; label(); }; $('scenes').append(b); });
  $('all').onclick = () => { loop = null; t = 0; on = true; label(); }; $('play').onclick = () => { on = !on; label(); }; document.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { speed = Number(b.dataset.v); label(); }));
  $('bar').max = film.duration; $('bar').oninput = (e) => { t = Number(e.target.value); on = false; loop = null; label(); paint(); };
  addEventListener('keydown', (e) => { if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); on = !on; label(); } }); label(); window.__film = { seek: (x) => { t = x; on = false; paint(); }, T }; requestAnimationFrame((n) => { last = n; frame(n); });
})();
