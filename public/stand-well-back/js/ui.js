// Words and buttons over the canvas: HUD, call-outs, kit cards, panels, results. Holds no rules.
import { STARS, TYPES, TYPE, EFFECTS, FX, SLOTS, calibre, fullName, decode } from './shells.js';
import { VENUES, VENUE, BALLS, RANKS, KIT, ORDERS } from './data.js';
import { PALETTES, town } from './art.js';
import { picture } from './patterns.js';
import { rank, nextRank, orders, streak } from './progress.js';

export const $ = (id) => document.getElementById(id);
export const num = (n) => Math.round(n).toLocaleString('en-US');
export const short = (n) => (n >= 1e9 ? `${+(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${+(n / 1e6).toFixed(n < 1e7 ? 2 : 1)}M` : n >= 1e4 ? `${+(n / 1e3).toFixed(n < 1e5 ? 1 : 0)}K` : num(n));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const niceDay = (d) => { const t = new Date(d + 'T12:00:00'); return isNaN(t) ? '' : t.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }); };

// One small drawing for each kit, on a 48 by 48 grid.
const I = {
  fuse: '<path d="M14 40c-8-10 6-12 2-20s10-10 14-4 8 2 6-4"/><path class="f" d="M36 3l2 6 6 1-5 4 2 6-6-3-5 3 1-6-4-4 6-1z"/>',
  powder: '<path class="f" d="M8 40c4-16 10-20 16-20s12 4 16 20z"/><circle cx="16" cy="13" r="2"/><circle cx="25" cy="8" r="2"/><circle cx="33" cy="14" r="2"/>',
  magnet: '<path d="M11 8v16a13 13 0 0026 0V8h-8v16a5 5 0 01-10 0V8z"/><path class="f" d="M11 8h8v7h-8zM29 8h8v7h-8z"/>',
  post: '<path d="M5 38l13-8M43 38l-13-8"/><circle class="f" cx="24" cy="22" r="7"/><path d="M24 29v13"/>',
  mix: '<circle class="f" cx="16" cy="26" r="9"/><circle class="f" cx="33" cy="26" r="9"/><path d="M6 42h36"/>',
  loyal: '<circle class="f" cx="12" cy="18" r="5"/><circle class="f" cx="24" cy="14" r="6"/><circle class="f" cx="36" cy="18" r="5"/><path d="M4 40c0-10 4-14 8-14 3 0 5 2 6 4M44 40c0-10-4-14-8-14-3 0-5 2-6 4M14 41c0-12 4-17 10-17s10 5 10 17"/>',
  dry: '<path d="M9 40l24-24"/><path class="f" d="M33 5c6 6 8 9 6 14a7 7 0 01-13-2c0-5 5-6 7-12z"/>',
  springs: '<path d="M14 42V8M14 36l20-5-20-5 20-5-20-5 20-5"/><circle class="f" cx="37" cy="9" r="5"/>',
  third: '<path class="f" d="M40 8a6 6 0 014 10L14 26a4 4 0 01-3-7z"/><path d="M6 42l14-7M42 42l-14-7"/>',
  pair: '<path d="M14 42V26M34 42V26M14 18V8M34 18V8M5 17l6 3M23 17l-6 3M25 17l6 3M43 17l-6 3"/><circle class="f" cx="14" cy="21" r="4"/><circle class="f" cx="34" cy="21" r="4"/>',
  purist: '<circle class="f" cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="17"/>',
  bats: '<path class="f" d="M6 14a5 5 0 017-3l24 17a3 3 0 01-3 5L8 21a5 5 0 01-2-7z"/><path d="M8 40h32M8 36v8M40 36v8"/>',
  flat: '<path d="M5 34h38"/><circle class="f" cx="20" cy="25" r="8"/><path d="M33 22h9M34 28h6"/>',
  two: '<circle class="f" cx="17" cy="28" r="10"/><circle cx="33" cy="17" r="9"/>',
  magpie: '<path class="f" d="M7 30c4-14 14-18 23-14l9 1-6 5c0 10-10 15-18 11l-10 8z"/><path d="M38 6l1.500 4 4 1-4 1.500-1.500 4-1.500-4-4-1.500 4-1z"/>',
  soon: '<circle cx="24" cy="26" r="16"/><path d="M24 16v10l7 4M19 4h10"/><path class="f" d="M24 26l0-12a12 12 0 0112 12z"/>',
  cheer: '<path class="f" d="M8 20l20-10v28L8 30z"/><path d="M34 16c5 4 5 12 0 16M39 10c9 8 9 20 0 28M13 32l3 9"/>',
  spare: '<circle class="f" cx="22" cy="26" r="13"/><path d="M38 5v12M32 11h12"/>',
};
export const kitIcon = (id) => `<svg class="kit" viewBox="0 0 48 48" aria-hidden="true">${I[id] || ''}</svg>`;
const starSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3 6.700 7.300.800-5.400 4.900 1.500 7.200L12 17.500l-6.400 3.600 1.500-7.200L1.700 9l7.300-.800z"/></svg>';
export const stamps = (n) => `<span class="stamp" title="${plural(n, 'stamp')}">${'<i></i>'.repeat(Math.min(n, 6))}</span>`;

