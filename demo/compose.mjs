// Assembles the reel: game segments (hard cuts on the beat) + overlay track + outro, game audio + music → oolo-reel.mp4
import { FFMPEG } from "./rec.mjs";
import { spawnSync } from "node:child_process";
import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const { SEGMENTS, OUTRO_AT, TOTAL } = await import("./timeline.mjs");

const inputs = [], parts = [], aparts = [];
let t = 0;
SEGMENTS.forEach((s, i) => {
  inputs.push("-ss", String(s.ss), "-t", String(s.dur + 0.1), "-i", here(`./clips/${s.clip}.mp4`));
  const crop = s.crop ? `crop=${s.crop},` : "";
  parts.push(`[${i}:v]${crop}scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=30,setsar=1,trim=duration=${s.dur},setpts=PTS-STARTPTS[v${i}]`);
  aparts.push(`[${i}:a]aresample=48000,atrim=duration=${s.dur},asetpts=PTS-STARTPTS,volume=${s.gain ?? 1},afade=t=in:d=0.03,afade=t=out:st=${(s.dur - 0.04).toFixed(3)}:d=0.04[a${i}]`);
  t += s.dur;
});
if (Math.abs(t - OUTRO_AT) > 0.01) throw new Error(`segments sum ${t} != OUTRO_AT ${OUTRO_AT}`);
const n = SEGMENTS.length;
inputs.push("-i", here("./clips/outro.mp4"));
inputs.push("-framerate", "30", "-i", here("./overlay_frames/") + "%05d.png");
inputs.push("-i", here("./music.wav"));
const O = n, OV = n + 1, M = n + 2;
const f = [
  ...parts, ...aparts,
  `${SEGMENTS.map((_, i) => `[v${i}]`).join("")}concat=n=${n}:v=1:a=0[games]`,
  `[${OV}:v]format=rgba,setpts=PTS-STARTPTS[ov]`,
  `[games][ov]overlay=0:0:eof_action=pass:format=auto[gamesov]`,
  `[${O}:v]fps=30,setsar=1,trim=duration=${TOTAL - OUTRO_AT},setpts=PTS-STARTPTS[outro]`,
  `[gamesov][outro]concat=n=2:v=1:a=0,format=yuv420p[vout]`,
  `${SEGMENTS.map((_, i) => `[a${i}]`).join("")}concat=n=${n}:v=0:a=1,loudnorm=I=-17:TP=-2:LRA=11,apad=whole_dur=${TOTAL}[game]`,
  `[${M}:a]atrim=duration=${TOTAL},volume=0.42[mus]`,
  `[game][mus]amix=inputs=2:normalize=0:duration=longest,atrim=duration=${TOTAL},loudnorm=I=-14:TP=-1.2:LRA=11,aresample=48000[aout]`,
];
writeFileSync(here("./filter.txt"), f.join(";\n"));
const out = process.env.OUT ?? here("./oolo-reel.mp4");
const args = ["-y", ...inputs, "-filter_complex_script", here("./filter.txt"), "-map", "[vout]", "-map", "[aout]", "-t", String(TOTAL),
  "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-r", "30", "-movflags", "+faststart",
  "-c:a", "aac", "-b:a", "256k", "-ar", "48000", out];
const r = spawnSync(FFMPEG, args, { encoding: "utf8", maxBuffer: 1 << 28 });
console.log(r.status === 0 ? `wrote ${out}` : r.stderr.slice(-3000));
