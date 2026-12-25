/* Gulpington: signs, steering, the rounds and the save. Shared helpers: /shared/gshell.js (play reports and account sync). */
import { PI, sin, cos, min, max, hypot, floor, round, ceil, random, atan2, clamp, TOWNS, geo, TYPES, KIND, LADDER } from './models.js';
import { GOALS, SKILL, POWERS, Sim } from './sim.js';
import { View } from './view.js';
import { Snd } from './sound.js';

const $ = (id) => document.getElementById(id), body = document.body, GS = window.GS || { level() {}, win() {}, fail() {}, score() {} };
const KEY = 'gulpington-v1', TOWN_IDS = Object.keys(TOWNS), SKILLS = ['easy', 'normal', 'hard'], STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.600l2.900 6 6.500.900-4.700 4.600 1.100 6.500L12 17.500l-5.800 3.100 1.100-6.500L2.600 9.500l6.500-.900z"/></svg>';
/** name, colour, pattern, and how many things you must have swallowed in all. Saves know a hole by its place here: add new ones at the end. */
const SKINS = [['Plum', '#9a6bff', 0, 0], ['Mint', '#37dfa6', 0, 250], ['Raspberry', '#ff4f8b', 1, 700], ['Humbug', '#ffffff', 2, 1400], ['Lagoon', '#2fb4ff', 1, 2400], ['Marmalade', '#ff8420', 0, 3800], ['Chessboard', '#ffffff', 3, 5500], ['Gold', '#ffd040', 3, 8000]];
const SWEEP = [350, 475], POWER_NAMES = { magnet: 'Magnet', dash: 'Speed', grow: 'Big mouth' };

/* ---------- the save ---------- */
// The site counts twelve levels: each village has Easy, Normal, Hard and Clean sweep, so village 2 on Hard is 4 + 3 = 7.
// stars: the most on each level. best: points in a rush, seconds in a sweep (sweep2: since the villages have 49 blocks). Things swallowed are counted per copy of the
// save (eaten.l[copy]), so play on two devices adds up instead of overwriting. Every level is open from the start.
const LEVELS = TOWN_IDS.length * 4, FAST = 1e5;
const S = { v: 1, town: 'gulp', mode: 'rush', skill: 'easy', skin: 0, eaten: null, stars: {}, best: {}, played: 0, last: 1, unlocked: LEVELS, at: 0 };
const isMap = (v) => !!v && typeof v === 'object' && !Array.isArray(v), read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return isMap(v) ? v : {}; } catch { return {}; } };
Object.assign(S, read()); S.unlocked = LEVELS; for (const k of ['stars', 'best']) if (!isMap(S[k])) S[k] = {};
if (!S.eaten?.me || !isMap(S.eaten.l)) S.eaten = { me: (crypto.randomUUID?.() || random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24), l: {} };
const swallowed = () => Object.values(S.eaten.l).reduce((n, v) => n + (v || 0), 0);
const choices = () => { if (!Object.hasOwn(TOWNS, S.town)) S.town = 'gulp'; if (S.mode !== 'sweep') S.mode = 'rush'; if (!SKILLS.includes(S.skill)) S.skill = 'easy'; if (!SKINS[S.skin] || swallowed() < SKINS[S.skin][3]) S.skin = 0; };
const SYNC = window.GS?.sync ? window.GS.sync('gulpington') : null;
/** Takes in what the account knows: the better best, the higher count, the newer choices. */
function fromAccount(f) {
  if (!f) return; for (const [id, c] of Object.entries(f.cnt || {})) S.eaten.l[id] = max(S.eaten.l[id] || 0, c.ate || 0);
  for (const [k, v] of Object.entries(f.max || {})) { const m = /^(best|fast)\.(.+)$/.exec(k); if (!m) continue; if (m[1] === 'best') S.best[m[2]] = max(S.best[m[2]] || 0, v); else { const t = (FAST - v) / 10; if (t > 0) S.best[m[2]] = min(S.best[m[2]] || t, t); } }
  const p = f.pick; if (p && p.at > S.at) { S.at = p.at; for (const k of ['town', 'mode', 'skill', 'skin']) if (p.v?.[k] !== undefined) S[k] = p.v[k]; }
}
fromAccount(SYNC?.get()); choices();
/** chose: the player just picked something, so this copy's choices are the newest. */
function save(chose) {
  if (chose) S.at = Date.now(); for (const [k, n] of Object.entries(read().stars || {})) S.stars[k] = max(S.stars[k] || 0, n); // the site may have put the account's stars in
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ }
  SYNC?.put({ max: Object.fromEntries(Object.entries(S.best).map(([k, v]) => k.startsWith('sweep') ? ['fast.' + k, FAST - round(v * 10)] : ['best.' + k, v])), cnt: Object.fromEntries(Object.entries(S.eaten.l).map(([id, n]) => [id, { ate: n }])), pick: S.at ? { at: S.at, v: { town: S.town, mode: S.mode, skill: S.skill, skin: S.skin } } : undefined });
}
const mmss = (t) => `${floor(t / 60)}:${String(floor(t % 60)).padStart(2, '0')}`, nth = (n) => n + (['th', 'st', 'nd', 'rd'][n] || 'th'), cap = (s) => s[0].toUpperCase() + s.slice(1), metres = (r) => (r * 2).toFixed(1), many = (n) => n.toLocaleString('en-US');
const level = (t = S.town) => TOWN_IDS.indexOf(t) * 4 + (S.mode === 'rush' ? SKILLS.indexOf(S.skill) : 3) + 1;
const slot = (t = S.town) => S.mode === 'rush' ? `rush.${t}.${S.skill}` : `sweep2.${t}`, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let view, sim, at = 'load', T = 0, from = null; // from: what the save held when this run began
try { view = new View($('cv')); view.calm = calm; } catch (e) { console.error(e); $('fail').hidden = false; throw e; }
const go = (s) => { at = s; body.dataset.at = s; };