const thumbs = new Map();
export function thumb(shell, w = 200, h = w) { const k = JSON.stringify([shell.type, shell.stars, shell.fx, w, h]); if (!thumbs.has(k)) { const c = document.createElement('canvas'); c.width = w; c.height = h; picture(c, shell); thumbs.set(k, c); } const src = thumbs.get(k), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0); return c; }
// Example stars for a type, for its album picture
export const sample = (t) => { const order = ['red', 'gold', 'blue', 'green', 'white']; if (t.colour) return Array(5).fill(t.colour); if (t.hand === '*') return order; const shift = TYPES.indexOf(t); return [...t.hand].flatMap((n, i) => Array(+n).fill(order[(i + shift) % 5])); };
const sceneThumb = new Map();
function venueThumb(id) { if (!sceneThumb.has(id)) { const P = PALETTES[id], c = document.createElement('canvas'); c.width = 480; c.height = 200; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, P.sky[0]); gr.addColorStop(0.55, P.sky[1]); gr.addColorStop(1, P.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, 480, 200); g.drawImage(town(id, P), 560, 0, 960, 512, 0, 0 - 88, 480, 256); g.fillStyle = P.water; g.fillRect(0, 165, 480, 40); sceneThumb.set(id, c); } return sceneThumb.get(id); }

export class UI {
  constructor(on) {
    this.on = on; this.cache = {}; this.floats = []; this.shown = 0;
    $('slots').innerHTML = Array.from({ length: SLOTS }, () => `<i>${starSvg}</i>`).join(''); this.slots = [...$('slots').children];
    for (let i = 0; i < 10; i++) { const f = el('b'); $('floats').append(f); this.floats.push({ f, until: 0 }); }
    $('panelX').onclick = () => on.close();
    document.addEventListener('click', (e) => { if (e.target.closest('button')) on.click(); });
  }
  set(id, v, html) { if (this.cache[id] === v) return false; this.cache[id] = v; html ? ($(id).innerHTML = v) : ($(id).textContent = v); return true; }
  screen(s) { document.body.dataset.screen = s; }

