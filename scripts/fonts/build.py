"""Builds the site's font files from the Google Fonts originals (SIL OFL 1.1).

    pip install fonttools brotli
    python scripts/fonts/build.py <dir>    # <dir> holds Gabarito.ttf and Figtree.ttf (variable, github.com/google/fonts, ofl/)

Writes public/fonts/*.woff2 and assets/fonts/{Gabarito-Bold,Figtree-SemiBold}.ttf (OG images).
"""
import sys
from io import BytesIO
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src, root = Path(sys.argv[1]), Path(__file__).resolve().parents[2]
chars = [*range(0x20, 0x7F), *range(0xA0, 0x100), *map(ord, 'ĞğİıŞşŒœŸ–—‘’“”„•…‹›€™−×')]


def write(font, out, flavor=None):
    o = subset.Options()
    o.flavor, o.layout_features, o.notdef_outline = flavor, ['kern', 'liga', 'locl', 'ccmp', 'mark', 'mkmk', 'tnum'], True
    s = subset.Subsetter(o)
    s.populate(unicodes=chars)
    s.subset(font)
    font.flavor = flavor
    font.save(root / out)


def cut(name, **axes):
    buf = BytesIO()
    instancer.instantiateVariableFont(TTFont(src / f'{name}.ttf', recalcTimestamp=False), axes).save(buf)
    buf.seek(0)
    return TTFont(buf, recalcTimestamp=False)


write(cut('Gabarito', wght=(500, 800)), 'public/fonts/Gabarito-Variable.woff2', 'woff2')
write(TTFont(src / 'Figtree.ttf', recalcTimestamp=False), 'public/fonts/Figtree-Variable.woff2', 'woff2')
write(cut('Gabarito', wght=700), 'assets/fonts/Gabarito-Bold.ttf')
write(cut('Figtree', wght=600), 'assets/fonts/Figtree-SemiBold.ttf')
