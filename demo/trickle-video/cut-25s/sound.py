"""Music made for this cut + the game's own sounds -> build/full.wav, and build/voice.wav with the music low, for a voice on top."""
from functools import cache
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

HERE = Path(__file__).parent; SR, DUR = 48000, 25.0; N = int(SR * DUR); BEAT = .5; rng = np.random.default_rng(11)
CUT = dict(hook=0, first=4, key=6.5, twin=8, fan=9.5, tnt=11, boulder=12.5, portal=14, final=18)
LEN = dict(hook=3, first=2.5, key=1.5, twin=1.5, fan=1.5, tnt=1.5, boulder=1.5, portal=1.5, final=4)
FAIL, WIN = 2.2, 20.95
music, fx, game, wet = (np.zeros((N + SR * 4, 2)) for _ in range(4))
hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(SR * d)) / SR
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def add(bus, t, x, gain=1., pan=0., send=0.):
    i = int(round(t * SR))
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    x = x[: len(bus) - i] * gain; bus[i:i + len(x)] += x
    if send: wet[i:i + len(x)] += x * send
@cache
def kick(d=.34, top=165, low=47): t = tt(d); return np.sin(2 * np.pi * (low * t + (top - low) * .028 * (1 - np.exp(-t / .028)))) * np.exp(-t / .12) * np.minimum(1, (d - t) / .02)
def noise(d, k): t = tt(d); return rng.standard_normal(len(t)) * np.exp(-t / k)
@cache
def mallet(m, d=.7): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t / .22) + .42 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / .045) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / .015)) * np.clip((d - t) / .05, 0, 1)
@cache
def bell(m, d=1.2): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .09) + .2 * np.sin(4 * np.pi * f * t)) * np.exp(-t / (d / 4)) * np.clip((d - t) / .05, 0, 1)
@cache
def saw(m, d, cut, a=.006, r=.06): t = tt(d); return filt(sum(2 * ((hz(m) * 2 ** (c / 1200) * t + p) % 1) - 1 for c, p in ((-8, .1), (0, .5), (9, .8))) / 3, "low", cut) * np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def sweep(d, a, b, up=True):
    """Noise that glides from a to b Hz. Built from crossfaded bands, so it takes no time."""
    n = int(SR * d); x = rng.standard_normal(n); p = np.arange(n) / n; k = 14; c = np.geomspace(a, b, k); pos = p * (k - 1)
    y = sum(filt(x, "band", [c[i] / 1.25, min(c[i] * 1.25, 22000)]) * np.clip(1 - np.abs(pos - i), 0, 1) for i in range(k))
    return y * (p ** 2 * np.clip((1 - p) / .02, 0, 1) if up else np.sin(np.pi * p ** .6) ** 1.5)
def boom(t, g): x = tt(1.4); add(fx, t, np.sin(2 * np.pi * (38 * x + 3.5 * (1 - np.exp(-x / .05)))) * np.exp(-x / .32) * np.clip((1.4 - x) / .1, 0, 1), g)

# ---- Music, 120 a minute in G, the key of the game's own chimes
kicks = []
def beat(t0, t1, hats=True, clap=True):
    for i in range(round((t1 - t0) / BEAT)):
        t = t0 + i * BEAT; kicks.append(t)
        if clap and i % 2: add(music, t, filt(noise(.17, .045), "band", [950, 4400]), .42, send=.3)
        if hats:
            for q in (.25, .125, .375): add(music, t + q, filt(noise(.05, .015 if q == .25 else .007), "high", 7600), .17 if q == .25 else .07, .25)