/* ---------- starting and ending ---------- */
function attract() { sim = new Sim({ town: S.town, seed: 1 + floor(random() * 900), skill: 'normal', color: SKINS[S.skin][1], demo: true }); sim.auto = true; sim.me.m = 5.5; sim.me.r = 2.2; sim.camera(1); view.style = SKINS[S.skin][2]; view.load(sim, S.town); frameMenu(); go('menu'); drawMenu(); }
const frameMenu = () => { view.shiftTo = innerWidth > 780 || innerWidth > innerHeight ? [.17, 0] : [0, -.2]; };
function play() {
  Snd.wake(); sim = new Sim({ town: S.town, mode: S.mode, skill: S.skill, seed: 1 + floor(random() * 9000), color: SKINS[S.skin][1], on: EVENTS }); view.style = SKINS[S.skin][2]; view.shift = [0, 0]; view.shiftTo = [0, 0]; view.load(sim, S.town);
  go('play'); from = { best: S.best[slot()], ate: swallowed(), n: 0, stars: 0 }; plus.n = 0; mouse.on = false; stick.id = null; $('stick').classList.remove('on'); keys.clear(); tags(); $('board').hidden = S.mode !== 'rush'; $('town').hidden = S.mode === 'rush'; $('townName').textContent = TOWNS[S.town].name; $('clock').hidden = S.mode === 'rush'; $('gone').classList.remove('on'); $('fits').classList.remove('on'); $('clockRing').style.strokeDasharray = '100 100'; shown.next = shown.board = shown.pows = shown.time = null;
  S.last = level(); GS.level(S.last); S.played++; save(); Snd.go();
  say(matchMedia('(pointer: coarse)').matches ? 'Drag anywhere to move. Start with the cones.' : 'Move with the mouse or the arrow keys. Start with the cones.', 4.5);
}
function pause() { if (at !== 'play' || sim.over) return; if (sim.endless) bank(); go('pause'); Snd.hold(true); $('resumeBtn').focus({ preventScroll: true }); }
function resume() { if (at !== 'pause') return; Snd.hold(false); go('play'); }
const starsNow = () => sim.endless ? GOALS[S.skill].filter((g) => sim.me.score >= g).length : sim.t <= SWEEP[0] ? 3 : sim.t <= SWEEP[1] ? 2 : 1;
/** Writes the run so far into the save. A rush has no end of its own, so this also happens at every pause; nothing counts twice. */
function bank() {
  const me = sim.me, k = slot(), lv = level(), stars = starsNow(), old = S.best[k], v = sim.endless ? me.score : round(sim.t * 10) / 10;
  S.eaten.l[S.eaten.me] = (S.eaten.l[S.eaten.me] || 0) + me.n - from.n; from.n = me.n; if (stars) S.stars[lv] = max(S.stars[lv] || 0, stars); if (v && (!old || (sim.endless ? v > old : v < old))) S.best[k] = v; save(); return stars;
}
/** Leaving a rush from the pause sign keeps its points and stars. */
function leave() { if (!sim.endless || sim.over) return; const stars = bank(); if (stars) GS.win(stars, { ms: round(sim.t * 1000) }); }
function finish() {
  const me = sim.me, rush = sim.endless, list = sim.rank(), rank = list.indexOf(me) + 1, old = from.best, was = from.ate, stars = bank(), record = rush ? !old || me.score > old : !old || sim.t < old;
  if (stars) GS.win(stars, { ms: round(sim.t * 1000) }); else GS.fail('lost');
  $('over').classList.toggle('solo', !rush); $('ovTitle').textContent = rush ? `Swallowed by ${me.by?.name || 'a rival'}` : 'Nothing left!';
  $('ovStars').innerHTML = [1, 2, 3].map((n) => n <= stars ? STAR.replace('<svg', `<svg class="on" style="animation-delay:${n * .18}s"`) : STAR).join(''); $('ovStars').setAttribute('aria-label', `${stars} of 3 stars`);
  const next = GOALS[S.skill][stars]; $('ovWhy').textContent = rush ? `${many(me.score)} points in ${mmss(sim.t)}, ${metres(me.R)} m wide and ${nth(rank)} of ${list.length}. ${record && old ? 'Your best score here.' : next ? `${['One star needs', 'Two stars need', 'Three stars need'][stars]} ${many(next)}.` : me.kills ? `You swallowed ${me.kills} rival${me.kills > 1 ? 's' : ''} on the way.` : ''}` : `You swallowed all of ${TOWNS[S.town].name} in ${mmss(sim.t)}. ${stars < 3 ? `${stars === 2 ? 'Three' : 'Two'} stars need ${mmss(SWEEP[stars === 2 ? 0 : 1])}.` : record && old ? 'Your fastest yet.' : ''}`;
  $('ovBoard').innerHTML = rows(list); const ate = Object.entries(me.tally).map(([id, n]) => [KIND[id], n]).sort((a, b) => b[0].need * (b[0].id === 'duck' ? 9 : 1) - a[0].need * (a[0].id === 'duck' ? 9 : 1)).slice(0, rush ? 15 : 30);
  $('ovAteTitle').textContent = `You swallowed ${me.n} things`; $('ovAte').innerHTML = ate.map(([t, n]) => `<li><img src="${view.thumb(t.id)}" alt="${cap(n > 1 ? t.many : t.one)}" title="${cap(n > 1 ? t.many : t.one)}">${n}</li>`).join('');
  const fresh = SKINS.filter((s) => s[3] > was && s[3] <= swallowed()); $('ovNew').hidden = !fresh.length; if (fresh.length) $('ovNew').textContent = `New hole${fresh.length > 1 ? 's' : ''}: ${fresh.map((s) => s[0]).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Pick ${fresh.length > 1 ? 'one' : 'it'} in the menu.`;
  Snd.end(stars >= 2); for (const id of ['gone', 'fits', 'point', 'say', 'stick']) $(id).classList.remove('on'); $('edge').style.opacity = 0; go('over'); $('againBtn').focus({ preventScroll: true });
}
const rows = (list, all = true) => list.map((h, i) => { if (!all && !h.me && i > (innerWidth > 780 ? 7 : 2)) return ''; return `<li class="${h.me ? 'me' : ''}${!all && h.me && innerWidth <= 780 && i > 3 ? ' gap' : ''}${h.dead > 0 && !all ? ' out' : ''}"><span>${i + 1}</span><i style="background:${h.col}"></i><b>${h.name}</b><span>${h.score}</span></li>`; }).join('');

