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
