"""Music, effects and voice for the outro, timed from timeline.json -> build/audio.wav (48 kHz stereo)."""
import json
from math import gcd
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

HERE = Path(__file__).parent
T = json.loads((HERE / "timeline.json").read_text())
SR, DUR = 48000, T["duration"]
N = int(SR * DUR)
rng = np.random.default_rng(7)
HIT, RATE = T["adStart"], T["adRate"]
ad = lambda s: HIT + s / RATE  # a moment on /video-ad's own clock
ENTER = ad(2.45)
music, fx, voice, wet = (np.zeros((N + SR * 3, 2)) for _ in range(4))
f = lambda midi: 440 * 2 ** ((midi - 69) / 12)
tt = lambda d: np.arange(int(SR * d)) / SR


def filt(x, kind, hz, order=2):
    return sosfilt(butter(order, hz, kind, fs=SR, output="sos"), x, axis=0)


def add(bus, t, x, gain=1.0, pan=0.0, send=0.0):
    i = int(round(t * SR))
    if x.ndim == 1:
        x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    x = x[: len(bus) - i] * gain
    bus[i:i + len(x)] += x
    if send:
        wet[i:i + len(x)] += x * send


def kick(d=0.32, top=170, low=48):
    t = tt(d)
    return np.sin(2 * np.pi * (low * t + (top - low) * 0.028 * (1 - np.exp(-t / 0.028)))) * np.exp(-t / 0.11) * np.minimum(1, (d - t) / 0.02)


def noise(d, decay):
    t = tt(d)
    return rng.standard_normal(len(t)) * np.exp(-t / decay)


def saw(midi, d, cut, attack=0.005, release=0.06):
    t = tt(d)
    x = sum(2 * ((f(midi) * 2 ** (c / 1200) * t + p) % 1) - 1 for c, p in ((-9, .1), (0, .5), (8, .8))) / 3
    return filt(x, "low", cut) * np.minimum(1, t / attack) * np.clip((d - t) / release, 0, 1)


def bell(midi, d=0.9):
    t = tt(d)
    return (np.sin(2 * np.pi * f(midi) * t) + .35 * np.sin(2 * np.pi * f(midi) * 2.76 * t) * np.exp(-t / .08) + .25 * np.sin(4 * np.pi * f(midi) * t)) * np.exp(-t / (d / 4)) * np.clip((d - t) / .05, 0, 1)


def sweep(d, a, b, up=True):
    """Noise whose pitch glides from a to b Hz: a whoosh or a riser."""
    n, x = int(SR * d), rng.standard_normal(int(SR * d))
    out, lo, bp = np.zeros(n), 0.0, 0.0
    hz = a * (b / a) ** (np.arange(n) / n)
    k = 2 * np.sin(np.pi * np.minimum(hz, 7500) / SR)
    for i in range(n):
        lo += k[i] * bp
        bp += k[i] * (x[i] - lo - 0.55 * bp)
        out[i] = bp
    p = np.arange(n) / n
    return out * (p ** 2.2 * np.clip((1 - p) / .03, 0, 1) if up else np.sin(np.pi * p ** .6) ** 1.5) * .5


# ---- Music: 144 BPM, F major. A bright run-up, a held breath while the games gather, then the drop on the logo.
BEAT = 60 / 144
S = BEAT / 4
def arp(t0, t1, chords, gain, cut):
    i = 0
    while t0 + i * S < t1 - 0.01:
        ch = chords[int(i * S / (BEAT * 2)) % len(chords)]
        add(music, t0 + i * S, saw(ch[(0, 1, 2, 1)[i % 4]] + (12 if i % 8 > 3 else 0), S * 1.5, cut), gain, pan=.45 * (-1) ** i, send=.25)
        i += 1

F_, C_, DM, BB = (65, 69, 72), (64, 67, 72), (62, 65, 69), (62, 65, 70)
start = HIT - 6 * BEAT  # six beats land exactly on the hit
kicks = [0.0, *[start + i * BEAT for i in range(1, 5)]]
arp(start, HIT - BEAT, [DM, BB, C_], .16, 3200)
for i, (root, ch) in enumerate([(38, DM), (46, BB), (36, C_)]):
    t0, d = max(0, start + i * 2 * BEAT), 2 * BEAT
    for m in ch: add(music, t0, saw(m, d, 1500, .02, .1), .07, send=.3)
    add(music, t0, saw(root, d * .95, 420), .32)
# After the drop: F, Bb, C, then a long F to end on
tail = [(41, F_, 2), (46, BB, 2), (36, C_, 1), (41, (65, 69, 72, 77), 0)]
t0 = HIT
for root, ch, beats in tail:
    d = beats * BEAT if beats else DUR + .2 - t0
    for m in ch: add(music, t0, saw(m, d, 2300, .01, .35 if not beats else .08), .085, send=.4)
    add(music, t0, saw(root, d * .96, 460, release=.3 if not beats else .05), .34)
    if beats: kicks += [t0 + k * BEAT for k in range(beats)]
    last = t0; t0 += d
