import './style.css';
import * as THREE from 'three';
import { renderer, initRender, render, scene, camera, setMood, setQuality, adapt, snapshot, followSun, timeU, toon, pushU, postU } from './render.js';
import * as fx from './fx.js';
import { buildScene } from './scenes.js';
import { Courier, OUTFITS, outfitGeo } from './courier.js';
import { gunModel, GUN_IDS } from './guns.js';
import * as data from './data.js';
import * as bot from './bot.js';
import { box, catchUp, save } from './save.js';
import { UI } from './ui.js';
import { Game } from './game.js';
import { initInput, input, pollInput, lock, isTouch, debugPress } from './input.js';
import { initAudio, setVolumes, music, muffle, mute } from './audio.js';
import { damp, clamp } from './util.js';

const { ROUTES } = data;

const { initFx, updateFx, setAir, clearFx } = fx;
function warmFx(x, z, p) { const a = new THREE.Vector3(p.x, 1.4, p.z), b = new THREE.Vector3(x, 1.4, z); fx.explosion(x, 1, z, 2); fx.burst(x, 1, z, [0x8fe03a], 6, 3, 0.1); fx.tracer(a, b, 0xffffff, 0.04); fx.lightning(a, b); fx.muzzle(b, new THREE.Vector3(0, 0, 1), 1); fx.warnCircle(x, z, 2, 1); fx.ringWave(x, z, 2, 0.4, 0xffffff); fx.number(x, 2, z, '1', 0xffffff); updateFx(0.016); }
const canvas = document.getElementById('view'), wipe = document.getElementById('wipe'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const sv = box.save, dev = location.hash === '#dev' && (window.__dod = {}); // #dev: the console, the check and the clip can drive the game
const app = {
  game: null, stage: null, route: -1, courier: null, tab: 'route', cam: { x: 0, y: 1.5, z: 5, tx: 0, ty: 1, tz: 0 }, busy: false,
  loadStage(i) { if (this.route === i) return; if (this.stage) { scene.remove(this.stage.group); this.stage.dispose(); } clearFx(); this.stage = buildScene(ROUTES[i].id); this.route = i; scene.add(this.stage.group); setMood(this.stage.mood); setAir(this.stage.mood.air || null); this.snap = true; if (this.stage.train) this.stage.train.mesh.position.x = -200; },
  async cover(fn) { if (this.busy) { this.again = fn; return; } this.busy = true; wipe.className = 'in'; await wait(300); try { await fn(); } finally { render(); await wait(60); wipe.className = 'out'; await wait(320); wipe.className = ''; this.busy = false; if (this.again) { const f = this.again; this.again = null; this.cover(f); } } },
  showRoute(i) { this.cover(() => { this.loadStage(sv.route); music(sv.route, 0); void i; }); },
  view(t) { this.tab = t; if (t !== 'courier' && this.courier.outfit !== sv.outfit) this.courier.setOutfit(sv.outfit); },
  dress(id) { this.courier.setOutfit(id); this.spinT = 1; }, equipShow(id) { this.courier.setGun(gunModel(id)); this.spinT = 0.6; }, quality(q) { setQuality(q); },
  play() { globalThis.GS?.level(sv.route + 1); initAudio(); if (!isTouch()) lock(); this.cover(async () => { this.game?.dispose(); this.game = null; this.loadStage(sv.route); this.courier.setOutfit(sv.outfit); this.courier.flip = 0; ui.hideMenu(); this.game = new Game({ save: sv, ui, stage: this.stage, route: sv.route, courier: this.courier }); input.active = true; input.fire = false; ui.startHud(this.game); muffle(false); music(sv.route, 1); this.game.aim(0.016); this.warm(); save(); }); },
  /** Draw one of everything behind the wipe so nothing stutters the first time it appears. */
  warm() { const g = this.game, p = g.player, x = p.x + Math.sin(p.yaw) * 6, z = p.z + Math.cos(p.yaw) * 6; renderer.compile(scene, camera); warmFx(x, z, p); g.beacon.position.set(x, 0, z); g.beacon.visible = g.parcel.visible = true; render(); g.beacon.visible = g.parcel.visible = false; clearFx(); },
  home() { this.cover(() => { const g = this.game; if (g && !g.done && (g.cash > 0 || g.stat.kills > 0)) g.bank(false); if (g?.overtime && !g.done) g.report(false); g?.dispose(); this.game = null; input.active = false; document.exitPointerLock?.(); this.snap = true; ui.tab = 'route'; this.tab = 'route'; this.courier.setGun(gunModel(sv.slots[0])); this.courier.reloadT = -1; muffle(false); music(sv.route, 0); ui.showMenu(); }); },
};
let ui, last = 0, fpsN = 0;

function menuFrame(dt, t) {
  const [x, z, ry] = app.stage.cam, c = app.courier, port = innerWidth / innerHeight < 0.9, tab = app.tab; app.spinT = Math.max(0, (app.spinT || 0) - dt); const yaw = ry + 0.35 + Math.sin(t * 0.4) * 0.05 + app.spinT * app.spinT * 5; c.root.position.set(x, 0, z); c.spinV = 0;
  c.update(dt, { yaw, pitch: Math.sin(t * 0.7) * 0.05 + 0.03, vx: 0, vz: 0, grounded: true }); pushU.value.set(x, z, 0, 0.7);
  // the camera looks at the courier's front, who stands on the free side of the screen
  const a = ry + 0.62, fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a), wide = clamp(innerWidth / innerHeight, 0.5, 2.4), dist = port ? (tab === 'route' ? 6.2 : 5.4) : 4.1, off = port ? 0 : 0.36 * wide * 0.92 + (tab === 'route' ? 0 : 0.35), ty = port ? (tab === 'route' ? -0.45 : 0.1) : 1.02;
  const T = { x: x + fx * dist + rx * off, y: port ? 1.7 : 1.35, z: z + fz * dist + rz * off, tx: x + rx * off, ty, tz: z + rz * off }, k = app.cam; for (const q in T) k[q] = app.snap ? T[q] : damp(k[q], T[q], 5, dt); app.snap = false; camera.position.set(k.x, k.y + Math.sin(t * 0.5) * 0.03, k.z); camera.lookAt(k.tx, k.ty, k.tz); if (camera.fov !== 46) { camera.fov = 46; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); followSun(x, z);
}
function frame(now) {
  requestAnimationFrame(frame); if (dev?.hold) return; const raw = Math.min(0.05, (now - last) / 1000 || 0.016); if (now - last < 250) adapt(now - last); last = now; step(raw);
}
function step(raw, draw = true) {
  timeU.value += raw; if (dev?.live) dev.live(raw); pollInput(); if (dev?.forced) { input.mx = dev.forced[0]; input.mz = dev.forced[1]; } const t = timeU.value; for (const f of app.stage.anim) f(t, raw);
  if (app.game) { app.game.update(raw); const s = app.game.state; if (s !== 'pause' && s !== 'perk') updateFx(raw * (app.game.stopT > 0 ? 0.25 : app.game.slowT > 0 ? 0.5 : 1)); } else { menuFrame(raw, t); updateFx(raw); }
  if (draw) render(); fpsN++;
}

