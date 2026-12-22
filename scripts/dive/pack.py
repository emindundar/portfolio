"""Packs the home page scene into public/media/dive (sprite sheets, one row of square frames each).

python pack.py <astro>/assets/art <render-dir> <portfolio>/public/media/dive
"""
import glob
import os
import sys

from PIL import Image

art, rendered, dst = sys.argv[1:]
os.makedirs(dst, exist_ok=True)
# Columns keep every sheet under the 4096 px texture limit of phones. Must match SHEETS in lib/dive.ts.
COLS = 8


def sheet(name, frames, size, quality=68):
    rows = -(-len(frames) // COLS)
    out = Image.new('RGBA', (COLS * size, rows * size))
    for k, f in enumerate(frames):
        out.paste(f.convert('RGBA').resize((size, size), Image.LANCZOS), (k % COLS * size, k // COLS * size))
    path = f'{dst}/{name}.webp'
    out.save(path, quality=quality, alpha_quality=80, method=6)
    print(name, len(frames), out.size, os.path.getsize(path) // 1024, 'KB')


def frames_of(path, step=1):
    im = Image.open(path)
    out = []
    for k in range(0, im.n_frames, step):
        im.seek(k)
        out.append(im.convert('RGBA'))
    return out


for pose, step in [('high', 1), ('low', 2), ('give', 1), ('gaze', 2), ('cheer', 1)]:
    sheet(pose, frames_of(f'{art}/{pose}.webp', step), 400)
sheet('props', [frames_of(f'{art}/h{i:02}.webp')[0] for i in range(1, 13)], 240)
eye = sorted(glob.glob(f'{rendered}/dive_*.png'))
if eye:
    sheet('eye', [Image.open(f) for f in eye], 512)
# Still for reduced motion and no JavaScript.
frames_of(f'{art}/hello.webp')[0].save(f'{dst}/still.webp', quality=85, method=6)
