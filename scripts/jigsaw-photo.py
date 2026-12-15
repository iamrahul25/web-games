"""
Prepares photos for the Jigsaw game (public/jigsaw).

Cuts the photo to 4:3 (3:4 when it is upright) and writes two files: art/<id>.webp, which the pieces are cut from, and
art/<id>-s.webp, the small one in the list of puzzles.

To add a puzzle:
  1. python scripts/jigsaw-photo.py <id> <photo> [--at 0.5]
     --at moves the cut: 0 keeps the left (or top) of the photo, 1 the right (or bottom).
  2. Add a line with the same id at the END of public/jigsaw/pictures.js. Stars are saved by position, so never reorder.
  3. Raise the number of levels for "jigsaw" in src/games/registry.ts and backend/src/games.js.
  4. npm run check:jigsaw

Use only photos that are free to use (CC0 or public domain). Needs Pillow.
"""
import argparse
from pathlib import Path

from PIL import Image, ImageOps

OUT = Path(__file__).resolve().parent.parent / "public" / "jigsaw" / "art"
LONG, SHORT = 1600, 1200

p = argparse.ArgumentParser()
p.add_argument("id")
p.add_argument("photo")
p.add_argument("--at", type=float, default=0.5)
a = p.parse_args()

im = ImageOps.exif_transpose(Image.open(a.photo)).convert("RGB")
size = (LONG, SHORT) if im.width >= im.height else (SHORT, LONG)
if im.width < size[0] * 0.75 or im.height < size[1] * 0.75:
    print(f"warning: {im.width}x{im.height} is small, the pieces will look soft")
im = ImageOps.fit(im, size, Image.LANCZOS, centering=(a.at, a.at))
OUT.mkdir(parents=True, exist_ok=True)
im.save(OUT / f"{a.id}.webp", quality=78, method=6)
im.resize((size[0] // 4, size[1] // 4), Image.LANCZOS).save(OUT / f"{a.id}-s.webp", quality=74, method=6)
print(a.id, size, (OUT / f"{a.id}.webp").stat().st_size // 1024, "KB")
