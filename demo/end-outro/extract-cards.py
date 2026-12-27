"""Turns every live game's animated card into numbered JPEG frames (20 per second) for the wall in scene.html."""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
SRC = HERE.parents[1] / "public" / "cards" / "gameplay"
OUT = HERE / "build" / "cards"
FPS, SECONDS = 20, 3.2


def one(path):
    out = OUT / path.stem
    out.mkdir(parents=True, exist_ok=True)
    im = Image.open(path)
    starts, t = [], 0
    for i in range(im.n_frames):
        im.seek(i)
        im.load()
        starts.append(t)
        t += im.info.get("duration", 50) or 50
    # Start a third of the way in: many clips open on a still board.
    first, n, last = t * 0.33, int(FPS * SECONDS), -1
    want = [((first + k * 1000 / FPS) % t) for k in range(n)]
    need = {}
    for k, w in enumerate(want):
        need.setdefault(max(i for i, s in enumerate(starts) if s <= w), []).append(k)
    for i in sorted(need):
        im.seek(i)
        rgb = im.convert("RGB").resize((468, 360), Image.LANCZOS)
        for k in need[i]:
            rgb.save(out / f"{k}.jpg", quality=88)
    return path.stem


if __name__ == "__main__":
    with ProcessPoolExecutor(4) as ex:
        names = list(ex.map(one, sorted(SRC.glob("*.webp"))))
    (HERE / "build" / "cards.json").write_text(json.dumps(names))
    print(len(names), "cards")
