# oolo.live demo reel

`oolo-reel.mp4` is a 45 s, 1080×1920 (9:16), 30 fps promo reel for mobile (Reels / Shorts), with the games' own sound mixed over an original music track.

| Time | What |
|---|---|
| 0–6 s | Hook: Hill Hopper backflips with "This is a FREE browser game" → "…and there are 100+ more" |
| 6–36 s | 3 s cuts on the beat: Rink Rush, Business Tycoon, Carrom, Veggie Drop, Corner Pocket, Coil Clash, Pipe Bloom, Last Card, Tiltwood, Hedgerow Run |
| 36–45 s | Outro: wall of game cards, "100+ FREE GAMES", oolo.live end card |

Everything in the video is recorded from the real games: each game is played automatically in headless Chrome and recorded with its own sound.

## Watch it

Open `oolo-reel.mp4` in Chrome (drag the file into a tab) or any video player.

To preview just the animated ending, open `outro.html` in Chrome while the site is running (`npm run dev` in the repo root); it plays by itself, and a click replays it.

## Rebuild it (one command)

Needs Node 20+, Google Chrome, and the site running locally (`npm run dev` in the repo root, http://localhost:3000). In a second terminal:

```sh
cd demo
node build.mjs                 # everything: music, record all games, captions, outro, final mix (~15 min)
node build.mjs --skip-record   # reuse recorded clips; re-cut, re-caption and re-mix only (~5 min)
node build.mjs --only=carrom,tiltwood   # re-record just these games
```

The first run installs its two packages (playwright-core, ffmpeg-static) automatically. The result is written to `oolo-reel.mp4` (set `OUT=path.mp4` to write elsewhere). If Chrome is installed somewhere else, set `CHROME=/path/to/chrome`; set `BASE` to record from another URL.

Bots play differently every time, so each full rebuild gives slightly different moments. To change the order, which part of each clip is used, or the name tags, edit `timeline.mjs` and run `node build.mjs --skip-record`.

<details><summary>Individual steps (what build.mjs runs)</summary>

```sh
node music.mjs                         # → music.wav
node drivers/<game>.mjs                # → clips/<game>.mp4, one per game
node render.mjs outro                  # → clips/outro.mp4
node make-overlay-cfg.mjs              # → overlay.json
node render.mjs overlay overlay.json   # → overlay_frames/
node compose.mjs                       # → oolo-reel.mp4
```
</details>

## Files

| File | Role |
|---|---|
| `build.mjs` | **Start here.** Runs every step below in order |
| `rec.mjs` | Recorder: runs a game at 360×640 ×3 in headless Chrome, captures frames and taps the game's Web Audio |
| `drivers/<game>.mjs` | One autopilot per game: sets up a good moment through the game's saves or debug hooks, then plays it while recording |
| `timeline.mjs` | The cut: clip, entry point, duration, optional crop, name tag |
| `make-overlay-cfg.mjs`, `overlay.html` | Hook captions, game name tags and white flashes on each cut |
| `outro.html` | The ending animation |
| `render.mjs` | Renders `overlay.html` / `outro.html` frame by frame at a locked 30 fps |
| `music.mjs` | Generates the backing track with OfflineAudioContext |
| `compose.mjs` | Joins the clips, overlays the captions, adds the outro, mixes game sound with the music, encodes H.264/AAC |

The Coil Clash and Veggie Drop drivers patch or read game state only inside the recording browser; no game files are changed.

## The Studio: one short video at a time

`/developer#studio` makes 9:16 clips (1080×1920, 60 fps) without the command line. It only records on a computer that runs the site with `npm run dev`; the live site shows a note instead.

1. Pick a game and a moment ("Next goal wins", "Saved by the last drop").
2. **Record 3 takes.** An autopilot plays the moment three times, straight into the action. A run that goes wrong is dropped and tried again. The autopilot marks what happens (goals, flips, close calls), and the take and the part with the most going on are chosen for you.
3. Drag the clip on the timeline if you want another part.
4. Extras, each with its own switch: hook, game name, "Play free at oolo.live", outro (short, full, none). Drag a text on the video to move it, and set its size with the slider under its switch; both are remembered for each game. They are put on when exporting, so changing them needs no new recording. The finger dot is the exception: it is part of the recording.
5. **Export**, download, and copy the suggested caption if you want it.

| File | Role |
|---|---|
| `studio/record.mjs`, `studio/export.mjs` | The two jobs the page starts. By hand: `node studio/record.mjs '{"game":"carrom","moment":"decider","takes":1}'` |
| `studio/games/<slug>.mjs` | The autopilot of each game: `setup` gets to the first second worth filming, `play` plays, `run.bad(why)` throws the take away |
| `studio/kit.mjs` | What they share: the finger, saves, and access to a game's own variables (`inside`) |
| `studio/takes/`, `studio/videos/` | Recordings and finished videos (not in git; delete them on the page) |
| `../src/app/developer/dashboard/views/studio/` | `games.ts` (games, moments, hooks, captions), `captions.ts` (how the texts look and when they show), `highlight.ts` (choosing the best part) |
| `../src/app/developer/studio/[...path]/route.ts` | The server part, only for this computer |

To add a game: write `studio/games/<slug>.mjs`, add its moments to `games.ts`, and it shows as Ready. Next in line: Still Bug, Double Take, Picto Sums, Sizzle Sort, Fair Slice.
