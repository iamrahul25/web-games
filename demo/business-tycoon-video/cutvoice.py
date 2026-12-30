"""The spoken pieces of a take: build/voice/v<n>.wav -> list of (start, end), split at pauses."""
import sys
import numpy as np
from scipy.io import wavfile
def pieces(v, gap=.11, floor=-38):
    sr, x = wavfile.read(f"build/voice/v{v}.wav"); x = x.astype(float) / 32768; n = sr // 200
    r = 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-9); on = np.flatnonzero(r > floor); out = []
    for i in on:
        t = i * n / sr
        if out and t - out[-1][1] < gap: out[-1][1] = t + n / sr
        else: out.append([t, t + n / sr])
    return [(round(a, 2), round(b, 2)) for a, b in out if b - a > .08]
if __name__ == "__main__":
    for v in sys.argv[1:]: print(v, [(i, *p, round(p[1] - p[0], 2)) for i, p in enumerate(pieces(v))])
