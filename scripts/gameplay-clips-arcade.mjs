/** More game moments for gen-gameplay-videos.mjs. The fields are those of record() in game-recorder.mjs. */
import { NO_TEXT, play } from "./clip-kit.mjs";

// Two good shots over the hill, one each way: the game's own trial shots tell which ones hit.
const potshot = {
  slug: "potshot",
  length: 4.8,
  fps: 12,
  url: "/potshot/index.html#dev",
  early: NO_TEXT,
  save: { "potshot-v1": { sfx: 0, music: 0, seen: true, guide: "off" } },
  ready: `window.potshot?.demo`,
  canvas: "#view",
  css: `body > *:not(#view) { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const P = potshot;
    P.newMatch({ mode: "practice", name: "", setup: { land: "allotment", shape: "hills", vols: 10, wind: "off", edges: "open", deal: "same" } });
    const M = P.M, s = M.sim, S = P.scene;
    M.phase = "clip";
    s.tanks.forEach((t, i) => { t.x = i ? 1050 : 550; s.drop(t); });
    const zoom = () => { S.fit(1040, 800, 0); S.s = 1.72; S.ox = 520 - 800 * S.s; S.oy = 600 - Math.max(...s.tanks.map((t) => t.y)) * S.s; S.paintBack(); };
    window.addEventListener("resize", (e) => { e.stopImmediatePropagation(); }, true);
    zoom();
    await run(1.2);
    const best = (id, i) => { s.cur = i; let top = null; for (const a of P.run(P.aims(s, s.me, P.WEAPON[id].tr)).filter((a) => a.aim <= 64).slice(0, 6)) { const r = P.tryShot(s, id, a.aim, a.pow); if (!top || r.gain > top.gain) top = { ...a, gain: r.gain }; } return top; };
    const shoot = (id, i) => { s.tanks.forEach((t) => { t.dir = t.i ? -1 : 1; }); const b = best(id, i); s.cur = i; s.fire(id, b.aim, b.pow); };
    zoom();
    s.tanks[0].aim = s.tanks[1].aim = 60;
    at(0.15, () => shoot("trip", 0));
    at(2.3, () => shoot("bonfire", 1));`),
};

// The courier stands his ground in the middle of Maple Street, and the game's own bot does the shooting.
const deadOnDelivery = {
  slug: "dead-on-delivery",
  length: 4,
  fps: 12,
  url: "/dead-on-delivery/index.html#dev",
  save: { "dead-on-delivery-v1": { cleared: 1, guns: { pocket: {}, knocker: { dmg: 8, rate: 4, mag: 8 } }, slots: ["knocker", null], set: { sfx: 0, music: 0, quality: "high", shake: 0, numbers: false } } },
  ready: `window.__dod?.app?.stage`,
  canvas: "#view",
  css: `body > *:not(#view) { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const D = __dod, a = D.app;
    a.loadStage(0); D.ui.hideMenu();
    const G = window.G = a.game = new D.Game({ save: D.sv, ui: D.ui, stage: a.stage, route: 0, courier: a.courier }), p = G.player;
    D.input.active = true; D.ui.startHud(G); G.god = true; G.updateWaves = G.offerPerks = () => {}; G.S.dmg = 1.3;
    D.camera.setViewOffset(1040, 800, 250, 215, 650, 500);
    p.x = 9; p.z = 0; const Y = p.yaw = p.bodyYaw = -Math.PI / 2;
    const come = (kind, far, side) => G.horde.spawn(kind, p.x + Math.sin(Y) * far + Math.cos(Y) * side, p.z + Math.cos(Y) * far - Math.sin(Y) * side);
    [["walker", 6, -1.2], ["walker", 7.5, 1.2], ["runner", 13, 0.4], ["walker", 9, -0.2], ["walker", 10.5, 1.9], ["runner", 20, -1], ["walker", 11.5, -1], ["runner", 27, 1], ["walker", 12.5, 0.8], ["runner", 33, 0], ["walker", 14, 1.6], ["runner", 38, 1.4]].forEach((e) => come(...e));
    const bot = D.bot.makeBot({ turn: 2.2, react: 0.25, seed: 3 });
    let n = 0; const more = [["walker", 0.6], ["runner", 1.8], ["walker", 2.4], ["walker", -0.6], ["runner", 1.2], ["walker", 1.6]];
    D.live = (dt) => { if (G.horde.list.filter((e) => !e.dead).length < 9) { const [k, side] = more[n++ % 6]; come(k, 11 + (n % 3), side); } bot(dt); D.forced = [0, 0]; p.pitch = Math.max(-0.2, Math.min(0.02, p.pitch)); p.yaw = Math.max(Y - 0.35, Math.min(Y + 0.35, p.yaw)); };
    for (let i = 0; i < 40; i++) D.step(1 / 60, false);
    window.K = G.stat.kills;`),
  good: `G.stat.kills - K >= 4`,
};

