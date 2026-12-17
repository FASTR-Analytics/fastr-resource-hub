#!/usr/bin/env python3
"""Check a PowerPoint export against the slide grid (redesign phase 3c).

Grid: margin M = 0.65 in, column gap M/2, row gap M/4, 12 columns x 12 rows
inside the margins (same numbers as web-app/server/services/pptxGrid.ts).

On every content slide (white or GFF Tone background) it lists:
  off-grid     text or picture not starting on a column and row edge, or text
               not ending on one (pictures may end where their shape puts them)
  margin       text or picture past the margins (colour blocks, lines and
               full-slide pictures may bleed)
  overlap      two text boxes or pictures on top of each other
  overflow     text taller than its box, measured with Poppins widths and the
               exact line spacing set in the file
  position     a title, kicker, locator, footer or page number in a different
               place from the same element on the other slides

Usage: python3 tools/check_pptx_grid.py deck.pptx [--list 20] [--strict]
"""
import argparse, collections, os, re, sys, zipfile
import xml.etree.ElementTree as ET

sys.path.insert(0, os.path.dirname(__file__))
from font_metrics import FONT_DIR, load_widths  # noqa: E402

EMU = 914400
SLIDE_W, SLIDE_H = 13.333, 7.5
M = 0.65; CG = M / 2; RG = CG / 2; COLS = ROWS = 12
COL_W = (SLIDE_W - 2 * M - (COLS - 1) * CG) / COLS
ROW_H = (SLIDE_H - 2 * M - (ROWS - 1) * RG) / ROWS
COL_L = [M + c * (COL_W + CG) for c in range(COLS)]
COL_R = [x + COL_W for x in COL_L]
ROW_T = [M + r * (ROW_H + RG) for r in range(ROWS)]
ROW_B = [y + ROW_H for y in ROW_T]
TOL = 0.02
LINE = 1.5        # Poppins' own line height, used when no exact spacing is set
# 'PlaceHolder 1' is the slide-number field pptxgenjs writes.
RUNNING = {'kicker', 'locator', 'footer', 'page', 'PlaceHolder 1'}   # running heads, in the margins by design
CHROME = {'title', 'kicker', 'locator', 'footer', 'page', 'PlaceHolder 1', 'footer-rule'}

NS = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
      'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
REL = '{http://schemas.openxmlformats.org/package/2006/relationships}'

W_REG = load_widths(os.path.expanduser('~/Library/Fonts/Poppins-Regular.ttf'))
W_BOLD = load_widths(os.path.expanduser('~/Library/Fonts/Poppins-Bold.ttf'))


def near(v, edges):
    return any(abs(v - e) <= TOL for e in edges)


def width_in(text, size, bold):
    t = W_BOLD if bold else W_REG
    return sum(t.get(ch, 0.5) for ch in text) * size / 72


def wrap_lines(runs, width):
    """runs: [(text, size, bold)] of one paragraph -> (lines, line height in)."""
    words = []
    for text, size, bold in runs:
        for w in re.split(r'(\s+)', text):
            if w and not w.isspace():
                words.append((w, size, bold))
    if not words:
        size = runs[0][1] if runs else 18
        return 1, size * LINE / 72
    lines, used = 1, 0.0
    for w, size, bold in words:
        ww = width_in(w, size, bold); sp = width_in(' ', size, bold)
        if used == 0:
            used = ww
        elif used + sp + ww <= width + 1e-3:
            used += sp + ww
        else:
            lines += 1; used = ww
    size = max(s for _, s, _ in words)
    return lines, size * LINE / 72


def slide_paths(z):
    pres = ET.fromstring(z.read('ppt/presentation.xml'))
    rels = ET.fromstring(z.read('ppt/_rels/presentation.xml.rels'))
    target = {r.get('Id'): r.get('Target') for r in rels.iter(f'{REL}Relationship')}
    out = []
    for s in pres.find('p:sldIdLst', NS):
        t = target[s.get(f"{{{NS['r']}}}id")]
        out.append('ppt/' + t.lstrip('/').replace('ppt/', '') if not t.startswith('/') else t.lstrip('/'))
    return out


def is_white(root):
    if root.find('.//p:bg//a:blip', NS) is not None:
        return False                      # picture background: cover or section
    bg = root.find('.//p:bg//a:srgbClr', NS)
    return bg is None or bg.get('val', '').upper() in ('FFFFFF', 'FEF7F1')


def shapes(root):
    for el in root.iter():
        tag = el.tag.split('}')[1]
        if tag not in ('sp', 'pic', 'cxnSp'):
            continue
        nv = el.find('.//p:cNvPr', NS)
        xfrm = el.find('.//a:xfrm', NS)
        if xfrm is None or xfrm.find('a:off', NS) is None:
            continue
        off, ext = xfrm.find('a:off', NS), xfrm.find('a:ext', NS)
        x, y = int(off.get('x')) / EMU, int(off.get('y')) / EMU
        w, h = int(ext.get('cx')) / EMU, int(ext.get('cy')) / EMU
        text = ''.join(t.text or '' for t in el.iter(f"{{{NS['a']}}}t"))
        geom = el.find('.//a:prstGeom', NS)
        kind = 'picture' if tag == 'pic' else 'line' if (tag == 'cxnSp' or (geom is not None and geom.get('prst') == 'line')) \
            else 'text' if text.strip() else 'block'
        yield {'name': (nv.get('name') if nv is not None else '') or '', 'kind': kind,
               'x': x, 'y': y, 'w': w, 'h': h, 'el': el, 'text': text}


