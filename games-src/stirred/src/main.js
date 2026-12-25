import './style.css';
import { Scene } from './scene.js';
import { levels, chapters } from './levels.js';
import { PIGMENTS, SLOTS, mixHex, mixLinear, luminance, difference, scoreFor, advise } from './pigments.js';
import { box as saved, store, dropsFor } from './store.js';
import { audio } from './audio.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  help: icon('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.9M12 16.8v.1"/>'),
  on: icon('<path d="M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
  off: icon('<path d="M4 10v4h3.5L12 18V6L7.5 10zM16 9.5l5 5M21 9.5l-5 5"/>'),
  bin: icon('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5"/>'),
  undo: icon('<path d="M8.5 5 4 9.5 8.5 14M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3"/>'),
  close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
};
const DROP = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1c5 7 9.5 11.200 9.500 16.500a9.500 9.500 0 0 1-19 0C2.500 12.200 7 8 12 1z"/></svg>';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sum = (v) => v.reduce((a, b) => a + b, 0);
const fmt = (ml) => (ml >= 9.95 ? Math.round(ml) : Math.round(ml * 10) / 10);
const recipe = (v, base) => PIGMENTS.filter((p) => v[p.slot] - (base?.[p.slot] || 0) > .04).map((p) => `${p.name} ${fmt(v[p.slot] - (base?.[p.slot] || 0))}`).join(', ');

$('help-open').innerHTML = ICONS.help; $('empty').innerHTML = ICONS.bin; $('undo').innerHTML = ICONS.undo;
document.querySelectorAll('.close').forEach((b) => { b.innerHTML = ICONS.close; b.onclick = () => b.closest('dialog').close(); });

let scene;
try { scene = new Scene($('view')); } catch (e) {
  $('ui').innerHTML = ''; const p = el('p', '', 'Stirred needs WebGL 2 to draw the paint. Try a current version of Chrome, Edge, Safari or Firefox with hardware acceleration on.');
  p.style.cssText = 'grid-area:stage;align-self:center;font-size:18px;max-width:32ch'; $('ui').append(p); throw e;
}

const FREE = { index: -1, name: 'Free mix', free: true, target: null, tubes: PIGMENTS.map((p) => p.slot), base: new Array(SLOTS).fill(0), cap: 100, pours: 0, memory: 0 };
let level = levels[0], state = 'pour', vol = [], undoStack = [], poursUsed = 0, held = null, memoryTimer = 0, memoryLeft = 0, toastTimer = 0, coach = 0;

// ---- layout -----------------------------------------------------------------------------------
function layout() {
  const r = $('stage').getBoundingClientRect(), m = innerWidth < 800 ? 4 : 24;
  scene.resize({ x: r.x + m, y: r.y + m, w: Math.max(80, r.width - m * 2), h: Math.max(80, r.height - m * 2) });
}
addEventListener('resize', layout);
new ResizeObserver(layout).observe($('stage'));

function toast(text, ms = 2600) { const t = $('toast'); clearTimeout(toastTimer); t.textContent = text; t.classList.add('on'); if (ms) toastTimer = setTimeout(() => t.classList.remove('on'), ms); }
const hush = () => { clearTimeout(toastTimer); $('toast').classList.remove('on'); };

// ---- level ------------------------------------------------------------------------------------
function twistText(l) {
  const t = [];
  if (l.hasBase) t.push(`${recipe(l.base)} ml already in the tin`);
  if (l.memory) t.push('Target hides, so remember it');
  if (l.pours) t.push(`${l.pours} pours`);
  if (l.cap < 100) t.push(`${l.cap} ml tin`);
  return t.join('. ');
}
function meta() {
  if (level.free) { $('meta').textContent = 'No target. Pour anything you like.'; return; }
  const s = store.level(level.index), tw = twistText(level);
  $('meta').textContent = [tw, s.tries || s.best ? `Best ${s.best}` : tw ? '' : chapters[level.chapter].note].filter(Boolean).join('. ');
}

