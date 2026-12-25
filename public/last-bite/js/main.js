import { Match } from './game.js';
import { ARENAS, DIFFICULTIES, RING } from './data.js';
import { Scene } from './scene.js';
import { Stage } from './stage.js';
import { Input } from './input.js';
import { box, save, store, skillNow, levelOf, starsFor, payout, nextRating } from './save.js';
import { initUI, drawMenu, hud, resetHud, feed, pauseSign, closeVeil, results, help, veilOpen } from './ui.js';
import { clamp, dist } from './util.js';
import * as audio from './audio.js';

const GS = window.GS; // the site around the game
const $ = id => document.getElementById(id), canvas = $('view'), scene = new Scene(canvas), stage = new Stage();
let match = null, mode = 'menu', paused = false, acc = 0, slow = 0, endT = 0, settled = false, ringStage = 0, warnT = 0, mapT = 0;
audio.levels({ sound: save.sound, music: save.music }); scene.shakeOn = save.shake;

const pick = i => { const p = match?.player, o = p?.offers[0]; if (mode === 'play' && !paused && p.alive && o?.[i]) match.mutate(p, o[i]); };
function pause(force) {
  if (mode !== 'play' || settled) return; paused = force === true ? true : !paused; input.live = !paused; input.reset(); document.body.classList.toggle('playing', !paused); audio.sleep(paused); paused ? pauseSign() : closeVeil();
}
function start() {
  audio.wake(); audio.sleep(false);
  if (!save.helped) { save.helped = true; store(); return help(true); }
  const adaptive = save.difficulty === 'adaptive', skill = skillNow(save), arena = ARENAS.find(a => a.id === save.arena);
  // Adaptive also matches rivals' gear to yours, so buying upgrades never leaves you bored.
  const mean = Object.values(save.upgrades).reduce((a, b) => a + b, 0) / 8;
  match = new Match({ arena: save.arena, skill, adaptive, gear: adaptive ? clamp(mean * 0.9 + skill * 1.6 + arena.gear * 0.3, 0, 10) : undefined, player: { name: 'You', monster: save.monster, jaws: save.teeth, color: save.color, upgrades: { ...save.upgrades } } });
  GS?.level(levelOf(save)); scene.reset(match); resetHud(); closeVeil(); input.reset();
  mode = 'play'; paused = settled = false; acc = slow = endT = ringStage = warnT = 0;
  $('menu').hidden = true; $('hud').hidden = false; input.live = true; document.body.classList.add('playing'); document.activeElement?.blur();
}
function menu() { audio.sleep(false); audio.setHeat(0); mode = 'menu'; paused = false; match = null; input.live = false; input.reset(); $('menu').hidden = false; $('hud').hidden = true; document.body.classList.remove('playing'); drawMenu(); }
const input = new Input(canvas, { wake: audio.wake, pause: () => pause(), pick, poke: (x, y) => { if (mode === 'menu') { stage.poke(x, y); audio.play('snap', 0.7); } } });
initUI({ start, menu, pause: () => pause(), pick, settings: () => { scene.shakeOn = save.shake; } });

function finish() {
  settled = true; input.live = false; input.reset(); document.body.classList.remove('playing'); $('hud').hidden = true;
  const p = match.player, pay = payout(p, save), stars = starsFor(p.place), before = save.crowns, best = p.place < (save.best || 99);
  save.bones += pay.bones; save.genes += pay.genes + pay.geneBonus; save.crowns += pay.crown; save.matches++; save.kills += p.kills; save.eaten += p.zombies; if (best) save.best = p.place;
  if (save.difficulty === 'adaptive') save.rating = nextRating(save.rating, p.place);
  if (stars) box.star(levelOf(save), stars);
  store(); if (stars) GS?.win(stars, { moves: p.kills }); else GS?.fail(p.killer ? 'eaten' : 'dark');
  results(p, pay, { best, stars, opened: ARENAS.find(a => a.crowns > before && a.crowns <= save.crowns)?.name });
}