/* ---------- what happens in the village ---------- */
const plus = { n: 0, t: 0 }, near = (o, m = 1.1) => sim.seen(o, m), EVENTS = {
  eat(o, h, pts) {
    const W = TOWNS[S.town], big = o.need > 5.6;
    if (h.me) { Snd.gulp(o.need, sim.combo); plus.n += pts; plus.t = plus.n === pts ? .16 : min(.3, plus.t + .03); if (big) { view.shake = min(1, .3 + o.need * .06); navigator.vibrate?.(26); } else if (o.need > 2.8) { view.shake = max(view.shake, .22); navigator.vibrate?.(10); } }
    if (big ? near(o, 1.3) : h.me) view.puff(h.x, .3, h.z, big ? 26 : o.need > 2 ? 7 : 3, { r: h.r, v: big ? h.r * 1.5 : 2, up: big ? 9 : 4, s: big ? .7 : .12 + h.r * .04, d: big ? 1.1 : .5, c: big ? [W.pave, W.brick, W.walls[1], '#b9b2a6'] : [W.pave, W.grass2] });
  },
  stuck() { if (!sim.lastStuck || sim.t - sim.lastStuck > .7) { sim.lastStuck = sim.t; Snd.stuck(); } },
  fits(T, n) { if (!n) return; $('fitsPic').src = view.thumb(T.id); $('fitsName').textContent = cap(T.many); $('fits').classList.add('on'); shown.fits = 1.5; $('say').classList.remove('on'); Snd.fits(); const m = sim.me; view.puff(m.x, .4, m.z, 18, { r: m.r, v: 3 + m.r * 1.4, up: 6 + m.r, s: .14 + m.r * .05, d: .8, c: ['#ffc51f', '#ffffff', SKINS[S.skin][1]] }); },
  gift() { if (sim.gifts === 1) say('Special delivery: something to grow into', 2.6); Snd.gift(); },
  land(o) { if (near(o)) { view.puff(o.x, .3, o.z, 12, { r: o.f, v: 3 + o.f, up: 4, s: .12 + o.f * .09, c: '#e9e2d4' }); Snd.land(o.f); } },
  power(p, h) { if (!h.me) return; Snd.power(); say({ magnet: 'Magnet: things slide towards you', dash: 'Speed: you move faster for a while', grow: 'Big mouth: a size bigger for a while' }[p.k], 2); view.puff(p.x, 1, p.z, 16, { v: 5, up: 6, s: .2 + h.r * .04, c: ['#ffffff', '#0b5fb8', '#ffc51f'] }); },
  gulp(a, b, p) { if (a.me) { Snd.rival(true); say(`You swallowed ${b.name}. +${p}`, 2.2); view.shake = .8; view.puff(b.x, .4, b.z, 30, { r: b.r, v: 7 + a.r, up: 9, s: .3 + a.r * .05, d: 1, c: [b.col, '#ffffff'] }); navigator.vibrate?.(40); } else if (b.me) { Snd.rival(false); view.shake = 1; $('goneBy').textContent = `Swallowed by ${a.name}`; $('goneIn').textContent = `${many(b.score)} points`; $('gone').classList.add('on'); shown.fits = sayT = 0; $('fits').classList.remove('on'); $('say').classList.remove('on'); navigator.vibrate?.([60, 40, 80]); } },
  over() { const run = sim; setTimeout(() => { if (sim === run && at === 'play') finish(); }, run.endless ? 1500 : 900); },
};
let sayT = 0; function say(t, d = 2) { const e = $('say'); e.textContent = t; e.classList.toggle('down', shown.fits > 0); e.classList.add('on'); sayT = d; }