function load(l, instant) {
  level = l; clearInterval(memoryTimer); hush();
  if (!l.free) { store.data.last = l.index; store.save(); }
  const hex = l.free ? '#d9dadb' : mixHex(l.target), dark = l.free || luminance(mixLinear(l.target)) > .3;
  $('swatch').style.background = hex; $('tag-a').style.color = dark ? '#17181a' : '#fff'; $('tag-a').textContent = 'Target';
  $('name').textContent = l.name;
  $('level-open').textContent = l.free ? 'Free mix' : `Level ${l.index + 1} of 50`;
  scene.setTubes(l.tubes);
  scene.setLabel(l.free ? 'Free mix' : l.name, l.free ? 'No. 0' : `No. ${l.index + 1}`, l.memory ? '#8d9093' : hex);
  buildTubes(); fresh(instant);
}
// Clean tin, same target.
function fresh(instant) {
  state = 'swap'; vol = level.base.slice(); undoStack = []; poursUsed = 0; clearInterval(memoryTimer);
  $('target').classList.remove('compare', 'hidden-target'); $('result').hidden = true; $('bench').hidden = false; $('bench').classList.remove('off');
  meta(); refresh(); layout(); GS.level(level.index + 1); // free mixing is 0: it doesn't count
  scene.swap(vol, () => {
    state = 'pour'; refresh(); layout(); if (level.memory) hideLater();
    if (!store.data.seen && level.index === 0) { coach = 1; toast('Hold Red or White to pour. Tap for one drop.', 0); }
    else if (level.hasBase) toast(`This tin already holds ${recipe(level.base)} ml. Fix it.`, 3600);
  }, instant);
}
function hideLater() {
  memoryLeft = level.memory; $('meta').textContent = `Hides in ${memoryLeft} s`;
  memoryTimer = setInterval(() => {
    memoryLeft--; if (memoryLeft > 0) { $('meta').textContent = `Hides in ${memoryLeft} s`; return; }
    clearInterval(memoryTimer); $('veil').textContent = 'Mix from memory'; if (state !== 'result') $('target').classList.add('hidden-target'); meta();
  }, 1000);
}

// ---- pouring ----------------------------------------------------------------------------------
function buildTubes() {
  const box = $('tubes'); box.replaceChildren(); box.classList.toggle('many', level.tubes.length > 5);
  level.tubes.forEach((slot, i) => {
    const p = PIGMENTS[slot], b = el('button', 'tube'); b.dataset.slot = slot; b.setAttribute('aria-label', `Pour ${p.name}`);
    const dot = el('i'); dot.style.setProperty('--c', mixHex(PIGMENTS.map((_, k) => +(k === slot))));
    b.append(dot, el('span', '', p.name), el('small', '', '0 ml')); box.append(b);
    b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* synthetic */ } press(slot); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, release);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('click', (e) => { if (e.detail === 0) { press(slot); release(); } });
    b.dataset.key = i + 1;
  });
}
const room = () => level.cap - sum(vol);
function press(slot) {
  audio.unlock(); if (state !== 'pour' || held) return;
  if (level.pours && poursUsed >= level.pours) { toast('No pours left. Stir, or undo one.'); return; }
  if (room() <= .05) { toast('The tin is full. Stir, or undo a pour.'); return; }
  scene.paint.snapshot(); undoStack.push(vol.slice()); if (undoStack.length > 6) undoStack.shift(); poursUsed++;
  held = { slot, t: 0, given: 0, up: false };
  scene.beginPour(slot); audio.drop(); navigator.vibrate?.(8);
  document.querySelector(`.tube[data-slot="${slot}"]`)?.classList.add('down');
  refresh();
}
function release() { if (held) held.up = true; }
function stopPour() {
  scene.endPour(); audio.pour(0); held = null; document.querySelectorAll('.tube.down').forEach((n) => n.classList.remove('down'));
  if (coach === 1 && sum(vol) > 6) { coach = 2; toast('Now add some of the other tube, then press Stir.', 0); }
  refresh();
}
const DROP_ML = .4;
function pourTick(dt) {
  if (!held) return;
  const h = held; h.t += dt;
  // A drop first, then a flow that opens up the longer it is held.
  const rate = h.t < .16 ? DROP_ML / .16 : Math.min(15, 2.5 + (h.t - .16) * 7);
  let ml = rate * dt; if (h.t < .16 || h.up) ml = Math.min(ml, Math.max(0, DROP_ML - h.given));
  if (!h.up && h.t >= .16) ml = rate * dt;
  ml = Math.min(ml, room()); h.given += ml; vol[h.slot] += ml; scene.volume[h.slot] = vol[h.slot]; scene.level(); scene.pour(ml, rate);
  if (h.t > .2) audio.pour(rate);
  numbers();
  if ((h.up && h.given >= DROP_ML - 1e-3) || room() <= .001) { if (room() <= .001) toast('The tin is full.'); stopPour(); }
}