kicks.append(last)
arp(HIT, last, [F_, BB, C_], .15, 4200)
duck = np.ones(len(music)); n = int(SR * .2)
for k in kicks:
    i = int(k * SR); duck[i:i + n] = np.minimum(duck[i:i + n], .35 + .65 * np.arange(n) / n)
music *= duck[:, None]
for k in kicks: add(music, k, kick(), .62)
clap = filt(noise(.18, .045), "band", [900, 4200])
for k in (start + 2 * BEAT, start + 4 * BEAT, HIT + BEAT, HIT + 3 * BEAT): add(music, k, clap, .5, send=.35)
i = 0
while start + i * S * 2 < last:
    k = start + i * S * 2
    if k >= 0 and not HIT - BEAT < k < HIT - .01: add(music, k, filt(noise(.05, .014), "high", 7500), .2 if i % 2 else .1, pan=.25)
    i += 1

# ---- Effects, each on the thing you see
add(fx, 0, sweep(.7, 2600, 260, up=False), .75, send=.2)                                  # pull back from the first card
for k in range(14): add(fx, T["countFrom"] + (T["countTo"] - T["countFrom"]) * (k / 14) ** 1.6, bell(84 + k % 3, .07), .06)  # count-up ticks
for m in (81, 88): add(fx, T["countTo"] - .02, bell(m, .7), .17, send=.5)                  # the + lands
add(fx, T["gather"] - .1, sweep(HIT - T["gather"] + .1, 300, 7000), 1.0, send=.15)          # games rush in
boom = tt(1.3); add(fx, HIT, np.sin(2 * np.pi * (42 * boom + 3.2 * (1 - np.exp(-boom / .05)))) * np.exp(-boom / .3) * np.clip((1.3 - boom) / .1, 0, 1), .75)
add(fx, HIT, filt(noise(1.1, .22), "high", 2500), .26, send=.5)                            # crash
for k, m in ((.70, 77), (.78, 81), (.86, 84)): add(fx, ad(k), bell(m, .5), .15, send=.4)   # three logo buttons
for k in range(9):                                                                         # keys
    p = (k % 3 - 1) * .2
    add(fx, ad(1.3 + .11 * k), filt(noise(.03, .006), "band", [1700, 6500]), .5, p); add(fx, ad(1.3 + .11 * k), kick(.05, 420, 190), .16, p)
add(fx, ENTER, kick(.12, 380, 110), .5); add(fx, ENTER, filt(noise(.05, .01), "band", [1100, 5000]), .55)
for k, m in enumerate((77, 81, 84, 89, 93)): add(fx, ENTER + .05 + k * .055, bell(m, 1.1), .17, pan=(k - 2) * .3, send=.6)
add(fx, ENTER - .02, sweep(.55, 500, 3800, up=False), .5, send=.2)                         # games burst back in
for k in range(3): add(fx, ENTER + (.34 + .1 * k), bell(89 + 2 * k, .16), .07, pan=(k - 1) * .4)

# ---- Voice
for v in T["voice"]:
    r, x = wavfile.read(HERE / "build" / "voice" / v["file"])
    x = x.astype(float) / 32768
    g = gcd(SR, r); x = filt(resample_poly(x if x.ndim == 1 else x.mean(1), SR // g, r // g), "high", 90)
    x = x + .35 * filt(x, "high", 3500)                         # a little air
    env = np.sqrt(fftconvolve(x ** 2, np.ones(960) / 960, "same").clip(1e-9))
    x = x * np.where(env > .12, (env / .12) ** -.45, 1)         # even out loud and soft words
    add(voice, v["at"], np.stack([x, x], 1) / np.abs(x).max() * .8, 1)

ir = rng.standard_normal((int(SR * 1.1), 2)) * np.exp(-tt(1.1) / .22)[:, None]
room = np.stack([fftconvolve(filt(wet[:, c], "high", 250), ir[:, c])[: len(wet)] for c in (0, 1)], 1) * .022
v = np.abs(voice).max(1)
under = 1 - .58 * np.clip(fftconvolve(v, np.ones(7200) / 7200, "same") * 9, 0, 1)
bed = (music * .8 + room) * under[:, None] + fx * (.45 + .55 * under)[:, None]
mix = (bed * .62 + voice * 1.05)[:N]
fade = int(SR * .35); mix[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade))[:, None]
mix = np.tanh(mix * 1.15) / 1.15
print("voice over bed while speaking: %.1f dB" % (20 * np.log10(np.sqrt((voice[:N][v[:N] > .1] ** 2).mean()) * 1.05 / np.sqrt(((bed[:N] * .62)[v[:N] > .1] ** 2).mean()))))
wavfile.write(HERE / "build" / "audio.wav", SR, (mix / np.abs(mix).max() * .95 * 32767).astype(np.int16))
