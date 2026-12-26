// Joins it all up: one loop, the rules (show.js), the picture (stage.js), the sound (audio.js) and the words (ui.js).
import { Show } from './show.js';
import { Stage } from './stage.js';
import { Sound } from './audio.js';
import { UI, $, num } from './ui.js';
import { Input } from './input.js';
import { Finale } from './finale.js';
import { VENUE, BALLS } from './data.js';
import { STARS, TYPE, EFFECTS, encode, decode } from './shells.js';
import { LAMPS, PALETTES } from './art.js';
import { finish, kitsFor, rank, nextRank, today, dailyShow, orders } from './progress.js';
import { onAccount, save, store } from './save.js';
import { THREE } from './kit3d.js';

const site = window.GS, touchy = matchMedia('(pointer: coarse)').matches; // site: tells the page around the game what happens (/shared/gshell.js)

await Promise.race([Promise.all([document.fonts.load('40px "Alfa Slab One"'), document.fonts.load('700 40px Archivo')]), new Promise((r) => setTimeout(r, 3000))]);
const guess = touchy || (navigator.hardwareConcurrency || 4) < 8 ? 'medium' : 'high';
let stage; try { stage = new Stage($('view'), save.opts.gfx === 'auto' ? guess : save.opts.gfx); } catch (e) { document.body.dataset.screen = 'broken'; $('title').innerHTML = '<h1 id="logo">Stand Well Back</h1><p class="lead">This game needs WebGL 2, which this browser has turned off or does not have.</p>'; throw e; }
const sound = new Sound(save.opts);
if (matchMedia('(prefers-reduced-motion: reduce)').matches && !save.shows) save.opts.motion = false;

let mode = 'title', show = null, finale = null, paused = false, pull = null, pullT = 0, daily = null, run = null, idle = new Show({ seed: 5, first: true }), aimSpot = null, tipLeft = 0, attractT = 1.2, rowsT = 0, doneOrders = new Set(), autoLevel = guess, dropAt = null;
const gold = new THREE.Color('#ffc04a'), white = new THREE.Color('#fff'), C = Object.fromEntries(Object.entries(STARS).map(([k, s]) => [k, new THREE.Color(s.hex)])), lampAt = Object.fromEntries(LAMPS.map((l) => [l.id, l]));
const rnd = (a, b) => a + Math.random() * (b - a), wait = (s, f) => { const m = mode, w = show; later.push({ t: s, f: () => { if (mode === m && show === w) f(); } }); }, later = [];

const ui = new UI({ close, end: () => { close(); endShow(); }, click: () => sound.play('ui') });
const input = new Input($('view'), {
  wake: () => { sound.wake(); if (sound.c && mode === 'show' && !paused) sound.start(); }, live: () => mode === 'show' && !paused && show.phase !== 'pick' && show.phase !== 'over',
  aiming: () => !!show.world.onPlunger() && (show.phase === 'aim' || show.live === 1),
  flip: (side, on) => { if (!show) return; const f = show.world.flippers.find((x) => x.id === side), was = f.on; show.flip(side, on); if (f.on !== was) sound.play(on ? 'flip' : 'unflip'); },
  pull: (on, cancel) => { if (on) { pull = 0; pullT = 0; } else if (pull != null) { const p = pull; pull = null; if (!cancel && show?.plunge(Math.max(0.03, p))) sound.play('plunge', { power: p }); } },
  nudge: (dx) => show.nudge(dx), pause: openPause, mute: () => { save.opts.mute = !save.opts.mute; sound.apply(); store(); ui.call(save.opts.mute ? 'Muted' : 'Sound on', '', '', 0.8); },
  skip: () => { if (mode === 'finale') finale.skip(); }, menu: menuKey,
});

// ---- size ------------------------------------------------------------------------------------
function size() {
  const w = innerWidth, h = innerHeight, tall = w / h < 0.8, css = getComputedStyle(document.documentElement), safe = (k) => parseFloat(css.getPropertyValue(k)) || 0;
  document.body.classList.toggle('tall', tall); document.body.classList.toggle('low', !tall && h < 520);
  stage.resize(w, h, tall ? { top: 110 + safe('--st'), bottom: safe('--sb') * 0.6, side: 0 } : { top: 0, bottom: 0, side: 0 });
}
let sizeT; addEventListener('resize', () => { clearTimeout(sizeT); sizeT = setTimeout(size, 60); });

