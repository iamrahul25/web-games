// Builds overlay.json (hook captions, a name tag per game, a white flash on each cut) from timeline.mjs.
import { writeFileSync } from "node:fs";
const { SEGMENTS, OUTRO_AT } = await import("./timeline.mjs");
const tags = [], flashes = [];
let t = 0;
for (const [i, s] of SEGMENTS.entries()) {
  if (i > 0) flashes.push(t);
  // the hook's tag waits for the captions to finish
  tags.push({ t0: i === 0 ? 3.1 : t, t1: t + s.dur, name: s.name, sub: s.sub, icon: s.icon, color: s.color, y: s.y });
  t += s.dur;
}
const hooks = [
  { t0: 0.1, t1: 2.95, l1: "This is a FREE", l2: "browser game 🤯", y: 120 },
  { t0: 3.0, t1: 5.95, l1: "…and there are", l2: "100+ more", blue: true, y: 120 },
];
writeFileSync(new URL("./overlay.json", import.meta.url), JSON.stringify({ dur: OUTRO_AT, hooks, tags, flashes }, null, 1));
console.log("overlay.json:", OUTRO_AT, "s,", tags.length, "tags,", flashes.length, "flashes");