async function boot() {
  await Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('600 16px "Rubik Variable"')]).catch(() => {});
  initRender(canvas); initFx(); setQuality(sv.set.quality); setVolumes(sv.set.sfx, sv.set.music); initInput(canvas);
  ui = app.ui = new UI(sv, app); app.courier = new Courier(sv.outfit); app.courier.setGun(gunModel(sv.slots[0])); scene.add(app.courier.root); app.loadStage(sv.route); music(sv.route, 0);
  const mat = toon({ rim: 0.3 }); const shoot = (id) => { const m = gunModel(id), g = new THREE.Group(); g.add(new THREE.Mesh(m.geo, mat)); if (m.spin) { const s = new THREE.Mesh(m.spin, mat); s.position.set(...m.spinAt); g.add(s); } ui.thumb('gun', id, snapshot(g, 150, 84, { dir: [-1, 0.22, 0.35] })); };
  for (const id of sv.slots) if (id) shoot(id); ui.showMenu(); requestAnimationFrame(frame); document.getElementById('boot').classList.add('gone'); setTimeout(() => document.getElementById('boot').remove(), 500);
  const jobs = [...GUN_IDS.filter((i) => !sv.slots.includes(i)).map((i) => () => shoot(i)), ...OUTFITS.map((o) => () => { const c = new Courier(o.id); c.setGun(null); c.update(0.016, { yaw: 0.35, pitch: 0, vx: 0, vz: 0, grounded: true }); c.upL.rotation.set(0, 0, 0.12); c.upR.rotation.set(0, 0, -0.12); for (const [u, f, s] of [[c.upL, c.foL, -1], [c.upR, c.foR, 1]]) { u.position.set(s * 0.2, 0.45, 0); u.rotation.set(0.1, 0, s * 0.28); f.position.set(s * 0.275, 0.18, -0.03); f.rotation.set(-0.35, 0, s * 0.12); } c.root.updateMatrixWorld(true); ui.thumb('fit', o.id, snapshot(c.root, 120, 150, { dir: [0.1, 0.12, 1] })); })];
  const run = () => { if (!jobs.length) return; if (!app.busy && (!app.game || app.game.state === 'pause')) jobs.shift()(); setTimeout(run, 45); }; setTimeout(run, 500);
  addEventListener('pointerdown', initAudio); document.addEventListener('visibilitychange', () => { mute(document.hidden); if (document.hidden && app.game?.state === 'run') app.game.pause(); });
  box.onAccount(() => { catchUp(); if (!app.game && !ui.over.innerHTML) { app.view(app.tab); ui.keepScroll(() => ui.render()); } });
  if (dev) Object.assign(dev, { renderer, bot, Game, data, app, sv, input, ui, step, press: debugPress, camera, scene, THREE, fps: () => { const n = fpsN; fpsN = 0; return n; }, postU, outfitGeo });
}
boot();
