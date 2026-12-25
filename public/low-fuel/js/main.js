// Ties it together: loading arenas, the frame loop, the camera, and moving between menus and matches.
import { clamp, damp, noise } from './util.js';
import { MAPS } from './maps.js';
import { Terrain } from './terrain.js';
import { World } from './world.js';
import { MODES } from './data.js';
import { Stage } from './stage.js';
import { FX } from './fx.js';
import { drawFighter, drawRagdoll, drawItem, drawDrum, paintOf } from './art.js';
import * as audio from './audio.js';
import * as input from './input.js';
import * as hud from './hud.js';
import * as ui from './ui.js';
import { Tuner } from './tuner.js';
import { save, store, progress, rankOf, starsFor, box } from './save.js';

const $ = (id) => document.getElementById(id), view = $('view'), ctx = view.getContext('2d', { alpha: false }), body = document.body;
let state = 'load', world = null, stage = null, fx = null, W = 0, H = 0, px = 1, scale = 1, quality = 2, time = 0, last = 0, slow = 1, overT = 0, zoomed = false, teach = false, action = 0, busy = false, demoT = 0, star = null;
const ARENAS = Object.keys(MAPS), terrains = {}, terrainOf = (id) => (terrains[id] = terrains[id] || new Terrain(MAPS[id]));
const cam = { x: 0, y: 0, z: 1, want: 1, look: { x: 0, y: 0 }, sx: 0, sy: 0, toWorld: (x, y) => ({ x: (x - W / 2) / cam.z + cam.x, y: (y - H / 2) / cam.z + cam.y }), toScreen: (x, y) => ({ x: (x - cam.x) * cam.z + W / 2, y: (y - cam.y) * cam.z + H / 2 }) };
const phone = () => matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(innerWidth, innerHeight) < 600);

// ---------- sizes ----------
function resize() {
  W = innerWidth; H = innerHeight; px = Math.min(devicePixelRatio || 1, phone() ? 2 : 1.5) * scale; const cap = 2300 / Math.max(W, H); px = Math.min(px, cap); view.width = Math.round(W * px); view.height = Math.round(H * px);
}
function applySettings() { const q = save.set.quality; quality = q === 'auto' ? (phone() ? 1 : 2) : +q; scale = q === 0 ? 0.75 : 1; if (fx) fx.o.quality = quality; if (stage) stage.quality = quality; tuner.reset(scale, quality); resize(); }
const tuner = new Tuner((s, q) => { scale = s; quality = q; if (fx) fx.o.quality = q; if (stage) stage.quality = q; resize(); });
const watch = (ms) => { if (save.set.quality === 'auto' && state === 'play' && !world.over) tuner.frame(ms); };

// ---------- arenas ----------
const loading = (on, k = 0) => { $('load').classList.toggle('gone', !on); $('loadFill').style.transform = `scaleX(${k})`; $('loadText').textContent = k < 0.3 ? 'Filling the tank' : k < 0.7 ? 'Planting the grass' : 'Waking the bots'; };
const nextFrame = () => new Promise((r) => setTimeout(r, 0));
async function openStage(id) {
  if (stage && stage.map.id === id && stage.made >= quality) return; loading(true, 0.02); await nextFrame(); await nextFrame(); const s = new Stage(terrainOf(id), quality); s.made = quality; let t = performance.now();
  for (const k of s.build()) if (performance.now() - t > 40) { loading(true, k); await nextFrame(); t = performance.now(); } stage = s;
}
function setWorld(w) { world = w; fx = new FX(w.terrain, { quality }); fx.stage = stage; fx.dust = stage.th.dust; }
const thumbs = {}, jobs = []; let thumbing = false;
function thumb(id, cv) { if (thumbs[id]) { cv.getContext('2d').drawImage(thumbs[id], 0, 0); return; } jobs.push([id, cv]); if (!thumbing) { thumbing = true; setTimeout(nextThumb, 60); } }
function nextThumb() {
  const j = jobs.shift(); if (!j) { thumbing = false; return; } const [id, cv] = j; if (!cv.isConnected && thumbs[id]) return nextThumb();
  if (!thumbs[id]) { const s = new Stage(terrainOf(id), 0), o = document.createElement('canvas'); o.width = 300; o.height = 153; s.res = 0.2; for (const k of s.build()) void k; const c = o.getContext('2d'), z = Math.max(300 / s.map.w, 153 / s.map.h) * 1.12, vw = 300 / z, vh = 153 / z, x = (s.map.w - vw) / 2, y = (s.map.h - vh) * 0.45; c.save(); c.scale(z, z); s.drawSky(c, { x: s.map.w / 2, y: s.map.h / 2 }, vw, vh, 0); c.translate(-x, -y); const v = { l: x, r: x + vw, t: y, b: y + vh }; s.drawLiquid(c, v, new FX(s.ter, { quality: 0 }), 0); s.drawTiles(c, v); c.restore(); thumbs[id] = o; }
  document.querySelectorAll(`[data-map="${id}"]`).forEach((n) => n.getContext('2d').drawImage(thumbs[id], 0, 0)); setTimeout(nextThumb, 16);
}

