"""Puts the ElevenLabs lines (Devi, Eleven v4) on the film: build/voice/v1.wav, v2.wav + build/picture.mp4 + build/bed.wav -> business-tycoon-hinglish.mp4
Cut points come from cutvoice.py."""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile

HERE = Path(__file__).parent; B = HERE / "build"; V = B / "voice"; SR = 48000; LEN = 34
# what is said, film time, [pieces of the take, in seconds], gap between pieces, tempo, (other take, louder by dB)
LINES = [
    ("dost ke Mumbai hotel",    0.12, [(0.50, 2.14)], 0, 1),
    ("saara paisa khatam",      1.86, [(2.57, 4.06)], 0, 1),
    ("yeh hai Business Tycoon", 3.48, [(0.08, 2.01), (2.37, 3.98)], .12, 1, "v2", 1.5),  # its own, slower take
    ("dost door hain",          7.22, [(9.86, 10.70)], 0, 1),
    ("room banao",              8.30, [(11.12, 11.81)], 0, 1),
    ("WhatsApp pe link bhejo",  9.45, [(12.04, 13.28)], 0, 1),
    ("aur chaaron khelo",      10.80, [(13.50, 15.12)], 0, 1),
    ("sab saath baithe ho",    14.12, [(16.10, 17.10)], 0, 1),
    ("to ek hi phone pe",      15.70, [(17.50, 18.72)], 0, 1),
    ("baari baari khelo",      17.10, [(18.84, 19.76)], 0, 1),
    ("city kharido",           19.05, [(20.62, 21.52)], 0, 1),
    ("rent kamao",             20.12, [(21.73, 22.48)], 0, 1),
    ("aur hotel banao",        21.35, [(22.66, 23.68)], 0, 1),
    ("deal pasand nahi aayi",  23.05, [(24.39, 25.46)], 0, 1),
    ("apna price bolo",        24.25, [(25.72, 27.00)], 0, 1),
    ("koi dost free nahi",     27.05, [(27.72, 28.90)], 0, 1),
    ("bots ko hara ke dikhao", 28.45, [(29.26, 30.84)], 0, 1),
    ("oolo dot live par",      30.60, [(31.42, 32.46), (32.73, 33.42), (33.68, 34.88)], .15, 1),
]
def ff(*a): subprocess.run(["ffmpeg", "-y", "-v", "error", *map(str, a)], check=True)
def load(p): return wavfile.read(p)[1].astype(np.float32)
src = {v: load(V / f"{v}.wav") / 32768 for v in ("v1", "v2")}
CALM = [(3.40, 7.20, 4), (28.35, 30.10, 4)]  # from, to: the music steps back this many dB more, where drums and coins covered words
def clip(k, line):
    _, _, parts, gap, tempo, *more = line; take = src[more[0] if more else "v1"]; out = []
    for i, (a, b) in enumerate(parts):
        x = take[max(0, int((a - .03) * SR)):int((b + .06) * SR)].copy(); n = int(.012 * SR); f = int(.05 * SR); x[:n] *= np.linspace(0, 1, n); x[-f:] *= np.linspace(1, 0, f)
        if i: out.append(np.zeros(max(0, int((gap - .09) * SR)), np.float32))
        out.append(x)
    x = np.concatenate(out)
    if tempo == 1: return x
    raw, fin = V / f"{k}.raw.wav", V / f"{k}.wav"; wavfile.write(raw, SR, x); ff("-i", raw, "-af", f"rubberband=tempo={tempo}:transients=crisp", "-c:a", "pcm_f32le", fin); return load(fin)
def level(x):  # loudness of the spoken part only
    w = SR // 50; r = np.sqrt(np.mean(x[:len(x) // w * w].reshape(-1, w) ** 2, 1)); return np.sqrt(np.mean(r[r > r.max() * .15] ** 2))
track, end = np.zeros(int(SR * LEN), np.float32), 0
for k, line in enumerate(LINES):
    x = clip(k, line); x = x * (.12 / level(x)) * 10 ** ((line[6] if len(line) > 6 else 0) / 20); at = line[1]; s = int((at - .03) * SR); stop = at + len(x) / SR - .09
    print(f"{line[0]:26s}{at:6.2f} -{stop:6.2f}  gap before {at - end:+.2f}"); end = stop; n = min(len(x), len(track) - s); track[s:s + n] += x[:n]
wavfile.write(V / "track.wav", SR, track)
bed = load(B / "bed.wav"); t = np.arange(len(bed)) / SR; db = sum(d * np.interp(t, [a - .15, a, b, b + .3], [0, 1, 1, 0]) for a, b, d in CALM)
wavfile.write(V / "bed.wav", SR, (bed * (10 ** (-db / 20))[:, None]).astype(np.int16))
ff("-i", B / "picture.mp4", "-i", V / "bed.wav", "-i", V / "track.wav", "-filter_complex",
   "[2:a]highpass=f=85,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2,equalizer=f=3500:t=q:w=1:g=2,volume=2.6dB,aformat=channel_layouts=stereo,asplit[v][key];"
   "[1:a]volume=-1.5dB[bed];[bed][key]sidechaincompress=threshold=0.05:ratio=3.5:attack=10:release=240[duck];"
   "[duck][v]amix=inputs=2:normalize=0:duration=longest,volume=1.7dB,alimiter=limit=0.8:attack=2:release=60:level=0[a]",
   "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", 48000, "-t", LEN, "-movflags", "+faststart", HERE / "business-tycoon-hinglish.mp4")