/* ---------- signs during a round ---------- */
const shown = { fits: 0 }; let tagEls = [], plusEls = [];
function tags() { $('tags').innerHTML = ''; tagEls = sim.holes.map((h) => { if (h.me) return null; const e = document.createElement('div'); e.className = 'tag'; e.textContent = h.name; $('tags').append(e); return e; }); plusEls = Array.from({ length: 6 }, () => { const e = document.createElement('div'); e.className = 'plus'; e.style.opacity = 0; $('tags').append(e); return { e, t: 9 }; }); }
const put = (e, x, y, o = 1, s = 1) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${s.toFixed(3)})`; e.style.opacity = o; };
const set = (k, v, f) => { if (shown[k] !== v) { shown[k] = v; f(v); } };
let boardT = 0, pointT = 0, pointTo = null;
function signs(dt) {
  const me = sim.me, rush = sim.mode === 'rush';
  // a sweep has a stopwatch, a rush only its stars
  if (!rush) { set('time', mmss(sim.t), (v) => { $('time').textContent = v; }); $('clockRing').style.strokeDasharray = `${clamp(100 - sim.t / SWEEP[0] * 100, 0, 100).toFixed(1)} 100`; }
  else { const n = starsNow(); if (n > from.stars) { from.stars = n; Snd.fits(); const g = GOALS[S.skill][n]; say(`${['One star', 'Two stars', 'Three stars'][n - 1]}! ${g ? `The next at ${many(g)} points` : 'Now see how far you get'}`, 3); } }
  if ((boardT -= dt) <= 0) {
    boardT = .25; if (rush) set('board', rows(sim.rank(), false), (v) => { $('board').innerHTML = v; }); else { const k = sim.eaten / sim.total; $('townBar').style.transform = `scaleX(${k})`; const left = sim.total - sim.eaten; $('townPct').textContent = left <= 60 && left ? `${left} to go` : `${floor(k * 100)}% swallowed`; }
    const top = sim.rank()[0]; sim.holes.forEach((h, i) => { if (tagEls[i]) tagEls[i].className = `tag${h.r > me.r * 1.12 ? ' big' : me.r > h.r * 1.12 ? ' food' : ''}${h === top ? ' lead' : ''}`; });
  }
  // next bite
  const m = sim.mark; if (m) { set('next', m.T.id + m.need.toFixed(2), () => { const n = $('next'); $('nextPic').src = view.thumb(m.T.id); $('nextName').textContent = cap(m.T.one); $('nextLead').textContent = 'Next bite'; n.classList.remove('full', 'pop'); void n.offsetWidth; n.classList.add('pop'); }); $('nextBar').style.transform = `scaleX(${sim.near(m).toFixed(3)})`; set('size', `${metres(me.r)} of ${metres(m.need)} m wide`, (v) => { $('nextSize').textContent = v; }); shown.full = 0; }
  else if (me.dead <= 0 && (shown.full = (shown.full || 0) + dt) > .8) set('next', 'all', () => { $('next').classList.add('full'); $('nextLead').textContent = `${metres(me.r)} m wide`; $('nextName').textContent = 'Everything fits'; $('nextPic').src = view.thumb('duck'); });
  const pw = Object.entries(me.pow).filter(([, t]) => t > 0); set('pows', pw.map(([k]) => k).join(), () => { $('pows').innerHTML = pw.map(([k]) => `<span data-k="${k}">${POWER_NAMES[k]}</span>`).join(''); }); for (const e of $('pows').children) e.style.setProperty('--k', me.pow[e.dataset.k] / POWERS[e.dataset.k]);
  if (shown.fits > 0 && (shown.fits -= dt) <= 0) $('fits').classList.remove('on'); if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on');
  // names over the rivals, and how close danger is
  let risk = 0; sim.holes.forEach((h, i) => { const e = tagEls[i]; if (!e) return; if (h.dead > 0) { e.style.opacity = 0; return; } const [x, y] = view.at(h.x, 0, h.z - h.r - .5); put(e, clamp(x, -200, view.w + 200), y - 13); if (h.r > me.r * 1.12 && me.dead <= 0) risk = max(risk, 1 - (hypot(h.x - me.x, h.z - me.z) - h.r) / (h.r * 1.2 + 5)); }); $('edge').style.opacity = clamp(risk) * .75;
  // points
  if (plus.n && (plus.t -= dt) <= 0) { const p = plusEls.sort((a, b) => b.t - a.t)[0]; p.t = 0; shown.side = -(shown.side || 1); p.x = me.x + shown.side * me.r * (.3 + random() * .5); p.z = me.z - me.r * .4; p.big = min(1.7, .8 + plus.n / 90); p.e.textContent = `+${plus.n}`; plus.n = 0; }
  for (const p of plusEls) if (p.t < .8) { p.t += dt; const [x, y] = view.at(p.x, 0, p.z); put(p.e, x, y - 26 - p.t * 60, clamp(3 - p.t * 3.8), p.big * min(1, .5 + p.t * 6)); } else p.e.style.opacity = 0;
  // an arrow when there is nothing to eat in view
  if ((pointT -= dt) <= 0) { pointT = .3; let any = false, best = null, bd = 1e9; if (me.dead <= 0) for (const o of sim.objs) if (o.st === 0 && o.need <= me.r) { if (sim.seen(o, 1.02)) { any = true; break; } const d = hypot(o.x - me.x, o.z - me.z); if (d < bd) { bd = d; best = o; } } pointTo = any ? null : best; $('point').classList.toggle('on', !!pointTo); }
  if (pointTo) { const [x, y] = view.at(me.x, 0, me.z), a = atan2(pointTo.z - me.z, pointTo.x - me.x), r = min(view.w, view.h) * .33; $('point').style.transform = `translate(${x + cos(a) * r}px, ${y + sin(a) * r * .84}px) rotate(${a + PI / 2}rad)`; }
}

/* ---------- steering ---------- */
const keys = new Set(), mouse = { on: false, x: 0, y: 0 }, stick = { id: null }, KEYS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyP') { if (at === 'play') pause(); else if (at === 'pause') resume(); return; } if (KEYS[e.code]) { if (at === 'play') e.preventDefault(); keys.add(e.code); mouse.on = false; } });
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
const cv = $('cv'); cv.addEventListener('pointerdown', (e) => { Snd.wake(); if (e.pointerType === 'mouse') { mouse.on = true; mouse.x = e.clientX; mouse.y = e.clientY; return; } if (at !== 'play' || stick.id !== null) return; stick.id = e.pointerId; stick.x = stick.cx = e.clientX; stick.y = stick.cy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch { /* gone already */ } $('stick').style.translate = `${stick.cx}px ${stick.cy}px`; $('stick').firstElementChild.style.translate = '0 0'; $('stick').classList.add('on'); });
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { if (at === 'play' && (mouse.on || hypot(e.movementX, e.movementY) > 0) && !keys.size) { mouse.on = true; mouse.x = e.clientX; mouse.y = e.clientY; } return; } if (e.pointerId !== stick.id) return; stick.x = e.clientX; stick.y = e.clientY; let dx = stick.x - stick.cx, dy = stick.y - stick.cy; const l = hypot(dx, dy); if (l > 58) { stick.cx += dx * (1 - 58 / l); stick.cy += dy * (1 - 58 / l); dx *= 58 / l; dy *= 58 / l; $('stick').style.translate = `${stick.cx}px ${stick.cy}px`; } $('stick').firstElementChild.style.translate = `${dx}px ${dy}px`; });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (e.pointerId === stick.id) { stick.id = null; $('stick').classList.remove('on'); } }); document.addEventListener('contextmenu', (e) => { if (e.target === cv) e.preventDefault(); });
function steer() {
  const h = sim.me; if (sim.auto) return; let x = 0, z = 0; for (const k of keys) if (KEYS[k]) { x += KEYS[k][0]; z += KEYS[k][1]; }
  const pad = navigator.getGamepads?.()?.[0]; if (!x && !z && pad && hypot(pad.axes[0], pad.axes[1]) > .2) { x = pad.axes[0]; z = pad.axes[1]; }
  else if (!x && !z && stick.id !== null) { x = (stick.x - stick.cx) / 50; z = (stick.y - stick.cy) / 50; if (hypot(x, z) < .14) x = z = 0; }
  else if (!x && !z && mouse.on) { const [sx, sy] = view.at(h.x, 0, h.z), r = min(view.w, view.h) * .13; x = (mouse.x - sx) / r; z = (mouse.y - sy) / r / .84; if (hypot(x, z) < .16) x = z = 0; }
  const l = hypot(x, z); if (l > 1) { x /= l; z /= l; } h.ix = x; h.iz = z;
}

/* ---------- menu ---------- */
const pick = (box, v) => { for (const b of $(box).children) { const on = b.dataset.v === String(v); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; } };
const starsOf = (t) => { const n = S.stars[level(t)] || 0; return n ? '★'.repeat(n) + `<s>${'★'.repeat(3 - n)}</s>` : ''; };
const DOTS = { gulp: 'townhall', chew: 'windmill', frost: 'bigwheel' }, townPics = {};
function drawMenu() {
  if (!$('towns').children.length) $('towns').innerHTML = TOWN_IDS.map((t) => `<button role="radio" data-v="${t}"><img alt=""><div><b>${TOWNS[t].name}</b><span>${TOWNS[t].note}</span></div><em></em></button>`).join('');
  if (!$('skins').children.length) $('skins').innerHTML = SKINS.map((s, i) => `<button role="radio" data-v="${i}" class="s${s[2]}" style="--c:${s[1] === '#ffffff' ? '#8d8a99' : s[1]}"></button>`).join('');
  pick('modes', S.mode); pick('towns', S.town); pick('skills', S.skill); pick('skins', S.skin); $('skillRow').hidden = S.mode !== 'rush';
  for (const b of $('towns').children) { b.querySelector('em').innerHTML = starsOf(b.dataset.v); if (townPics[b.dataset.v]) b.querySelector('img').src = townPics[b.dataset.v]; }
  [...$('skins').children].forEach((b, i) => { const shut = swallowed() < SKINS[i][3]; b.classList.toggle('shut', shut); b.setAttribute('aria-label', SKINS[i][0] + (shut ? `, opens after ${SKINS[i][3]} things swallowed` : '')); }); $('skinNote').textContent = SKINS[S.skin][0];
  const b = S.best[slot()], g = GOALS[S.skill].map(many); $('bestNote').textContent = S.mode === 'rush' ? `Stars at ${g[0]}, ${g[1]} and ${g[2]} points.${b ? ` Your best: ${many(b)}` : ''}` : `Three stars within ${mmss(SWEEP[0])}, two within ${mmss(SWEEP[1])}.${b ? ` Your fastest: ${mmss(b)}` : ''}`;
}
/** The landmark of each village, drawn once at the start. */
function picture() { const was = view.town; for (const t of TOWN_IDS) { const W = TOWNS[t], g = geo(), T = KIND[DOTS[t]]; T.make(g, W); const keep = [view.geos[T.id], view.town]; view.geos[T.id] = view.toGeo(g); view.town = 'pic-' + t; const src = view.thumb(T.id); view.geos[T.id].dispose(); [view.geos[T.id], view.town] = keep; townPics[t] = src; } view.town = was; for (const b of $('towns').children) b.querySelector('img').style.background = TOWNS[b.dataset.v].grass; drawMenu(); }
const choose = (box, f) => { $(box).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { Snd.wake(); Snd.click(); f(b.dataset.v); save(true); drawMenu(); } }); $(box).addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...$(box).children], i = l.indexOf(document.activeElement), n = l[(i + d + l.length) % l.length]; n.focus(); n.click(); }); };
choose('modes', (v) => { S.mode = v; }); choose('skills', (v) => { S.skill = v; }); choose('towns', (v) => { if (v !== S.town) { S.town = v; attract(); } });
choose('skins', (v) => { const s = SKINS[v]; if (swallowed() < s[3]) { $('skinNote').dataset.hold = 1; setTimeout(() => { $('skinNote').textContent = `${s[0]}: ${s[3] - swallowed()} more things to swallow`; }); return; } S.skin = +v; sim.me.col = s[1]; view.style = s[2]; });
$('goBtn').onclick = play; $('againBtn').onclick = play; $('resumeBtn').onclick = resume; $('restartBtn').onclick = () => { leave(); Snd.hold(false); play(); }; $('quitBtn').onclick = () => { leave(); Snd.hold(false); attract(); }; $('homeBtn').onclick = attract; $('pauseBtn').onclick = pause;
const sounds = () => { $('muteBtn').classList.toggle('off', Snd.muted); $('muteBtn').setAttribute('aria-label', Snd.muted ? 'Turn sound on' : 'Turn sound off'); $('musicBtn').classList.toggle('off', !Snd.music); $('musicBtn').setAttribute('aria-label', Snd.music ? 'Turn music off' : 'Turn music on'); };
$('muteBtn').onclick = () => { Snd.wake(); Snd.mute(!Snd.muted); sounds(); }; $('musicBtn').onclick = () => { Snd.wake(); Snd.setMusic(!Snd.music); sounds(); }; sounds(); for (const b of document.querySelectorAll('.disc')) b.addEventListener('click', () => b.blur());

/* ---------- the loop ---------- */
let last = 0, fpsN = 0, fpsS = 0, prep = 0, held = false;
function step(dt) {
  T += dt; if (at === 'pause') return; const run = at === 'play' || at === 'menu';
  if (run) { if (at === 'play') steer(); const n = ceil(dt / .0168); for (let i = 0; i < n && !sim.over; i++) sim.tick(dt / n); if (at === 'menu' && sim.over) attract(); }
  view.draw(dt); if (at === 'play') signs(dt); Snd.tick();
  if (at === 'menu' && prep < LADDER.length && T > .6) { const id = LADDER[prep++].id; view.thumb(id); } if (at === 'menu' && prep === LADDER.length) { prep++; view.thumb('duck'); }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (held || raw <= 0 || raw > .5) return; step(min(raw, .05));
  // hold about 48 frames a second: lower the resolution, then the shadows
  if (at === 'play' && raw < .12) { fpsS += raw; if (++fpsN === 100) { if (fpsS / 100 > .0208) view.slower(); fpsN = fpsS = 0; } }
}
addEventListener('resize', () => { view.size(); if (at === 'menu') frameMenu(); });
attract(); picture(); view.shift = view.shiftTo.slice(); body.classList.add('ready'); requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
// the account's progress arrived while the menu is open
SYNC?.on((f) => { if (at !== 'menu') return; const town = S.town; fromAccount(f); Object.assign(S.stars, read().stars); choices(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } if (S.town !== town) attract(); else { sim.me.col = SKINS[S.skin][1]; view.style = SKINS[S.skin][2]; drawMenu(); } });
if (location.hash.startsWith('#debug')) window.GG = { S, get sim() { return sim; }, view, step, play, finish, SKILL, KIND, TYPES, hold(v = true) { held = v; }, get at() { return at; } };
