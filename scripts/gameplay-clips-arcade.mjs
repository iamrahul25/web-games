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

export const ARCADE = [potshot];
