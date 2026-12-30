"""Puts the ElevenLabs lines (Devi, Eleven v4) on the 30 s film.  build/voice/v1..v4.mp3 -> trickle-30s-hindi.mp4
v1, v2 = the whole script, two takes; v3, v4 = quicker takes of the tight lines.   usage: python voice.py"""
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from scipy.io import wavfile

HERE = Path(__file__).parent; B = HERE / "build"; V = B / "voice"; SR = 48000
# name, film time, take, [pieces of the take, in seconds], gap between pieces, tempo, gain dB
LINES = [
    ("01 ek galat kancha",   0.30, "v1", [(0.00, 1.36)], 0, 1, -1.5),
    ("02a aur",              1.86, "v3", [(4.81, 5.50)], 0, 1, 0),
    ("02b game over",        2.60, "v3", [(5.83, 7.07)], 0, 1, 1),
    ("03 ruko shuru se",     3.92, "v3", [(7.96, 8.38), (8.57, 9.16)], .13, 1, 0),
    ("04 bas ret khodo",     5.15, "v2", [(6.91, 8.11), (8.35, 9.75)], .16, 1.03, 0),
    ("05 chabi",             7.92, "v2", [(10.33, 11.64)], 0, 1, 0),
    ("06 double",            9.68, "v2", [(12.20, 13.36)], 0, 1, 0),
    ("07 hawa",             11.48, "v2", [(13.93, 14.89)], 0, 1, 0),
    ("08 dynamite",         13.25, "v2", [(15.31, 16.56)], 0, 1, 0),
    ("09 kaanton",          15.05, "v2", [(17.04, 18.25)], 0, 1, 0),
    ("10 portal",           16.85, "v2", [(18.72, 19.72)], 0, 1, 0),
    ("11 dhai sau level",   18.65, "v3", [(10.03, 11.31), (11.50, 13.17)], .16, 1, 0),
    ("12 dimaag lagao",     21.85, "v2", [(23.90, 24.99), (25.28, 27.02)], .24, 1, 0),
    ("13 tum kar paoge",    25.08, "v1", [(29.12, 30.08)], 0, 1, 0),
    ("14 trickle oolo.live",26.16, "v4", [(0.00, 2.13), (2.33, 4.05)], .10, 1.08, 0.5),
]


def ff(*a): subprocess.run(["ffmpeg", "-y", "-v", "error", *map(str, a)], check=True)
def load(p): return wavfile.read(p)[1].astype(np.float32)


def clip(line):
    name, _, take, parts, gap, tempo, _ = line
    src, out = takes[take], []
    for i, (a, b) in enumerate(parts):
        x = src[max(0, int((a - .03) * SR)):int((b + .06) * SR)].copy(); n = int(.012 * SR); f = int(.05 * SR)
        x[:n] *= np.linspace(0, 1, n); x[-f:] *= np.linspace(1, 0, f)
        if i: out.append(np.zeros(max(0, int((gap - .09) * SR)), np.float32))
        out.append(x)
    raw, fin = V / f"{name[:3].strip()}.raw.wav", V / f"{name[:3].strip()}.wav"
    wavfile.write(raw, SR, np.concatenate(out))
    ff("-i", raw, "-af", f"rubberband=tempo={tempo}:transients=crisp" if tempo != 1 else "anull", "-c:a", "pcm_f32le", fin)
    return load(fin)


def level(x):  # loudness of the spoken part only
    w = SR // 50; r = np.sqrt(np.mean(x[:len(x) // w * w].reshape(-1, w) ** 2, 1)); return np.sqrt(np.mean(r[r > r.max() * .15] ** 2))


takes = {}
for t in ("v1", "v2", "v3", "v4"):
    ff("-i", V / f"{t}.mp3", "-ar", SR, "-ac", 1, "-c:a", "pcm_f32le", V / f"{t}.wav"); takes[t] = load(V / f"{t}.wav")
with ThreadPoolExecutor(6) as ex: clips = list(ex.map(clip, LINES))
track, end = np.zeros(SR * 30, np.float32), 0
for (name, at, *_, db), x in zip(LINES, clips):
    x = x * (.12 / level(x)) * 10 ** (db / 20); s = int((at - .03) * SR); stop = at + len(x) / SR - .09
    print(f"{name:24s} {at:5.2f} - {stop:5.2f}   gap before {at - end:+.2f}"); end = stop
    n = min(len(x), len(track) - s); track[s:s + n] += x[:n]
wavfile.write(V / "track.wav", SR, track)
# the music bed is stretched like the picture, dips under the voice, then everything is levelled together
ff("-itsscale", 1.2, "-i", B / "picture.mp4", "-i", B / "voice.wav", "-i", V / "track.wav", "-filter_complex",
   "[1:a]rubberband=tempo=0.8333333:transients=crisp,aresample=48000[bed];"
   "[2:a]highpass=f=85,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2,equalizer=f=3500:t=q:w=1:g=2,volume=2.6dB,aformat=channel_layouts=stereo,asplit[v][key];"
   "[bed][key]sidechaincompress=threshold=0.07:ratio=2:attack=15:release=220[duck];"
   "[duck][v]amix=inputs=2:normalize=0:duration=longest,volume=1.7dB,alimiter=limit=0.8:attack=2:release=60:level=0[a]",
   "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", 48000, "-t", 30, "-movflags", "+faststart", HERE / "trickle-30s-hindi.mp4")