// ---- menus -----------------------------------------------------------------------------------
function goTitle() {
  mode = 'title'; show = null; finale = null; paused = false; daily = null; run = null; sound.stop(); sound.roll(0); ui.hideResult(); ui.hidePanel(); $('pick').hidden = true; ui.sky(null); $('call').className = '';
  stage.setVenue(save.venue); stage.setBall(save.ball); stage.harbour.crowd(5); stage.dimTo = 0.72; stage.table.bulbShow.mode = 'idle'; stage.look('title', 1.1); ui.title(save, dailyShow(today()), today()); ui.screen('title');
}
const mix = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = k === 'pay' ? (o.pay || 1) * v : typeof v === 'number' ? (o[k] || 0) + v : v; return o; };
function start(asDaily) {
  sound.wake(); site?.level(1); const day = today(), first = save.shows === 0 && !asDaily; daily = asDaily ? { ...dailyShow(day), day } : null; const venue = VENUE[daily ? daily.venue : save.venue];
  show = new Show({ seed: daily ? daily.seed : (Math.random() * 2 ** 31) | 0, kits: daily ? daily.kits : kitsFor(save), mods: daily ? mix(venue.mods, daily.mods) : venue.mods, first }); if (first) show.toBarrage = 2;
  run = { venue: venue.id, asDaily, seenOrders: new Set() }; doneOrders = new Set(); tipLeft = save.shows < 3 ? 99 : 0; mode = 'show'; paused = false; pull = null; later.length = 0; sound.level = 1; sound.hot = false; sound.hush = false;
  ui.hideResult(); ui.startShow(daily ? `Tonight's show` : save.best ? `Best ${num(save.best)}` : ''); stage.setVenue(venue.id); stage.setBall(save.ball); stage.harbour.crowd(1); stage.dimTo = 1; stage.table.bulbShow.mode = 'idle'; stage.look('play', 1); ui.screen('show'); sound.start(); lockScreen();
  if (daily) ui.call("Tonight's show", daily.text, '', 3.2); else if (venue.id !== 'harbour') ui.call(venue.name, venue.rule, '', 3);
}
function endShow() { if (!show) return; if (!show.shells.some((s) => s.stars.length)) { finish(save, show, { venue: run.venue }); save.shows = Math.max(save.shows - (show.score ? 0 : 1), 0); store(); site?.fail(); goTitle(); return; } show.phase = 'over'; toFinale(); }
function openPause() { if (mode !== 'show' || paused) return; input.release(); pull = null; paused = true; sound.stop(); sound.roll(0); ui.pause(save, panelOn, stage.level, input.touch, show.kits); document.body.classList.add('paused'); }
function close() { ui.hidePanel(); document.body.classList.remove('paused'); if (paused) { paused = false; sound.start(); } else if (mode === 'title') $('play').focus({ preventScroll: true }); store(); }
const panelOn = {
  get close() { return close; }, end: () => { close(); endShow(); },
  opt: (k, v) => { save.opts[k] = v; sound.apply(); if (k === 'gfx') { const l = v === 'auto' ? autoLevel : v; stage.scale = 1; if (l !== stage.level) stage.setQuality(l); size(); } if (k === 'motion') stage.motion = v ? 1 : 0; if (k === 'fps') $('fps').hidden = !v; if (k === 'sfx') sound.play('ui'); store(); },
  venue: (id) => { save.venue = id; stage.setVenue(id); store(); ui.title(save, dailyShow(today()), today()); ui.venue(save, panelOn); }, ball: (id) => { save.ball = id; stage.setBall(id); store(); ui.title(save, dailyShow(today()), today()); ui.venue(save, panelOn); },
  watch: (p) => { ui.hidePanel(); const shells = decode(p.code).map((s, i) => ({ ...s, type: 'peony', value: i })); stage.setVenue(p.venue); toFinale({ shells, score: p.score, venue: p.venue, photo: p }); },
  save: (p) => { const a = document.createElement('a'); a.href = p.img; a.download = `stand-well-back-${p.day || 'finale'}.jpg`; a.click(); },
  remove: (i) => { save.photos.splice(i, 1); store(); ui.photos(save, panelOn); ui.title(save, dailyShow(today()), today()); },
};
$('play').onclick = () => start(false); $('daily').onclick = () => start(true); $('pause').onclick = openPause;
$('nav').onclick = (e) => { const k = e.target.closest('button')?.dataset.open; if (k === 'album') ui.album(save); else if (k === 'photos') ui.photos(save, panelOn); else if (k === 'venue') ui.venue(save, panelOn); else if (k === 'settings') ui.settings(save, panelOn, stage.level, input.touch); };
function menuKey(e) {
  const pick = !$('pick').hidden, panel = !$('panel').hidden, box = panel ? $('panel') : pick ? $('pick') : !$('result').hidden ? $('result') : $('title');
  if (mode === 'finale') { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); finale.skip(); } return; }
  if (e.code === 'Escape' || (e.code === 'KeyP' && panel && paused)) { if (panel) { e.preventDefault(); close(); } else if (pick) openPause(); return; }
  if (pick && !panel && /^Digit[1-3]$/.test(e.code)) { $('cards').children[+e.code[5] - 1]?.click(); return; }
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1, ...(pick ? { KeyZ: -1, Slash: 1, ShiftLeft: -1, ShiftRight: 1 } : {}) }[e.code], a = document.activeElement;
  if (step && !(a?.type === 'range')) { const list = [...box.querySelectorAll('button:not(:disabled),input')].filter((b) => b.offsetParent); if (!list.length) return; e.preventDefault(); const i = list.indexOf(a); list[(i + step + list.length) % list.length].focus(); }
  else if (e.pad && e.code === 'Enter') a?.click?.(); else if (e.code === 'Space' && mode === 'title' && !panel && (a === document.body || !a)) { e.preventDefault(); start(false); }
}
async function lockScreen() { try { await navigator.wakeLock?.request('screen'); } catch { /* not allowed, not needed */ } }