  // ---- while playing -------------------------------------------------------------------------
  startShow(label) { this.cache = {}; this.shown = 0; this.rows = ''; this.set('best', label); this.set('tip', ''); $('call').className = ''; this.sky(null); }
  hud(show, save, dt) {
    const d = show.score - this.shown; this.shown = Math.abs(d) < 12 ? show.score : this.shown + d * Math.min(1, dt * 9); this.set('score', num(Math.round(this.shown / 10) * 10));
    this.set('balls', `Ball ${Math.max(1, show.ball)} of ${show.balls}`);
    if (this.set('crowdN', `×${show.crowd}`)) { const c = $('crowd'); c.classList.remove('up'); void c.offsetWidth; c.classList.add('up'); this.set('crowdText', show.crowd >= 10 ? 'Everyone in town' : show.crowd >= 7 ? 'The quay is packed' : show.crowd >= 4 ? 'A good crowd' : show.crowd >= 2 ? 'People are stopping' : 'Hardly anyone here yet'); }
    const s = show.shell, b = show.barrage, key = s.stars.join() + '|' + !!b + (b ? b.load : '');
    if (this.cache.stars !== key) { const before = this.cache.stars; this.cache.stars = key; this.slots.forEach((q, i) => { const c = b ? (i < 3 ? (i < b.load ? 'gold' : '') : 'none') : s.stars[i] || ''; if (q.dataset.c !== c) { q.dataset.c = c; q.style.setProperty('--c', STARS[c]?.hex || 'transparent'); if (c && before !== undefined) { q.classList.remove('in'); void q.offsetWidth; q.classList.add('in'); } } }); }
    if (b) { this.set('shellHead', 'Barrage'); this.set('shellName', b.load >= 3 ? 'Salvo ready' : `${3 - b.load} more to load`); this.set('shellWorth', `${plural(b.hits, 'hit')}, ${plural(b.salvos, 'salvo')}`); this.set('shellFx', '', true); $('shell').dataset.on = 'barrage'; }
    else {
      const n = s.stars.length, left = Math.max(1, show.toBarrage); this.set('shellHead', left === 1 ? 'This shell starts a barrage' : `Barrage in ${left} shells`);
      const tall = document.body.classList.contains('tall'), old = show.seen.has(show.type.id); this.set('shellName', n ? (tall ? show.type.name : fullName(show.type, s.fx)) : 'Empty shell'); this.set('shellWorth', !n ? 'Pack it with stars' : tall ? `${short(show.worth)}${old ? '' : ', new ×2'}` : `Worth ${num(show.worth)}${old ? '' : ', new tonight ×2'}`); this.set('shellFx', s.fx.map((f) => `<span>${EFFECTS[f].noun}</span>`).join(''), true); $('shell').dataset.on = n ? 'yes' : 'no';
    }
    const inch = calibre(s.powder), bar = Math.round(((inch - 3) / 9) * 100); if (this.cache.bar !== bar) { this.cache.bar = bar; $('shellInch').firstElementChild.style.transform = `scaleX(${bar / 100})`; $('shellInch').lastElementChild.textContent = `${Math.floor(inch)} inch`; }
  }
  orderRows(save, show) {   // refreshed a few times a second
    const list = orders(save, show.stats), html = list.map((o) => `<li class="${o.done ? 'done' : ''}"><span>${o.text}</span><b>${o.done ? 'Done' : o.n > 1 ? `${short(o.at)}/${short(o.n)}` : ''}</b></li>`).join(''); if (html !== this.rows) { this.rows = html; $('hudOrders').innerHTML = html; } return list;
  }
  tip(t) { if (this.set('tip', t || '')) $('tip').classList.toggle('on', !!t); }
  call(text, sub = '', kind = '', time = 1.7) { const c = $('call'); c.innerHTML = `<b>${esc(text)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`; c.className = ''; void c.offsetWidth; c.className = 'on ' + kind; clearTimeout(this.callT); this.callT = setTimeout(() => { c.className = ''; }, time * 1000); }
  float(x, y, text, color) { const now = performance.now(), q = this.floats.find((a) => a.until < now) || this.floats[0]; q.until = now + 850; q.f.textContent = text; q.f.style.cssText = `left:${x}px;top:${y}px;color:${color}`; q.f.className = ''; void q.f.offsetWidth; q.f.className = 'go'; }
  sky(o) { const s = $('sky'); if (!o) { s.className = ''; return; } $('skyName').textContent = o.name; $('skyValue').textContent = o.value; $('skyNote').textContent = o.note || ''; s.className = 'on'; }
  closing(score, last) { $('closingScore').textContent = num(score); $('closing').classList.toggle('last', !!last); }

  // ---- title ---------------------------------------------------------------------------------
  title(save, daily, day) {
    const r = rank(save), n = nextRank(save); $('rankName').textContent = r.name; $('rankNext').textContent = n ? `${plural(n.need - save.stamps, 'stamp')} to ${n.name}` : 'Top rank'; $('rankBar').style.transform = `scaleX(${n ? (save.stamps - r.need) / (n.need - r.need) : 1})`;
    const list = orders(save); $('orderList').innerHTML = list.length ? list.map((o) => `<li><span>${o.text}</span>${o.all && o.at ? `<em>${short(o.at)}/${short(o.n)}</em>` : ''}${stamps(o.pay)}</li>`).join('') : '<li><span>Every order is filled. The harbor is yours.</span></li>';
    const st = streak(save, day); $('dailyText').textContent = save.daily.day === day ? `Best today ${num(save.daily.best)}` : `${VENUE[daily.venue].name}${st ? `, ${plural(st, 'night')} running` : ''}`;
    $('navAlbum').textContent = `${Object.keys(save.album).length} of ${TYPES.length} made`; $('navPhotos').textContent = save.photos.length ? plural(save.photos.length, 'show') + ' kept' : 'None yet'; $('navVenue').textContent = `${VENUE[save.venue].name}, ${BALLS.find((b) => b.id === save.ball).name}`;
    $('play').innerHTML = `Play${save.best ? `<span>Best ${num(save.best)}</span>` : ''}`;
  }

