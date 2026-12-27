"""Packs the frames of render.py: public/media/objects/<slug>.webp (still, facing the viewer), <slug>-turn.webp (all
frames side by side) and assets/objects/<slug>.png (for the OG images; next/og cannot read WebP).

python pack.py <frames-dir>    # needs Pillow
"""
import sys
from pathlib import Path

from PIL import Image

src = Path(sys.argv[1])
root = Path(__file__).resolve().parents[2]
web, og = root / 'public/media/objects', root / 'assets/objects'
for d in (web, og):
    d.mkdir(parents=True, exist_ok=True)
for slug in sorted({p.stem.rsplit('_', 1)[0] for p in src.glob('*_*.png')}):
    frames = [Image.open(p).convert('RGBA') for p in sorted(src.glob(f'{slug}_*.png'))]
    size = frames[0].width
    sheet = Image.new('RGBA', (size * len(frames), size))
    for i, f in enumerate(frames):
        sheet.paste(f, (i * size, 0))
    sheet.save(web / f'{slug}-turn.webp', quality=74, alpha_quality=80, method=6)
    still = frames[len(frames) // 2]
    still.save(web / f'{slug}.webp', quality=84, method=6)
    still.save(og / f'{slug}.png', optimize=True)
    print(slug, len(frames), *(f'{(d / n).stat().st_size // 1024} KB' for d, n in ((web, f'{slug}.webp'), (web, f'{slug}-turn.webp'), (og, f'{slug}.png'))))