// ---- the show talks ---------------------------------------------------------------------------
const px = (x, y, h = 1) => { const p = stage.table.toWorld(x, y, h).project(stage.cam); return [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight]; };
const float = (x, y, text, color) => { if (stage.view === 'play' && x != null) ui.float(...px(x, y, 1.6), text, color); };
// A stream of sparks from where a star was hit to its place in the shell wheel
function flyStar(x, y, slot, color) { const a = stage.table.toWorld(x, y, 1), l = lampAt['slot' + slot], b = stage.table.toWorld(l.x, l.y, 0.3); for (let i = 0; i < 16; i++) { const T = 0.3 + i * 0.012; stage.sp.add(a.x, a.y, a.z, (b.x - a.x) / T, (b.y - a.y) / T + 9, (b.z - a.z) / T, color, { life: T * 1.05, size: 0.75 - i * 0.03, g: (18 / T), drag: 0.01 }); } }
const TIPS = {
  plunge: () => (input.touch ? 'Hold anywhere, then let go to launch. Let go in the glowing band for the skill shot.' : 'Hold Space, then let go to launch. Let go in the glowing band for the skill shot.'),
  pack: () => (input.touch ? 'Tap left and right to flip. Hit anything with a lit arrow to pack a star.' : 'Z and / flip, or the arrow keys. Hit anything with a lit arrow to pack a star.'),
  more: () => 'Matching colors make better fireworks. Pack more, or launch now.', launch: () => 'Good shell. Hit the mortar in the middle to launch it.', load: () => 'Every hit is a firework. Three hits load the mortar.', salvo: () => 'Loaded. Hit the mortar.',
};
const PASS = new Set(['spin', 'sling', 'knock', 'click', 'nudge']);
function on(e) {
  const t = stage.table, c = show.crowd;
  if (PASS.has(e.t)) sound.play(e.t, e);
  switch (e.t) {
    case 'offer': input.release(); ui.pick(show, (id) => { sound.play('pick'); $('pick').hidden = true; show.pick(id); $('view').focus?.(); document.activeElement?.blur?.(); }); t.bulbShow.mode = 'idle'; break;
    case 'kit': $('pick').hidden = true; break;
    case 'ball': sound.play('ball'); t.bulbShow.mode = 'idle'; stage.dimTo = 1; if (e.n > 1 || show.first) ui.call(e.n === e.of ? 'Last ball' : `Ball ${e.n}`, '', '', 1.1); applyDrop(); break;
    case 'gate': if (t.gates[e.id]) t.gates[e.id].v = 14; break;
    case 'bumper': { const b = t.bumpers[e.id]; b.hit = 1; sound.play('bumper', e); stage.spark(e.x, e.y, 1.1, e.id === 0 ? C.red : e.id === 1 ? gold : C.blue, 9, 13, { life: 0.4, size: 0.5 }); stage.flash(gold, 9, 0.12, t.toWorld(e.x, e.y, 3)); stage.jolt(rnd(-0.6, 0.6), 0, rnd(-0.6, 0.6)); break; }
    case 'sling': stage.spark(e.x, e.y, 0.8, C.red, 7, 12, { life: 0.35, size: 0.45 }); break;
    case 'knock': if (e.v > 26) stage.spark(e.x, e.y, 0.7, gold, 3, e.v * 0.2, { life: 0.3, size: 0.32 }); break;
    case 'target': { const i = show.world.targets.findIndex((x) => x.id === e.id); if (i >= 0) t.targets[i].hit = 1; stage.jolt(0, 0, -1); break; }
    case 'star': sound.play('star', e); if (e.lost) sound.play('pushed'); if (e.x != null) { flyStar(e.x, e.y, e.n - 1, C[e.colour]); stage.spark(e.x, e.y, 1, C[e.colour], 14, 15); float(e.x, e.y, STARS[e.colour].name, STARS[e.colour].hex); } t.wave(STARS[e.colour].hex); if (e.n === 5 && !e.lost) ui.call('Shell full', 'A sixth star pushes the first one out', '', 1.8); break;
    case 'effect': sound.play('effect'); ui.call(EFFECTS[e.id].noun, `Shell worth ×${EFFECTS[e.id].mult}`, 'mini', 1.4); break;
    case 'calibre': sound.play('calibre', e); break;
    case 'bank': sound.play('bank'); ui.call('All three red', `+${num(e.points)}`, 'mini', 1.3); break;
    case 'roll': if (e.id.startsWith('top') || e.id.startsWith('in')) sound.play('lane'); break;
    case 'skill': sound.play('skill'); ui.call('Skill shot', `Crackle, and +${num(e.points)}`, 'gold'); t.wave('#ffe08a'); stage.harbour.cheer(1); break;
    case 'lanes': sound.play('lanes'); break;
    case 'rampIn': sound.play('rail'); break;
    case 'rampDone': sound.play('ramp', e); t.wave('#ffd9a0'); if (e.n > 1) ui.call(e.n === 2 ? 'Both ramps' : `${e.n} ramps in a row`, `+${num(e.points)}`, 'gold', 1.5); else float(e.side === 'L' ? 6 : 14, 27, `+${num(e.points)}`, '#ffe2a0'); break;
    case 'thud': case 'land': sound.play('knock', { kind: 'wood', v: 30 }); break;
    case 'rampOut': sound.play('knock', { kind: 'wood', v: 20 }); break;
    case 'bat': sound.play('knock', { kind: 'rubber', v: Math.min(30, e.v) }); break;
    case 'saved': sound.play('saved'); ui.call('Saved', 'Here it comes again', 'mini', 1.2); break;
    case 'kickback': sound.play('kick'); ui.call('Sprung back', '', 'mini', 1); stage.jolt(0, 0, 3); break;
    case 'kick': sound.play('kick'); t.kick = 0.7; stage.spark(e.x, e.y, 3.4, gold, 16, 13); break;
    case 'nudge': stage.jolt(e.dx * 5, 0, e.dx ? 0 : -6); if (e.level > 2.1) ui.call('Careful', 'One more shove tilts the table', 'mini', 1); break;
    case 'tilt': sound.play('tilt'); ui.call('Tilt', 'The flippers are dead until this ball drains', 'bad', 2.2); t.bulbShow.mode = 'dark'; stage.dimTo = 0.35; break;
    case 'launch': launch(e); break;
    case 'burst': burst(e); break;
    case 'twin': { const s = aimSpot && stage.view === 'sky' ? stage.skySpot(e.shell.cal, 0.75, -0.1) : stage.tableSpot(14, 27, 12, e.shell.cal); stage.burst(e.shell, s, { sky: stage.view === 'sky' }); sound.play('burst', { cal: e.shell.cal, fx: [], g: 0.7, t: 0 }); break; }
    case 'back': ui.sky(null); document.body.classList.remove('sky'); stage.look('play', 0.45); stage.dimTo = show.barrage ? 0.8 : 1; break;
    case 'crowd': stage.harbour.crowd(e.level); sound.level = e.level; break;
    case 'encore': wait(0.2, () => { sound.cheer(1, 4); sound.play('lanes'); }); if (stage.view === 'sky') $('skyNote').textContent = `Encore. ${e.why}: one more ball`; else ui.call('Encore', `${e.why}: one more ball`, 'gold', 2.4); break;
    case 'barrage': sound.hot = true; t.bulbShow.mode = 'chase'; if (stage.view !== 'sky') barrageCall(); break;
    case 'barrageGo': wait(0.3, barrageCall); break;
    case 'pop': { const s = stage.tableSpot(e.x ?? 10, e.y ?? 24, rnd(5, 9), 3.4); stage.burst({ stars: e.stars, fx: [], cal: 3.4, type: e.n % 4 ? 'peony' : 'chrys' }, s, { sky: false, dense: 0.34 }); sound.play('pop', { g: 0.42 }); float(e.x, e.y, `+${num(e.value)}`, STARS[e.stars[0]].hex); stage.jolt(rnd(-1, 1), 0, rnd(-1, 1)); break; }
    case 'loaded': sound.play('loaded'); ui.call('Loaded', 'Hit the mortar', 'mini', 1.2); break;
    case 'dry': sound.play('knock', { kind: 'wood', v: 40 }); ui.call('Not loaded', `${e.need} more ${e.need === 1 ? 'hit' : 'hits'} first`, 'mini', 1.1); break;
    case 'salvo': t.kick = 1; stage.jolt(0, -4, 8); stage.dimTo = 0.45; wait(1.6, () => { stage.dimTo = show.barrage ? 0.8 : 1; }); ui.call('Salvo', `+${num(e.value)}`, 'gold', 1.8); sound.crowdVoice(1, 0.8); sound.cheer(0.8); stage.harbour.cheer(1.6);
      e.set.forEach((s, i) => wait(i * 0.13, () => { stage.burst({ ...s, type: 'chrys', fx: i === 2 ? ['crackle'] : [] }, stage.tableSpot(1 + i * 4.5, 25 + (i % 2) * 7, 10 + (i % 2) * 3, 5 + Math.min(4, e.n)), { sky: false, dense: 0.5 }); sound.play('burst', { cal: 6 + e.n, g: 0.6, t: 0, fx: i === 2 ? ['crackle'] : [] }); })); break;
    case 'barrageEnd': sound.hot = false; t.bulbShow.mode = 'idle'; stage.dimTo = 1; ui.call('Barrage over', `${e.hits} hits, ${e.salvos} ${e.salvos === 1 ? 'salvo' : 'salvos'}`, 'mini', 1.8); break;
    case 'lostBall': {
      sound.hot = false; sound.play('lost', { spoiled: !!e.spoiled }); t.bulbShow.mode = 'dark'; stage.dimTo = 0.5; later.length = 0; if (stage.view !== 'play') { ui.sky(null); document.body.classList.remove('sky'); stage.look('play', 0.4); }
      if (e.spoiled) { const smoke = new THREE.Color('#5a6478'); stage.spark(10, 2, 1, smoke, 40, 9, { life: 1.4, size: 2.2, g: -6, drag: 2 }); }
      ui.call(e.spoiled ? 'Damp squib' : 'Ball lost', e.spoiled ? `Your ${e.spoiled.name} is spoiled${e.crowd < e.was ? ', and some of the crowd leave' : ''}` : e.kept ? 'Dry matches: your shell is safe' : e.crowd < e.was ? 'Some of the crowd leave' : '', 'bad', 1.9); break;
    }
    case 'over': toFinale(); break;
  }
}
const barrageCall = () => { ui.call('Barrage', 'Three balls. Every hit is a firework', 'gold', 2.2); sound.cheer(0.7); };
const loud = (cal) => Math.min(1, 0.25 + (cal - 3) / 9);
function launch({ shell, quick, burst: T }) {
  stage.table.kick = 1; stage.jolt(0, -3, 6); sound.play('launch', { T, quick }); const from = stage.table.toWorld(10, 22.4, 3.4), color = stage.colorOf(shell); stage.flash(gold, 40, 0.18, from.clone()); for (let i = 0; i < 34; i++) stage.sp.add(from.x, from.y, from.z, rnd(-5, 5), rnd(12, 34), rnd(-5, 5), i % 3 ? gold : white, { life: rnd(0.25, 0.7), size: 0.6, g: 30 });
  if (quick) { aimSpot = null; run.quick = stage.tableSpot(10, 30, 13, shell.cal); stage.rise(from, run.quick.pos, T, color, 0.9); return; }
  aimSpot = stage.skySpot(shell.cal); stage.rise(from, aimSpot.pos, T, color, 1); stage.table.bulbShow.mode = 'launch';
  wait(0.12, () => { stage.look('sky', 0.72); stage.dimTo = 0.45; document.body.classList.add('sky'); });
}
function burst({ shell, value, quick, crowdWas }) {
  const good = shell.stars.length > 0, l = loud(shell.cal);
  if (quick || !aimSpot) { const s = run.quick || stage.tableSpot(10, 30, 13, shell.cal); stage.burst(shell, s, { sky: false, dense: 0.8 }); sound.play('burst', { cal: shell.cal, fx: shell.fx, g: 0.75, t: 0 }); ui.call(shell.name, `+${num(value)}`, good ? 'gold' : 'mini', 1.8); if (good) { sound.crowdVoice(1, l * 0.7); stage.harbour.cheer(1); } return; }
  stage.burst(shell, aimSpot, { dense: 1.15 }); sound.play('burst', { cal: shell.cal, fx: shell.fx }); sound.crowdVoice(1, l); wait(0.7, () => sound.cheer(l)); stage.harbour.cheer(1 + l); stage.jolt(0, -2 - l * 3, 0); if (stage.table.bulbShow.mode === 'launch') stage.table.bulbShow.mode = show.barrage ? 'chase' : 'lit'; if (navigator.vibrate) navigator.vibrate(30 + l * 60);
  ui.sky({ name: shell.name, value: `+${num(value)}`, note: show.barrage ? 'Barrage next' : shell.fresh && good ? `New tonight, double pay${show.crowd > crowdWas ? `. Crowd ×${show.crowd}` : ''}` : show.crowd > crowdWas ? `Crowd ×${show.crowd}` : '' });
}