function numbers() {
  const t = sum(vol), k = Math.min(1, t / level.cap);
  document.querySelectorAll('.tube').forEach((b) => { b.lastChild.textContent = `${fmt(vol[b.dataset.slot] || 0)} ml`; });
  $('arc').style.strokeDasharray = `${k * 100} 100`; $('gauge').lastElementChild.textContent = Math.round(t); $('gauge').classList.toggle('full', k > .97);
  $('gauge').setAttribute('aria-label', `${Math.round(t)} of ${level.cap} ml`);
}
function refresh() {
  numbers(); const pour = state === 'pour', t = sum(vol), changed = undoStack.length > 0;
  $('stir').disabled = !pour || t < 1 || !changed || !!held; $('empty').disabled = !pour || !changed; $('undo').disabled = !pour || !changed || !!held;
  document.querySelectorAll('.tube').forEach((b) => { b.disabled = !pour; });
  const left = level.pours - poursUsed;
  $('stir').lastElementChild.textContent = state === 'stir' ? 'Stirring' : level.pours && pour ? `Stir (${left} ${left === 1 ? 'pour' : 'pours'} left)` : 'Stir';
  $('stir').classList.toggle('busy', state === 'stir'); if (state !== 'stir') $('stir').firstElementChild.style.transform = '';
}

$('undo').onclick = () => {
  if (state !== 'pour' || held || !undoStack.length) return;
  scene.streams.forEach((s) => { s.live = false; s.m.visible = false; });
  vol = undoStack.pop(); poursUsed--; scene.paint.undo(); scene.volume = vol.slice(); scene.level(); scene.wake(1); audio.click(); refresh();
};
$('empty').onclick = () => { if (state === 'pour' && !held) { audio.click(); fresh(); } };

// ---- stirring and scoring ---------------------------------------------------------------------
function stir() {
  if ($('stir').disabled) return;
  audio.unlock(); state = 'stir'; refresh(); hush(); if (coach) { coach = 0; store.data.seen = true; store.save(); }
  document.documentElement.style.setProperty('--accent', mixHex(vol));
  const begin = () => {
    if (!scene.settled) { scene.wake(); requestAnimationFrame(begin); return; }
    toast('Drag in the tin to stir by hand', 2200);
    scene.startStir((p, speed) => { $('stir').firstElementChild.style.transform = `scaleX(${p})`; audio.stir(speed); if (p >= 1) audio.stir(0); }, finish);
  };
  begin();
}
$('stir').onclick = stir;

const VERDICTS = [[100, 'Perfect match'], [97, 'You could not tell them apart'], [92, 'Superb eye'], [85, 'Very close'], [78, 'Close'], [68, 'Getting there'], [60, 'Good enough to pass'], [40, 'Right family, wrong shade'], [0, 'Quite far off']];
function hintFor(score) {
  if (score >= 99) return 'Nothing to fix. That is the color.';
  const a = advise(vol, level.target, level.tubes, level.base); if (!a.gain) return 'As close as this tin will get. Try different proportions.';
  const n = PIGMENTS[a.slot].name.toLowerCase(), size = a.share < .05 ? 'a touch' : a.share < .18 ? 'a little' : 'a lot';
  const line = a.dir > 0 ? `It needs ${size} more ${n}.` : `There is ${size} too much ${n}.`, tries = store.level(level.index).tries;
  if (score < 78 && tries >= 3) { const names = level.tubes.filter((p) => level.target[p] > level.base[p]).map((p) => PIGMENTS[p].name.toLowerCase()); return `${line} The target uses ${names.slice(0, -1).join(', ')}${names.length > 1 ? ' and ' : ''}${names.at(-1)}.`; }
  return line;
}

