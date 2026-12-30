# Trickle video

`trickle.mp4` is a 25 s, 1080×1920, 60 fps promo for Trickle; `trickle-for-voice.mp4` is the same with quieter music, for a voice on top. The script is in [SCRIPT.md](SCRIPT.md).

Everything is played in the real game. The game runs on a clock turned by hand, so slow motion is real and no picture is dropped.

```powershell
node try.mjs          # plays the shots with the rules only and tells what happens when (1 s)
node capture.mjs      # records the shots (1 min); "node capture.mjs hook,final" does only those
node sfx.mjs          # the game's own sounds for them
python sound.py       # music and mix (NumPy, SciPy)
node render.mjs       # the film; "node render.mjs look 0,2.3" shows single moments in build/sheet.jpg
node mux.mjs          # the two finished files
```

| File | What to change there |
|---|---|
| `text.mjs` | The words on screen (then `render.mjs` and `mux.mjs`) |
| `shots.mjs` | Levels, digs, speed and the cut |
| `hand.mjs` | How the finger moves: pushes, wander, tremble |
| `film.html` | Camera, captions, the wall of levels, the ending |

Needs Google Chrome, ffmpeg, Python and the packages in `demo/node_modules`.

## 30-second version

`trickle-30s.mp4` and `trickle-30s-for-voice.mp4` are the 25 s picture stretched 1.2x without re-encoding (50 fps); use `build/voice.wav` for the second:

```powershell
ffmpeg -itsscale 1.2 -i build/picture.mp4 -i build/full.wav -map 0:v -map 1:a -c:v copy -af "rubberband=tempo=0.8333333:transients=crisp,alimiter=limit=0.66:attack=2:release=60:level=0" -c:a aac -b:a 320k -ar 48000 -t 30 -movflags +faststart trickle-30s.mp4
```

`trickle-30s-hindi.mp4` adds the Hindi voice: `python voice.py` cuts the ElevenLabs takes in `build/voice/v1..v4.mp3` into lines, puts each at its time and dips the music under it. To replace a line, change its row in `LINES`.

## 42-second version (the current one)

`trickle-42s-hinglish.mp4`, script in `SCRIPT-42s.md`, text for the posts in `POST.md`. The scripts in this folder are now set to this version; the settings of the 25 s film are kept in `cut-25s/` (copy them back over to rebuild it). The shots were recorded again for it, longer and close to the game's real speed.

```powershell
node capture.mjs      # the shots, from the real game
node render.mjs       # the picture -> build/picture-42s.mp4
node sfx.mjs          # the game's sounds
python sound.py       # music and effects -> build/bed-42s.wav
python voice2.py      # voice lines at their times (AT), mixed -> trickle-42s-hinglish.mp4
```

It needs the ElevenLabs take in `build/voice2/a1.mp3`. `voice-42s-take.mp3` is a copy of it, kept in git: put it there if `build/` is gone.