// Lamps say what the ball should hit next.
function lamps(time) {
  const t = stage.table, s = show.shell, a = show.advice(), beat = 0.5 + 0.5 * Math.sin(time * 9), slow = 0.55 + 0.45 * Math.sin(time * 5), aims = new Set(a.aims || []), b = show.barrage;
  for (let i = 0; i < 5; i++) { if (b) t.lamp('slot' + i, (Math.floor(time * 10) + i) % 5 < 2 ? 1 : 0.1, ['red', 'gold', 'green', 'blue', 'white'][i]); else t.lamp('slot' + i, s.stars[i] ? 1 : 0, s.stars[i] || 'white'); }
  for (const k of ['red', 'blue', 'gold', 'green']) t.lamp(k, b ? beat : aims.has(k) ? slow : 0.22);
  const combo = show.time - show.combo.at < 7 ? show.combo.side : null; for (const side of ['L', 'R']) { const fx = side === 'L' ? 'willow' : 'ring'; t.lamp('ramp' + side, b ? 0.1 : combo && combo !== side ? beat : s.fx.includes(fx) ? 1 : s.stars.length ? 0.35 + 0.25 * slow : 0.15); t.lamp('in' + side, !b && show.inlane[side] ? 0.75 : 0); }
  t.lamp('mortar', b ? (b.load >= 3 ? beat * 1.1 : 0.08) : aims.has('mortar') ? beat : s.stars.length ? 0.5 : 0.08);
  for (let i = 0; i < 3; i++) t.lamp('top' + i, show.skillLive && i === show.skill ? beat : show.lanes[i] ? 1 : 0.05, show.skillLive && i === show.skill ? 'gold' : 'white');
  const left = (show.saveUntil ?? 0) - show.time; t.lamp('save', show.phase === 'aim' ? 0.8 : left > 4 ? 1 : left > 0 ? beat : 0);
}
function titleLamps(time) { const t = stage.table, k = Math.floor(time * 3); LAMPS.forEach((l, i) => { if (t.lamps[l.id]) t.lamp(l.id, (i + k) % 4 === 0 ? 1 : 0.12); }); }