  // ---- kits ----------------------------------------------------------------------------------
  pick(show, choose) {
    const last = show.ball + 1 >= show.balls; $('pickH').textContent = `Ball ${show.ball + 1} of ${show.balls}`; $('pickP').textContent = last ? 'Last ball. Pick something for it.' : 'Pick one. It stays for the rest of the show.';
    const box = $('cards'); box.innerHTML = ''; show.offer.forEach((id, i) => { const k = KIT[id], b = el('button', 'card', `${kitIcon(id)}<b>${k.name}</b><span>${k.text}</span><kbd>${i + 1}</kbd>`); b.onclick = () => choose(id); box.append(b); });
    $('pick').hidden = false; box.children[1 % box.children.length]?.focus({ preventScroll: true });
  }

  // ---- panels --------------------------------------------------------------------------------
  panel(title, body) { $('panelH').textContent = title; const b = $('panelBody'); b.innerHTML = ''; b.append(...[body].flat()); $('panel').hidden = false; b.scrollTop = 0; $('panelX').focus({ preventScroll: true }); }
  album(save) {
    const grid = el('ul', 'album'); for (const t of TYPES) { const a = save.album[t.id], li = el('li', a ? '' : 'no'), stars = sample(t); if (t.id !== 'maroon') li.append(thumb({ type: t.id, stars, fx: t.hand === '*' ? FX : [], cal: 6 }, 180)); else li.append(Object.assign(document.createElement('canvas'), { width: 180, height: 180 })); li.append(el('b', '', t.name), el('span', '', t.how), el('small', '', a ? `Made ${num(a.n)}, best ${short(a.best)}` : 'Not made yet')); grid.append(li); }
    const how = el('div', 'legend', `<h3>Stars</h3><ul>${Object.entries(STARS).map(([, s]) => `<li><i style="--c:${s.hex}">${starSvg}</i><b>${s.name}</b><span>${s.from}</span></li>`).join('')}</ul><h3>Effects</h3><ul>${Object.values(EFFECTS).map((f) => `<li><b>${f.noun}</b><span>${f.how}, worth ×${f.mult}</span></li>`).join('')}</ul>`);
    this.panel('Fireworks', [grid, how]);
  }
  photos(save, on) {
    if (!save.photos.length) { this.panel('Photos', el('p', 'empty', 'Every show ends with a long-exposure photograph of the whole finale. Your best dozen are kept here.')); return; }
    const g = el('ul', 'photos'); save.photos.forEach((p, i) => { const li = el('li'), img = new Image(); img.src = p.img; img.alt = `Finale at ${VENUE[p.venue].name}, ${num(p.score)}`; const row = el('div', 'row'), a = el('button', 'small', 'Watch again'), b = el('button', 'small', 'Save picture'), c = el('button', 'small', 'Delete'); a.onclick = () => on.watch(p); b.onclick = () => on.save(p); c.onclick = () => { if (c.dataset.sure) on.remove(i); else { c.dataset.sure = 1; c.textContent = 'Really delete?'; } }; a.disabled = !decode(p.code).length; row.append(a, b, c); li.append(img, row); g.append(li); });
    this.panel('Photos', g);
  }
  venue(save, on) {
    const n = rank(save).n, v = el('div', 'venues'), b = el('div', 'balls');
    for (const q of VENUES) { const open = q.rank <= n, c = el('button', 'venue' + (save.venue === q.id ? ' on' : '')); c.append(venueThumb(q.id), el('b', '', q.name), el('span', '', open ? q.rule : `Opens at rank ${q.rank}, ${RANKS[q.rank - 1].name}`)); if (open && save.bests[q.id]) c.append(el('small', '', `Best ${num(save.bests[q.id])}`)); c.disabled = !open; c.setAttribute('aria-pressed', save.venue === q.id); c.onclick = () => on.venue(q.id); v.append(c); }
    for (const q of BALLS) { const open = q.rank <= n, c = el('button', 'ballpick' + (save.ball === q.id ? ' on' : ''), `<i class="b-${q.id}"></i><b>${q.name}</b><span>${open ? '' : `Rank ${q.rank}`}</span>`); c.disabled = !open; c.setAttribute('aria-pressed', save.ball === q.id); c.onclick = () => on.ball(q.id); b.append(c); }
    this.panel('Venue and ball', [v, el('h3', '', 'Ball'), b]);
  }
  options(save, on, level) {
    const o = save.opts, box = el('div', 'options'), slider = (k, name) => { const l = el('label', 'line', `<span>${name}</span><input type="range" min="0" max="1" step="0.05" value="${o[k]}">`); l.lastElementChild.oninput = (e) => on.opt(k, +e.target.value); return l; }, check = (k, name, inv) => { const l = el('label', 'line', `<span>${name}</span><input type="checkbox" ${o[k] ? 'checked' : ''}>`); l.lastElementChild.onchange = (e) => on.opt(k, e.target.checked); void inv; return l; };
    void level; const seg = el('div', 'line', `<span>Graphics</span>`), sg = el('div', 'seg'); for (const q of ['auto', 'low', 'medium', 'high']) { const b = el('button', o.gfx === q ? 'on' : '', q[0].toUpperCase() + q.slice(1)); b.setAttribute('aria-pressed', o.gfx === q); b.onclick = () => { on.opt('gfx', q); for (const x of sg.children) { x.className = x === b ? 'on' : ''; x.setAttribute('aria-pressed', x === b); } }; sg.append(b); } seg.append(sg);
    box.append(slider('sfx', 'Fireworks and table'), slider('music', 'Band'), check('mute', 'Mute everything'), seg, check('motion', 'Camera movement'), check('fps', 'Show frame rate')); return box;
  }
  keys(touch) { return el('dl', 'keys', touch ? '<dt>Tap left or right</dt><dd>Flippers</dd><dt>Hold, let go</dt><dd>Launch the ball</dd><dt>Swipe up</dt><dd>Nudge the table. Too much and it tilts</dd>' : '<dt>Z or ←, / or →</dt><dd>Flippers</dd><dt>Hold Space, let go</dt><dd>Launch the ball</dd><dt>↑, X, .</dt><dd>Nudge up, right, left. Too much and it tilts</dd><dt>Esc</dt><dd>Pause</dd>'); }
  settings(save, on, level, touch) { this.panel('Settings', [this.options(save, on, level), el('h3', '', 'Controls'), this.keys(touch)]); }
  pause(save, on, level, touch, kits) {
    const a = el('button', 'big', 'Carry on'), b = el('button', 'side', '<b>End the show</b><span>Straight to the finale</span>'), row = el('div', 'go'); a.onclick = on.close; b.onclick = on.end; row.append(a, b);
    const k = el('ul', 'kits', kits.map((id) => `<li>${kitIcon(id)}<b>${KIT[id].name}</b><span>${KIT[id].text}</span></li>`).join('')); this.panel('Paused', [row, ...(kits.length ? [k] : []), this.options(save, on, level), this.keys(touch)]); a.focus({ preventScroll: true });
  }
  hidePanel() { $('panel').hidden = true; }

