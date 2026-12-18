// One command to rebuild the whole reel:   node build.mjs
//   --skip-record        reuse the game clips already in clips/ (fast: re-cut, re-caption, re-mix only)
//   --only=carrom,tiltwood   record just these games, reuse the rest
// Needs the site running at http://localhost:3000 (npm run dev in the repo root), or set BASE.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const args = process.argv.slice(2);
const skipRecord = args.includes("--skip-record");
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const BASE = process.env.BASE ?? "http://localhost:3000";

const run = (label, cmd, a) => {
  console.log(`\n▶ ${label}`);
  const t = Date.now();
  const r = spawnSync(cmd, a, { cwd: dir, stdio: "inherit", shell: cmd === "npm" });
  if (r.status !== 0) { console.error(`✖ ${label} failed`); process.exit(1); }
  console.log(`✔ ${label} (${((Date.now() - t) / 1000).toFixed(0)}s)`);
};

if (!existsSync(dir + "node_modules")) run("install playwright-core + ffmpeg-static", "npm", ["install"]);
try { await fetch(BASE, { signal: AbortSignal.timeout(15000) }); }
catch { console.error(`✖ The site isn't reachable at ${BASE}. Start it first: npm run dev (in the repo root).`); process.exit(1); }

const t0 = Date.now();
run("music", "node", ["music.mjs"]);
if (!skipRecord) {
  const drivers = readdirSync(dir + "drivers").filter((f) => f.endsWith(".mjs")).filter((f) => !only || only.includes(f.replace(".mjs", "")));
  for (const d of drivers) run(`record ${d.replace(".mjs", "")}`, "node", [`drivers/${d}`]);
}
run("outro", "node", ["render.mjs", "outro"]);
run("caption config", "node", ["make-overlay-cfg.mjs"]);
run("captions", "node", ["render.mjs", "overlay", "overlay.json"]);
run("compose", "node", ["compose.mjs"]);
console.log(`\nDone in ${((Date.now() - t0) / 60000).toFixed(1)} min → ${process.env.OUT ?? dir + "oolo-reel.mp4"}`);