// ---- finale and results ------------------------------------------------------------------------
function toFinale(replay) {
  const shells = replay ? replay.shells : show.shells, score = replay ? replay.score : show.score, venue = replay ? replay.venue : run.venue; input.release(); pull = null; later.length = 0; $('pick').hidden = true; ui.sky(null); document.body.classList.remove('sky');
  if (!shells.some((s) => s.stars.length)) { finished(null); return; }
  mode = 'finale'; sound.wake(); sound.roll(0); stage.look('sky', 1.3); stage.dimTo = 0.5; stage.harbour.crowd(10); stage.table.bulbShow.mode = 'lit'; $('call').className = ''; ui.closing(0); $('skipHint').textContent = input.touch ? 'Tap to skip' : 'Space to skip'; ui.screen('finale');
  finale = new Finale(stage, sound, shells, { tune: VENUE[venue].tune, score, onTick: (n, last) => ui.closing(n, last), onEnd: (shot) => { if (replay) { goTitle(); ui.photos(save, panelOn); } else finished(shot); } });
}
function postcard(shot, score, venue, day) {
  const w = shot.width, h = shot.height, m = 18, c = document.createElement('canvas'), P = PALETTES[venue]; c.width = w + m * 2; c.height = h + m + 78; const g = c.getContext('2d'); g.fillStyle = P.paper; g.fillRect(0, 0, c.width, c.height); g.drawImage(shot, m, m); g.strokeStyle = P.ink; g.lineWidth = 2; g.strokeRect(m, m, w, h);
  g.fillStyle = P.ink; g.textBaseline = 'middle'; g.font = '30px "Alfa Slab One"'; g.fillText(num(score), m + 2, h + m + 32); g.font = '600 15px Archivo'; g.fillText(`${VENUE[venue].name}, ${new Date(day + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}`, m + 2, h + m + 59);
  g.fillStyle = P.body; g.textAlign = 'right'; g.font = '20px "Alfa Slab One"'; g.fillText('STAND WELL BACK', w + m - 2, h + m + 32); return c.toDataURL('image/jpeg', 0.82);
}
function finished(shot) {
  const day = daily?.day || today(), best = save.best, out = finish(save, show, { venue: run.venue, daily: run.asDaily, day }); let photo = null;
  if (shot) { photo = { img: postcard(shot, show.score, run.venue, day), score: show.score, venue: run.venue, day, code: encode(show.shells.filter((s) => s.stars.length && !s.twin).slice(-60)), n: show.shells.length }; save.photos.push(photo); save.photos.sort((a, b) => b.score - a.score); save.photos.length = Math.min(12, save.photos.length); }
  store(); site?.score(show.score); mode = 'result'; finale = null; stage.dimTo = 0.6; ui.screen('result'); if (out.stamps || out.ranks.length) sound.play('stamp'); if (out.ranks.length) sound.cheer(1, 4);
  ui.result(out, { photo, where: run.asDaily ? `Tonight's show at ${VENUE[run.venue].name}` : VENUE[run.venue].name, daily: run.asDaily, dailyBest: save.daily.best, best, next: nextRank(save), stamps: save.stamps }, { again: () => start(run.asDaily), home: goTitle, save: panelOn.save });
}

