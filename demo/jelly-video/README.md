# Jelly Stack video

`jelly-stack-35s.mp4` is the finished picture with full music; `jelly-stack-for-voice.mp4` is the same with the sound turned down for a voice. The script is in [SCRIPT.md](SCRIPT.md).

Everything is the real game, played by a small autoplayer with the game's own moves. A run is a seed: the same seed plays the same in Chrome every time. Another Chrome version may play it differently; then look for new runs with `find.mjs`.

```powershell
node find.mjs 500 0          # plays runs and lists their bursts (1 min); add "shake" to look for shakes that burst something
node look.mjs hook "@.2"     # a scene, one small picture every 0.2 s: build/look-hook.jpg
node render.mjs hook,wall    # renders these scenes and joins the film; without names: all, about 2 minutes
node sfx.mjs                 # the game's own sounds for the scenes
python sound.py              # music and mix (NumPy, SciPy)
node mux.mjs                 # the finished files
```

| File | What to change there |
|---|---|
| `cut.mjs` | The cut: runs, times, speed, camera and the words on screen |
| `film.js` | How words, the arrow and the name look |
| `outro.html` | The oolo.live card, a copy of `../end-outro/scene.html` with the game's name (uses the cards in `../end-outro/build`) |

If a scene's length changes, change its start in `sound.py` too.

## English voice (the current version)

`jelly-stack-hope.mp4` (37.1 s): the user's English script, ElevenLabs voice "Hope - upbeat and clear" (chosen by the user), Eleven v4. `jelly-stack-english.mp4` is the earlier version with "Devi - Energetic Brand Commercial".

`cut.mjs` and `sound.py` are set to the voice: the hook is 0.53 s longer (`LEAD`) so "BOOM" lands on the burst, and the end card is 1.1 s longer so the last line fits. The two 35.5 s files were made before that; `mux.mjs` would make them again at the new length.

`python voice.py hope` (or `devi`) puts the phrases of the take in `build/voice/` at their times and mixes the film; the background drops under the web address (`DIP`) so "oolo" stays clear. `python cutvoice.py 3` lists the phrases of a take. The takes are also kept as `voice-hope-take.mp3` and `voice-english-take.mp3`. After changing the picture: `node render.mjs <scene>`, `node sfx.mjs`, `python sound.py`, then `python voice.py hope`.
