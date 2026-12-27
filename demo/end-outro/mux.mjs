// Joins build/video.mp4 and build/audio.wav into oolo-outro.mp4, at the loudness social apps expect (-14 LUFS).
import { spawnSync } from "node:child_process";
import { join } from "node:path";
const at = (f) => join(import.meta.dirname, f), AIM = "loudnorm=I=-14:TP=-1.5:LRA=7";
const run = (args) => { const r = spawnSync("ffmpeg", ["-hide_banner", "-y", ...args], { encoding: "utf8" }); if (r.status) throw new Error(r.stderr.slice(-1500)); return r.stderr; };
const log = run(["-i", at("build/audio.wav"), "-af", `${AIM}:print_format=json`, "-f", "null", "-"]);
const m = JSON.parse(log.slice(log.lastIndexOf("{"), log.lastIndexOf("}") + 1));
run(["-i", at("build/video.mp4"), "-i", at("build/audio.wav"),
  "-af", `${AIM}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,
  "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", at("oolo-outro.mp4")]);
console.log("oolo-outro.mp4 written");