// ---- the loop ----------------------------------------------------------------------------------
let last = performance.now(), slow = 0, good = 0, ema = 16.7, still = 0, fpsT = 0, ceiling = 1, tipT = 0;
function pace(ms) {   // Auto graphics: lower the resolution first, then the level between balls
  ema += (Math.min(100, ms) - ema) * 0.05; if (save.opts.fps && (fpsT += ms) > 500) { fpsT = 0; $('fps').textContent = `${Math.round(1000 / ema)} fps, ${stage.level} ${Math.round((stage.scale || 1) * 100)}%`; }
  if (save.opts.gfx !== 'auto' || paused) return; const s = stage.scale || 1;
  if (ema > 21) { good = 0; if ((slow += ms) > 900) { slow = 0; if (s > 0.62) { stage.scale = Math.max(0.6, s * 0.85); ceiling = Math.min(ceiling, s * 0.95); stage.resize(stage.w, stage.h); ema = 17; } else if (stage.level !== 'low') dropAt = stage.level === 'high' ? 'medium' : 'low'; } }
  else { slow = Math.max(0, slow - ms); if (ema < 17.6 && s < ceiling && (good += ms) > 9000) { good = 0; stage.scale = Math.min(ceiling, s * 1.12); stage.resize(stage.w, stage.h); } }
}
function applyDrop() { if (!dropAt || save.opts.gfx !== 'auto') return; autoLevel = dropAt; dropAt = null; stage.scale = 1; ceiling = 1; stage.setQuality(autoLevel); size(); stage.harbour.crowd(show ? show.crowd : 5); ema = 17; }

