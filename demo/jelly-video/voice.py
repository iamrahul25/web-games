"""The English voice (ElevenLabs, Eleven v4) on the film: each phrase starts at its moment, the music dips under it.
`python voice.py hope` -> jelly-stack-hope.mp4 ("Hope - upbeat and clear", take v3), `python voice.py devi` -> jelly-stack-english.mp4 (take v2)"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from cutvoice import pieces
HERE = Path(__file__).parent; B = HERE / "build"; SR = 48000; DUR = 2228 / 60
# words, first and last piece of the take, start in the film, speed
DEVI = [("Half a second from game over", 0, 0, .06, 1.12), ("and", 1, 1, 1.70, 1), ("BOOM!", 2, 2, 2.13, 1), ("Jellyquake!", 3, 3, 2.86, 1),
       ("These aren't blocks.", 4, 4, 4.25, 1), ("It's JELLY!", 5, 5, 5.55, 1),
       ("Drop the same color together, and watch it melt right into one.", 6, 7, 6.72, 1.08),
       ("Stretch it wall to wall", 8, 8, 10.3, 1), ("and", 9, 9, 12.22, 1), ("BURST!", 10, 10, 12.62, 1),
       ("Do it again?", 11, 11, 14.5, 1), ("Now you're chaining combos!", 12, 12, 15.5, 1),
       ("Stuck?", 13, 13, 18.35, 1), ("Just shake the jar", 14, 15, 18.98, 1), ("and watch it settle.", 16, 16, 20.35, 1),
       ("Jar looking full?", 17, 17, 22.0, 1), ("Let's see how high YOU can score", 18, 18, 25.15, 1), ("and climb the all-time leaderboard!", 19, 20, 27.75, 1),
       ("Jelly Stack!", 21, 21, 30.72, 1), ("Play it free right now at oolo dot live.", 22, 23, 31.93, 1.14), ("No download.", 24, 24, 34.24, 1.06), ("No sign-up.", 25, 25, 35.05, 1.04), ("Just squish.", 26, 26, 35.88, 1)]
HOPE = [("Half a second from game over", 0, 0, .06, 1.06), ("and", 1, 1, 1.78, 1), ("BOOM!", 2, 2, 2.13, 1), ("Jellyquake!", 3, 3, 2.86, 1),
        ("These aren't blocks.", 4, 4, 4.3, 1), ("It's JELLY!", 5, 5, 5.5, 1),
        ("Drop the same color together, and watch it melt right into one.", 6, 7, 6.7, 1),
        ("Stretch it wall to wall", 8, 8, 10.35, 1), ("and", 9, 9, 12.32, 1), ("BURST!", 10, 10, 12.62, 1),
        ("Do it again?", 11, 11, 14.5, 1), ("Now you're chaining combos!", 12, 12, 15.45, 1),
        ("Stuck?", 13, 13, 18.3, 1), ("Just shake the jar", 14, 14, 18.98, 1), ("and watch it settle.", 15, 15, 20.15, 1),
        ("Jar looking full?", 16, 16, 22.0, 1), ("Let's see how high YOU can score", 17, 17, 25.15, 1), ("and climb the all-time leaderboard!", 18, 19, 27.75, 1),
        ("Jelly Stack!", 20, 20, 30.72, 1), ("Play it free right now at oolo dot live.", 21, 22, 31.78, 1.04), ("No download.", 23, 23, 34.24, 1), ("No sign-up.", 24, 24, 35.07, 1), ("Just squish.", 25, 25, 35.9, 1)]
WHO = sys.argv[1] if len(sys.argv) > 1 else "hope"
TAKE, SAY, OUT = {"devi": (2, DEVI, "jelly-stack-english.mp4"), "hope": (3, HOPE, "jelly-stack-hope.mp4")}[WHO]
P = pieces(TAKE); src = wavfile.read(B / "voice" / f"v{TAKE}.wav")[1].astype(np.float32) / 32768
DIP = .5  # how much of the background goes away under the address
def ff(*a): subprocess.run(["ffmpeg", "-y", "-v", "error", *map(str, a)], check=True)
track, end = np.zeros(int(SR * DUR) + SR, np.float32), 0
rms = lambda x: (lambda r: np.sqrt(np.mean(r[r > r.max() * .15] ** 2)))(np.sqrt(np.mean(x[: len(x) // 960 * 960].reshape(-1, 960) ** 2, 1)))
for words, a, b, at, tempo in SAY:
    x = src[int((P[a][0] - .02) * SR):int((P[b][1] + .05) * SR)].copy()
    if tempo != 1:
        wavfile.write(B / "voice" / "in.wav", SR, x); ff("-i", B / "voice" / "in.wav", "-af", f"rubberband=tempo={tempo}:transients=crisp:formant=preserved", "-c:a", "pcm_f32le", B / "voice" / "out.wav"); x = wavfile.read(B / "voice" / "out.wav")[1].copy()
    n, f = int(.008 * SR), int(.04 * SR); x[:n] *= np.linspace(0, 1, n); x[-f:] *= np.linspace(1, 0, f)
    x *= (.12 / rms(x)) ** .7 if len(x) > 4 * 960 else 1  # evens the phrases out, not completely: BOOM may be louder
    k = int((at - .02) * SR); track[k:k + len(x)] += x; stop = at + len(x) / SR - .07; print(f"{at:6.2f}-{stop:5.2f}  gap {at - end:+.2f}  {words}"); end = stop
wavfile.write(B / "voice" / "track.wav", SR, track[: int(SR * DUR)])
ff("-i", B / "picture.mp4", "-i", B / "bed.wav", "-i", B / "voice" / "track.wav", "-filter_complex",
   "[2:a]highpass=f=85,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2,equalizer=f=3500:t=q:w=1:g=2,volume=2.6dB,aformat=channel_layouts=stereo,asplit=3[v][key][vs];"
   f"[1:a]volume='1-{DIP}*clip((t-32.9)/.15,0,1)*clip((34.15-t)/.15,0,1)':eval=frame[bg];"  # room for the address, "oolo dot live"
   "[bg][key]sidechaincompress=threshold=0.04:ratio=3:attack=15:release=220,asplit[duck][bs];"
   "[duck][v]amix=inputs=2:normalize=0:duration=longest,volume=1.7dB,alimiter=limit=0.8:attack=2:release=60:level=0[a]",
   "-map", "[vs]", "-c:a", "pcm_f32le", B / "voice" / "stem-voice.wav", "-map", "[bs]", "-c:a", "pcm_f32le", B / "voice" / "stem-bed.wav",
   "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", SR, "-t", f"{DUR:.4f}", "-movflags", "+faststart", HERE / OUT)
v, b = (wavfile.read(B / "voice" / f"stem-{n}.wav")[1].mean(1) for n in ("voice", "bed")); on = np.abs(v) > .05; m = min(len(v), len(b)); on = on[:m]
print("voice over music while speaking: %.1f dB" % (20 * np.log10(np.sqrt((v[:m][on] ** 2).mean()) / np.sqrt((b[:m][on] ** 2).mean()))))