// A match in Mosswork seen from close by, with the game's own bot in the player's suit and rivals who keep dropping in.
const lowFuel = {
  slug: "low-fuel",
  length: 4,
  fps: 12,
  url: "/low-fuel/index.html#dev",
  early: NO_TEXT,
  save: { "low-fuel-v1": { taught: true, set: { sfx: 0, music: 0, shake: 0.3 }, last: { map: "mosswork", mode: "ffa", diff: "easy", bots: 7, target: 2, minutes: 5 }, owned: { "trail.stars": 1 }, eq: { weapon: "rattler" } } },
  ready: `window.lowFuel?.state === "menu"`,
  canvas: "#view",
  css: `#ui, #hud, #shade, #load { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const L = lowFuel, { Brain } = await import("/low-fuel/js/bots.js");
    const media = window.matchMedia.bind(window); window.matchMedia = (q) => (q.includes("coarse") ? { matches: true } : media(q)); // the closer view phones get
    await L.start(); L.input.touch.on = false;
    const w = window.w = L.world, me = w.me, near = (lo, hi) => w.terrain.grounds.filter((g) => { const d = Math.hypot(g.x - me.x, g.y - me.y); return d > lo && d < hi && g.y < 960; });
    Object.assign(me, { x: 1700, y: 780, safe: 0 }); me.slots[1] = w.newSlot("kettle"); me.cur = 1;
    me.brain = new Brain(w, me); Object.defineProperty(me.brain, "skill", { get: () => 0.95 });
    const step = w.update.bind(w); let t = 0, k = 0;
    w.update = (dt) => {
      me.hp = me.maxHp; me.fuel = Math.max(me.fuel, 45);
      const foes = w.fighters.filter((f) => f !== me && f.alive);
      if ((t -= dt) < 0) { t = 0.5; const far = foes.filter((f) => Math.hypot(f.x - me.x, f.y - me.y) > 520)[0], s = near(220, 430); if (far && s.length) { const g = s[(k += 7) % s.length]; Object.assign(far, { x: g.x, y: g.y - 60, vx: 0, vy: 0, safe: 0 }); } }
      step(dt);
    };
    await run(1.5); window.K = me.kills;`),
  good: `w.me.kills - K >= 3`,
};

// Yellow, blue and white are in the tin, and the paddle draws them into streaks until one green is left.
const stirred = {
  slug: "stirred",
  length: 4.8,
  fps: 12,
  url: "/stirred/index.html#dev",
  save: { "stirred-v1": { sound: false, seen: true, unlocked: 10 } },
  ready: `window.stirred?.state === "pour"`,
  canvas: "#view",
  css: `#ui { display: block !important; visibility: hidden !important; } #stage { position: fixed !important; inset: 0; }`,
  setup: play(`
    await ready();
    const s = stirred;
    s.load({ ...s.levels[10], name: "Garden hose", memory: 0 }, true);
    await run(0.4);
    const pour = async (slot, t) => { s.press(slot); await run(t); s.release(); await run(0.35); };
    await pour(3, 1.7); await pour(1, 1.9); await pour(2, 1.1); await pour(1, 1.2); await pour(3, 0.9); await pour(2, 0.8);
    await run(0.8);
    s.stir(); await run(0.5);`),
  good: `stirred.state === "stir" || stirred.state === "result"`,
};

