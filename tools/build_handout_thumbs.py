#!/usr/bin/env python3
"""Make a small picture of the first page of every handout PDF.

Reads  handouts/_out/<lang>/**/NN_name.pdf
Writes handouts/_out/_thumbs/<lang>/**/NN_name.jpg   (240 px wide)

Only PDFs that are new or changed since their picture are redone, and
pictures whose PDF is gone are deleted. The Deck Builder's Handouts page
shows them. Needs `pdftoppm` (poppler: `brew install poppler`, or
`apt-get install poppler-utils`).

    python3 tools/build_handout_thumbs.py
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT = REPO / "handouts" / "_out"
THUMBS = OUT / "_thumbs"
LANGS = ("en", "fr", "pt")
WIDTH = 240


def thumb_for(pdf: Path) -> Path:
    return THUMBS / pdf.relative_to(OUT).with_suffix(".jpg")


def main() -> int:
    if not shutil.which("pdftoppm"):
        print("pdftoppm not found: first-page pictures not made (brew install poppler).", file=sys.stderr)
        return 1
    pdfs = [p for lang in LANGS if (OUT / lang).is_dir() for p in sorted((OUT / lang).rglob("*.pdf"))]
    made = 0
    for pdf in pdfs:
        jpg = thumb_for(pdf)
        if jpg.exists() and jpg.stat().st_mtime >= pdf.stat().st_mtime:
            continue
        jpg.parent.mkdir(parents=True, exist_ok=True)
        # pdftoppm adds the extension itself; write beside, then move into place.
        tmp = jpg.with_name(jpg.stem + ".tmp")
        subprocess.run(
            ["pdftoppm", "-jpeg", "-jpegopt", "quality=82", "-f", "1", "-l", "1",
             "-scale-to-x", str(WIDTH), "-scale-to-y", "-1", "-singlefile", str(pdf), str(tmp)],
            check=True,
        )
        Path(str(tmp) + ".jpg").replace(jpg)
        made += 1

    wanted = {thumb_for(p) for p in pdfs}
    removed = 0
    if THUMBS.is_dir():
        for jpg in THUMBS.rglob("*.jpg"):
            if jpg not in wanted:
                jpg.unlink()
                removed += 1
        for d in sorted((d for d in THUMBS.rglob("*") if d.is_dir()), key=lambda d: len(d.parts), reverse=True):
            if not any(d.iterdir()):
                d.rmdir()
    print(f"First-page pictures: {made} made, {removed} removed, {len(pdfs)} PDFs.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
