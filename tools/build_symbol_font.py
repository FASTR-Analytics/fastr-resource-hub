#!/usr/bin/env python3
"""Build the slide engine's symbol font: the arrows, box-drawing, shapes and
check marks Poppins lacks, cut from DejaVu Sans and renamed "Deck Symbols".

    python3 tools/build_symbol_font.py /path/to/dejavu/ttf/dir

Needs fontTools. Writes resources/fonts/symbols/DeckSymbols-{Regular,Bold}.ttf
and copies LICENSE_DEJAVU next to them. The DejaVu/Bitstream Vera licence
allows modified copies under a name without "Bitstream" or "Vera".
"""
import os
import shutil
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

RANGES = [
    (0x2190, 0x21FF),  # arrows
    (0x2200, 0x22FF),  # maths operators (⋮)
    (0x2500, 0x257F),  # box drawing
    (0x2580, 0x259F),  # blocks
    (0x25A0, 0x25FF),  # geometric shapes (▾)
    (0x2600, 0x26FF),  # misc symbols (☐)
    (0x2700, 0x27BF),  # dingbats (✓ ✕ ✎)
]
FAMILY = 'Deck Symbols'


def build(src: str, dst: str, style: str) -> None:
    font = TTFont(src)
    cmap = font.getBestCmap()
    cps = [0x20] + [c for a, b in RANGES for c in range(a, b + 1) if c in cmap]
    opts = subset.Options()
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    opts.layout_features = ['*']
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=cps)
    sub.subset(font)
    full = f'{FAMILY} {style}' if style != 'Regular' else FAMILY
    ps = f"{FAMILY.replace(' ', '')}-{style}"
    names = {1: FAMILY, 2: style, 3: f'{ps};subset of DejaVu Sans', 4: full, 6: ps, 16: FAMILY, 17: style}
    for rec in list(font['name'].names):
        if rec.nameID in names:
            font['name'].removeNames(nameID=rec.nameID)
    for nid, val in names.items():
        font['name'].setName(val, nid, 3, 1, 0x409)
        font['name'].setName(val, nid, 1, 0, 0)
    font.save(dst)
    print(dst, len(cps), 'characters', os.path.getsize(dst), 'bytes')


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src_dir = sys.argv[1]
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = os.path.join(root, 'resources', 'fonts', 'symbols')
    os.makedirs(out, exist_ok=True)
    build(os.path.join(src_dir, 'DejaVuSans.ttf'), os.path.join(out, 'DeckSymbols-Regular.ttf'), 'Regular')
    build(os.path.join(src_dir, 'DejaVuSans-Bold.ttf'), os.path.join(out, 'DeckSymbols-Bold.ttf'), 'Bold')
    lic = os.path.join(src_dir, 'LICENSE_DEJAVU')
    if os.path.exists(lic):
        shutil.copy(lic, os.path.join(out, 'LICENSE_DEJAVU'))


if __name__ == '__main__':
    main()