def text_height(sh):
    body = sh['el'].find('.//p:txBody', NS)
    pr = body.find('a:bodyPr', NS)
    ins = lambda k, d: int(pr.get(k, d)) / EMU if pr is not None else d / EMU
    width = sh['w'] - ins('lIns', 91440) - ins('rIns', 91440)
    avail = sh['h'] - ins('tIns', 45720) - ins('bIns', 45720)
    total = 0.0
    paras = body.findall('a:p', NS)
    for i, p in enumerate(paras):
        ppr = p.find('a:pPr', NS)
        mar = int(ppr.get('marL', 0)) / EMU if ppr is not None else 0
        runs = []
        for r in p.findall('a:r', NS):
            rpr = r.find('a:rPr', NS)
            size = int(rpr.get('sz', 1800)) / 100 if rpr is not None else 18
            bold = rpr is not None and rpr.get('b') in ('1', 'true')
            runs.append((r.findtext('a:t', '', NS), size, bold))
        if not runs or not ''.join(t for t, _, _ in runs).strip():
            continue
        lines, lh = wrap_lines(runs, width - mar)
        exact = ppr.find('a:lnSpc/a:spcPts', NS) if ppr is not None else None
        if exact is not None:
            lh = int(exact.get('val')) / 100 / 72
        total += lines * lh
        bef = ppr.find('a:spcBef/a:spcPts', NS) if ppr is not None else None
        if bef is not None and i > 0:
            total += int(bef.get('val')) / 100 / 72
        aft = ppr.find('a:spcAft/a:spcPts', NS) if ppr is not None else None
        if aft is not None and i < len(paras) - 1:
            total += int(aft.get('val')) / 100 / 72
    return total, avail


def check(path, list_n):
    z = zipfile.ZipFile(path)
    issues = collections.defaultdict(list)
    chrome_pos = collections.defaultdict(collections.Counter)
    seen = []
    white = 0
    for n, sp in enumerate(slide_paths(z), 1):
        root = ET.fromstring(z.read(sp))
        if not is_white(root):
            continue
        white += 1
        items = list(shapes(root))
        for s in items:
            nm, k = s['name'], s['kind']
            if nm in CHROME:
                key = (round(s['x'], 2), round(s['y'], 2), round(s['w'], 2), round(s['h'], 2))
                chrome_pos[nm][key] += 1
                seen.append((n, nm, key))
            full = s['w'] >= SLIDE_W - 0.05 and s['h'] >= SLIDE_H - 0.05
            if k in ('text', 'picture') and not full and nm not in RUNNING:
                if s['x'] < M - TOL or s['y'] < M - TOL or s['x'] + s['w'] > SLIDE_W - M + TOL \
                        or s['y'] + s['h'] > SLIDE_H - M + TOL:
                    issues['margin'].append(f"slide {n}: {k} '{nm or s['text'][:30]}' crosses the margin")
                if nm.startswith('diagram '):
                    pass  # shapes of a drawn diagram sit where the person put them, inside the body
                elif not (near(s['x'], COL_L) and near(s['y'], ROW_T)):
                    issues['off-grid'].append(f"slide {n}: {k} '{nm or s['text'][:30]}' starts at x {s['x']:.2f}, y {s['y']:.2f}")
                elif k == 'text' and not (near(s['x'] + s['w'], COL_R) and near(s['y'] + s['h'], ROW_B)):
                    issues['off-grid'].append(f"slide {n}: text '{nm or s['text'][:30]}' does not end on a column and row edge")
                elif k == 'picture' and not (near(s['x'] + s['w'], COL_R) or near(s['y'] + s['h'], ROW_B)):
                    issues['off-grid'].append(f"slide {n}: picture spans neither whole columns nor whole rows")
            if k == 'text':
                need, avail = text_height(s)
                if need > avail + 0.03:
                    issues['overflow'].append(f"slide {n}: '{nm or s['text'][:30]}' needs {need:.2f} in, box holds {avail:.2f} in")
        boxes = [s for s in items if s['kind'] in ('text', 'picture')
                 and not (s['w'] >= SLIDE_W - 0.05 and s['h'] >= SLIDE_H - 0.05)]
        for i in range(len(boxes)):
            for j in range(i + 1, len(boxes)):
                a, b = boxes[i], boxes[j]
                ox = min(a['x'] + a['w'], b['x'] + b['w']) - max(a['x'], b['x'])
                oy = min(a['y'] + a['h'], b['y'] + b['h']) - max(a['y'], b['y'])
                if ox > TOL and oy > TOL:
                    issues['overlap'].append(f"slide {n}: '{a['name'] or a['text'][:20]}' overlaps '{b['name'] or b['text'][:20]}'")
    for n, nm, key in seen:
        mode = chrome_pos[nm].most_common(1)[0][0]
        same_place = key[:2] == mode[:2] if nm != 'title' else key[:3] == mode[:3]
        if not same_place:
            issues['position'].append(f"slide {n}: {nm} at {key[:2]}, elsewhere at {mode[:2]}")

    print(f'{os.path.basename(path)}: {white} content slides checked')
    for k in ('off-grid', 'margin', 'overlap', 'overflow', 'position'):
        v = issues.get(k, [])
        print(f'  {k:9} {len(v)}')
        for line in v[:list_n]:
            print('     ', line)
    return sum(len(v) for v in issues.values())


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('pptx'); ap.add_argument('--list', type=int, default=5); ap.add_argument('--strict', action='store_true')
    a = ap.parse_args()
    n = check(a.pptx, a.list)
    sys.exit(1 if (a.strict and n) else 0)
