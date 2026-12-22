#!/usr/bin/env python3
"""List workshop slides that don't follow the slide layout rules yet.

The theme (fastr-theme.css) and the PowerPoint export (pptxGrid.ts) place
everything on one 12 x 12 grid. A slide follows the rules when it leaves the
sizes and positions to the grid. This reports slides that still set them by
hand:

  size     a picture with a hand-set size (![h:180](...), ![w:560](...),
           width=/height= on <img>)
  style    inline layout code (style="..." on a div, span or img)
  pictures more than one picture on one slide (backgrounds and icons excluded)

Usage:
  python3 tools/check_slide_layout.py              # summary per module, EN
  python3 tools/check_slide_layout.py --lang fr    # fr, pt or all
  python3 tools/check_slide_layout.py --list       # every slide and its issues
  python3 tools/check_slide_layout.py --module m3  # one module folder prefix

Exits 0 always: this is a to-do list for converting slides, not a gate.
"""
import argparse
import re
from collections import defaultdict
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
ROOTS = {'en': 'core_content', 'fr': 'core_content_fr', 'pt': 'core_content_pt'}

IMG_MD = re.compile(r'!\[([^\]]*)\]\(([^)\s]+)[^)]*\)')
IMG_HTML = re.compile(r'<img\b[^>]*>', re.I)
SIZE_ALT = re.compile(r'(^|\s)(w|h|width|height):\s*\d', re.I)
STYLE_ATTR = re.compile(r'<(div|span|img|p|section)\b[^>]*\bstyle\s*=', re.I)
COMMENT = re.compile(r'<!--[\s\S]*?-->')
# Pictures that are not content: backgrounds, and the small activity icons.
NOT_CONTENT = re.compile(r'(^|/)(backgrounds|icons)/|logo', re.I)


def slides_of(text):
    """Slide bodies of one file (front matter and HTML comments removed)."""
    text = re.sub(r'^---\n[\s\S]*?\n---\n', '', text, count=1)
    text = COMMENT.sub('', text)
    return [s for s in re.split(r'^---\s*$', text, flags=re.M) if s.strip()]


def issues_of(body):
    found = []
    pics = 0
    sized = False
    for alt, src in IMG_MD.findall(body):
        if re.search(r'(^|\s)bg(\s|$)', alt) or NOT_CONTENT.search(src):
            continue
        pics += 1
        if SIZE_ALT.search(alt):
            sized = True
    for tag in IMG_HTML.findall(body):
        src = re.search(r'src\s*=\s*["\']([^"\']+)', tag, re.I)
        if src and NOT_CONTENT.search(src.group(1)):
            continue
        pics += 1
        if re.search(r'\b(width|height)\s*=', tag, re.I) or re.search(r'style\s*=\s*["\'][^"\']*(width|height)', tag, re.I):
            sized = True
    if sized:
        found.append('size')
    if STYLE_ATTR.search(body):
        found.append('style')
    if pics > 1:
        found.append('pictures')
    return found


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--lang', default='en', choices=['en', 'fr', 'pt', 'all'])
    ap.add_argument('--list', action='store_true', help='list every slide with issues')
    ap.add_argument('--module', default='', help='only module folders starting with this')
    a = ap.parse_args()

    langs = list(ROOTS) if a.lang == 'all' else [a.lang]
    for lang in langs:
        root = REPO / ROOTS[lang]
        per_module = defaultdict(lambda: defaultdict(int))
        listed = []
        total = clean = 0
        for f in sorted(root.glob('*/*.md')):
            if f.name.lower() == 'readme.md' or not f.parent.name.startswith(a.module):
                continue
            for body in slides_of(f.read_text(encoding='utf-8')):
                total += 1
                found = issues_of(body)
                if not found:
                    clean += 1
                    continue
                for k in found:
                    per_module[f.parent.name][k] += 1
                listed.append((f.relative_to(REPO), found))

        print(f'\n{lang}: {total} slides, {clean} follow the layout rules, {total - clean} to convert')
        if per_module:
            print(f'  {"module":<40} size  style  pictures')
            for mod in sorted(per_module):
                c = per_module[mod]
                print(f'  {mod:<40} {c["size"]:>4}  {c["style"]:>5}  {c["pictures"]:>8}')
        if a.list:
            for path, found in listed:
                print(f'  {path}: {", ".join(found)}')


if __name__ == '__main__':
    main()
