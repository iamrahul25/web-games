"""Contact sheet of build/stills for a quick look."""
from pathlib import Path
from PIL import Image
d = Path(__file__).parent / "build"
fs = sorted((d / "stills").glob("*.jpg"), key=lambda p: float(p.stem))
cols = 7
s = Image.new("RGB", (cols * 280, -(-len(fs) // cols) * 490))
for i, f in enumerate(fs):
    s.paste(Image.open(f).resize((270, 480)), (i % cols * 280, i // cols * 490))
s.save(d / "sheet.jpg", quality=90)
