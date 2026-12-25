// Plays the game through window.__dod (only there with #dev) with roughly human aim: for the clip, balance and screenshots.
import { Vector3 } from 'three';
const D = () => window.__dod, V = new Vector3(), O = new Vector3();
export function makeBot({ turn = 7, err = 0.022, react = 0.2, seed = 1 } = {}) {
  let tgt = null, tr = 0, ex = 0, ey = 0, et = 0, strafe = 1, st = 0, r = seed * 7919; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  return (dt) => {
    const { app, input, camera, press, ui } = D(), G = app.game; if (!G) return;
    if (G.state === 'perk') { const o = ui.cards || []; const p = o[Math.floor(rnd() * o.length)]; ui.cards = null; document.getElementById('over').innerHTML = ''; if (p) G.takePerk(p); return; }
    input.dx = input.dy = 0; if (G.state !== 'run') { input.fire = false; input.mx = input.mz = 0; return; }
    const p = G.player; let seen = 0, best = null, bd = 1e9, near = 0, ax = 0, az = 0;
    for (const e of G.horde.list) { if (e.dead || e.hp <= 0) continue; const d = Math.hypot(e.x - p.x, e.z - p.z); if (d < 7) { ax += (p.x - e.x) / (d * d + 0.3); az += (p.z - e.z) / (d * d + 0.3); } if (d < 2.6) near++; V.set(e.x - camera.position.x, e.y + (e.h || 1.7) * 0.6 - camera.position.y, e.z - camera.position.z); const L = V.length(); V.divideScalar(L); const los = G.world.ray(camera.position, V, L) < L - 0.6 ? 0 : 1; const s = d + (los ? 0 : 40) + (e === tgt ? -2 : 0); if (s < bd) { bd = s; best = e; seen = los; } }
    if (best !== tgt) { tgt = best; tr = react; } tr -= dt; et -= dt; if (et < 0) { et = 0.25; ex = (rnd() + rnd() - 1) * err * 2; ey = (rnd() + rnd() - 1) * err * 2; }
    let on = false; if (tgt) { O.copy(camera.position); V.set(tgt.x, tgt.y + (tgt.h || 1.7) * (tgt.h > 1.2 ? 0.74 : 0.5), tgt.z).sub(O).normalize(); const wy = Math.atan2(V.x, V.z) + ex, wp = Math.asin(V.y) + ey; let dy = wy - p.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const m = turn * dt; if (tr < 0.1) { p.yaw += Math.max(-m, Math.min(m, dy * Math.min(1, dt * 14))); p.pitch += Math.max(-m, Math.min(m, (wp - p.pitch) * Math.min(1, dt * 14))); } on = Math.abs(dy) < 0.06 && Math.abs(wp - p.pitch) < 0.07 && tr < 0; }
    const w = G.gun.w; input.fire = on && seen && bd < (w.range || 60) + 2 && !(w.auto === false && Math.floor(G.t * 9) % 2); if (w.auto === false && !input.fire) input.fire = false;
    st -= dt; if (st < 0) { st = 1 + rnd() * 2; strafe = rnd() < 0.5 ? -1 : 1; }
    let mx = ax * 3, mz = az * 3; const c = Math.hypot(p.x, p.z); if (c > 9) { mx -= p.x / c * (c - 9) * 0.4; mz -= p.z / c * (c - 9) * 0.4; } const o = G.order; if (o && near < 2) { const x = (o.s === 'carry' ? o.tx : o.x) - p.x, z = (o.s === 'carry' ? o.tz : o.z) - p.z, l = Math.hypot(x, z) || 1; mx += x / l * 1.2; mz += z / l * 1.2; }
    if (!seen && tgt) { const g = G.world; const x = tgt.x - p.x, z = tgt.z - p.z, l = Math.hypot(x, z) || 1; mx += x / l; mz += z / l; } mx += -Math.cos(p.yaw) * strafe * 0.5; mz += Math.sin(p.yaw) * strafe * 0.5; const l = Math.max(1, Math.hypot(mx, mz)); mx /= l; mz /= l; const f = mx * Math.sin(p.yaw) + mz * Math.cos(p.yaw), rr = -mx * Math.cos(p.yaw) + mz * Math.sin(p.yaw); G.botMove = [rr, f];
    if (near >= 2 && p.bootCd <= 0) press('boot'); if (near >= 3 && p.dashN > 0) press('dash'); if (G.rush >= 1 && G.horde.list.length > 5) press('rush'); if (G.gun.ammo <= G.gun.mag * 0.3 && bd > 8) press('reload'); if (G.gun.rl > 0.45 && G.gun.rl < 0.58 && !G.gun.tried) press('reload');
  };
}
// Run as fast as possible without drawing. Resolves with a summary when the run ends or maxT passes.
export async function sim({ route = 0, save = {}, maxT = 1200, god = false, bot = {}, until } = {}) {
  const { app, sv, step, ui, Game } = D(); Object.assign(sv, { route, ...save }); app.game?.dispose(); app.game = null; app.loadStage(route); app.courier.setOutfit(sv.outfit); ui.hideMenu(); app.game = new Game({ save: sv, ui, stage: app.stage, route, courier: app.courier }); D().input.active = true; ui.startHud(app.game); const G = app.game; G.god = god; const b = makeBot(bot), log = []; let t = 0, w = 0, t0 = 0, n = 0, slow = 0, hpMin = 1; const real = performance.now(); D().botOn = true;
  while (t < maxT && !G.done && performance.now() - real < 25000) { b(1 / 60); D().input.mx = G.botMove?.[0] || 0; D().input.mz = G.botMove?.[1] || 0; D().forced = G.botMove; const a = performance.now(); step(1 / 60, false); const c = performance.now() - a; if (c > slow) slow = c; t += 1 / 60; hpMin = Math.min(hpMin, G.player.hp / G.S.hp); if (G.wave !== w) { log.push([w, Math.round(t - t0), +(hpMin).toFixed(2)]); t0 = t; w = G.wave; hpMin = 1; } if (until?.(G)) break; if (++n % 600 === 0) await new Promise((r) => setTimeout(r)); }
  D().forced = null; return { route, won: G.state === 'clear', state: G.state, wave: G.wave, of: G.finalWave, t: Math.round(t), kills: G.stat.kills, heads: G.stat.heads, combo: G.bestCombo, cash: Math.round(G.cash), earned: G.earned, level: G.level, orders: G.stat.orders, strikes: G.stat.strikes, hp: Math.round(G.player.hp), slowest: +slow.toFixed(1), ms: Math.round(performance.now() - real), waves: log.map((x) => x.join('/')).join(' ') };
}
// Drive in real time (for watching / screenshots).
export function live(o) { const b = makeBot(o); D().live = (dt) => { b(dt); const g = D().app.game; D().forced = g?.botMove; }; }
export function stopLive() { D().live = null; D().forced = null; D().input.fire = false; }

