#!/usr/bin/env python3
"""Character widths from a TrueType font, for the PowerPoint layout grid.

Reads cmap (format 4) and hmtx directly, so it needs no extra packages.
Carlito has the same character widths as Calibri, the font the PowerPoint
export uses.

  python3 tools/font_metrics.py            # writes web-app/server/services/fontMetrics.json
  from font_metrics import load_widths      # used by tools/check_pptx_grid.py
"""
import json, os, struct, sys

FONT_DIR = '/Applications/LibreOffice.app/Contents/Resources/fonts/truetype'
OUT = os.path.join(os.path.dirname(__file__), '..', 'web-app', 'server', 'services', 'fontMetrics.json')
CHARS = [chr(c) for c in range(32, 383)] + list('–—‘’“”•…→≤≥×')


def load_widths(path):
    """Advance width of each character in CHARS, in ems."""
    data = open(path, 'rb').read()
    n = struct.unpack('>H', data[4:6])[0]
    tables = {}
    for i in range(n):
        tag, _, off, ln = struct.unpack('>4sIII', data[12 + 16 * i: 28 + 16 * i])
        tables[tag.decode()] = (off, ln)
    head = tables['head'][0]; upem = struct.unpack('>H', data[head + 18: head + 20])[0]
    hhea = tables['hhea'][0]; nhm = struct.unpack('>H', data[hhea + 34: hhea + 36])[0]
    hmtx = tables['hmtx'][0]
    adv = [struct.unpack('>H', data[hmtx + 4 * i: hmtx + 4 * i + 2])[0] for i in range(nhm)]
    cmap = tables['cmap'][0]
    sub = None
    for i in range(struct.unpack('>H', data[cmap + 2: cmap + 4])[0]):
        pid, eid, off = struct.unpack('>HHI', data[cmap + 4 + 8 * i: cmap + 12 + 8 * i])
        if pid == 3 and eid == 1:
            sub = cmap + off
    seg2 = struct.unpack('>H', data[sub + 6: sub + 8])[0]; segs = seg2 // 2
    ends = struct.unpack(f'>{segs}H', data[sub + 14: sub + 14 + seg2])
    p = sub + 16 + seg2
    starts = struct.unpack(f'>{segs}H', data[p: p + seg2])
    deltas = struct.unpack(f'>{segs}h', data[p + seg2: p + 2 * seg2])
    ro_pos = p + 2 * seg2
    ros = struct.unpack(f'>{segs}H', data[ro_pos: ro_pos + seg2])

    def glyph(c):
        for k in range(segs):
            if starts[k] <= c <= ends[k]:
                if ros[k] == 0:
                    return (c + deltas[k]) & 0xFFFF
                a = ro_pos + 2 * k + ros[k] + 2 * (c - starts[k])
                g = struct.unpack('>H', data[a: a + 2])[0]
                return (g + deltas[k]) & 0xFFFF if g else 0
        return 0

    out = {}
    for ch in CHARS:
        g = glyph(ord(ch))
        out[ch] = round(adv[min(g, nhm - 1)] / upem, 4)
    return out


if __name__ == '__main__':
    widths = {'regular': load_widths(os.path.join(FONT_DIR, 'Carlito-Regular.ttf')),
              'bold': load_widths(os.path.join(FONT_DIR, 'Carlito-Bold.ttf'))}
    with open(OUT, 'w') as fh:
        json.dump({'source': 'Carlito (Calibri-compatible widths), ems', **widths}, fh, ensure_ascii=False, separators=(',', ':'))
    r = widths['regular']
    print('written', os.path.relpath(OUT), '| space', r[' '], 'a', r['a'], 'M', r['M'], 'avg a-z',
          round(sum(r[c] for c in 'abcdefghijklmnopqrstuvwxyz') / 26, 3))
