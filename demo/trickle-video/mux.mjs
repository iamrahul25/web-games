import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { BUILD, HERE } from "./stage.mjs";
for (const [sound, out] of [["full", "trickle.mp4"], ["voice", "trickle-for-voice.mp4"]]) { const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", join(BUILD, "picture.mp4"), "-i", join(BUILD, sound + ".wav"), "-map", "0:v", "-map", "1:a", "-af", "alimiter=limit=0.66:attack=2:release=60:level=0", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-t", "25", "-movflags", "+faststart", join(HERE, out)], { encoding: "utf8" }); if (r.status) throw new Error(r.stderr); console.log(out); }
