# oolo.live end outro

`oolo-outro.mp4` is a 6 s, 1080×1920 (9:16), 60 fps ending with voice, music and effects. Add it after any gameplay clip.

| Time | Picture | Voice |
|---|---|---|
| 0–2.0 s | One gameplay card pulls back to a wall of every live game, all playing; "100+ free games" | "Play over a hundred free games, |
| 2.0–2.5 s | The games fly into one point | all in one place!" |
| 2.5–4.3 s | The `/video-ad` card: logo builds, "oolo.live" is typed | "oolo dot live!" |
| 4.3–6 s | Enter is pressed and games slide in above and below; final card holds | |

## Rebuild

Needs Python (Pillow, NumPy, SciPy), Node 22+, Google Chrome and ffmpeg. Run in this folder:

```powershell
python extract-cards.py   # animated cards -> frames (again after adding games)
python voice.py           # voice, only if the words change; see below
python sound.py           # music + effects + voice
node render.mjs           # the picture, frame by frame
node mux.mjs              # -> oolo-outro.mp4
```

- `node render.mjs serve` shows the picture live at http://localhost:4178/ (click to replay).
- `node render.mjs stills 1.5,5.9` then `python sheet.py` gives a quick look at single moments.
- `timeline.json` holds the timings; the picture and the sound both read it.
- `voice.py` uses the Kokoro voice "Alloy" through the Voicebox app's own server, offline. Start it first:
  `& "C:\Program Files\Voicebox\voicebox-server.exe" --data-dir "$env:TEMP\outro-voice" --host 127.0.0.1 --port 17599`