/* ---------- Events: sound, feed ---------- */
function hear(e) {
  const me = match.player, m = e.m, x = e.x ?? e.z?.x ?? e.t?.x ?? m?.x ?? 0, y = e.y ?? e.z?.y ?? e.t?.y ?? m?.y ?? 0, mine = m === me;
  const near = clamp(1 - Math.hypot(x - scene.cam.x, y - scene.cam.y) / 900, 0, 1) ** 1.5, v = mine ? 1 : near * 0.55;
  switch (e.type) {
    case 'bite': audio.play(e.foe === me ? 'hurt' : 'bite', e.foe === me ? 1 : v); break;
    case 'smash': audio.play(e.t.kind === 'glass' ? 'glass' : e.t.kind === 'car' || e.t.kind === 'container' ? 'metal' : 'smash', v * (e.t.kind === 'desk' || e.t.kind === 'crate' || e.t.kind === 'door' ? 0.6 : 0.9)); break;
    case 'kill': audio.play(e.by === me ? 'mykill' : 'kill', e.by === me ? 1 : v); if (e.by === me) slow = 0.09;
      if (e.by === me) feed(`You ate ${m.name}`, true); else if (near > 0.1) feed(e.by ? `${e.by.name} ate ${m.name}` : `The dark took ${m.name}`); break;
    case 'slap': if (mine) audio.play('hurt', 0.7); break;
    case 'loaded': audio.play('loaded'); break;
    case 'offer': audio.play('offer'); break;
    case 'grow': case 'mutate': case 'pickup': case 'gene': if (mine) audio.play(e.type); break;
    case 'eat': case 'lunge': case 'snap': case 'chip': case 'chew': audio.play(e.type === 'chew' ? 'chip' : e.type, v); break;
    case 'clank': if (mine) audio.play('clank'); break;
  }
}
function warning() {
  const p = match.player, t = match.time; if (p.outside) return { text: 'Get back to the light', bad: true };
  let i = 0; while (i < RING.length - 1 && t >= RING[i + 1][0]) i++;
  if (i !== ringStage) { ringStage = i; audio.play('ring', 0.8); warnT = 3; }
  if (t < 5) return { text: '50 monsters. One winner.' };
  if (t < RING[1][0]) return { text: `The dark moves in ${Math.ceil(RING[1][0] - t)}` };
  const gap = Math.round((match.ring.r - dist(p, match.ring)) / 30); if (gap < 9 && match.ring.r > 60) return { text: 'The dark is right behind you', bad: false };
  return { text: '' };
}

/* ---------- Loop ---------- */
const STEP = 1 / 60; let before = performance.now(), late = 0, frames = 0;
function focus() { const r = document.querySelector('.stage').getBoundingClientRect(), who = $('who').getBoundingClientRect(), go = $('play').getBoundingClientRect(), room = go.top - who.bottom; return { x: r.left + r.width / 2, y: (who.bottom + go.top) / 2, size: clamp(Math.min(room * 1.12, r.width * 0.72), 90, 420) }; }
function frame(now) {
  requestAnimationFrame(frame);
  const real = Math.min(0.1, (now - before) / 1000); before = now;
  if (mode === 'menu') { stage.draw(scene, save, real, focus()); return; }
  if (paused) return;
  advance(slow > 0 ? real * 0.25 : real); slow -= real;
  const p = match.player;
  scene.draw(real, !settled && p.alive && !input.touch && !input.usingKeys ? input.mouse : null, acc / STEP);
  if (!settled) {
    hud(p, match, warning()); if ((mapT -= real) <= 0) { mapT = 0.12; scene.minimap($('map')); }
    audio.setHeat(clamp((50 - match.alive) / 60 + (match.monsters.some(o => o.alive && o !== p && dist(o, p) < 320) ? 0.35 : 0), 0, 1));
    if (!p.alive || match.over) { endT += real; if (endT > 0.05 && !p.alive && scene.eye === p && endT > 0.9 && p.killer?.alive) scene.eye = p.killer; if (endT > 1.5) finish(); }
  }
  // Drop the resolution if this device cannot keep up.
  frames++; if (real > 0.024) late++; if (frames >= 100) { if (late > 45 && scene.quality > 0.5) { scene.quality -= 0.2; scene.resize(); } frames = late = 0; }
}
function advance(dt) {
  acc = Math.min(acc + dt, STEP * 5);
  while (acc >= STEP) {
    acc -= STEP; const p = match.player, was = p.alive; if (was && !p.ai) input.apply(p, scene, match, STEP);
    scene.remember(); match.step(STEP);
    for (const e of match.events) { scene.on(e); hear(e); } match.events.length = 0;
    if (was && !p.alive) audio.play('lose'); if (match.over && match.winner === p && !match.sung) { match.sung = true; audio.play('win'); }
  }
}
addEventListener('resize', () => { scene.resize(); if (mode === 'menu') drawMenu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play' && !paused && !settled) pause(true); else audio.sleep(true); } else if (!paused) audio.sleep(false); before = performance.now(); });
requestAnimationFrame(frame);

// Progress came in from the account.
box.onAccount(() => { if (mode === 'menu') drawMenu(); });
// For the checks and the clip on the home page: #dev in the address.
if (location.hash === '#dev') window.lastBite = { get mode() { return mode; }, stage, Match, get match() { return match; }, get part() { return acc / STEP; }, scene, save, store, start, menu, drawMenu, input, advance, finish,
  step(s) { for (let i = 0; i < s * 60 && !settled; i++) advance(STEP); }, async auto(skill = 1) { const [{ newMind }, { brainFor }] = await Promise.all([import('./ai.js'), import('./data.js')]); match.player.brain = brainFor(skill); match.player.ai = newMind(Math.random); } };