// ---------- moving between states ----------
function shade(k) { $('shade').className = k || ''; }
async function demo() {
  if (busy) return; busy = true; try { await openStage(save.last.map); setWorld(new World({ terrain: stage.ter, demo: true, mode: 'ffa', bots: 6 })); for (let i = 0; i < 240; i++) world.update(1 / 60); world.ev.length = 0; star = world.fighters[0]; cam.x = star.x; cam.y = star.y; state = 'menu'; audio.startMusic(stage.map.theme); loading(false); } finally { busy = false; }
}
async function start() {
  if (busy) return; busy = true;
  try {
    audio.unlock(); const L = save.last, M = MODES[L.mode]; hud.hide(); ui.clear(); shade(''); await openStage(L.map);
    setWorld(new World({ terrain: stage.ter, mode: L.mode, diff: L.diff, bots: L.bots, target: M.targets[L.target] || 0, minutes: L.minutes, skill: save.skill, player: { name: save.name || 'You', look: { paint: save.eq.paint, helmet: save.eq.helmet, trail: save.eq.trail }, suit: save.eq.suit, weapon: save.eq.weapon, nade: save.eq.nade } }));
    input.clearAll(); input.touch.on = phone(); input.touch.aimA = world.me.aim; input.mouse.seen = false; zoomed = false; slow = 1; overT = 0; action = 0; teach = !save.taught; done = []; hud.start(world); GS.level(L.mode === 'waves' ? 0 : ARENAS.indexOf(L.map) + 1); cam.x = world.me.x; cam.y = world.me.y; cam.look.x = cam.look.y = 0; cam.z = base(); body.classList.add('playing'); state = 'play'; audio.pause(false); audio.startMusic(stage.map.theme); loading(false);
    hud.toast(M.name, 'big', 1400); if (L.mode !== 'waves') hud.toast(L.mode === 'flag' ? 'Bring their flag to your base' : `First to ${world.target}`, 'note', 2200); store();
  } finally { busy = false; }
}
let done = [];
function pauseGame() { if (state !== 'play' || world.over) return; state = 'pause'; input.clearAll(); audio.pause(true); body.classList.remove('playing'); ui.pause(); }
function resume() { ui.clear(); shade(''); state = 'play'; input.clearAll(); audio.pause(false); body.classList.add('playing'); last = performance.now(); }
function quit(silent) { hud.hide(); audio.pause(false); body.classList.remove('playing'); if (world && !world.demo) { save.skill = world.diff === 'adaptive' ? world.skill : save.skill; store(); } if (!silent) ui.home(); demo(); }
function finish() {
  const w = world, before = rankOf(save.xp).rank, match = w.me.scrap, bonus = w.mode === 'waves' ? 0 : w.won ? 40 + Math.round(w.skill * 50) : 0; state = 'over'; hud.hide(); body.classList.remove('playing');
  save.total.games++; save.total.kills += w.me.kills; save.total.deaths += w.me.deaths; if (w.won) save.total.wins++; if (w.mode === 'waves') save.total.wave = Math.max(save.total.wave, w.wave.n); if (w.diff === 'adaptive') save.skill = w.skill;
  save.xp += match + bonus + 20; const after = rankOf(save.xp).rank, upPay = after > before ? (after - before) * 100 : 0; save.scrap += match + bonus + upPay; const jp = done.reduce((s, j) => s + j.pay, 0), stars = w.mode === 'waves' ? 0 : starsFor(w); if (stars) box.star(ARENAS.indexOf(w.map.id) + 1, stars); store();
  if (w.mode === 'waves') GS.score(w.wave.n); else if (stars) GS.win(stars); else GS.fail(w.draw ? 'draw' : 'beaten');
  ui.results(w, { stars, match, bonus, jobs: done, up: upPay ? after : 0, upPay, total: match + bonus + upPay + jp });
}

