// node mux.mjs   the finished files: jelly-stack-35s.mp4 (full sound), jelly-stack-for-voice.mp4 (quieter, for a voice on top), jelly-stack-sound-for-voice.wav (only that sound)
import { copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
const at = (f) => join(import.meta.dirname, f);
for (const [wav, out, lufs] of [["full", "jelly-stack-35s", -14], ["bed", "jelly-stack-for-voice", -22]]) {
  const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-i", at("build/picture.mp4"), "-i", at(`build/${wav}.wav`), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", `loudnorm=I=${lufs}:TP=-1.5:LRA=9`, "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", at(out + ".mp4")], { encoding: "utf8" });
  if (r.status) throw new Error(r.stderr); console.log(out + ".mp4");
}
copyFileSync(at("build/bed.wav"), at("jelly-stack-sound-for-voice.wav"));
