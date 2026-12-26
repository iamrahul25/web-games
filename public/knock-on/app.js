import { Stage, renderIcons } from './stage.js';
import { INFO } from './pieces.js';
import { CHAPTERS } from './themes.js';
import { LEVELS } from './levels.js';
import { DIRS, compile, run, solve, rotations, isAxis, cornerOut, slantOffset } from './engine.js';
import { sound, setSound } from './audio.js';
import { box, isOpen as openIn, pipsFor, pipsOf } from './save.js';

const $ = id => document.getElementById(id);
const save = box.save, store = box.store, site = window.GS; // site: tells the page around the game what happens (/shared/gshell.js)
await document.fonts.load('40px "Bowlby One"').catch(() => {});

const ALL = ['S', 'B', 'd', 'c', 't', 's', 'y', 'k', 'h', 'b', 'K', 'r', 'z', 'm', 'p', 'o', '#', '%', 'D', 'G', 'W'];
const icons = renderIcons(ALL);
const stage = new Stage($('stage')); stage.sound = sound; setSound(save.sound);

// the first level each piece or obstacle shows up in, so it can be introduced there
const debut = {};
LEVELS.forEach((L, i) => { for (const k of new Set([...L.tray, ...L.parts.map(p => p[2]), ...L.map.join('')])) if (INFO[k] && !'S'.includes(k)) debut[k] ??= i; });

let screen = 'home', idx = 0, L = null, C = null, placed = [], history = [], pushes = 0, hinted = false, armed = null, drag = null, cursor = null, lastRot = {}, demoTimer = 0, since = 0;

// ---------- screens ----------
function go(name) {
  screen = name; document.body.dataset.screen = name; clearTimeout(demoTimer);
  for (const s of ['home', 'levels', 'game']) $(s).hidden = s !== name;
  if (name === 'home') { paint(0); demo(); }
  if (name === 'levels') { listLevels(); }
  if (name !== 'game') { arm(null); stage.onBeat = null; } else stage.sound = sound;
}
function paint(ch) { const t = CHAPTERS[ch]; document.documentElement.style.setProperty('--bg', t.bg); document.documentElement.style.setProperty('--glow', t.glow); document.documentElement.style.setProperty('--deep', t.side); document.documentElement.style.setProperty('--tile', t.board); document.querySelector('meta[name=theme-color]').content = t.bg; }
const DEMO = { map: ['...o..', '     .', 'B.....'], parts: [[0, 0, 'S', 0], [1, 0, 'd', 0], [2, 0, 't', 0], [4, 0, 'd', 0], [5, 0, 'c', 0], [5, 1, 'd', 1], [5, 2, 'c', 1], [4, 2, 'd', 0], [3, 2, 'k', 0]] };
DEMO.sol = [];
function demo() {
  const tall = innerWidth < 760; stage.pad = { top: tall ? innerHeight * .3 : innerHeight * .36, bottom: tall ? 200 : 150, left: 0, right: 0 };
  stage.load(DEMO, CHAPTERS[0]);
  const r = run(stage.C, []);
  const loop = () => { if (screen !== 'home') return; stage.sound = () => {}; stage.play(r, () => { demoTimer = setTimeout(() => { if (screen === 'home') stage.rewind(() => { demoTimer = setTimeout(loop, 1100); }); }, 1700); }); };
  demoTimer = setTimeout(loop, 900);
}
const solved = i => pipsOf(save, i) > 0, isOpen = i => openIn(save, i);
const upNext = () => { const i = LEVELS.findIndex((_, j) => !solved(j)); return i < 0 ? 0 : i; };
function listLevels() {
  const now = upNext(), sum = LEVELS.reduce((a, _, i) => a + pipsOf(save, i), 0);
  $('total').textContent = `${sum} of ${LEVELS.length * 3} pips`;
  $('chapters').replaceChildren(...CHAPTERS.map((ch, c) => {
    const el = document.createElement('section'); el.className = 'chapter'; el.style.setProperty('--c', ch.board); el.style.setProperty('--d', ch.side); el.style.setProperty('--g', ch.glow);
    el.innerHTML = `<div><h3>${ch.name}</h3><p>${ch.blurb}</p></div><div class="tiles"></div>`;
    LEVELS.forEach((lv, i) => {
      if (+lv.id.split('-')[0] !== c + 1) return;
      const b = document.createElement('button'), p = pipsOf(save, i), open = isOpen(i);
      b.className = 'tile' + (i === now ? ' now' : ''); b.disabled = !open;
      b.setAttribute('aria-label', `Level ${i + 1}, ${lv.name}${open ? `, ${p} of 3 pips` : ', locked'}`); b.title = open ? lv.name : 'Solve earlier levels first';
      b.innerHTML = `<span class="num">${i + 1}</span><span class="pip3">${[1, 2, 3].map(n => `<b class="${n <= p ? 'on' : ''}"></b>`).join('')}</span>`;
      b.onclick = () => { sound('tap'); open_(i); }; el.lastChild.append(b);
    });
    return el;
  }));
  $('chapters').children[Math.floor(now / 10)]?.scrollIntoView({ block: 'center' });
}

