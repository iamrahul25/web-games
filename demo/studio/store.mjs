// Where the Studio keeps things: takes/<id>/{video.mp4, poster.jpg, take.json} and videos/<id>.{mp4,jpg,json}. Not in git.
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HERE = import.meta.dirname;
export const TAKES = join(HERE, "takes"), VIDEOS = join(HERE, "videos");
for (const d of [TAKES, VIDEOS]) mkdirSync(d, { recursive: true });
/** A folder of this run's own for frames, gone when it ends. What a stopped run left behind goes an hour later. */
export function workFolder() {
  const all = join(tmpdir(), "oolo-studio"), mine = join(all, `${process.pid}-${Date.now()}`);
  mkdirSync(mine, { recursive: true });
  for (const f of readdirSync(all)) if (Date.now() - statSync(join(all, f)).mtimeMs > 36e5) rmSync(join(all, f), { recursive: true, force: true });
  process.on("exit", () => rmSync(mine, { recursive: true, force: true }));
  return mine;
}

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
export const writeJson = (file, value) => writeFileSync(file, JSON.stringify(value, null, 1));
/** Started by the Studio page: stops when it says so, or when it goes away. tidy() closes what is open first. */
export function stoppable(tidy) {
  if (!process.env.STUDIO) return;
  const stop = async () => { setTimeout(() => process.exit(130), 4000).unref(); await Promise.resolve(tidy()).catch(() => {}); process.exit(130); };
  process.stdin.on("data", (d) => { if (String(d).includes("stop")) stop(); });
  process.stdin.on("end", stop);
  process.stdin.unref();
}
/** 20261228-153012 */
export const stamp = (d = new Date()) => { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`; };
/** Tells whoever started this script how far it is: one line of JSON each time. */
export const say = (o) => console.log(JSON.stringify(o));
