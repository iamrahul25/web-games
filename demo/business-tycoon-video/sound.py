"""Music made for this cut + the game's own sounds -> build/full.wav, and build/bed.wav with the music lower, for a voice on top.
Same scale as the game's own chimes (D, Bhupali), with dholak-like drums, claps and a santoor. 120 beats a minute."""
from functools import cache
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

HERE = Path(__file__).parent; SR = 48000; BEAT = .5; rng = np.random.default_rng(26)
LEN = dict(hook=3.5, board=3.5, room=7, device=5, build=4, deal=4, bots=3.5, card=3.5)  # as in cut.js
CUT, t = {}, 0.
for k, v in LEN.items(): CUT[k] = t; t += v
DUR = t; N = int(SR * DUR); CARD = CUT["card"]; FALL = 1.45
music, fx, game, calm, wet = (np.zeros((N + SR * 4, 2)) for _ in range(5))
hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(SR * d)) / SR
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def add(bus, t, x, gain=1., pan=0., send=0.):
    i = int(round(t * SR))
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    x = x[: len(bus) - i] * gain; bus[i:i + len(x)] += x
    if send: wet[i:i + len(x)] += x * send
def noise(d, k): t = tt(d); return rng.standard_normal(len(t)) * np.exp(-t / k)
@cache
def kick(d=.34, top=165, low=47): t = tt(d); return np.sin(2 * np.pi * (low * t + (top - low) * .028 * (1 - np.exp(-t / .028)))) * np.exp(-t / .12) * np.minimum(1, (d - t) / .02)
@cache
def dha(): t = tt(.4); f = 88 + 40 * np.minimum(1, t / .16); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .13) + .35 * np.sin(2 * np.pi * 392 * t) * np.exp(-t / .05)
@cache
def na(f=587): t = tt(.2); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t / .03)) * np.exp(-t / .05)
@cache
def santoor(m, d=.9): t = tt(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / e) for a, k, e in ((.6, 1, .28), (.45, 1.004, .25), (.25, 2.01, .12), (.16, 2.99, .06), (.07, 5.1, .02))) * np.clip((d - t) / .05, 0, 1)
@cache
def bell(m, d=1.2): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .09)) * np.exp(-t / (d / 4)) * np.clip((d - t) / .05, 0, 1)
@cache
def saw(m, d, cut, a=.006, r=.06): t = tt(d); return filt(sum(2 * ((hz(m) * 2 ** (c / 1200) * t + p) % 1) - 1 for c, p in ((-8, .1), (0, .5), (9, .8))) / 3, "low", cut) * np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def sweep(d, a, b, up=True):
    n = int(SR * d); x = rng.standard_normal(n); p = np.arange(n) / n; k = 14; c = np.geomspace(a, b, k); pos = p * (k - 1)
    y = sum(filt(x, "band", [c[i] / 1.25, min(c[i] * 1.25, 22000)]) * np.clip(1 - np.abs(pos - i), 0, 1) for i in range(k))
    return y * (p ** 2 * np.clip((1 - p) / .02, 0, 1) if up else np.sin(np.pi * p ** .6) ** 1.5)
def boom(t, g): x = tt(1.4); add(fx, t, np.sin(2 * np.pi * (38 * x + 3.5 * (1 - np.exp(-x / .05)))) * np.exp(-x / .32) * np.clip((1.4 - x) / .1, 0, 1), g)

