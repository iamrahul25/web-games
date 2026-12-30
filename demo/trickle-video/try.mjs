// node try.mjs [shot] [seeds]: plays the shots with the game's rules only (no pictures) and tells what happens when, in film seconds.
import { DIG_R, DT, Player, SAND_H } from "../../public/trickle/engine.js";
import { LEVELS } from "../../public/trickle/levels.js";
import { frames } from "./hand.mjs";
import { SHOTS } from "./shots.mjs";
const kept = {};
export function start(shot) { const k = shot.level + ":" + shot.moves; const L = LEVELS[shot.level - 1], p = new Player(L); if (kept[k]) p.sim.restore(kept[k]); else { for (const m of L.moves.slice(0, shot.moves)) p.do(m); kept[k] = p.sim.snapshot(); } p.sim.events.length = 0; return p.sim; }
export function run(shot, tail = 0) {
  const s = start(shot), log = []; let last = null, was = -1, acc = 0, i = 0;
  const step = (dt, f, k, i) => {
    if (f && k !== was) { if (was >= 0) s.crumble(); s.dig(...f, ...f); last = f; } else if (f) { if (!(f[1] > SAND_H + 14 && last[1] > SAND_H + 14)) s.dig(...last, ...f); last = f; } else if (was >= 0) s.crumble(); was = k;
    acc += dt; while (acc >= DT) { s.step(); acc -= DT; } for (const e of s.events.splice(0)) if (!["click", "knock", "home", "dye"].includes(e.t)) log.push(`${(i / 60).toFixed(2)} ${e.t}${e.why ? "(" + e.why + ")" : ""}`); else if (e.t === "home") log.push(`${(i / 60).toFixed(2)} h${e.c}`);
  };
  for (const f of frames(shot)) { i = f.i; step(f.dt, f.finger, f.stroke, i); } const end = `${s.status} ${s.home}/${s.total} stars ${s.stars()}`; for (let k = 0; k < tail * 60; k++) step(1 / 60, null, -1, ++i);
  return { s, log, end };
}
if (process.argv[1].endsWith("try.mjs")) for (const [name, shot] of Object.entries(SHOTS)) { if (process.argv[2] && process.argv[2] !== "all" && process.argv[2] !== name) continue;
  const n = +process.argv[3] || 1; for (let q = 0; q < n; q++) { const sh = q ? { ...shot, strokes: shot.strokes.map((s) => ({ ...s, seed: s.seed + q * 31 })) } : shot, { s, log, end } = run(sh, 4); console.log(name, "+" + q * 31, "| at the cut:", end, "| later:", s.status, s.reason, `${s.home}/${s.total} ★${s.stars()}`, "|", log.filter((l, i) => !log[i - 1] || l.split(" ")[1] !== log[i - 1].split(" ")[1]).join("  ")); } }
