#!/usr/bin/env python3
"""Measure how much of each white content slide a PowerPoint deck fills.

Renders the .pptx to PDF with LibreOffice, then for every slide with a white
background finds the box around everything drawn between the title band and
the footer rule. Reports that box's height as a share of the content area.

Usage: python3 tools/measure_pptx_fill.py deck.pptx [--min 75] [--csv out.csv]
Exit code 1 when a slide is under --min or the average is under --avg.
Needs soffice, pdftoppm and ImageMagick (magick) on the PATH.
"""
import argparse, csv, glob, os, re, subprocess, sys, tempfile, zipfile

# Content area: the grid's body rows (rows 3-12 of 12, margin 0.65 in), the
# same area as web-app/server/services/pptxGrid.ts.
_M, _RG = 0.65, 0.1625
_RH = (7.5 - 2 * _M - 11 * _RG) / 12
TOP = (_M + 2 * (_RH + _RG)) / 7.5
BOTTOM = (_M + 11 * (_RH + _RG) + _RH) / 7.5


def magick(*args):
    return subprocess.run(['magick', *args], capture_output=True, text=True).stdout.strip()


def measure(pptx, dpi=30):
    out = tempfile.mkdtemp(prefix='fill_')
    subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', out, pptx],
                   capture_output=True, check=True)
    pdf = os.path.join(out, os.path.splitext(os.path.basename(pptx))[0] + '.pdf')
    subprocess.run(['pdftoppm', '-r', str(dpi), '-png', pdf, os.path.join(out, 'p')], check=True)
    # Break slides (a large duration, centered on purpose) are not measured.
    with zipfile.ZipFile(pptx) as z:
        breaks = {int(re.search(r'(\d+)', n).group(1)) for n in z.namelist()
                  if re.fullmatch(r'ppt/slides/slide\d+\.xml', n) and 'name="duration"' in z.read(n).decode('utf-8', 'ignore')}
    rows = []
    for i, f in enumerate(sorted(glob.glob(os.path.join(out, 'p-*.png'))), 1):
        w, h = map(int, magick(f, '-format', '%w %h', 'info:').split())
        edge = float(magick(f, '-format', f'%[fx:min(p{{3,{h // 2}}}.r,p{{3,{h // 2}}}.b)]', 'info:'))
        if i in breaks:
            continue
        if edge < 0.93:         # coloured slide (cover, section, break): not measured
            continue
        y0, y1 = int(h * TOP), int(h * BOTTOM)
        box = magick(f, '-crop', f'{w}x{y1 - y0}+0+{y0}', '+repage', '-fuzz', '6%', '-format', '%@', 'info:')
        bw, rest = box.split('x'); bh = rest.split('+')[0]
        hp = 0 if int(bw) >= w else round(100 * int(bh) / (y1 - y0))
        rows.append({'slide': i, 'height_used': hp})
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pptx')
    ap.add_argument('--min', type=int, default=0)
    ap.add_argument('--avg', type=int, default=0)
    ap.add_argument('--csv')
    a = ap.parse_args()
    rows = measure(a.pptx)
    if not rows:
        print('no white content slides'); return
    avg = sum(r['height_used'] for r in rows) / len(rows)
    low = [r for r in rows if r['height_used'] < a.min] if a.min else []
    under60 = sum(r['height_used'] < 60 for r in rows)
    print(f'{os.path.basename(a.pptx)}: {len(rows)} white slides, average {avg:.0f}%, '
          f'under 60%: {under60}' + (f', under {a.min}%: {len(low)}' if a.min else ''))
    for r in sorted(rows, key=lambda r: r['height_used'])[:12]:
        print(f"  slide {r['slide']:>3}: {r['height_used']}%")
    if a.csv:
        with open(a.csv, 'w', newline='') as fh:
            wr = csv.DictWriter(fh, fieldnames=['slide', 'height_used']); wr.writeheader(); wr.writerows(rows)
    if low or (a.avg and avg < a.avg):
        sys.exit(1)


if __name__ == '__main__':
    main()