G_, EM, C_, D_ = (43, (67, 71, 74)), (40, (64, 67, 71)), (36, (64, 67, 72)), (38, (66, 69, 74))
RIFF = [0, None, 2, 1, None, 2, 0, 1]
def groove(t0, t1, chords, bass=True, lift=0, pad=.05, vol=.3):
    s = BEAT / 2; n = round((t1 - t0) / s)
    for i in range(n):
        root, ch = chords[int(i * s // 1.0) % len(chords)]; t = t0 + i * s; k = RIFF[i % 8]
        if k is not None: add(music, t + rng.uniform(0, .006), mallet(ch[k] + lift), vol * rng.uniform(.85, 1.1), .35 * (-1) ** i, .3)
        if bass and i % 4 in (0, 3): add(music, t, saw(root, s * (1.6 if i % 4 == 0 else .9), 420), .36)
        if i % 4 == 0 and pad:
            for m in ch: add(music, t, saw(m, min(1.0, t1 - t), 1500, .03, .12), pad, send=.3)
# 0-3: a held breath
for i in range(8):
    add(music, i * .25, saw(40 if i < 6 else 39, .2, 330), .42); add(music, i * .25, filt(noise(.03, .006), "band", [2500, 7000]), .22, .3 * (-1) ** i)
kicks += [0, .5, 1.0, 1.5]
for m in (64, 67, 71): add(music, 0, saw(m, 2.1, 900, .3, .1), .05, send=.4)
add(fx, .9, sweep(1.3, 260, 6500), .5, send=.2)
boom(FAIL, .9); add(fx, FAIL, filt(noise(.9, .16), "high", 1800), .25, send=.5)
for m in (51, 57, 63): add(music, FAIL, saw(m, .7, 1400, .004, .3), .16, send=.4)
# 4-15.5: the tour, a layer more every few cuts
groove(4, 6.5, [G_, EM, C_], bass=False, vol=.36); kicks += [4, 5, 6]
groove(6.5, 11, [G_, EM, C_, D_]); beat(6.5, 11)
groove(11, 15.5, [C_, D_, EM, G_], lift=0, vol=.33); beat(11, 15)
for i, k in enumerate((79, 78, 74, 71, 74, 76, 79, 83, 81)): add(music, 11 + i * .5, bell(k, .8), .1, .3 * (-1) ** i, .5)
# 15.5-18: the wall opens up
for t, (root, ch) in ((15.5, C_), (16.5, D_)):
    d = 1.0 if t < 16 else 1.45; add(music, t, saw(root, d, 500, .01, .3), .34)
    for m in ch + (ch[0] + 12,): add(music, t, saw(m, d, 2600, .05, .25), .08, send=.5)
kicks += [15.5, 16.5]
for k in range(20): add(fx, 16.0 + .6 * (k / 20) ** 1.5, bell(86 + k % 3, .06), .06)
add(fx, 15.5, sweep(.9, 3200, 300, False), .5, send=.2); add(fx, 17.05, sweep(.93, 280, 6200), .5, send=.2)
# 18-20.95: thinking
for i in range(6): add(music, 18 + i * .5, kick(.3, 90, 44), .5); add(music, 18.12 + i * .5, kick(.25, 80, 42), .28)
for i, k in enumerate((67, 71, 74, 71, 67, 71, 74, 78, 79, 83, 86)): add(music, 18 + i * .25, mallet(k), .2 + i * .012, .3 * (-1) ** i, .45)
add(music, 18, saw(38, 2.85, 300, .3, .1), .22); add(fx, 19.8, sweep(1.12, 300, 6500), .35, send=.2)
# the win, and the end
for t, (root, ch), d in ((WIN, G_, 1.05), (22, C_, 1), (23, D_, 1), (24, G_, 1.6)):
    add(music, t, saw(root, d, 520, .005, .2), .36)
    for m in ch + (ch[0] + 12,): add(music, t, saw(m, d, 2600, .01, .3), .085, send=.45)
boom(WIN, .6); add(fx, WIN, filt(noise(1.2, .25), "high", 3000), .24, send=.5); kicks += [WIN, 21.5]
for i in range(3): add(fx, WIN + .05 + i * .16, bell((79, 83, 91)[i], 1.1), .22, (i - 1) * .4, .6)
groove(22, 24, [C_, D_], vol=.34, pad=0, bass=False); beat(22, 24); kicks.append(24)
add(fx, 21.95, sweep(.7, 3000, 300, False), .55, send=.2)
for i in range(9): add(fx, 23.36 + i * .5 / 9, filt(noise(.03, .006), "band", [1700, 6500]), .5, (i % 3 - 1) * .2)
add(fx, 24, kick(.12, 380, 110), .5)
for i, m in enumerate((79, 83, 86, 91)): add(fx, 24.02 + i * .06, bell(m, 1.3), .15, (i - 1.5) * .3, .6)
duck = np.ones(len(music)); n = int(SR * .19)
for k in kicks: i = int(k * SR); duck[i:i + n] = np.minimum(duck[i:i + n], .4 + .6 * np.arange(n) / n)
music *= duck[:, None]
for k in kicks: add(music, k, kick(), .55)
for t in list(CUT.values())[2:-1]: add(fx, t - .1, sweep(.24, 900, 4200, False), .34)  # each cut

# ---- The game itself
for name, t in CUT.items():
    x = np.fromfile(HERE / "build" / "sfx" / f"{name}.f32", np.float32).reshape(-1, 2).astype(float); hold = int((LEN[name] + (.12 if name != "final" else 1.0)) * SR); x = x[:hold].copy(); x[-4800:] *= np.linspace(1, 0, 4800)[:, None]
    add(game, t, x)
    if name == "hook":  # undone: the same sounds backwards, three times as fast
        r = x[: 3 * SR][::-1][::3]; add(game, 3, filt(r, "high", 300), .8)
add(fx, 3, sweep(.9, 900, 5200), .35); add(fx, 3, np.sin(2 * np.pi * np.cumsum(np.linspace(300, 1500, int(.86 * SR)) * (1 + .12 * np.sin(np.arange(int(.86 * SR)) / SR * 2 * np.pi * 17))) / SR) * np.clip(np.linspace(8, 0, int(.86 * SR)), 0, 1), .05)

ir = rng.standard_normal((int(SR * 1.2), 2)) * np.exp(-tt(1.2) / .26)[:, None]
room = np.stack([fftconvolve(filt(wet[:, c], "high", 260), ir[:, c])[: len(wet)] for c in (0, 1)], 1) * .02
level = lambda x: 20 * np.log10(np.sqrt((x[:N] ** 2).mean()))
for name, m in (("full", .62), ("voice", .2)):
    x = ((music + room) * m + fx * (.55 if name == "full" else .32) + game * (1.35 if name == "full" else 1.0))[:N]; x[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))[:, None]
    x = np.tanh(x * 1.1) / 1.1; x *= (.86 if name == "full" else .66) / np.abs(x).max(); wavfile.write(HERE / "build" / f"{name}.wav", SR, (x * 32767).astype(np.int16)); print(name, "rms %.1f dB" % level(x))
print("music %.1f  effects %.1f  game %.1f dB" % (level(music * .62), level(fx * .55), level(game * 1.35)))