SCALE = (0, 2, 4, 7, 9); deg = lambda n, base=74: base + SCALE[n % 5] + 12 * (n // 5)
D_, BM, G_, A_ = (38, (66, 69, 74)), (35, (66, 71, 74)), (43, (67, 71, 74)), (45, (64, 69, 73))
kicks = []
def drums(t0, t1, full=True):
    """Keherwa: DHA ge na ti | na ke DHI na, in eighths, with a kick below and claps on two and four."""
    for i in range(round((t1 - t0) / (BEAT / 2))):
        t = t0 + i * BEAT / 2; k = i % 8
        if k in (0, 3, 6): add(music, t, dha(), .5 if k != 3 else .3, -.12)
        if k in (1, 2, 4, 5, 7): add(music, t, na(587 if k in (2, 4) else 494), .16 if k in (2, 4) else .09, .25)
        if k % 2 == 1: add(music, t, filt(noise(.05, .012), "high", 7400), .12, .3)
        if k in (0, 4): kicks.append(t)
        if full and k in (2, 6): add(music, t, filt(noise(.17, .045), "band", [950, 4400]), .4, send=.3)
RIFFS = {"a": [0, None, 2, 3, None, 3, 2, 1], "b": [3, 4, 5, None, 4, 3, 2, None], "c": [5, None, 4, 5, 7, None, 5, 4]}
def tune(t0, t1, chords, riff="ab", vol=.27, up=0):
    s = BEAT / 2; n = round((t1 - t0) / s)
    for i in range(n):
        root, ch = chords[(i // 8) % len(chords)]; t = t0 + i * s; k = RIFFS[riff[(i // 8) % len(riff)]][i % 8]
        if k is not None: add(music, t + rng.uniform(0, .005), santoor(deg(k + up)), vol * rng.uniform(.88, 1.1), .3 * (-1) ** i, .35)
        if i % 4 in (0, 3): add(music, t, saw(root, s * (1.6 if i % 4 == 0 else .9), 420), .34)
        if i % 4 == 0:
            for m in ch: add(music, t, saw(m, min(1., t1 - t), 1500, .03, .12), .05, send=.3)
# the hook: a drone, a held breath, then the money is gone
for m in (38, 45, 50): add(music, 0, saw(m, FALL, 700, .02, .05), .13, send=.3)
for i in range(6): add(music, i * .25, na(587 if i % 2 else 494), .1 + .03 * i, .3 * (-1) ** i)
kicks += [0, .5, 1.]
add(fx, .75, sweep(.7, 260, 6500), .4, send=.2); boom(FALL, .9); add(fx, FALL, filt(noise(.9, .16), "high", 1800), .22, send=.5)
for m in (50, 56, 62): add(music, FALL, saw(m, .8, 1400, .004, .3), .15, send=.4)
for i, k in enumerate((4, 3, 2, 1, 0)): add(music, 2.0 + i * .18, santoor(deg(k) - 12 - (i == 4)), .26, .2, .5)
add(fx, 2.75, sweep(.75, 300, 6000), .35, send=.2)
# the name of the game, then the tour
B, R, V, H, L, O = (CUT[k] for k in ("board", "room", "device", "build", "deal", "bots"))
boom(B, .3); drums(B, R); tune(B, R, [D_, G_], "c", .32)
for i in range(3): add(fx, B + i * .1, bell((74, 81, 86)[i], 1.1), .12, (i - 1) * .4, .6)
drums(R, V - .5, False); tune(R, V, [D_, BM, G_, A_], "ab", .25)
for i in range(3): add(fx, R + 3.7 + i * .4, bell(deg(5 + i * 2), .6), .13, (-1) ** i * .4, .5)  # three friends come in
add(fx, V - .75, sweep(.75, 300, 6000), .32, send=.2)
drums(V, H); tune(V, H, [G_, D_, A_], "ba", .27)
drums(H, L); tune(H, L, [D_, G_], "ca", .28)
drums(L, L + 2.5, False); tune(L, L + 2.5, [BM, A_], "a", .24); boom(L + 2.73, .35)
drums(L + 2.5, O); tune(L + 2.5, O, [G_, D_], "c", .28)
drums(O, CARD - .5); tune(O, CARD - .5, [A_, D_], "bc", .3); add(fx, CARD - .8, sweep(.8, 280, 6500), .45, send=.2)
# the card: the same clock as outro.html (its second 2.44 is our first picture; address typed from 1.3 on, pressed at 2.45, 1.35 times as fast)
HIT = CARD + .06; ad = lambda s: HIT + s / 1.35; PRESS = ad(2.45); boom(CARD, .5)
drums(CARD, CARD + 3); tune(CARD, CARD + 3, [D_, G_], "c", .28); kicks.append(CARD + 3)
for m in (38, 50, 62, 66, 69, 74, 78): add(music, CARD + 3, saw(m, .5, 2600, .01, .3), .08, send=.45)
add(music, CARD + 3, santoor(86), .3, send=.6)
for i in range(9): add(fx, ad(1.3 + i * .11), filt(noise(.03, .006), "band", [1700, 6500]), .5, (i % 3 - 1) * .2)
add(fx, PRESS, kick(.12, 380, 110), .5)
for k, m in enumerate((74, 78, 81, 86, 90)): add(fx, PRESS + .05 + k * .055, bell(m, 1.1), .16, (k - 2) * .3, .6)

duck = np.ones(len(music)); n = int(SR * .19)
for k in kicks: i = int(k * SR); duck[i:i + n] = np.minimum(duck[i:i + n], .45 + .55 * np.arange(n) / n)
music *= duck[:, None]
for k in kicks: add(music, k, kick(), .5)
for t in list(CUT.values())[1:]: add(fx, t - .1, sweep(.24, 900, 4200, False), .3)  # each cut

for name, t in CUT.items():  # the game itself
    p = HERE / "build" / "sfx" / f"{name}.f32"
    if not p.exists(): continue
    x = np.fromfile(p, np.float32).reshape(-1, 2).astype(float)[: int((LEN[name] + .35) * SR)].copy(); x[-9600:] *= np.linspace(1, 0, 9600)[:, None]
    add(game, t, x, {"room": 1.1, "device": .9}.get(name, 1.1)); add(calm, t, x, {"board": .35, "bots": .4}.get(name, 1.1))  # calm: under the voice

ir = rng.standard_normal((int(SR * 1.2), 2)) * np.exp(-tt(1.2) / .26)[:, None]
room = np.stack([fftconvolve(filt(wet[:, c], "high", 260), ir[:, c])[: len(wet)] for c in (0, 1)], 1) * .02
level = lambda x: 20 * np.log10(np.sqrt((x[:N] ** 2).mean()) + 1e-9)
for name, m in (("full", .6), ("bed", .34)):
    x = ((music + room) * m + fx * (.55 if name == "full" else .32) + (game * 1.7 if name == "full" else calm * 1.2))[:N]; x[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))[:, None]
    x = np.tanh(x * 1.1) / 1.1; x *= (.86 if name == "full" else .66) / np.abs(x).max(); wavfile.write(HERE / "build" / f"{name}.wav", SR, (x * 32767).astype(np.int16)); print(name, "rms %.1f dB" % level(x), "%.1f s" % (len(x) / SR))
print("music %.1f  effects %.1f  game %.1f dB" % (level(music * .6), level(fx * .55), level(game * 1.7)))