// Words typed at an even pace on the first keyboard: every key fires its letter, and the room heats up with the combo.
const clackdown = {
  slug: "clackdown",
  length: 3.6,
  fps: 12,
  url: "/clackdown/index.html#dev",
  save: { "clackdown-v1": { seen: true, settings: { sfx: 0, music: 0, hints: true, calm: true, pace: "normal" } } },
  ready: `window.clackdown?.s.screen === "menu" && clackdown.s.word`,
  canvas: "#stage",
  css: `#ui, #hud, #pops, #boot { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const C = clackdown, words = ["SMASH", "CRUNCH", "KABOOM", "CLACK", "SPLAT"]; let n = 0;
    C.begin({ mode: "zen" }); await run(0.3);
    const r = C.s.run; r.next = () => words[n++ % words.length]; r.dealt = 0; r.queue = []; r.word = r.deal(); r.fill();
    C.begin = null; C.s.word.group.removeFromParent();
    r.combo = 14; Object.assign(C.s.stage, { heat: 0.5, heatGoal: 0.5 });
    C.show(r.word.text);
    await run(1.1);
    setInterval(() => { const w = C.s.word; if (w && !w.hold && !w.dead && r.word) C.letter(r.word.text[r.i]); }, 190);
    await run(0.1);`),
  good: `clackdown.s.run.words >= 2`,
};

// The game's own solution of a level in the hedge garden, filling the floor with lava push by push.
const rollsplash = {
  slug: "rollsplash",
  length: 3.5,
  fps: 12,
  url: "/rollsplash/index.html#dev",
  save: { "rollsplash-v1": { sound: false, buzz: false, best: 65, level: 66, coins: 500 } },
  ready: `window.rollsplash?.S.L`,
  canvas: "#board",
  css: `#hud, #layer, #toast { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const { S, solve } = rollsplash;
    const moves = solve(S.L); let n = 0;
    window.PUSHED = () => n;
    setInterval(() => { if (!S.move && !S.won && n < moves.length) S.push(moves[n++]); }, 40);
    await run(0.2);`),
  good: `PUSHED() >= 11`,
};

// The title screen's autopilot on Brickfall with a long snake. Food comes up in the middle rows, which is what the clip shows.
const loopjaw = {
  slug: "loopjaw",
  length: 5,
  fps: 12,
  url: "/loopjaw/index.html#dev",
  save: { "loopjaw-v1": { board: "bricks", seenHelp: true, opt: { sfx: false, music: false, pad: false, scan: false, buzz: false, calm: false } } },
  ready: `window.loopjaw?.mode === "home"`,
  canvas: "#view",
  css: `#hud, #bar, #fx, #count, #hint, .side, #toast, .screen { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const L = loopjaw; L.start("bricks");
    const G = L.G, cell = G.randomCell;
    G.randomCell = (ok) => cell.call(G, (x, y) => ok(x, y) && y > 5 && y < 14) || cell.call(G, ok);
    G.items = []; G.fillFood(); G.level = 6; G.grow = 14;
    setInterval(() => { if (L.mode === "play") G.autopilot(); }, 10);
    await run(6.5);
    window.ATE = G.stats.food;`),
  good: `!loopjaw.G.dead && loopjaw.G.stats.food >= ATE + 3`,
};