function finish() {
  state = 'result'; hush(); audio.stir(0); clearInterval(memoryTimer); undoStack = [];
  const hex = mixHex(vol), lum = luminance(mixLinear(vol)) > .3, box = $('result');
  $('yours').style.background = hex; $('tag-b').style.color = lum ? '#17181a' : '#fff';
  $('target').classList.remove('hidden-target');
  $('tries').replaceChildren(); $('choices').replaceChildren();
  const btn = (text, fn, cls, off) => { const b = el('button', cls, text); b.onclick = () => { audio.click(); fn(); }; b.disabled = !!off; $('choices').append(b); return b; };
  const canAdd = room() > 1 && (!level.pours || poursUsed < level.pours);

  if (level.free) {
    $('swatch').style.background = hex; $('score').textContent = ''; $('drops').replaceChildren(); $('verdict').textContent = hex.toUpperCase(); $('hint').textContent = `${recipe(vol)} ml`;
    btn('Add more paint', adjust, 'go', !canAdd); btn('Clean tin', () => fresh()); btn('Color wall', openWall);
  } else {
    $('target').classList.add('compare');
    const score = scoreFor(difference(vol, level.target)), won = dropsFor(score);
    const { before, first, level: rec } = store.record(level.index, { score, hex, vol: vol.map((v) => Math.round(v * 100) / 100) });
    const better = score > before, last = level.index === 49, open = store.open(level.index + 1);
    $('drops').innerHTML = DROP.repeat(3); [...$('drops').children].forEach((d, i) => { if (i < won) { d.classList.add('on'); d.style.animationDelay = `${.7 + i * .16}s`; } });
    const base = VERDICTS.find(([s]) => score >= s)[1];
    $('verdict').textContent = first ? base : better ? `New best, up from ${before}` : score === before ? 'Matches your best' : `Your best is ${rec.best}`;
    $('hint').textContent = hintFor(score);
    const rows = rec.log.slice(); if (rec.top && !rows.some((r) => r.score === rec.best)) rows[rows.length - 1] = rec.top;
    let marked = false; const goal = mixHex(level.target);
    if (rec.tries > 1) rows.forEach((r) => { const row = el('div', 'try'), c = el('i'); c.style.background = `linear-gradient(90deg,${goal} 50%,${r.hex} 50%)`; row.append(c, el('span', '', recipe(r.vol, level.base)), el('b', '', r.score)); if (!marked && r.score === rec.best) { marked = true; row.classList.add('best'); } $('tries').append(row); });
    const again = () => fresh(), next = () => (last ? openWall() : load(levels[level.index + 1]));
    if (open || last) btn(last ? 'See your color wall' : `Next: ${levels[level.index + 1].name}`, next, 'go'); else btn('Try again', again, 'go');
    if (open || last) btn('Try again', again); btn('Add more paint', adjust, open || last ? '' : 'wide', !canAdd);
    if (won) GS.win(won); else GS.fail('too far off');
    count(score, won);
  }
  $('bench').hidden = true; box.hidden = false; box.style.animation = 'none'; box.offsetWidth; box.style.animation = '';
  meta(); layout();
}
function count(score, won) {
  const t0 = performance.now(), n = $('score'); let shown = -1;
  const step = (t) => { const k = reduced ? 1 : Math.min(1, (t - t0) / 800), v = Math.round(score * (1 - (1 - k) ** 3)); if (v !== shown) { shown = v; n.textContent = v; if (v % 3 === 0) audio.tick(v); } if (k < 1) requestAnimationFrame(step); else if (won) { audio.win(won); navigator.vibrate?.(won === 3 ? [20, 40, 20] : 18); } };
  requestAnimationFrame(step);
}
// Keep the stirred tin and pour on top of it.
function adjust() {
  state = 'pour'; $('result').hidden = true; $('bench').hidden = false; $('target').classList.remove('compare');
  if (level.memory) $('target').classList.add('hidden-target'); if (level.free) $('swatch').style.background = '#d9dadb';
  undoStack = []; refresh(); layout(); GS.level(level.index + 1);
}

