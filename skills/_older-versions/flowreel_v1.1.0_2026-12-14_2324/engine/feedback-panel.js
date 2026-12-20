// The feedback panel under a storyboard or a finished video. It returns the three parts of a page: style, markup, script.
// The page must set window.__film = { time(), seek(t), duration, scenes: [[name, from, to], ...], stage: element, title, cut }.
// Notes carry the time, scene, topic and place on the picture, so nobody has to describe where something happens.
export const TOPICS = { story: 'Story or idea', words: 'Words', type: 'Type and layout', motion: 'Movement and speed', change: 'Scene change', look: 'Colour, light, texture', sound: 'Music or sound', pace: 'Length or rhythm', other: 'Something else' };
export const KINDS = { change: 'Change', keep: 'Keep', remove: 'Remove', add: 'Add' };
export const WEIGHTS = { must: 'Must', should: 'Should', idea: 'Just an idea' };
export const VERDICTS = { approve: 'Go ahead', changes: 'Right direction, with changes', redo: 'Not the direction' };
const options = (o) => Object.entries(o).map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
const choice = (name, o, on) => `<span class="fb-set" role="radiogroup">${Object.entries(o).map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${v === on ? ' checked' : ''}><span>${l}</span></label>`).join('')}</span>`;

export const css = `
#fb{margin-top:36px;border-top:1px solid #35353d;padding-top:26px}#fb h2{font-size:26px;letter-spacing:-.03em;margin:0 0 6px}#fb h3{font-size:16px;margin:22px 0 8px}#fb form{background:#151519;border-radius:14px;padding:16px;display:grid;gap:12px}
#fb textarea,#fb select{width:100%;font:500 16px/1.45 Helvetica,Arial,sans-serif;color:inherit;background:#0b0b0d;border:1px solid #45454f;border-radius:10px;padding:10px}.fb-set{display:flex;flex-wrap:wrap;gap:6px}.fb-set input{position:absolute;opacity:0;width:1px}.fb-set span{display:block;padding:8px 13px;border:1px solid #45454f;border-radius:10px;cursor:pointer}.fb-set input:checked+span{background:#f4f4f5;color:#0b0b0d}.fb-set input:focus-visible+span{outline:3px solid #8fb8ff;outline-offset:2px}
#fb ol{list-style:none;margin:0;padding:0}#fb li{display:flex;gap:12px;align-items:baseline;padding:10px 0;border-top:1px solid #2a2a31}#fb li div{flex:1;min-width:0;overflow-wrap:anywhere}#fb li small{color:#b4b4bb;display:block}.fb-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.fb-scenes{display:grid;gap:8px}.fb-scenes>div{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;border-top:1px solid #2a2a31;padding-top:8px}
.fb-main{background:#f4f4f5;color:#0b0b0d}.fb-main:hover{background:#fff}.fb-stage{position:relative}.fb-pin{position:absolute;width:26px;height:26px;margin:-13px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px #000;pointer-events:none}#fb-said{color:#b4b4bb;min-height:1.5em}`;

export const html = `<section id="fb"><h2>Your feedback</h2><p>Stop the film where something matters and write it down. Click the picture to point at a spot. Say what to keep, too: that is protected in the next version.</p>
<form id="fb-note"><div class="fb-row"><b id="fb-at"></b><button type="button" id="fb-unpin" hidden>Remove the pin</button></div>${choice('fb-kind', KINDS, 'change')}<select id="fb-topic" aria-label="Topic">${options(TOPICS)}</select><textarea id="fb-says" rows="3" aria-label="Your note" placeholder="What should be different, or what works?"></textarea>${choice('fb-weight', WEIGHTS, 'should')}<div><button class="fb-main">Add note</button></div></form>
<h3 id="fb-count">No notes yet</h3><ol id="fb-list"></ol><h3>Each scene</h3><div class="fb-scenes" id="fb-scenes"></div>
<h3>All in all</h3>${choice('fb-verdict', VERDICTS, '')}<p></p><textarea id="fb-all" rows="3" aria-label="Overall comment" placeholder="Anything about the whole film (optional)"></textarea>
<div class="fb-row" style="margin-top:14px"><button type="button" class="fb-main" id="fb-copy">Copy feedback for Claude</button><button type="button" id="fb-save">Save as a file</button></div><p id="fb-said" role="status"></p><textarea id="fb-raw" rows="6" hidden readonly aria-label="Feedback to copy"></textarea></section>`;

export const js = `(() => {
  const f = window.__film, $ = (i) => document.getElementById(i), key = 'flowreel ' + f.title + ' ' + f.cut, RATE = { good: 'Works', ok: 'Fine', weak: 'Weak' };
  let d = { notes: [], scenes: {}, verdict: '', overall: '' }, spot = null, pinAt = 0;
  try { d = { ...d, ...JSON.parse(localStorage.getItem(key) || '{}') }; } catch {}
  const keep = () => { try { localStorage.setItem(key, JSON.stringify(d)); } catch {} };
  const sceneAt = (t) => (f.scenes.filter((s) => t >= s[1] && t < s[2]).pop() || f.scenes[f.scenes.length - 1] || [''])[0];
  const picked = (n) => (document.querySelector('input[name="' + n + '"]:checked') || {}).value || '';
  const stage = f.stage, wrap = document.createElement('div'); wrap.className = 'fb-stage'; stage.before(wrap); wrap.append(stage);
  const pin = document.createElement('div'); pin.className = 'fb-pin'; pin.hidden = true; wrap.append(pin);
  const place = () => { pin.hidden = !spot; $('fb-unpin').hidden = !spot; if (spot) { pin.style.left = spot[0] * 100 + '%'; pin.style.top = spot[1] * 100 + '%'; } };
  stage.addEventListener('click', (e) => { const r = stage.getBoundingClientRect(); f.seek(f.time()); pinAt = f.time(); spot = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((v) => Math.round(v * 1000) / 1000); place(); $('fb-says').focus({ preventScroll: true }); });
  $('fb-unpin').onclick = () => { spot = null; place(); };
  $('fb-says').addEventListener('focus', () => f.seek(f.time())); // writing stops the film, so the note keeps its moment
  const now = () => { const t = f.time(); if (spot && Math.abs(t - pinAt) > 0.05) { spot = null; place(); } $('fb-at').textContent = 'At ' + t.toFixed(1) + ' s, ' + sceneAt(t) + (spot ? ', pinned' : ''); requestAnimationFrame(now); };
  const button = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = fn; return b; };
  const T = ${JSON.stringify(TOPICS)}, K = ${JSON.stringify(KINDS)}, W = ${JSON.stringify(WEIGHTS)};
  const list = () => { $('fb-count').textContent = d.notes.length ? d.notes.length + (d.notes.length === 1 ? ' note' : ' notes') : 'No notes yet'; $('fb-list').replaceChildren(...d.notes.map((n, i) => { const li = document.createElement('li'), box = document.createElement('div'), s = document.createElement('small'); s.textContent = K[n.kind] + ', ' + T[n.topic].toLowerCase() + ', ' + W[n.weight].toLowerCase() + ', ' + n.scene; box.append(n.says, s); li.append(button(n.at.toFixed(1) + ' s', () => f.seek(n.at)), box, button('Delete', () => { d.notes.splice(i, 1); keep(); list(); })); return li; })); };
  $('fb-note').onsubmit = (e) => { e.preventDefault(); const says = $('fb-says').value.trim(); if (!says) { $('fb-says').focus(); return; } const t = Math.round(f.time() * 100) / 100; d.notes.push({ at: t, scene: sceneAt(t), kind: picked('fb-kind'), topic: $('fb-topic').value, weight: picked('fb-weight'), says, ...(spot ? { spot } : {}) }); d.notes.sort((a, b) => a.at - b.at); e.target.reset(); spot = null; place(); keep(); list(); };
  f.scenes.forEach(([name, from], i) => { const row = document.createElement('div'), set = document.createElement('span'); set.className = 'fb-set'; row.append(button(name, () => f.seek(from)), set); Object.entries(RATE).forEach(([v, l]) => { const lab = document.createElement('label'), inp = document.createElement('input'), sp = document.createElement('span'); inp.type = 'radio'; inp.name = 'fb-scene-' + i; inp.value = v; inp.checked = d.scenes[name] === v; inp.onchange = () => { d.scenes[name] = v; keep(); }; sp.textContent = l; lab.append(inp, sp); set.append(lab); }); $('fb-scenes').append(row); });
  document.querySelectorAll('input[name="fb-verdict"]').forEach((r) => { r.checked = r.value === d.verdict; r.onchange = () => { d.verdict = r.value; keep(); }; });
  $('fb-all').value = d.overall; $('fb-all').oninput = () => { d.overall = $('fb-all').value; keep(); };
  const out = () => { const left = $('fb-says').value.trim(); if (left) { $('fb-said').textContent = 'You have a note that is not added yet. Press "Add note" first.'; $('fb-says').focus(); return null; } if (!d.verdict) { $('fb-said').textContent = 'Choose one of the three answers under "All in all" first.'; return null; } return JSON.stringify({ format: 'flowreel-feedback/1', film: f.title, cut: f.cut, made: new Date().toISOString(), verdict: d.verdict, overall: d.overall.trim(), scenes: d.scenes, notes: d.notes }, null, 1); };
  $('fb-copy').onclick = async () => { const s = out(); if (!s) return; try { await navigator.clipboard.writeText(s); $('fb-said').textContent = 'Copied. Paste it into the chat with Claude.'; } catch { const r = $('fb-raw'); r.hidden = false; r.value = s; r.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} $('fb-said').textContent = ok ? 'Copied. Paste it into the chat with Claude.' : 'Copy the text below and paste it into the chat with Claude.'; } };
  $('fb-save').onclick = () => { const s = out(); if (!s) return; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = 'feedback-' + f.cut + '.json'; a.click(); $('fb-said').textContent = 'Saved as feedback-' + f.cut + '.json, if this page may save files. Otherwise use the copy button.'; };
  list(); place(); now();
})();`;