// ---------- a level ----------
function open_(i) {
  idx = i; L = LEVELS[i]; C = compile(L); placed = []; history = []; pushes = 0; hinted = false; cursor = null; lastRot = {}; since = Date.now(); site?.level(i + 1);
  const ch = +L.id.split('-')[0] - 1; paint(ch); go('game');
  $('num').textContent = i + 1; $('name').textContent = L.name; $('won').hidden = true; $('dock').hidden = false; $('beat').hidden = true; say(''); $('push').textContent = 'Push';
  const fresh = Object.keys(debut).filter(k => debut[k] === i && !(i === 0 && 'd'.includes(k)));
  $('cards').replaceChildren(...fresh.slice(0, innerWidth < 760 ? 1 : 2).map(k => { const d = document.createElement('div'); d.className = 'card'; d.innerHTML = `<img alt="" src="${icons[k]}"><div><strong>${INFO[k].name}</strong>${INFO[k].text}</div>`; return d; }));
  layout(); stage.load(L, CHAPTERS[ch]); arm(null); drawTray();
  if (i === 0) say('Drag the dominoes into the gap, then push.', 0);
}
function layout() {
  if (screen !== 'game') return;
  const top = $('cards').children.length ? $('cards').getBoundingClientRect().bottom + 6 : document.querySelector('#game .bar').getBoundingClientRect().bottom + 4;
  const rail = matchMedia('(min-width: 761px)').matches; // tray down the left side; on a phone it runs along the bottom
  stage.pad = rail ? { top, bottom: 70, left: 150, right: 60 } : { top, bottom: 168, left: 0, right: 0 };
}
function trayLeft() { const left = [...L.tray]; for (const p of placed) left.splice(left.indexOf(p[2]), 1); return left; }
function drawTray() {
  const left = trayLeft(), kinds = [...new Set(L.tray)], count = k => left.filter(x => x === k).length, box = $('tray'), keep = document.activeElement?.dataset?.k;
  const show = kinds.filter(k => count(k) > 0);
  box.replaceChildren(...show.map(k => {
    const b = document.createElement('button'); b.className = 'chip' + (armed === k ? ' armed' : ''); b.dataset.k = k; b.title = INFO[k].name;
    b.setAttribute('aria-label', `${INFO[k].name}, ${count(k)} left`); b.innerHTML = `<img alt="" draggable="false" src="${icons[k]}"><em>${INFO[k].name.replace(' domino', '')}</em>${count(k) > 1 ? `<span>${count(k)}</span>` : ''}`;
    b.addEventListener('pointerdown', e => { if (e.button === 0) startDrag(e, { k, r: lastRot[k] ?? 0, from: null }); });
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); arm(armed === k ? null : k); } });
    if (keep === k) setTimeout(() => b.focus());
    return b;
  }));
  if (!show.length) { const p = document.createElement('p'); p.className = 'none'; p.textContent = 'All placed'; box.append(p); }
  box.classList.toggle('wide', show.length > 4);
  $('undo').disabled = !history.length; $('clear').disabled = !placed.length;
  $('push').classList.toggle('ready', !show.length && stage.mode === 'edit');
}
function arm(k) { armed = k; document.querySelectorAll('.chip').forEach(c => c.classList.toggle('armed', c.dataset.k === k)); }
let sayTimer = 0;
function say(text, hold = 4200) { clearTimeout(sayTimer); $('say').textContent = text || $('say').textContent; $('say').classList.toggle('on', !!text); if (text && hold) sayTimer = setTimeout(() => $('say').classList.remove('on'), hold); }

