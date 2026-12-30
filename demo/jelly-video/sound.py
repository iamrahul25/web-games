"""Music made for this cut + the game's own sounds.
build/full.wav: everything, for watching without a voice. build/bed.wav: the same, quieter, for a voice on top."""
from functools import cache
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

HERE = Path(__file__).parent; SR, LEAD, DUR = 48000, 32 / 60, 36.6; N = int(SR * (DUR + LEAD))  # times below count from 0.533 s into the film: LEAD in cut.mjs
T0 = LEAD; rng = np.random.default_rng(5)
AT = dict(hook=-LEAD, jelly=3.6, melt=6.6, wall=9.6, combo=13.8, shake=17.7, full=21.3, dare=24.5, title=30.0); CARD = 32.1  # starts of the scenes in cut.mjs
LEN = dict(hook=3.6 + LEAD, jelly=3, melt=3, wall=4.2, combo=3.9, shake=3.6, full=3.2, dare=5.5, title=2.1)
music, fx, game, wet = (np.zeros((N + SR * 4, 2)) for _ in range(4))
hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(SR * d)) / SR
filt = lambda x, kind, f, o=2: sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def add(bus, t, x, gain=1., pan=0., send=0.):
    i = int(round((t + T0) * SR))
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    x = x[: len(bus) - i] * gain; bus[i:i + len(x)] += x
    if send: wet[i:i + len(x)] += x * send
@cache
def kick(d=.34, top=165, low=47): t = tt(d); return np.sin(2 * np.pi * (low * t + (top - low) * .028 * (1 - np.exp(-t / .028)))) * np.exp(-t / .12) * np.minimum(1, (d - t) / .02)
def noise(d, k): t = tt(d); return rng.standard_normal(len(t)) * np.exp(-t / k)
@cache
def pluck(m, d=.5):  # a soft, rubbery mallet: the pitch dips and comes back
    t = tt(d); f = hz(m) * (1 + .035 * np.exp(-t / .05) * np.sin(2 * np.pi * 11 * t)); p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) * np.exp(-t / .17) + .35 * np.sin(3 * p) * np.exp(-t / .05) + .12 * np.sin(6.2 * p) * np.exp(-t / .012)) * np.clip((d - t) / .05, 0, 1)
@cache
def bass(m, d=.3):  # a jelly bass: slides up into the note
    t = tt(d); p = 2 * np.pi * np.cumsum(hz(m) * (1 - .22 * np.exp(-t / .03))) / SR
    return np.tanh(1.7 * (np.sin(p) + .3 * np.sin(2 * p))) * np.minimum(1, t / .006) * np.exp(-t / (d * .9)) * np.clip((d - t) / .04, 0, 1)
@cache
def bell(m, d=1.2): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .09) + .2 * np.sin(4 * np.pi * f * t)) * np.exp(-t / (d / 4)) * np.clip((d - t) / .05, 0, 1)
@cache
def saw(m, d, cut, a=.006, r=.06): t = tt(d); return filt(sum(2 * ((hz(m) * 2 ** (c / 1200) * t + p) % 1) - 1 for c, p in ((-8, .1), (0, .5), (9, .8))) / 3, "low", cut) * np.minimum(1, t / a) * np.clip((d - t) / r, 0, 1)
def sweep(d, a, b, up=True):
    n = int(SR * d); x = rng.standard_normal(n); p = np.arange(n) / n; k = 14; c = np.geomspace(a, b, k); pos = p * (k - 1)
    y = sum(filt(x, "band", [c[i] / 1.25, min(c[i] * 1.25, 22000)]) * np.clip(1 - np.abs(pos - i), 0, 1) for i in range(k))
    return y * (p ** 2 * np.clip((1 - p) / .02, 0, 1) if up else np.sin(np.pi * p ** .6) ** 1.5)
def boom(t, g): x = tt(1.4); add(fx, t, np.sin(2 * np.pi * (40 * x + 3.5 * (1 - np.exp(-x / .05)))) * np.exp(-x / .32) * np.clip((1.4 - x) / .1, 0, 1), g)

