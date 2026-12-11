"""Cut the Snapfit art sheets into single pictures.

Each sheet (made with an image generator) is a 2x2 grid of four objects on plain white. For every quadrant this keys
out the white background (only white connected to the edge, so white parts inside an object stay), trims, centres the
object on a square with a little margin and writes public/snapfit/art/<theme>-<k>.webp (k: 0 top-left, 1 top-right,
2 bottom-left, 3 bottom-right).

Usage: python scripts/snapfit-art.py <folder with 01-farm.png ... 10-magic.png>
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "public" / "snapfit" / "art"
OUT.mkdir(parents=True, exist_ok=True)
SIZE = 384


def cut(q: Image.Image) -> Image.Image:
    a = np.asarray(q.convert("RGB")).astype(np.int16)
    white = a.min(axis=2)
    spread = a.max(axis=2) - white
    near = (white >= 236) & (spread <= 14)
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # enclosed gaps (e.g. between two cherry stems): flat, pure white patches of some size are background too;
    # shaded white parts of an object (wool, a helmet) are never this flat
    flat = (white >= 248) & (spread <= 6)
    lab3, n3 = ndimage.label(flat & ~bg)
    for i in range(1, n3 + 1):
        m = lab3 == i
        if m.sum() >= a.shape[0] * a.shape[1] * 0.002 and white[m].std() < 1.6:
            bg |= ndimage.binary_dilation(m, iterations=1) & near
    # soft edge: object pixels next to the background fade by how white they are
    ring = ndimage.binary_dilation(bg, iterations=2) & ~bg
    alpha = np.where(bg, 0, 255).astype(np.float32)
    soft = np.clip((255 - white) / (255 - 200) * 255, 0, 255)
    alpha[ring] = np.minimum(alpha[ring], soft[ring])
    alpha = ndimage.gaussian_filter(alpha, 0.6)
    # drop specks
    solid = alpha > 40
    lab2, n = ndimage.label(solid)
    if n > 1:
        sizes = ndimage.sum(solid, lab2, range(1, n + 1))
        keep = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s >= sizes.max() * 0.02])
        alpha[~ndimage.binary_dilation(keep, iterations=2)] = 0
    rgba = np.dstack([a.astype(np.uint8), alpha.astype(np.uint8)])
    im = Image.fromarray(rgba, "RGBA")
    box = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    im = im.crop(box)
    w, h = im.size
    side = int(max(w, h) * 1.1)
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.paste(im, ((side - w) // 2, (side - h) // 2))
    return sq.resize((SIZE, SIZE), Image.LANCZOS)


for f in sorted(SRC.glob("*.png")):
    theme = f.stem.split("-", 1)[1]
    sheet = Image.open(f)
    W, H = sheet.size
    for k, (x, y) in enumerate([(0, 0), (1, 0), (0, 1), (1, 1)]):
        q = sheet.crop((x * W // 2, y * H // 2, (x + 1) * W // 2, (y + 1) * H // 2))
        out = OUT / f"{theme}-{k}.webp"
        cut(q).save(out, "WEBP", quality=88, method=6)
        print(out.name)