function commit(next) { history.push(placed); placed = next; stage.setPlaced(placed); drawTray(); }
const at = (x, y) => placed.find(p => p[0] === x && p[1] === y);
const freeCell = c => c && c.k === '.' && !L.parts.some(p => p[0] === c.x && p[1] === c.y) && !at(c.x, c.y);

/** Which way a piece should face when dropped here: whichever way the chain, as it stands, would reach it. */
function autoRot(k, x, y, own = null) { // `own`: the way it already faces, kept if the chain does not get here yet
  if (rotations(k) === 1) return 0;
  const lazy = new Uint8Array(C.w * C.h).fill(1); lazy[y * C.w + x] = 0;
  const n = run(C, placed, lazy, false).need;
  if (!n) return own ?? lastRot[k] ?? (isAxis(k) ? C.start.d & 1 : 0);
  if (isAxis(k)) return n.d & 1;
  const ok = r => { const [a, b] = k === 'c' ? DIRS[cornerOut(r, n.d)] : slantOffset(r, n.d), X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < C.w && Y < C.h && !' #'.includes(C.kind[Y * C.w + X]); };
  const pref = own ?? lastRot[k] ?? 0; return ok(pref) ? pref : ok(1 - pref) ? 1 - pref : pref;
}
function put(k, x, y, r, base = placed) { commit([...base, [x, y, k, r]]); sound('place'); if (armed && !trayLeft().includes(armed)) arm(null); }