// The enemy sea on Coral Keys, close up: a torpedo finds a ship, two shells finish it, and a cluster shell opens the next one.
const blindSalvo = {
  slug: "blind-salvo",
  length: 4.4,
  fps: 12,
  url: "/blind-salvo/index.html#dev",
  save: { "blind-salvo-v1": { board: "keys", met: true, sound: false } },
  ready: `window.blindSalvo?.screen === "home"`,
  canvas: "#view",
  css: `.screen, #say, #veil { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const B = blindSalvo, S = B.scene, b = B.boardById("keys"), no = Array(100).fill(false), rock = no.slice();
    for (const i of [11, 12, 21, 27, 28, 38, 72, 73, 86, 87]) rock[i] = true;
    const fleet = [{ x: 3, y: 5, rot: 0, flip: false }, { x: 6, y: 7, rot: 0, flip: false }, { x: 4, y: 3, rot: 0, flip: false }, { x: 0, y: 8, rot: 0, flip: false }, { x: 8, y: 0, rot: 0, flip: false }];
    const land = { w: 10, h: 10, void: no, rock, ice: no }, m = new B.Match(b, land, [fleet, fleet], Math.random, 0), sea = m.seas[1];
    const slot = document.createElement("div"); slot.style.cssText = "position:fixed;left:-150px;top:-330px;width:1340px;height:1340px"; document.body.append(slot);
    const web = S.web.bind(S); S.web = (g, w, h) => web(g, w, h, 0); // still water keeps the file small
    S.setBoard(b, land);
    for (const [x, y] of [[2, 4], [6, 2], [8, 6], [4, 4], [5, 5], [6, 5]]) sea.fire("cannon", x, y);
    S.setView(1, { sea }); S.setSlots(null, slot); S.active = 1;
    window.SEA = sea;
    const aim = (s, wid, x, y, dir = 0) => at(s, () => { S.aim = { k: 1, wid, dir, x, y, ok: true }; });
    const shoot = (s, wid, x, y, dir = 0) => at(s, () => { S.aim = null; S.playShot(0, sea.fire(wid, x, y, dir)); });
    await run(1);
    aim(0, "cannon", 7, 5); shoot(0.2, "cannon", 7, 5);
    aim(0.85, "torpedo", 0, 5, 0); shoot(1.15, "torpedo", 0, 5, 0);
    aim(1.95, "cannon", 4, 5); shoot(2.2, "cannon", 4, 5);
    aim(2.95, "cluster", 5, 3); shoot(3.25, "cluster", 5, 3);`),
  good: `SEA.ships[0].sunk && SEA.ships[2].cells.length > SEA.ships[2].left`,
};

// A match from its 25th second, with the game's own brain playing: it eats, grows and finishes off a rival.
const lastBite = {
  slug: "last-bite",
  length: 4.1,
  fps: 12,
  url: "/last-bite/index.html#dev",
  early: NO_TEXT,
  save: { "last-bite-v1": { helped: true, sound: false, music: false, shake: false } },
  ready: `window.lastBite?.mode === "menu"`,
  canvas: "#view",
  css: `#hud, #stick, #veil, #menu { visibility: hidden !important; }`,
  setup: play(`
    await ready();
    const L = lastBite, [{ newMind }, { rng }, { brainFor }] = await Promise.all(["ai", "util", "data"].map((f) => import("/last-bite/js/" + f + ".js")));
    const random = Math.random; Math.random = () => 40 / 2 ** 32; L.start(); Math.random = random;
    const P = L.match.player, S = L.scene; P.brain = brainFor(1); P.ai = newMind(rng(5));
    L.step(23.3); S.wantScale = () => 1.6; S.cam.s = 1.6; S.cam.x = P.x; S.cam.y = P.y;
    await run(1);
    window.KILLS = P.kills;`),
  good: `lastBite.match.player.alive && lastBite.match.player.kills > KILLS`,
};

