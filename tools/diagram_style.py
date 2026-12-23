"""Shared drawing rules for FASTR diagrams (GFF 2026 identity).

Every diagram script builds its SVG through this module so that all diagrams
share one palette, one font, one box, one arrow and one way of wrapping text.

Rules: square corners, no shadows or gradients, Poppins, sentence case, GFF
palette only, red only for negative, no lime decoration, nothing smaller than
13 px at the diagram's own width.
"""
from __future__ import annotations

import os
import shutil
import tempfile
from html import escape
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OUT_DIRS = {
    "en": REPO / "resources" / "diagrams",
    "fr": REPO / "resources" / "diagrams_fr",
    "pt": REPO / "resources" / "diagrams_pt",
}

FONT = "Poppins, Arial, sans-serif"

# GFF 2026 palette
DEEP = "#00413C"      # Deep Green: titles
GREEN = "#0A544F"     # Logo Green: main fill
MID = "#0C716B"
TEAL = "#1FA29C"
TINT = "#E8F4F3"
TINT2 = "#CAE6E9"
BLUE = "#21568C"
SKY = "#91C2E8"
SKY_TINT = "#E4F0FA"
ORCHID = "#B673A2"
MAROON = "#68152B"
NAVY = "#2D2C63"
RED = "#C53030"
RED_TINT = "#FDE8E8"
INK = "#1F2A2E"       # body text
GREY = "#4A5654"      # secondary text
RULE = "#D5DDDC"      # hairlines, axes
GRID = "#EDF1F0"      # chart gridlines
WHITE = "#FFFFFF"

# Six distinct series colors for charts, in order of use
SERIES = [BLUE, GREEN, TEAL, ORCHID, SKY, MAROON]

# Approximate Poppins advance widths, in em, for wrapping
_EM = {"400": 0.56, "500": 0.58, "600": 0.60, "700": 0.62}


def text_width(s: str, size: float, weight: str = "400") -> float:
    w = 0.0
    for ch in s:
        if ch == " ":
            w += 0.27
        elif ch in "il.,:;'|!()[]":
            w += 0.28
        elif ch in "mwMW":
            w += 0.85
        elif ch.isupper() or ch.isdigit():
            w += _EM.get(weight, 0.56) + 0.08
        else:
            w += _EM.get(weight, 0.56)
    return w * size


def wrap(s: str, width: float, size: float, weight: str = "400") -> list[str]:
    """Greedy word wrap; explicit newlines are kept."""
    lines: list[str] = []
    for para in s.split("\n"):
        cur = ""
        for word in para.split(" "):
            cand = f"{cur} {word}".strip()
            if cur and text_width(cand, size, weight) > width:
                lines.append(cur)
                cur = word
            else:
                cur = cand
        lines.append(cur)
    return lines


class Svg:
    def __init__(self, w: float, h: float, title: str = ""):
        self.w, self.h, self.title = w, h, title
        self.parts: list[str] = []

    # primitives -------------------------------------------------------
    def rect(self, x, y, w, h, fill=WHITE, stroke=None, sw=1.5):
        s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
        self.parts.append(
            f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}"{s}/>')

    def line(self, x1, y1, x2, y2, stroke=RULE, sw=1.5, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.parts.append(
            f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

    def polyline(self, pts, stroke, sw=2.5, fill="none", dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
        self.parts.append(
            f'<polyline points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" '
            f'stroke-linejoin="round" stroke-linecap="round"{d}/>')

    def circle(self, cx, cy, r, fill, stroke=None, sw=2):
        s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
        self.parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r}" fill="{fill}"{s}/>')

    def text(self, x, y, s, size=15, weight="400", fill=INK, anchor="start",
             italic=False, rotate=None):
        st = ' font-style="italic"' if italic else ""
        rt = f' transform="rotate({rotate} {x:.1f} {y:.1f})"' if rotate is not None else ""
        self.parts.append(
            f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" '
            f'font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" '
            f'dominant-baseline="central"{st}{rt}>{escape(s)}</text>')

    def block(self, x, y, s, width, size=15, weight="400", fill=INK, anchor="start",
              lh=1.35, italic=False, valign="top"):
        """Wrapped text. y is the top (valign=top) or the middle (valign=middle).
        Returns the block height."""
        lines = wrap(s, width, size, weight)
        step = size * lh
        h = step * len(lines)
        y0 = y if valign == "top" else y - h / 2
        for i, ln in enumerate(lines):
            self.text(x, y0 + step * (i + 0.5), ln, size, weight, fill, anchor, italic)
        return h

    def arrow(self, x1, y1, x2, y2, stroke=TEAL, sw=2.5, head=8):
        """Straight line with an open chevron head at (x2, y2)."""
        import math
        self.line(x1, y1, x2, y2, stroke, sw)
        a = math.atan2(y2 - y1, x2 - x1)
        p1 = (x2 - head * math.cos(a - 0.6), y2 - head * math.sin(a - 0.6))
        p2 = (x2 - head * math.cos(a + 0.6), y2 - head * math.sin(a + 0.6))
        self.polyline([p1, (x2, y2), p2], stroke, sw)

    # composite --------------------------------------------------------
    def box(self, x, y, w, h, title, sub=None, fill=GREEN, fg=WHITE, sub_fg=None,
            stroke=None, size=16, sub_size=14, pad=16, align="middle"):
        """Square box with a bold title and an optional line of detail,
        centered vertically."""
        self.rect(x, y, w, h, fill, stroke)
        tw = w - 2 * pad
        t_lines = wrap(title, tw, size, "600")
        s_lines = wrap(sub, tw, sub_size) if sub else []
        gap = 6 if sub else 0
        total = len(t_lines) * size * 1.3 + gap + len(s_lines) * sub_size * 1.35
        if align == "middle":
            cx, anchor = x + w / 2, "middle"
        else:
            cx, anchor = x + pad, "start"
        yy = y + (h - total) / 2
        for ln in t_lines:
            self.text(cx, yy + size * 0.65, ln, size, "600", fg, anchor)
            yy += size * 1.3
        yy += gap
        for ln in s_lines:
            self.text(cx, yy + sub_size * 0.67, ln, sub_size, "400", sub_fg or fg, anchor)
            yy += sub_size * 1.35

    def render(self) -> str:
        t = f"<title>{escape(self.title)}</title>" if self.title else ""
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" '
            # No background: the slide shows through (a white panel reads as a
            # box on the cream deck background).
            f'width="{self.w}" height="{self.h}" font-family="{FONT}">{t}'
            + "".join(self.parts) + "</svg>\n")


def save(name: str, lang: str, svg: str) -> Path:
    """Write resources/diagrams{,_fr,_pt}/<name>.svg safely (temp + replace)."""
    out = OUT_DIRS[lang] / f"{name}.svg"
    out.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=out.parent, suffix=".svg")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(svg)
    if out.exists():
        shutil.copymode(out, tmp)
    else:
        os.chmod(tmp, 0o644)
    os.replace(tmp, out)
    return out
