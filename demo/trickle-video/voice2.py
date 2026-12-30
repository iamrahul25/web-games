"""Review tracks of the Hinglish voice-over, voice only.  build/voice2/a1.mp3 -> voice-natural.mp3, voice-30s.mp3"""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
HERE = Path(__file__).parent; V = HERE / "build" / "voice2"; SR = 48000
# line: its spoken pieces in the take, in seconds
LINES = [[(0, 1.34), (1.65, 3.27), (3.73, 4.07), (4.36, 5.32)],
         [(6.03, 7.02), (7.36, 8.50), (8.77, 11.05)],
         [(11.68, 13.50), (13.75, 16.22)],
         [(16.81, 19.54)],
         [(20.01, 20.80), (21.10, 22.75)],
         [(23.29, 24.49)],
         [(24.77, 25.85), (26.04, 26.83), (26.99, 27.87)],
         [(28.33, 32.30)],
         [(32.70, 33.89), (34.18, 35.28), (35.56, 36.51), (36.67, 37.62)],
         [(38.23, 39.83), (40.14, 41.27), (41.48, 43.24), (43.51, 45.29)]]
def ff(*a): subprocess.run(["ffmpeg", "-y", "-v", "error", *map(str, a)], check=True)
ff("-i", V / "a1.mp3", "-ar", SR, "-ac", 1, "-c:a", "pcm_f32le", V / "a1.wav")
src = wavfile.read(V / "a1.wav")[1].astype(np.float32)
def piece(a, b):
    x = src[max(0, int((a - .03) * SR)):int((b + .05) * SR)].copy(); n, f = int(.012 * SR), int(.045 * SR)
    x[:n] *= np.linspace(0, 1, n); x[-f:] *= np.linspace(1, 0, f); return x
def build(out, inner, between, hook, total=None):
    parts, marks, t = [], [], 0
    for i, line in enumerate(LINES):
        start = t
        for j, p in enumerate(line):
            if parts:
                g = np.zeros(int(max(0, (between if j == 0 else hook if (i, j) == (0, 1) else inner) - .08) * SR), np.float32); parts.append(g); t += len(g)
            if j == 0: start = t
            x = piece(*p); parts.append(x); t += len(x)
        marks.append((start / SR, t / SR))
        wavfile.write(V / f"{out}-{i + 1:02d}.wav", SR, np.concatenate(parts)[start:])
    x = np.concatenate(parts); tempo = len(x) / SR / total if total else 1
    wavfile.write(V / f"{out}.wav", SR, x)
    ff("-i", V / f"{out}.wav", "-af", f"rubberband=tempo={tempo:.5f}:transients=crisp:formant=preserved,highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=100:makeup=1.5,loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", SR, "-b:a", "320k", HERE / f"voice-{out}.mp3")
    print(out, f"{len(x) / SR / tempo:.2f}s  speed x{tempo:.2f}", [f"{a / tempo:.1f}-{b / tempo:.1f}" for a, b in marks])
# the film's voice, natural speed: where each line starts, in seconds of the 42 s film (just after its cut in shots.mjs)
AT = [.06, 5.12, 10.1, 14.62, 17.62, 20.58, 22.05, 25.45, 29.6, 34.68]
def film(inner=.17, hook=.3):
    track, end = np.zeros(SR * 42, np.float32), 0
    level = lambda x: (lambda r: np.sqrt(np.mean(r[r > r.max() * .15] ** 2)))(np.sqrt(np.mean(x[:len(x) // 960 * 960].reshape(-1, 960) ** 2, 1)))
    for i, (line, at) in enumerate(zip(LINES, AT)):
        t, xs, says = at - .03, [], []
        for j, p in enumerate(line): x = piece(*p); xs.append((t, x)); says.append(f"{t + .03:.2f}-{t + len(x) / SR - .05:.2f}"); t += len(x) / SR - .08 + (hook if (i, j) == (0, 0) else inner)
        g = .12 / level(np.concatenate([x for _, x in xs]))
        for a, x in xs: k = max(0, int(a * SR)); track[k:k + len(x)] += x[:len(track) - k] * g
        print(f"line {i + 1:2d}  gap before {at - end:+.2f}  ", "  ".join(says)); end = float(says[-1].split("-")[1])
    wavfile.write(V / "track.wav", SR, track)
def mix(out=HERE / "trickle-42s-hinglish.mp4"):  # the music dips under the voice, then everything is levelled together
    ff("-i", HERE / "build" / "picture-42s.mp4", "-i", HERE / "build" / "bed-42s.wav", "-i", V / "track.wav", "-filter_complex",
       "[2:a]highpass=f=85,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2,equalizer=f=3500:t=q:w=1:g=2,volume=2.6dB,aformat=channel_layouts=stereo,asplit=3[v][key][vs];"
       "[1:a][key]sidechaincompress=threshold=0.04:ratio=3:attack=15:release=220,asplit[duck][bs];"
       "[duck][v]amix=inputs=2:normalize=0:duration=longest,volume=1.7dB,alimiter=limit=0.8:attack=2:release=60:level=0[a]",
       "-map", "[vs]", "-c:a", "pcm_f32le", V / "stem-voice.wav", "-map", "[bs]", "-c:a", "pcm_f32le", V / "stem-bed.wav",
       "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", 48000, "-t", 42, "-movflags", "+faststart", out)
if __name__ == "__main__":
    film()
    if (HERE / "build" / "bed-42s.wav").exists() and (HERE / "build" / "picture-42s.mp4").exists(): mix()
    # the review versions: build("natural", .20, .32, .32)   build("30s", .10, .17, .22, 29.6)   build("36s", .14, .24, .28, 36)