// ---------- events: sound and display ----------
function onEvent(e) {
  fx.handle(e, world); const me = world.me, P = audio.play;
  switch (e.t) {
    case 'shot': audio.shot(e.w.id, e.x, e.y, e.f === me); if (e.f === me) action = Math.min(1, action + 0.03); break;
    case 'boom': audio.boom(e.x, e.y, e.r / 145, e.how === 'lullaby'); action = Math.min(1, action + 0.12); break;
    case 'hurt': if (e.by === me && e.e !== me) { P(e.head ? 'head' : 'hit'); hud.hitMark(e.head); } else if (e.e === me) { if (!e.quiet) P('ouch'); hud.hurtFrom(me, e.from || (e.by !== me && e.by)); action = Math.min(1, action + 0.12); if (!e.quiet && input.touch.on && navigator.vibrate) navigator.vibrate(18); } break;
    case 'die': P('die', e.e.x, e.e.y); if (me) { hud.feed(e, world); if (e.by === me) { P('ko'); hud.koMark(); } if (e.e === me) zoomed = false; } break;
    case 'medal': P('medal'); hud.toast(`${e.name}<small>+${e.pay}</small>`, 'medal'); break;
    case 'goal': if (me) for (const j of progress(e.ids, e.streak)) { done.push(j); P('buy'); hud.toast(`Contract done<small>+${j.pay}</small>`, 'medal', 2200); } break;
    case 'take': P(e.it.kind === 'power' ? 'power' : 'take', e.f.x, e.f.y); if (e.it.kind === 'power' && me && e.f !== me && !e.f.hidden) hud.toast(`${e.f.name} took ${e.label}`, 'note'); break;
    case 'itemUp': if (e.it.kind === 'power' && me) { P('spawn'); hud.toast('A power-up is out. Check the map', 'note'); } break;
    case 'reload': if (e.f === me) P('reload'); break; case 'loaded': if (e.f === me) P('loaded'); break; case 'swap': if (e.f === me) P('swap'); break; case 'spent': if (e.f === me) hud.toast('Out of ammo', 'note', 900); break;
    case 'dry': if (e.f === me) P('dry'); break; case 'ui': if (e.f === me) P(e.k); break; case 'charge': P('charge', e.f.x, e.f.y, 0.8); break; case 'bounce': P(e.kind === 'saw' ? 'saw' : 'bounce', e.x, e.y, 0.7); break; case 'wall': P('wall', e.x, e.y, 0.45); break;
    case 'beam': case 'arc': break; case 'plop': P('splash', e.x, e.y, 0.35); break; case 'shieldBreak': P('shield', e.f.x, e.f.y); break; case 'spawn': if (e.f === me) P('spawn'); break; case 'punch': if (e.hit) P('punch', e.x, e.y); break;
    case 'note': P('tick'); hud.toast(e.text, 'note', 1900); break; case 'flag': P('flag'); hud.toast(e.k === 'cap' ? `${e.f === me ? 'You' : e.f.name} scored` : e.k === 'take' ? `${e.f === me ? 'You have' : e.f.name + ' has'} ${e.team ? 'their' : 'your'} flag` : `${e.team ? 'Their' : 'Your'} flag is home`, 'note', 1900); break;
    case 'wave': P('wave'); hud.toast(`Wave ${e.n}`, 'big', 1500); if (e.boss) hud.toast('Something big is coming', 'note', 2400); break; case 'cleared': P('win'); hud.toast(`Wave cleared<small>+${e.pay}</small>`, 'medal', 2200); if (e.life) hud.toast('Extra life', 'note', 2200); break;
    case 'over': P(world.won ? 'win' : 'lose'); hud.toast(world.mode === 'waves' ? 'Out of lives' : world.draw ? 'A draw' : world.won ? 'You won' : 'Match over', 'big', 2600); break;
    default: if (e.f) P(e.t, e.f.x, e.f.y, 0.7); else if (e.x !== undefined) P(e.t, e.x, e.y);
  }
}