// ---- color wall ------------------------------------------------------------------------------
function openWall() {
  const box = $('chips'); box.replaceChildren(); let drops = 0;
  chapters.forEach((c, ci) => {
    const h = el('div', 'chapter'); h.append(el('h3', '', c.name), el('p', '', c.note)); const g = el('div', 'grid');
    levels.slice(c.first, c.first + 10).forEach((l) => {
      const s = store.level(l.index), open = store.open(l.index), b = el('button', 'chip'), top = el('em'), info = el('div'); drops += store.drops(l.index);
      const secret = l.memory && !s.best && !s.tries, goal = mixHex(l.target);
      top.style.background = !open ? '#bfc1c3' : secret ? '#8d9093' : s.top ? `linear-gradient(90deg,${goal} 62%,${s.top.hex} 62%)` : goal; if (open && secret) top.textContent = '?';
      const line = el('small'); line.append(el('span', '', `No. ${l.index + 1}`), el('span', '', s.tries || s.best ? s.best : ''));
      const got = store.drops(l.index), row = el('span', 'got'); if (got) { row.innerHTML = DROP.repeat(3); [...row.children].forEach((d, k) => d.classList.toggle('on', k < got)); row.setAttribute('role', 'img'); row.setAttribute('aria-label', `${got} of 3 drops`); top.append(row); }
      info.append(el('span', '', open ? l.name : 'Locked'), line); b.append(top, info); b.disabled = !open; if (l === level) b.classList.add('now');
      b.onclick = () => { $('wall').close(); audio.unlock(); audio.click(); load(l); }; g.append(b);
    });
    box.append(h, g);
  });
  const f = el('button', '', 'Free mix: every tube, no target'); f.id = 'free'; f.onclick = () => { $('wall').close(); load(FREE); }; box.append(f);
  $('total').textContent = `${drops} of 150 drops`; if (!$('wall').open) $('wall').showModal();
}
const busy = () => state === 'stir' || state === 'swap' || held;
for (const id of ['wall-open', 'level-open']) $(id).onclick = () => { if (!busy()) openWall(); };
$('help-open').onclick = () => $('help').showModal();
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
const showSound = () => { $('sound').innerHTML = audio.on ? ICONS.on : ICONS.off; $('sound').setAttribute('aria-label', audio.on ? 'Sound on' : 'Sound off'); };
audio.on = store.data.sound; showSound();
$('sound').onclick = () => { audio.unlock(); audio.set(!audio.on); store.data.sound = audio.on; store.save(); showSound(); };

// ---- canvas and keyboard ----------------------------------------------------------------------
const view = $('view');
view.addEventListener('pointerdown', (e) => {
  audio.unlock(); view.setPointerCapture(e.pointerId);
  if (state === 'stir') scene.drag(e.clientX, e.clientY); else if (state === 'pour') { const s = scene.hitTube(e.clientX, e.clientY); if (s !== null) press(s); }
});
view.addEventListener('pointermove', (e) => { if (state === 'stir' && e.buttons) scene.drag(e.clientX, e.clientY); else if (e.pointerType === 'mouse') view.style.cursor = state === 'stir' ? 'grab' : state === 'pour' && scene.hitTube(e.clientX, e.clientY) !== null ? 'pointer' : ''; });
for (const ev of ['pointerup', 'pointercancel']) view.addEventListener(ev, () => { release(); scene.drag(null); });
addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey) return;
  const onButton = document.activeElement?.tagName === 'BUTTON' && document.activeElement.matches(':focus-visible');
  if (e.key >= '1' && e.key <= '7') { if (!e.repeat && level.tubes[e.key - 1] !== undefined) press(level.tubes[e.key - 1]); }
  else if (e.key === ' ' && !onButton) { e.preventDefault(); if (!e.repeat && state === 'pour') stir(); }
  else if (e.key === 'z' || e.key === 'Z') $('undo').click();
  else if (e.key === 'Enter' && !onButton && state === 'result') $('choices').firstElementChild?.click();
});
addEventListener('keyup', (e) => { if (e.key >= '1' && e.key <= '7') release(); });
addEventListener('blur', release); document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); audio.pour(0); audio.stir(0); } });

// ---- go ---------------------------------------------------------------------------------------
function tick(dt) { pourTick(dt); return scene.update(dt); }
let last = performance.now();
function loop(t) { const ms = t - last; last = t; const drew = tick(Math.min(ms / 1000, .1)); if (drew && ms < 200) scene.tune(ms); requestAnimationFrame(loop); }
const start = store.data.last; layout();
load(levels[store.open(start) ? start : 0], true); requestAnimationFrame(loop);
document.fonts?.load('40px Shrikhand').then(() => document.fonts.load('600 40px "Onest Variable"')).then(() => { if (!level.free) scene.setLabel(level.name, `No. ${level.index + 1}`, level.memory ? '#8d9093' : mixHex(level.target)); layout(); });
saved.onAccount(() => { meta(); if ($('wall').open) openWall(); });
if (location.hash === '#dev') window.stirred = { scene, store, levels, load, openWall, press, release, stir, tick, get level() { return level; }, get state() { return state; }, get vol() { return vol; } };