// ---------- pointer ----------
function startDrag(e, piece) {
  if (stage.mode !== 'edit') { interrupt(); return; }
  e.preventDefault();
  drag = { ...piece, id: e.pointerId, x0: e.clientX, y0: e.clientY, live: false, touch: e.pointerType !== 'mouse', manual: false };
}
function dragMove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.live) {
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return;
    drag.live = true; arm(null); stage.select(null); say(''); sound('lift'); stage.clearMarks();
    if (drag.from) { drag.base = placed.filter(p => p !== drag.from); const o = stage.objs.get(drag.from[1] * C.w + drag.from[0]); if (o) stage.hideDuringDrag(o, true); }
  }
  drag.x = e.clientX; drag.y = e.clientY; aimDrag();
}
/** Hold a piece over another placed piece: from the board they trade squares, from the tray the other one goes back. */
function swapAt(x, y, floorCell) {
  for (const c of [stage.bodyAt(x, y), floorCell]) { const p = c && at(c.x, c.y); if (p && p !== drag.from) return p; }
  return null;
}
/** The board after a swap. Both pieces turn to face the chain on their new squares unless the player turned one by hand. */
function swapped(D, other) {
  const keep = placed, rest = placed.filter(p => p !== other && p !== D.from), home = D.from && [D.from[0], D.from[1]];
  placed = home ? [...rest, [...home, other[2], other[3]]] : rest;
  const r = D.manual ? D.r : autoRot(D.k, other[0], other[1], D.from?.[3]), mine = [other[0], other[1], D.k, r];
  placed = [...rest, mine]; const next = home ? [...rest, [...home, other[2], autoRot(other[2], ...home, other[3])], mine] : placed;
  placed = keep; return { next, r };
}
function aimDrag() {
  const y = drag.y - (drag.touch ? 58 : 0), over = overTray(drag.x, drag.y); let cell = stage.cellAt(drag.x, y);
  const other = over ? null : swapAt(drag.x, y, cell); if (other) cell = { x: other[0], y: other[1], k: '.' };
  const mine = drag.from && cell && cell.x === drag.from[0] && cell.y === drag.from[1], ok = !over && (!!other || freeCell(cell) || mine);
  if (cell && ok && !drag.manual && (cell.x !== drag.cx || cell.y !== drag.cy)) {
    if (other) drag.r = swapped(drag, other).r;
    else { const keep = placed; if (drag.base) placed = drag.base; drag.r = autoRot(drag.k, cell.x, cell.y); placed = keep; }
  }
  if (other !== drag.other) { stage.makeWay(other && stage.objs.get(other[1] * C.w + other[0]), drag.from); if (other) { sound('lift'); say(drag.from ? 'Let go to swap them.' : `Let go to swap it for the ${INFO[other[2]].name.toLowerCase()}.`, 0); } else say(''); }
  drag.other = other; drag.cx = cell?.x; drag.cy = cell?.y; drag.cell = ok ? cell : null; drag.over = over;
  $('tray').classList.toggle('catch', !!(over && drag.from));
  const p = stage.worldAt(drag.x, y); stage.ghost(drag.k, drag.r, cell && cell.k !== ' ' && !over ? cell : null, ok, p, !!other);
}
const overTray = (x, y) => { const r = $('tray').getBoundingClientRect(), m = 10; return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
function dragEnd(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const D = drag; drag = null; $('tray').classList.remove('catch'); stage.ghost(null); if (D.other) say('');
  if (!D.live) { if (!D.from) { arm(armed === D.k ? null : D.k); sound('tap'); } else tapPlaced(D.from); return; }
  if (D.from) { const o = stage.objs.get(D.from[1] * C.w + D.from[0]); if (o) stage.hideDuringDrag(o, false); }
  if (e.type === 'pointercancel') { stage.makeWay(null); return; }
  if (D.other) { swap(D); return; }
  if (D.cell) { if (rotations(D.k) > 1) lastRot[D.k] = D.r; if (D.from && D.cell.x === D.from[0] && D.cell.y === D.from[1] && D.r === D.from[3]) return; put(D.k, D.cell.x, D.cell.y, D.r, D.base ?? placed); }
  else if (D.from && (D.over || D.cx == null)) { commit(D.base); sound('lift'); }
  else if (!D.over) sound('dull');
}
function swap(D) {
  const { next, r } = swapped(D, D.other); stage.makeWay(null); if (rotations(D.k) > 1) lastRot[D.k] = r;
  commit(next); sound('place'); if (armed && !trayLeft().includes(armed)) arm(null);
  if (D.from) { const o = stage.objs.get(D.from[1] * C.w + D.from[0]); if (o) { o.drop = 0; o.sx = o.sy = o.up = 0; } } // already standing there
}
function tapPlaced(p) {
  const n = rotations(p[2]);
  if (n > 1) { const r = 1 - p[3]; lastRot[p[2]] = r; const q = [p[0], p[1], p[2], r]; commit(placed.map(z => z === p ? q : z)); sound('turn'); show(q); }
  else { sound('tap'); show(p); say(`${INFO[p[2]].name}. ${INFO[p[2]].text}`); }
}
let showTimer = 0;
function show(p) { clearTimeout(showTimer); stage.select({ x: p[0], y: p[1], k: p[2], r: p[3] }); showTimer = setTimeout(() => stage.select(null), 1500); }

$('stage').addEventListener('pointerdown', e => {
  if (screen !== 'game') return;
  if (stage.mode !== 'edit') { interrupt(); return; }
  if (drag) return;
  const o = stage.pick(e.clientX, e.clientY);
  if (e.button === 2) { if (o && !o.fixed) { commit(placed.filter(p => !(p[0] === o.x && p[1] === o.y))); sound('lift'); } return; }
  const cell = stage.cellAt(e.clientX, e.clientY);
  if (armed && freeCell(cell) && (!o || o.fixed)) { const k = armed; put(k, cell.x, cell.y, autoRot(k, cell.x, cell.y)); show(at(cell.x, cell.y)); return; }
  if (armed && o && !o.fixed && o.k !== armed) { const p = at(o.x, o.y); swap({ k: armed, other: p, from: null }); show(at(p[0], p[1])); return; }
  if (!o) { arm(null); return; }
  if (o.k === 'S') { push(); return; }
  if (!o.fixed) { const p = at(o.x, o.y); startDrag(e, { k: p[2], r: p[3], from: p }); return; }
  sound('tap'); say(describe(o)); if (rotations(o.k) > 1) show([o.x, o.y, o.k, o.r]);
});
addEventListener('pointermove', dragMove); addEventListener('pointerup', dragEnd); addEventListener('pointercancel', dragEnd);
addEventListener('contextmenu', e => { if (screen === 'game') { e.preventDefault(); if (drag?.live) turnDrag(); } });
function turnDrag() { if (drag?.live && rotations(drag.k) > 1) { drag.r = 1 - drag.r; drag.manual = true; sound('turn'); aimDrag(); } }
const beatsOf = rot => { const per = Math.floor(rot / 10), b = rot % 10 || per; return `${b}, ${b + per}, ${b + per * 2} and so on`; };
function describe(o) { return o.k === 'G' ? `${INFO.G.name}. It only falls if it is hit on beat ${beatsOf(o.r)}.` : `${INFO[o.k].name}. ${INFO[o.k].text}`; }

// ---------- pushing ----------
const DEAD = new Set(['miss', 'lost', 'block', 'side', 'locked', 'early', 'plunge', 'break', 'shove']);
function push() {
  if (stage.mode !== 'edit' || screen !== 'game') { interrupt(); return; }
  arm(null); say(''); stage.cursor(null); pushes++; $('cards').replaceChildren(); $('push').classList.remove('ready');
  const r = run(C, placed), timed = C.kind.some(k => 'GW'.includes(k)) || L.tray.includes('z');
  $('beat').hidden = !timed; stage.onBeat = timed ? b => { $('beat').textContent = `Beat ${Math.min(b, r.ticks)}`; } : null;
  $('push').textContent = 'Rewind';
  stage.play(r, () => r.win ? win() : fail(r, timed));
}
function deadEnds(r) {
  const fell = new Set(r.log.filter(e => e.e === 'fall').map(e => `${e.x},${e.y}`));
  return r.log.filter(e => DEAD.has(e.e) && !('shove locked early side'.includes(e.e) && fell.has(`${e.x},${e.y}`)) && e.x >= -1 && e.y >= -1);
}
function why(r, dead) {
  const e = dead.find(d => d.e === 'break') ?? dead.at(-1);
  if (r.rung && r.rung < C.bells && e?.e !== 'break') return `One bell rang. There are ${C.bells}.`;
  if (!e) return 'The chain stopped.';
  const o = L.parts.find(p => p[0] === e.x && p[1] === e.y);
  switch (e.e) {
    case 'break': return 'The fishbowl broke. The chain has to miss it.';
    case 'early': return `The ticker was hit on beat ${e.t}. It falls on beat ${beatsOf(o[3])}.`;
    case 'locked': return 'Still padlocked. A key has to fall first.';
    case 'shove': return 'The crate needs two hits on the same beat.';
    case 'side': return 'That one was hit from the side, so it did not fall.';
    case 'block': return 'The chain ran into a pillar.';
    case 'plunge': return 'The roller ran out of floor.';
    case 'lost': return e.x < 0 || e.y < 0 || e.x >= C.w || e.y >= C.h ? 'It fell off the edge.' : 'It fell into a gap.';
    default: return 'Nothing was there to knock.';
  }
}
function fail(r, timed) {
  const dead = deadEnds(r); say(why(r, dead), 6000);
  const beats = timed ? r.log.filter(e => ['fall', 'early', 'shove', 'ring'].includes(e.e)).filter((e, i, a) => a.findIndex(z => z.x === e.x && z.y === e.y) === i) : null;
  stage.mark(dead, null); stage.after = { dead, beats };
  stage.failTimer = setTimeout(back, 1100);
}
function back() {
  clearTimeout(stage.failTimer); if (stage.mode === 'edit' || stage.mode === 'rewind') return;
  const a = stage.after; stage.after = null; $('beat').hidden = true; stage.clearMarks();
  stage.rewind(() => { $('push').textContent = 'Push'; if (a && screen === 'game') stage.mark(a.dead, a.beats); drawTray(); });
}
function interrupt() { // a tap during a run: speed it up, then cut it short
  if (screen !== 'game' || !$('won').hidden) return;
  if (stage.mode === 'hold') back(); else if (stage.mode === 'play') { if (stage.speed > 1) { stage.done = null; stage.mode = 'hold'; back(); } else stage.speed = 3; }
}
function win() {
  const got = pipsFor(pushes, hinted);
  box.star(idx + 1, got); store(); site?.win(got, { moves: pushes, ms: Date.now() - since }); sound('win', got);
  $('wonWord').textContent = pushes === 1 && !hinted ? 'First push!' : got === 2 ? 'Nicely done' : 'Got there';
  $('wonNote').textContent = `${pushes} push${pushes === 1 ? '' : 'es'}${hinted ? ', with a hint' : ''}`;
  $('wonPips').innerHTML = [0, 1, 2].map(i => `<b class="${i < got ? 'on' : ''}" style="--i:${i}"></b>`).join(''); $('wonPips').setAttribute('aria-label', `${got} of 3 pips`);
  $('next').textContent = idx === LEVELS.length - 1 ? 'All levels' : idx % 10 === 9 ? 'Next chapter' : 'Next';
  $('dock').hidden = true; $('beat').hidden = true; $('won').hidden = false; $('next').focus({ preventScroll: true });
}

// ---------- hints ----------
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && (rotations(a[2]) === 1 || a[3] === b[3]);
function hint() {
  if (stage.mode !== 'edit') return;
  // Build on what the player has if it can still work; otherwise point at a piece that has to move.
  const s = solve(C, trayLeft().join(''), { limit: 1, maxNodes: 5000, fixed: placed });
  const plan = s.sols[0] ? [...placed, ...s.sols[0]] : L.sol, wrong = placed.find(p => !plan.some(q => same(p, q)));
  hinted = true; site?.hint();
  if (wrong) { commit(placed.filter(p => p !== wrong)); sound('lift'); say('That piece was in the wrong place, so it is back in your tray.'); return; }
  const next = plan.find(q => !placed.some(p => same(p, q)));
  if (!next) { say('Everything is where it should be. Push.'); return; }
  if (at(next[0], next[1])) { commit(placed.filter(p => !(p[0] === next[0] && p[1] === next[1]))); return; }
  put(next[2], next[0], next[1], next[3]); show(next); say(`${INFO[next[2]].name} goes here. Hints cap this level at two pips.`);
}

// ---------- buttons and keys ----------
const undo = () => { if (stage.mode === 'edit' && history.length) { placed = history.pop(); stage.setPlaced(placed); drawTray(); sound('turn'); } };
const clearAll = () => { if (stage.mode === 'edit' && placed.length) { commit([]); sound('lift'); } };
const mute = () => { save.sound = !save.sound; setSound(save.sound); store(); $('mute').classList.toggle('off', !save.sound); sound('tap'); };
const nextLevel = () => { sound('tap'); if (idx + 1 < LEVELS.length) open_(idx + 1); else go('levels'); };
const guide = () => { $('guide').showModal(); $('guide').scrollTop = 0; };
$('mute').classList.toggle('off', !save.sound);
$('play').onclick = () => { sound('tap'); open_(upNext()); }; $('toLevels').onclick = () => { sound('tap'); go('levels'); }; $('toGuide').onclick = guide; $('help').onclick = guide;
$('guideClose').onclick = () => $('guide').close(); $('guide').onclick = e => { if (e.target === $('guide')) $('guide').close(); };
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
$('back').onclick = () => { stage.done = null; clearTimeout(stage.failTimer); $('push').textContent = 'Push'; go('levels'); };
$('hint').onclick = hint; $('undo').onclick = undo; $('clear').onclick = clearAll; $('mute').onclick = mute; $('next').onclick = nextLevel;
$('push').onclick = () => { if (stage.mode === 'edit') push(); else { clearTimeout(stage.failTimer); if (stage.mode === 'play') { stage.done = null; stage.mode = 'hold'; } back(); } };
$('again').onclick = () => { const keep = placed; $('won').hidden = true; $('dock').hidden = false; stage.rewind(() => { $('push').textContent = 'Push'; pushes = 0; hinted = false; since = Date.now(); site?.level(idx + 1); placed = []; history = [keep]; stage.setPlaced([]); drawTray(); }); };
$('guideList').innerHTML = ALL.map(k => `<div class="entry"><img alt="" src="${icons[k]}"><div><strong>${INFO[k].name}</strong><p>${INFO[k].text}</p></div></div>`).join('');

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  if (k === 'm') return mute();
  if (screen !== 'game') { if (k === 'escape' && screen === 'levels') go('home'); return; }
  if (!$('won').hidden) { if (k === 'escape') $('back').click(); return; }
  if (k === ' ' && e.target.tagName !== 'BUTTON' || k === 'p') { e.preventDefault(); $('push').click(); }
  else if (k === 'z') undo(); else if (k === 'x') clearAll(); else if (k === 'h') hint(); else if (k === 'i') guide();
  else if (k === 'escape') { if (armed) arm(null); else $('back').click(); }
  else if (k === 'r') { if (drag?.live) turnDrag(); else { const p = cursor && at(cursor.x, cursor.y); if (p) tapPlaced(p); } }
  else if (/^[1-9]$/.test(k)) { const c = document.querySelectorAll('.chip')[k - 1]; if (c) arm(c.dataset.k); }
  else if (k.startsWith('arrow')) {
    e.preventDefault(); const d = { arrowright: 0, arrowdown: 1, arrowleft: 2, arrowup: 3 }[k]; cursor ??= { x: C.start.x, y: C.start.y };
    cursor = { x: Math.min(C.w - 1, Math.max(0, cursor.x + DIRS[d][0])), y: Math.min(C.h - 1, Math.max(0, cursor.y + DIRS[d][1])) }; stage.cursor(cursor);
  } else if (k === 'enter' && cursor && e.target.tagName !== 'BUTTON') { const c = { ...cursor, k: C.kind[cursor.y * C.w + cursor.x] }; if (armed && freeCell(c)) { const a = armed; put(a, c.x, c.y, autoRot(a, c.x, c.y)); } else { const p = at(c.x, c.y); if (p && armed && armed !== p[2]) swap({ k: armed, other: p, from: null }); else if (p) tapPlaced(p); } }
  else if ((k === 'delete' || k === 'backspace') && cursor) { const p = at(cursor.x, cursor.y); if (p) { commit(placed.filter(q => q !== p)); sound('lift'); } }
});
addEventListener('resize', () => { if (screen === 'game') { layout(); stage.fit(); } else if (screen === 'home') demo(); });

go('home');
box.onAccount(() => { if (screen === 'levels') listLevels(); });
// For tests and screenshots, with #dev in the address: knockOn.open(12), knockOn.answer(), knockOn.push()
if (location.hash === '#dev') window.knockOn = { stage, LEVELS, save, open: n => open_(n - 1), answer: () => commit(L.sol.map(p => [...p])), place: ps => commit(ps), push, go, get state() { return { idx, placed, pushes, mode: stage.mode, screen, wonShown: !$('won').hidden }; } };