function frame(now) {
  requestAnimationFrame(frame); const ms = now - last; last = now; if (ms <= 0) return; tick(Math.min(0.05, ms / 1000), ms);
}
function tick(dt, ms = dt * 1000) {
  input.poll(); pace(ms);
  if (paused) { if (still++ < 2) stage.frame(show, 0, pull); return; } still = 0;
  for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
  if (mode === 'show') {
    if (pull != null) { pullT += dt; const u = (pullT / 1.15) % 2; pull = u < 1 ? u : 2 - u; }
    if (window.dev?.bot) window.dev.bot.step(dt); show.tick(dt); for (const e of show.take()) { on(e); if (mode !== 'show') break; }
  }
  if (mode === 'show') {
    lamps(stage.time); ui.hud(show, save, dt); const ball = show.world.balls.filter((b) => !b.held).reduce((m, b) => (Math.hypot(b.vx, b.vy) > (m ? Math.hypot(m.vx, m.vy) : 0) ? b : m), null); sound.roll(ball && stage.view === 'play' ? Math.hypot(ball.vx, ball.vy) : 0, ball?.rail);
    if ((rowsT -= dt) <= 0) { rowsT = 0.25; for (const o of ui.orderRows(save, show)) if (o.done && !doneOrders.has(o.id)) { doneOrders.add(o.id); wait(0.8, () => { sound.play('stamp'); ui.call('Order filled', o.text, 'mini', 2); }); } const k = show.advice().key; tipT = k === tipT?.k ? tipT : { k, n: 0 }; const coach = tipLeft > 0 && (save.shows === 0 || k === 'plunge' || show.phase === 'aim'); ui.tip(show.phase === 'aim' || coach ? TIPS[k]?.() : ''); }
  } else if (mode === 'finale') { finale.update(dt); }
  else {
    if (stage.table && mode === 'title') titleLamps(stage.time);
    if (mode === 'title' && $('panel').hidden && (attractT -= dt) <= 0) attract();
  }
  if (mode !== 'show') sound.roll(0);
  stage.frame(show || idle, dt, pull);
  if (mode === 'finale') finale.expose();
}
// On the title, the harbour lets off your best show, a shell at a time
let attractI = 0;
function attract() { const own = decode(save.photos[0]?.code), list = own.length ? own : [['red', 'red', 'gold'], ['blue', 'blue', 'blue'], ['gold', 'gold', 'green', 'white'], ['green', 'green', 'red', 'red'], ['white', 'white', 'blue']].map((stars, i) => ({ stars, fx: [[], ['ring'], ['willow'], [], ['crackle']][i], cal: 5 + i })); const s = list[attractI++ % list.length]; attractT = rnd(1.5, 2.8); const p = stage.titleSpot(s.cal, stage.tall ? rnd(-0.4, 0.4) : rnd(0, 0.62), stage.tall ? rnd(-1.05, -0.5) : rnd(-0.1, 1)); const base = p.pos.clone(); base.y = 4; stage.rise(base, p.pos, 1, stage.colorOf(s), 0.45); wait(1, () => stage.burst(s, p, { dense: 0.7 })); }

document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'show') openPause(); if (sound.c) sound.c.suspend(); } else { last = performance.now(); if (sound.c) sound.c.resume(); if (mode === 'show') lockScreen(); } });
$('view').addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (mode === 'show') openPause(); }); $('view').addEventListener('webglcontextrestored', () => location.reload());
stage.motion = save.opts.motion ? 1 : 0; $('fps').hidden = !save.opts.fps; stage.setVenue(save.venue); stage.setBall(save.ball); size(); goTitle(); stage.blend = 1; size(); requestAnimationFrame(frame);
onAccount(() => { if (mode === 'title') { stage.setVenue(save.venue); stage.setBall(save.ball); ui.title(save, dailyShow(today()), today()); } });
if (location.hash === '#dev') { const { Show: S } = await import('./show.js'); window.dev = { stage, sound, ui, input, start, tick, goTitle, toFinale, on, size, get show() { return show; }, get mode() { return mode; }, get finale() { return finale; }, get save() { return save; }, get paused() { return paused; }, S, TYPE, BALLS, rank, orders }; }