// Plays run after run, spending like a sensible player. Call again to carry on.
export async function career({ secs = 22, bot = {} } = {}) {
  const { sv, data: { WEAPONS, WMAP, TRACKS, trackCost, UPGRADES, upgradeCost } } = D(), t0 = performance.now(), C = (window.__career ||= { runs: 0, log: [], min: 0 });
  while (performance.now() - t0 < secs * 1000 && sv.cleared < 10) {
    for (let guard = 0; guard < 200; guard++) {
      const own = WEAPONS.filter((w) => sv.guns[w.id]), top = Math.max(...own.map((w) => w.tier)), want = WEAPONS.filter((w) => !sv.guns[w.id] && w.tier <= sv.cleared && w.tier >= top).sort((a, b) => b.tier - a.tier || a.price - b.price)[0];
      if (want && want.price <= sv.cash) { sv.cash -= want.price; sv.guns[want.id] = {}; const b = Object.keys(sv.guns).sort((x, y) => WMAP[y].tier - WMAP[x].tier || WMAP[y].price - WMAP[x].price); sv.slots = [b[0], b[1] || null]; continue; }
      const save = want && want.tier > top && want.price < sv.cash * 3; const opt = []; const g = sv.slots[0]; for (const T of TRACKS) { const l = sv.guns[g][T.id] || 0; if (l < T.max) opt.push([trackCost(WMAP[g], T, l) * (T.id === 'dmg' ? 0.6 : T.id === 'mag' ? 1.4 : 1), trackCost(WMAP[g], T, l), () => { sv.guns[g][T.id] = l + 1; }]); } for (const u of UPGRADES) { const l = sv.upgrades[u.id] || 0; if (l < u.max) opt.push([upgradeCost(u, l) * (u.icon === 'heart' || u.icon === 'fist' ? 0.7 : 1.5), upgradeCost(u, l), () => { sv.upgrades[u.id] = l + 1; }]); }
      opt.sort((a, b) => a[0] - b[0]); const o = opt[0]; if (!o || o[1] > sv.cash || save) break; sv.cash -= o[1]; o[2]();
    }
    const route = Math.min(9, sv.cleared), slots = [...sv.slots], r = await sim({ route, bot: { seed: ++C.runs, ...bot } }); C.min += r.t / 60; if (r.won) sv.cleared = Math.max(sv.cleared, route + 1);
    C.log.push(`#${C.runs} R${route + 1} ${r.won ? 'WON' : r.state} w${r.wave}/${r.of} ${Math.round(r.t / 6) / 10}m k${r.kills} L${r.level} $${r.earned} ${slots[0]} dmg${sv.guns[slots[0]].dmg || 0} slow${r.slowest}`);
  }
  return { min: Math.round(C.min), cleared: sv.cleared, cash: sv.cash, up: sv.upgrades, log: C.log.splice(0) };
}
// True cost of a frame: simulate, draw, then wait for the GPU to finish.
export async function perf(frames = 90) {
  const gl = document.getElementById('view').getContext('webgl2'), px = new Uint8Array(4), a = [], cpu = [], b = makeBot(); const G = D().app.game;
  for (let i = 0; i < frames; i++) { b(1 / 60); const t = performance.now(); D().step(1 / 60, true); cpu.push(performance.now() - t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); a.push(performance.now() - t); }
  a.sort((x, y) => x - y); cpu.sort((x, y) => x - y); const q = (v, k) => +v[Math.floor(v.length * k)].toFixed(1); return { route: D().app.route, alive: G.horde.list.length, wave: G.wave, median: q(a, 0.5), p95: q(a, 0.95), max: q(a, 0.999), cpu: q(cpu, 0.5), w: gl.drawingBufferWidth, h: gl.drawingBufferHeight };
}