C_, AM, F_, G_ = (36, (60, 64, 67)), (33, (57, 60, 64)), (41, (60, 65, 69)), (43, (59, 62, 67)); kicks = []
def groove(t0, t1, b, chords, level):
    """b: seconds a beat. level 1: plucks and bass; 2: + drums; 3: + pads and a tune on top."""
    s = b / 2; n = round((t1 - t0) / s)
    for i in range(n):
        t = t0 + i * s; root, ch = chords[i // 8 % len(chords)]; k = [0, None, 1, 2, None, 1, 2, 1][i % 8]
        if k is not None: add(music, t, pluck(ch[k] + 12), .24 * rng.uniform(.85, 1.1), .35 * (-1) ** i, .25)
        if i % 8 in (0, 3, 4, 6): add(music, t, bass(root + (12 if i % 8 == 3 else 0), s * 1.1), .4)
        if i % 2 == 0: kicks.append(t)
        if level > 1:
            if i % 4 == 2: add(music, t, filt(noise(.17, .045), "band", [950, 4400]), .4, send=.3)
            add(music, t + s / 2, filt(noise(.05, .008), "high", 7600), .07, .3); add(music, t, filt(noise(.05, .014), "high", 7600), .13 if i % 2 else .05, .3)
        if level > 2:
            if i % 4 == 0:
                for m in ch: add(music, t, saw(m, min(b * 2, t1 - t), 1900, .02, .12), .055, send=.3)
            add(music, t, bell((79, 76, 72, 76, 79, 81, 79, 76)[i % 8], .6), .075, -.3 * (-1) ** i, .5)
# 0-1.6: a heartbeat against the clock, then the burst
for i in range(-1, 6): add(music, i * .27, bass(33 if i < 4 else 32, .2), .5); add(music, i * .27, filt(noise(.03, .006), "band", [2500, 7000]), .25, .3 * (-1) ** i)
for t in (-.53, 0, .54, 1.08): kicks.append(t)
for m in (57, 60, 63): add(music, -.5, saw(m, 2.05, 1100, .05, .06), .07, send=.4)
add(fx, .5, sweep(1.1, 280, 7000), .5, send=.2); boom(1.6, .95); add(fx, 1.6, filt(noise(1.1, .2), "high", 2200), .26, send=.5)
for m in (48, 60, 64, 67, 72): add(music, 1.6, saw(m, 1.7, 2400, .01, .7), .08, send=.5)
for i, m in enumerate((72, 76, 79, 84, 88)): add(music, 1.7 + i * .12, bell(m, 1), .1, (i - 2) * .3, .6)
add(fx, 3.2, sweep(.4, 500, 5000), .3)
groove(3.6, 9.6, .6, [C_, AM], 1); groove(9.6, 13.8, .6, [F_, G_], 2); groove(13.8, 17.7, .6, [C_, AM], 3)
# stuck: the music holds its breath until the shake; then the jar fills up
for i in range(3): add(music, 17.7 + i * .27, pluck(55 + i), .3)
groove(18.6, 21.3, .6, [F_, G_], 2)
for i in range(11): t = 21.3 + i * .27; add(music, t, bass(33 + i // 4, .2), .34 + .02 * i); add(music, t, filt(noise(.03, .006), "band", [2500, 7000]), .14 + .012 * i, .3 * (-1) ** i)
kicks += [21.3, 21.84, 22.38, 22.92, 23.46]; add(fx, 23.55, sweep(.93, 280, 6200), .5, send=.2)
groove(24.5, 30, .55, [C_, G_, AM], 3)
# the name: a note for every letter, then pop; the card with the address
for n, m in enumerate((60, 64, 67, 72, 76, 72, 76, 79, 84, 88)): add(music, 30.16 + n * .07, pluck(m), .3, (n % 5 - 2) * .25, .4); add(fx, 30.16 + n * .07, kick(.12, 260, 90), .22)
for m in (48, 60, 64, 67): add(music, 30.86, saw(m, .95, 1800, .02, .1), .08, send=.4)
kicks += [30.0, 30.95, 31.5]; add(fx, 30.95, bell(84, .5), .12, send=.4); add(fx, 31.3, sweep(.82, 300, 7000), .5, send=.15)
HIT = CARD + .06; ad = lambda s: HIT + s / 1.35; PRESS = ad(2.45)  # the same clock as outro.html
for i in range(7): add(fx, 31.86 + i * .03, kick(.06, 700 - 60 * i, 250), .2, (i % 3 - 1) * .4)
boom(HIT, .8); add(fx, HIT, filt(noise(1.1, .22), "high", 2500), .24, send=.5)
groove(HIT, HIT + 3.3, .55, [F_, G_], 3); kicks.append(HIT + 3.3)
for m in (36, 48, 60, 64, 67, 72): add(music, HIT + 3.3, saw(m, DUR - HIT - 3.3 + .2, 2200, .01, .5), .08, send=.4)
for k, m in ((.70, 72), (.78, 76), (.86, 79)): add(fx, ad(k), bell(m, .5), .15, send=.4)
for k in range(9): add(fx, ad(1.3 + .11 * k), filt(noise(.03, .006), "band", [1700, 6500]), .5, (k % 3 - 1) * .2); add(fx, ad(1.3 + .11 * k), kick(.05, 420, 190), .16)
add(fx, PRESS, kick(.12, 380, 110), .5)
for k, m in enumerate((72, 76, 79, 84, 88)): add(fx, PRESS + .05 + k * .055, bell(m, 1.1), .17, (k - 2) * .3, .6)
duck = np.ones(len(music)); n = int(SR * .19)
for k in kicks: i = int((k + T0) * SR); duck[i:i + n] = np.minimum(duck[i:i + n], .42 + .58 * np.arange(n) / n)
music *= duck[:, None]
for k in kicks: add(music, k, kick(), .55)
for k in ("melt", "wall", "combo", "full"): add(fx, AT[k] - .1, sweep(.24, 900, 4200, False), .3)

# the game itself
for name, t in AT.items():
    x = np.fromfile(HERE / "build" / "sfx" / f"{name}.f32", np.float32).reshape(-1, 2).astype(float); x = x[: int((LEN[name] + .15) * SR)].copy(); x[-4800:] *= np.linspace(1, 0, 4800)[:, None]
    add(game, t, x, .35 if name == "title" else 1)

ir = rng.standard_normal((int(SR * 1.2), 2)) * np.exp(-tt(1.2) / .26)[:, None]
room = np.stack([fftconvolve(filt(wet[:, c], "high", 260), ir[:, c])[: len(wet)] for c in (0, 1)], 1) * .02
level = lambda x: 20 * np.log10(np.sqrt((x[:N] ** 2).mean()))
for name, m, f, a, top in (("full", .6, .5, 1.0, .86), ("bed", .34, .32, .72, .6)):
    x = ((music + room) * m + fx * f + game * a)[:N]; x[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]; x = np.tanh(x * 1.1) / 1.1
    x *= top / np.abs(x).max(); wavfile.write(HERE / "build" / f"{name}.wav", SR, (x * 32767).astype(np.int16)); print(name, "rms %.1f dB" % level(x))
print("music %.1f  effects %.1f  game %.1f dB" % (level(music * .6), level(fx * .5), level(game)))
print("game by scene", {k: round(float(level(np.r_[game[int((t + T0) * SR):int((t + T0 + LEN[k]) * SR)], np.zeros((0, 2))])), 1) for k, t in AT.items()})