  // ---- results -------------------------------------------------------------------------------
  result(out, o, on) {
    const box = $('result'); box.innerHTML = ''; const left = el('div', 'print'), right = el('div', 'text');
    if (o.photo) { const i = new Image(); i.src = o.photo.img; i.alt = 'Long-exposure photograph of your finale'; left.append(i); const s = el('button', 'small', 'Save picture'); s.onclick = () => on.save(o.photo); left.append(s); }
    right.append(el('p', 'where', o.where), el('h2', '', num(out.score))); right.lastElementChild.id = 'resScore';
    const rec = (out.best ? 'Your best show ever' : o.daily ? (out.dailyBest ? 'Your best today' : `Best today ${num(o.dailyBest)}`) : o.best > out.score ? `Your best is ${num(o.best)}` : ''); if (rec) right.append(el('p', 'rec', rec));
    const ul = el('ul', 'orders'); for (const q of out.orders) ul.append(el('li', q.done ? 'done' : '', `<span>${q.text}</span>${q.done ? stamps(q.pay) : `<em>${short(q.at)}/${short(q.n)}</em>`}`)); right.append(ul);
    for (const r of out.ranks) { const u = el('div', 'rankup', `<b>New rank: ${r.name}</b>${r.unlocks.map((x) => `<span>${x.kind}: <strong>${x.name}</strong>${x.text ? `. ${x.text}` : ''}</span>`).join('')}`); right.append(u); }
    const n = o.next; if (n && !out.ranks.length) right.append(el('p', 'next', `${plural(n.need - o.stamps, 'stamp')} to ${n.name}`));
    if (out.fresh.length) right.append(el('p', 'fresh', `New in your album: ${out.fresh.map((id) => TYPE[id].name).join(', ')}`));
    const go = el('div', 'go'), a = el('button', 'big', 'Play again'), b = el('button', 'side', '<b>Main menu</b><span>Orders, fireworks, photos</span>'); a.onclick = on.again; b.onclick = on.home; go.append(a, b); right.append(go);
    if (o.photo) box.append(left); box.classList.toggle('alone', !o.photo); box.append(right); box.hidden = false; box.scrollTop = 0; a.focus({ preventScroll: true });
  }
  hideResult() { $('result').hidden = true; }
}
export { ORDERS };
