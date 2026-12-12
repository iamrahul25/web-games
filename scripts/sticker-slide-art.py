"""Cut the Sticker Slide art sheets into single die-cut stickers.

Each sheet (made with an image generator) is a 2x2 grid of four characters on plain white. For every quadrant this
keys out the white background (only white connected to the edge, so white parts inside a character stay), trims,
adds a thick white die-cut outline with a thin grey rim, centres it on a transparent square and writes
public/sticker-slide/art/NN.webp, numbered 00.. in reading order (sheet 01: 00-03, sheet 02: 04-07, ...).

Usage: python scripts/sticker-slide-art.py <folder with 01.png ... 13.png>
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "public" / "sticker-slide" / "art"
OUT.mkdir(parents=True, exist_ok=True)
SIZE = 560
WORK = 640  # quadrant is scaled to this before keying, so the outline width is the same for every sticker


def key(q: Image.Image) -> np.ndarray:
    a = np.asarray(q.convert("RGB")).astype(np.int16)
    white = a.min(axis=2)
    spread = a.max(axis=2) - white
    near = (white >= 236) & (spread <= 14)
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # enclosed flat white gaps (between legs, inside a handle) are background too
    flat = (white >= 248) & (spread <= 6)
    lab3, n3 = ndimage.label(flat & ~bg)
    for i in range(1, n3 + 1):
        m = lab3 == i
        if m.sum() >= a.shape[0] * a.shape[1] * 0.002 and white[m].std() < 1.6:
            bg |= ndimage.binary_dilation(m, iterations=1) & near
    ring = ndimage.binary_dilation(bg, iterations=2) & ~bg
    alpha = np.where(bg, 0, 255).astype(np.float32)
    soft = np.clip((255 - white) / (255 - 200) * 255, 0, 255)
    alpha[ring] = np.minimum(alpha[ring], soft[ring])
    alpha = ndimage.gaussian_filter(alpha, 0.6)
    solid = alpha > 40
    lab2, n = ndimage.label(solid)
    if n > 1:
        sizes = ndimage.sum(solid, lab2, range(1, n + 1))
        # bits of a neighbouring character poke in across the quadrant edge: drop small parts touching the edge
        border = set(np.unique(np.concatenate([lab2[0], lab2[-1], lab2[:, 0], lab2[:, -1]]))) - {0}
        keep = np.isin(lab2, [i + 1 for i, s in enumerate(sizes)
                              if s >= sizes.max() * 0.02 and not (i + 1 in border and s < sizes.max() * 0.3)])
        alpha[~ndimage.binary_dilation(keep, iterations=2)] = 0
    return np.dstack([a.astype(np.uint8), alpha.astype(np.uint8)])


def sticker(q: Image.Image) -> Image.Image:
    q = q.resize((WORK, WORK), Image.LANCZOS)
    rgba = key(q)
    # pad so the outline has room
    P = 40
    rgba = np.pad(rgba, ((P, P), (P, P), (0, 0)))
    obj = rgba[..., 3] > 110
    obj = ndimage.binary_fill_holes(obj)
    # outline: distance from the character, smoothed into a round die-cut
    dist = ndimage.distance_transform_edt(~obj)
    R = 15
    cut = ndimage.gaussian_filter((dist <= R).astype(np.float32), 2.2)
    cut_a = np.clip((cut - 0.5) * 6 + 0.5, 0, 1)
    rim = ndimage.gaussian_filter((dist <= R + 2.2).astype(np.float32), 2.2)
    rim_a = np.clip((rim - 0.5) * 6 + 0.5, 0, 1)
    h, w = obj.shape
    base = np.zeros((h, w, 4), np.float32)
    # thin grey rim, then the white card, then the character
    base[..., :3] = np.array([206, 200, 214], np.float32)
    base[..., 3] = rim_a
    white = np.zeros_like(base)
    white[..., :3] = 255
    white[..., 3] = cut_a
    base = over(white, base)
    char = rgba.astype(np.float32)
    char[..., 3] /= 255
    base = over(char, base)
    out = Image.fromarray(np.dstack([base[..., :3], base[..., 3] * 255]).clip(0, 255).astype(np.uint8), "RGBA")
    box = out.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    out = out.crop(box)
    w, h = out.size
    side = int(max(w, h) * 1.04)
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.paste(out, ((side - w) // 2, (side - h) // 2))
    return sq.resize((SIZE, SIZE), Image.LANCZOS)


def over(top: np.ndarray, bottom: np.ndarray) -> np.ndarray:
    ta, ba = top[..., 3:4], bottom[..., 3:4]
    oa = ta + ba * (1 - ta)
    rgb = (top[..., :3] * ta + bottom[..., :3] * ba * (1 - ta)) / np.maximum(oa, 1e-6)
    return np.dstack([rgb, oa[..., 0]])


n = 0
for f in sorted(SRC.glob("[0-9][0-9].png")):
    sheet = Image.open(f)
    W, H = sheet.size
    for x, y in [(0, 0), (1, 0), (0, 1), (1, 1)]:
        q = sheet.crop((x * W // 2, y * H // 2, (x + 1) * W // 2, (y + 1) * H // 2))
        out = OUT / f"{n:02d}.webp"
        sticker(q).save(out, "WEBP", quality=86, method=6)
        print(out.name)
        n += 1