// ---------- frame ----------
const base = () => (phone() || input.touch.on ? Math.max(W / 1130, H / 560) : Math.max(W / 1460, H / 800));
function frame(now) { requestAnimationFrame(frame); tick(now); }
function tick(now) {
  const ms = now - last; last = now; let dt = clamp(ms / 1000, 0.001, 0.05); if (!world || !stage || busy) return;
  const run = (state === 'play' || state === 'menu' || state === 'over'); if (state === 'pause') { input.endFrame(); return; }
  watch(ms); time += dt; const playing = state === 'play', me = world.me;
  if (playing) {
    body.classList.toggle('touch', input.touch.on); if (input.pressed('Escape') || input.pressed('KeyP')) { input.endFrame(); pauseGame(); return; } if (input.pressed('KeyZ') || input.pressed('ShiftLeft') || input.touch.tap.has('zoom')) { zoomed = !zoomed; audio.play('tick'); }
    input.read(me.in, me, world, cam, save.set, dt);
  }
  if (run) {
    if (world.over) { overT += dt; slow = damp(slow, 0.25, 5, dt); } let sdt = dt * slow; if (fx.freeze > 0) { fx.freeze -= dt; sdt *= 0.08; }
    const n = Math.max(1, Math.ceil(sdt / (1 / 90))); for (let i = 0; i < n; i++) { world.update(sdt / n); }
    if (playing || state === 'menu') for (const e of world.ev) if (playing) onEvent(e); else fx.handle(e, world); world.ev.length = 0; fx.update(sdt, world);
    if (playing) { const jet = me.alive ? me.thrust * (me.jetting ? 1 : 0.4) : 0; audio.loops(jet, me.alive ? Math.hypot(me.vx, me.vy) : 0, world.fires.some((q) => Math.hypot(q.x - me.x, q.y - me.y) < 420) ? 1 : 0); audio.listener(cam.x, cam.y, W / cam.z); action = Math.max(0, action - dt * 0.07); audio.heat(action); } else { audio.loops(0, 0, 0); audio.heat(0); }
  }
  camera(dt); draw();
  if (playing) { if (hud.update(world, dt, input.keys.has('Tab') || (world.over && overT > 0.6), teach) && teach) { teach = false; save.taught = true; store(); } if (world.over && overT > 2.4) finish(); } input.endFrame();
}
function camera(dt) {
  const m = world.map, me = world.me; let tx, ty, z = base();
  if (world.demo) { demoT -= dt; if (demoT <= 0 || !star.alive || !world.fighters.includes(star)) { const l = world.fighters.filter((f) => f.alive); if (l.length) { star = l[(Math.random() * l.length) | 0]; demoT = 9; } } tx = star.x - (W / z) * (state === 'menu' ? 0.12 : 0); ty = star.y; z *= 0.95; cam.x = damp(cam.x, tx, 1.6, dt); cam.y = damp(cam.y, ty, 1.6, dt); }
  else {
    const w = world.weapon(me), k = zoomed ? Math.max(1.3, w.view) : 1; z /= k; let lx = 0, ly = 0;
    if (me.alive) { if (input.touch.on) { const a = input.touch.aim || me.nadeCharge > 0; lx = Math.cos(me.aim) * (a ? 125 : 60) * k; ly = Math.sin(me.aim) * (a ? 85 : 25) * k; } else if (input.mouse.seen) { lx = ((input.mouse.x - W / 2) / cam.z) * 0.32; ly = ((input.mouse.y - H / 2) / cam.z) * 0.32; } lx += me.vx * 0.1; ly += me.vy * 0.07; tx = me.x; ty = me.y - 14; }
    else { const s = me.killer && me.killer.alive && me.deadT > 0.75 ? me.killer : me.fallSpot || me; tx = s.x; ty = Math.min(s.y, m.h - 200); }
    cam.look.x = damp(cam.look.x, lx, 7, dt); cam.look.y = damp(cam.look.y, ly, 7, dt); const f = me.alive ? 14 : 4; cam.fx = damp(cam.fx ?? tx, tx, f, dt); cam.fy = damp(cam.fy ?? ty, ty, f, dt); if (Math.hypot(cam.fx - tx, cam.fy - ty) > 900 && me.alive) { cam.fx = tx; cam.fy = ty; } cam.x = cam.fx + cam.look.x; cam.y = cam.fy + cam.look.y;
  }
  cam.z = damp(cam.z, z, 6, dt); const hw = W / cam.z / 2, hh = H / cam.z / 2; cam.x = hw * 2 > m.w ? m.w / 2 : clamp(cam.x, hw, m.w - hw); cam.y = hh * 2 > m.h ? m.h / 2 : clamp(cam.y, hh, m.h - hh);
  const tr = fx.trauma * fx.trauma * 26 * save.set.shake * (world.demo ? 0 : 1); cam.sx = noise(time * 27, 1, 5) * tr + fx.kick.x * save.set.shake; cam.sy = noise(time * 27, 9, 5) * tr + fx.kick.y * save.set.shake; fx.view = { x: cam.x, y: cam.y, w: hw * 2, h: hh * 2 };
}
function draw() {
  const c = ctx, zp = cam.z * px, pw = view.width, ph = view.height, vw = pw / zp, vh = ph / zp, me = world.me, X = cam.x + cam.sx, Y = cam.y + cam.sy, v = { l: X - vw / 2, r: X + vw / 2, t: Y - vh / 2, b: Y + vh / 2 }, t = world.t;
  c.setTransform(zp, 0, 0, zp, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; stage.drawSky(c, { x: X, y: Y }, vw, vh, time);
  c.setTransform(zp, 0, 0, zp, Math.round(pw / 2 - X * zp), Math.round(ph / 2 - Y * zp)); stage.drawLiquid(c, v, fx, time); stage.drawTiles(c, v);
  const seen = (o, m = 80) => o.x > v.l - m && o.x < v.r + m && o.y > v.t - m && o.y < v.b + m;
  for (const it of world.items) { if (!seen(it)) continue; if (!it.ready) { c.fillStyle = 'rgba(246,234,208,.2)'; c.beginPath(); c.ellipse(it.x, it.y + 19, 16, 3, 0, 0, 7); c.fill(); continue; } if (it.pad) { c.fillStyle = 'rgba(255,240,200,.3)'; c.beginPath(); c.ellipse(it.x, it.y + 19, 20, 4, 0, 0, 7); c.fill(); } else if (it.life < 3 && Math.sin(t * 16) > 0.3) continue; drawItem(c, it, t); }
  for (const d of world.drums) if (d.alive && seen(d)) drawDrum(c, d); for (const r of fx.rag) if (seen(r.p.chest)) drawRagdoll(c, r, t); fx.drawBack(c); if (world.flags || me) hud.worldMarks(c, world, cam.z, t);
  for (const f of world.fighters) if (f.alive && f !== me && seen(f, 130)) paint(c, f, t, 1 - f.hidden); if (me && me.alive) paint(c, me, t, 1 - f0(me) * 0.6); fx.drawShots(c, world);
  stage.applyLight(c, v, world, fx, pw, ph, time); fx.drawGlow(c, world); if (me && state !== 'over') { hud.aimMarks(c, world, cam.z, time); fx.drawText(c, cam.z); }
  c.setTransform(zp, 0, 0, zp, 0, 0); stage.drawMotes(c, { x: X, y: Y }, vw, vh, time); c.setTransform(px, 0, 0, px, 0, 0); if (state === 'play') hud.screenMarks(c, world, W, H, cam, input.mouse.seen ? input.mouse : null, fx);
}
const f0 = (f) => f.hidden;
function paint(c, f, t, a) { if (f.safe > 0) a *= 0.55 + Math.sin(t * 18) * 0.25; c.globalAlpha = clamp(a, 0.06, 1); drawFighter(c, f, t, { now: t, paint: paintOf(f, world.teams) }); c.globalAlpha = 1; }

// ---------- boot ----------
audio.vol.sfx = save.set.sfx; audio.vol.music = save.set.music; ui.setup({ shade, start, resume, quit, thumb, applySettings }); applySettings();
input.bind($('game'), () => state === 'play');
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 120));
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play') pauseGame(); else audio.pause(true); } else if (state !== 'pause') { audio.pause(false); last = performance.now(); } });
const wake = () => { audio.unlock(); if (stage && state === 'menu') audio.startMusic(stage.map.theme); removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); }; addEventListener('pointerdown', wake); addEventListener('keydown', wake);
addEventListener('keydown', (e) => { if (e.code === 'Escape' && state !== 'play' && !e.repeat) ui.back(); });
document.addEventListener('click', (e) => { if (e.target.closest('#h-menu')) pauseGame(); }); document.addEventListener('gesturestart', (e) => e.preventDefault());
if (location.hash === '#dev') window.lowFuel = { get world() { return world; }, get fx() { return fx; }, get stage() { return stage; }, cam, save, input, get state() { return state; }, start, run: (sec) => { for (let i = 0; i < sec * 60; i++) tick(last + 1000 / 60); }, info: () => ({ scale, quality, px }) };
requestAnimationFrame(frame);
box.onAccount(() => { if (state === 'menu' || state === 'over') ui.refresh(); });
(async () => { ui.home(); await demo(); })();