// Pressed Glass: the hero and her reflection walk the shortest way, and the machines move with them.
const slackwater = {
  slug: "slackwater",
  length: 6,
  fps: 12,
  url: "/slackwater/index.html#dev",
  save: { "slackwater-v1": { set: { sound: 0, music: 0, gfx: 2, fast: true } } },
  ready: `window.game && game.mode === "title"`,
  canvas: "#view",
  css: `#ui { display: none !important; }`,
  setup: play(`
    await ready();
    await run(1.5);
    game.put("6-8");
    game.start();
    await run(1);
    for (let i = 0; i < 60; i++) at(0.1 + i * 0.1, () => { if (game.settled && game.mode === "play") game.act(game.best(game.S)); });`),
  good: `game.hist().length >= 7`,
};

// The ball drops off the bumpers, a flipper sends it up into the mortar, and the packed shell goes off over the harbor.
const standWellBack = {
  slug: "stand-well-back",
  length: 5,
  fps: 12,
  url: "/stand-well-back/index.html#dev",
  save: { "stand-well-back-v1": { shows: 0, opts: { sfx: 0, music: 0, mute: true, gfx: "high", motion: true, fps: false } } },
  ready: `window.dev?.mode === "title"`,
  canvas: "#view",
  css: `#hud, #floats, #call, #sky, #title, #shade, #pick, #fps, #closing { display: none !important; }`,
  setup: play(`
    await ready();
    dev.start(false);
    await run(2);
    dev.show.plunge(0.55);
    await run(1.4);
    const s = dev.show.shell, w = dev.show.world;
    s.stars = ["gold", "gold", "gold", "red", "red"]; s.fx = ["ring", "willow"]; s.powder = 40;
    at(0.02, () => dev.show.flip("L", true)); at(0.4, () => dev.show.flip("L", false));
    at(0.12, () => { const b = w.balls[0]; Object.assign(b, { x: 8.2, y: 7.8, vx: 4.6, vy: 44, rail: null, fly: null, held: null }); });`),
  good: `dev.show.shells.some((q) => q.cal > 8)`,
};

// Three of the ten games in a row: fruit cut by everyone, the toy car rally, and a baguette duel. Each is moved by hand, because the
// countdown before a game would take longer than its part of the clip.
const handset = {
  slug: "handset",
  length: 4.8,
  fps: 12,
  url: "/handset/index.html#test",
  save: { "handset-v1": { sound: false } },
  ready: `window.screenGame?.phase === "hub"`,
  canvas: "#c",
  css: `body > *:not(#view) { display: none !important; }`,
  setup: play(`
    await ready();
    const S = screenGame, me = () => S.people[0];
    const show = (id, opts, bots, skip) => { S.toHub(); S.choose(id); S.opts({ ...opts, bots: new Proxy({}, { get: () => bots }) }); S.begin(); S.game.waiting = () => {}; skip(S.game, (s) => { for (let i = 0; i < s * 60; i++) S.game.update(1 / 60); }); };
    const move = (from, to) => { for (let t = from; t < to - 0.001; t += 1 / 60) at(t, () => S.game.update(1 / 60)); };
    const fruit = () => show("fruit", { mode: "calm", bot: "hard" }, 3, (g, go) => go(9));
    const rally = () => show("race", { track: "garden", help: "full", bot: "medium" }, 5, (g, go) => { g.key(me(), "ArrowUp", true); go(5); });
    const duel = () => show("duel", { mode: "ladder", level: 3 }, 0, (g, go) => { me().raw = { x: 0.3, y: 0.9 }; go(4); });
    fruit();
    move(0, 1.6);
    at(1.6, rally); move(1.62, 3.2);
    at(3.2, duel); move(3.22, 4.8);
    for (const [t, side, lift] of [[3.4, 1, 0], [4, 0, -1], [4.5, 1, 0]]) at(t, () => S.game.event(me(), { k: "swing", power: 1, side, lift }));`),
  good: `screenGame.game?.sim?.men`,
};

export const ARCADE = [handset, standWellBack, slackwater, potshot, deadOnDelivery, lowFuel, stirred, clackdown, rollsplash, loopjaw, blindSalvo, lastBite];
