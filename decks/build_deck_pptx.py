#!/usr/bin/env python3
"""Shared python-pptx slide layouts for the editable PPTX decks in decks/.

Marp's experimental ``--pptx-editable`` round-trips through LibreOffice and
produces files PowerPoint flags for repair. This builder skips that entirely:
it lays out real text boxes and shapes with python-pptx, so every slide opens
clean and is fully editable (text, colours, positions).

Deck scripts (build_benin_plaidoyer_2026_12.py, build_coverage_pptx.py,
build_madagascar_pptx.py, …) import the palette, helpers and ``s_*`` slide
archetypes from here and call ``build(content, out_path)``. The content of the
retired September 2026 plaidoyer and security decks that used to live in this
file is in ``archive/decks/build_plaidoyer_and_security_content.py``.
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Inches, Pt

REPO = Path(__file__).resolve().parent.parent
RES = REPO / "resources"
FONT = "Poppins"

# ---- FASTR palette -------------------------------------------------------
DEEP_GREEN = RGBColor(0x0A, 0x54, 0x4F)
DARK_GREEN = RGBColor(0x0C, 0x71, 0x6B)
GREEN = RGBColor(0x1F, 0xA2, 0x9C)
LIME = RGBColor(0xD0, 0xCB, 0x17)
NAVY = RGBColor(0x21, 0x56, 0x8C)
PLUM = RGBColor(0x50, 0x1E, 0x50)  # GFF Purple
PURPLE = RGBColor(0x50, 0x1E, 0x50)
INK = RGBColor(0x1A, 0x1F, 0x1E)
INK2 = RGBColor(0x5A, 0x65, 0x62)
INK3 = RGBColor(0x97, 0xA0, 0x9D)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

EMU_IN = 914400
SW, SH = 13.333, 7.5
LEFT = 0.62
CW = SW - 2 * LEFT

PILL_COLORS = {"navy": NAVY, "deep_green": DEEP_GREEN, "green": GREEN, "gold": PLUM}
RC_COLORS = {"navy": NAVY, "deep_green": DEEP_GREEN, "green": GREEN, "gold": PLUM}


# ---- low-level helpers ---------------------------------------------------
def _runs(text: str):
    """Split **bold** spans into (segment, bold) runs."""
    out, i = [], 0
    for m in re.finditer(r"\*\*(.+?)\*\*", text):
        if m.start() > i:
            out.append((text[i:m.start()], False))
        out.append((m.group(1), True))
        i = m.end()
    if i < len(text):
        out.append((text[i:], False))
    return out or [(text, False)]


def _tb(slide, x, y, w, h):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    for m in ("margin_left", "margin_right", "margin_top", "margin_bottom"):
        setattr(tf, m, 0)
    return tb, tf


def _para(tf, text, *, size, color, first=False, bold=False, italic=False,
          align=PP_ALIGN.LEFT, bullet=False, bullet_color=LIME, space=8,
          line=1.06):
    p = tf.paragraphs[0] if first else tf.add_paragraph()
    p.alignment = align
    p.space_after = Pt(space)
    p.space_before = Pt(0)
    try:
        p.line_spacing = line
    except Exception:
        pass
    if bullet:
        r = p.add_run()
        r.text = "•  "
        r.font.size = Pt(size)
        r.font.name = FONT
        r.font.bold = True
        r.font.color.rgb = bullet_color
    for seg, b in _runs(text):
        r = p.add_run()
        r.text = seg
        r.font.size = Pt(size)
        r.font.name = FONT
        r.font.bold = bool(b or bold)
        r.font.italic = italic
        r.font.color.rgb = color
    return p


def _rect(slide, x, y, w, h, fill=None, line=None, line_w=None, shape=MSO_SHAPE.RECTANGLE):
    sp = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    sp.shadow.inherit = False
    if fill is None:
        sp.fill.background()
    else:
        sp.fill.solid()
        sp.fill.fore_color.rgb = fill
    if line is None:
        sp.line.fill.background()
    else:
        sp.line.color.rgb = line
        sp.line.width = Pt(line_w or 1)
    return sp


def _bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def _fullbleed(slide, img):
    slide.shapes.add_picture(str(img), 0, 0, Inches(SW), Inches(SH))


def _fit(img_path, max_w, max_h):
    with Image.open(img_path) as im:
        w, h = im.size
    r = w / h
    R = max_w / max_h
    if r > R:
        return max_w, max_w / r
    return max_h * r, max_h


def _title(slide, text, *, color=DEEP_GREEN, rule=GREEN, y=0.55):
    # ~54 chars fit on one line at 30pt Poppins bold across CW; titles in the
    # 48-56 char zone are ambiguous — keep deck titles out of that range.
    lines = max(1, -(-len(text) // 54))  # ceil
    th = 0.62 * lines
    _tb(slide, LEFT, y, CW, th + 0.15)[1] and None
    tb, tf = _tb(slide, LEFT, y, CW, th + 0.2)
    tf.vertical_anchor = MSO_ANCHOR.TOP
    _para(tf, text, size=30, color=color, first=True, bold=True, space=0, line=1.02)
    rule_y = y + th + 0.06
    rule_w = min(CW, 0.62 + 0.145 * len(text)) if lines == 1 else min(CW, 8.5)
    _rect(slide, LEFT, rule_y, rule_w, 0.045, fill=rule)
    return rule_y + 0.28  # body start y


def _new(prs):
    return prs.slides.add_slide(prs.slide_layouts[6])


# ---- slide archetypes ----------------------------------------------------
def s_cover(prs, c):
    s = _new(prs)
    _fullbleed(s, RES / "backgrounds" / "cover_slide_clean.png")
    s.shapes.add_picture(str(RES / "logos" / "GFF_Logo_trimmed.png"),
                         Inches(0.8), Inches(0.55), height=Inches(0.42))
    tb, tf = _tb(s, 0.8, 2.7, 10.5, 2.6)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    _para(tf, c["title"], size=40, color=WHITE, first=True, bold=True, space=10, line=1.05)
    _para(tf, c["subtitle"], size=18, color=RGBColor(0xEC, 0xF0, 0xEF), space=0, line=1.2)
    y = SH - 1.05
    s.shapes.add_picture(str(RES / "logos" / "FASTR_White_Horiz.png"),
                         Inches(0.8), Inches(y), height=Inches(0.5))
    s.shapes.add_picture(str(RES / "logos" / "usefuldata600w.png"),
                         Inches(3.0), Inches(y + 0.07), height=Inches(0.34))


def s_section(prs, c):
    s = _new(prs)
    _fullbleed(s, RES / "backgrounds" / "section_slide.png")
    tb, tf = _tb(s, 1.4, 0, SW - 2.8, SH)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    _para(tf, c["title"], size=34, color=WHITE, first=True, bold=True,
          align=PP_ALIGN.CENTER, space=0, line=1.08)


def s_content(prs, c):
    s = _new(prs)
    by = _title(s, c["title"])
    tb, tf = _tb(s, LEFT, by, CW, SH - by - 0.7)
    first = True
    for b in c["blocks"]:
        bullet = b.get("bullet", False)
        _para(tf, b["t"], size=16, color=INK, first=first, bullet=bullet,
              space=10 if not bullet else 6, line=1.12)
        first = False


def s_centered(prs, c):
    s = _new(prs)
    tb, tf = _tb(s, 1.1, 0, SW - 2.2, SH)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    _para(tf, c["title"], size=30, color=DEEP_GREEN, first=True, bold=True,
          align=PP_ALIGN.CENTER, space=18, line=1.08)
    first = False
    for p in c["paras"]:
        _para(tf, p, size=17, color=INK, align=PP_ALIGN.CENTER, space=10, line=1.2)
    # centered rule under title
    _rect(s, (SW - 3.2) / 2, 2.62, 3.2, 0.045, fill=GREEN)


def s_two_col(prs, c):
    s = _new(prs)
    by = _title(s, c["title"])
    colw = (CW - 0.7) / 2
    for i, col in enumerate(c["cols"]):
        x = LEFT + i * (colw + 0.7)
        tb, tf = _tb(s, x, by, colw, SH - by - 1.1)
        _para(tf, col["head"], size=16, color=DEEP_GREEN, first=True, bold=True,
              space=8, line=1.05)
        for it in col["items"]:
            _para(tf, it, size=15, color=INK, bullet=True, space=6, line=1.12)
    if c.get("footer"):
        _callout(s, c["footer"])


def s_columns3(prs, c):
    s = _new(prs)
    by = _title(s, c["title"])
    gap = 0.5
    colw = (CW - 2 * gap) / 3
    for i, card in enumerate(c["cards"]):
        x = LEFT + i * (colw + gap)
        # accent bar left of the card
        _rect(s, x, by + 0.02, 0.06, 2.4, fill=card.get("accent", DEEP_GREEN))
        tb, tf = _tb(s, x + 0.22, by, colw - 0.22, 3.4)
        _para(tf, card["eyebrow"].upper(), size=10.5, color=card.get("accent", DEEP_GREEN),
              first=True, bold=True, space=6)
        _para(tf, card["head"], size=17, color=INK, bold=True, space=8, line=1.05)
        _para(tf, card["text"], size=13.5, color=INK2, space=8, line=1.18)
        if card.get("pill"):
            label, color = card["pill"]
            _pill(s, x + 0.22, by + 2.55, label, PILL_COLORS[color])
    if c.get("footer"):
        _callout(s, c["footer"])


def s_split(prs, c):
    s = _new(prs)
    by = _title(s, c["title"])
    # right green panel, bleeding to the right/bottom edges
    px = 8.5
    _rect(s, px, by - 0.1, SW - px, SH - by + 0.1, fill=DEEP_GREEN)
    tb, tf = _tb(s, LEFT, by + 0.1, px - LEFT - 0.5, SH - by - 0.8)
    first = True
    for p in c["left"]:
        _para(tf, p, size=15.5, color=INK, first=first, space=12, line=1.2)
        first = False
    tb2, tf2 = _tb(s, px + 0.45, by, SW - px - 0.8, SH - by)
    tf2.vertical_anchor = MSO_ANCHOR.MIDDLE
    first = True
    for label, sub in c["panel"]:
        _para(tf2, label, size=17, color=LIME, first=first, bold=True, space=2, line=1.05)
        _para(tf2, sub, size=13, color=WHITE, space=14, line=1.1)
        first = False


def s_output(prs, c):
    s = _new(prs)
    by = _title(s, c["title"])
    img = RES / "screenshots" / c["image"]
    max_w, max_h = 7.5, SH - by - 0.6
    w, h = _fit(img, max_w, max_h)
    s.shapes.add_picture(str(img), Inches(LEFT), Inches(by + (max_h - h) / 2),
                         Inches(w), Inches(h))
    tx = LEFT + max_w + 0.45
    tb, tf = _tb(s, tx, by, SW - tx - 0.55, SH - by - 0.6)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    first = True
    for p in c["paras"]:
        _para(tf, p, size=14.5, color=INK, first=first, space=12, line=1.22)
        first = False


def s_architecture(prs, c):
    s = _new(prs)
    by = _title(s, c["title"])
    tb, tf = _tb(s, LEFT, by, 6.7, SH - by - 1.0)
    first = True
    for p in c["left"]:
        _para(tf, p, size=15.5, color=INK, first=first, space=12, line=1.2)
        first = False
    # native instance/projects diagram on the right
    ix, iy, iw, ih = 7.7, by + 0.1, 5.0, 3.7
    outer = _rect(s, ix, iy, iw, ih, fill=RGBColor(0xE8, 0xF4, 0xF3),
                  line=DEEP_GREEN, line_w=1.5, shape=MSO_SHAPE.ROUNDED_RECTANGLE)
    lb, lf = _tb(s, ix + 0.25, iy + 0.16, iw - 0.5, 0.4)
    _para(lf, c["instance_label"], size=13, color=DEEP_GREEN, first=True, bold=True)
    pw = (iw - 0.5 - 2 * 0.25) / 3
    for i in range(3):
        x = ix + 0.25 + i * (pw + 0.25)
        _rect(s, x, iy + 0.8, pw, ih - 1.15, fill=WHITE, line=GREEN, line_w=1,
              shape=MSO_SHAPE.ROUNDED_RECTANGLE)
        pb, pf = _tb(s, x, iy + 0.8, pw, ih - 1.15)
        pf.vertical_anchor = MSO_ANCHOR.MIDDLE
        _para(pf, c["project_label"], size=11.5, color=INK2, first=True, bold=True,
              align=PP_ALIGN.CENTER, line=1.05)
    if c.get("footer"):
        _callout(s, c["footer"])


def s_results_chain(prs, c):
    s = _new(prs)
    by = _title(s, c["title"])
    n = len(c["steps"])
    arrow = 0.42
    boxw = (CW - (n - 1) * arrow) / n
    boxy, boxh = by + 0.35, 3.15
    for i, st in enumerate(c["steps"]):
        x = LEFT + i * (boxw + arrow)
        col = RC_COLORS[st["color"]]
        _rect(s, x, boxy, boxw, boxh, fill=RGBColor(0xFA, 0xFA, 0xFA))
        _rect(s, x, boxy, boxw, 0.08, fill=col)
        tb, tf = _tb(s, x + 0.18, boxy + 0.24, boxw - 0.36, boxh - 0.48)
        _para(tf, st["eyebrow"].upper(), size=11, color=col, first=True, bold=True,
              align=PP_ALIGN.CENTER, space=6)
        _para(tf, st["title"], size=15, color=INK, bold=True, align=PP_ALIGN.CENTER,
              space=6, line=1.05)
        _para(tf, st["desc"], size=11, color=INK2, italic=True, align=PP_ALIGN.CENTER,
              space=10, line=1.12)
        _para(tf, st["pill"], size=10, color=col, bold=True, align=PP_ALIGN.CENTER)
        if i < n - 1:
            ab, af = _tb(s, x + boxw, boxy, arrow, boxh)
            af.vertical_anchor = MSO_ANCHOR.MIDDLE
            _para(af, "→", size=22, color=INK3, first=True, align=PP_ALIGN.CENTER)
    if c.get("footer"):
        _callout(s, c["footer"])


def s_closing(prs, c):
    s = _new(prs)
    _bg(s, DEEP_GREEN)
    tb, tf = _tb(s, 0.9, 0.75, 11, 1.0)
    _para(tf, c["title"], size=40, color=WHITE, first=True, bold=True, space=0)
    _rect(s, 0.95, 1.72, 1.6, 0.05, fill=LIME)
    tb2, tf2 = _tb(s, 0.9, 2.0, 11.2, 1.4)
    _para(tf2, c["tagline"], size=22, color=WHITE, first=True, bold=True, space=0, line=1.12)
    _rect(s, 0.95, 3.35, 8.0, 0.045, fill=LIME)
    y = 4.0
    s.shapes.add_picture(str(RES / "logos" / "FASTR_White_Horiz.png"),
                         Inches(0.95), Inches(y), height=Inches(0.5))
    s.shapes.add_picture(str(RES / "logos" / "GFF_Logo_trimmed.png"),
                         Inches(2.9), Inches(y + 0.1), height=Inches(0.3))


def _pill(slide, x, y, text, color):
    w = 0.35 + 0.11 * len(text)
    sp = _rect(slide, x, y, w, 0.32, fill=color, shape=MSO_SHAPE.ROUNDED_RECTANGLE)
    tf = sp.text_frame
    tf.word_wrap = False
    for m in ("margin_top", "margin_bottom"):
        setattr(tf, m, 0)
    _para(tf, text, size=10, color=WHITE, first=True, bold=True, align=PP_ALIGN.CENTER, space=0)


def _callout(slide, text):
    y = SH - 0.95
    _rect(slide, LEFT, y, CW, 0.62, fill=RGBColor(0xEA, 0xF3, 0xF3))
    _rect(slide, LEFT, y, 0.07, 0.62, fill=DEEP_GREEN)
    tb, tf = _tb(slide, LEFT + 0.25, y, CW - 0.4, 0.62)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    _para(tf, text, size=12, color=DEEP_GREEN, first=True, italic=True, bold=True,
          space=0, line=1.1)


def s_image(prs, c):
    """Title + optional lead sentence + one large centered image
    (path relative to resources/)."""
    s = _new(prs)
    by = _title(s, c["title"])
    if c.get("lead"):
        # ~110 chars per line at 14.5pt across the content width; size the
        # box to the text so a long lead never runs under the image.
        lines = max(2, -(-len(c["lead"]) // 110))
        lh = 0.3 * lines
        tb, tf = _tb(s, LEFT, by, CW, lh)
        _para(tf, c["lead"], size=14.5, color=INK, first=True, space=0, line=1.2)
        by += lh + 0.2
    img = RES / c["image"]
    pad = 0.75 if c.get("footer") else 0.45
    max_w, max_h = CW, SH - by - pad
    w, h = _fit(img, max_w, max_h)
    s.shapes.add_picture(str(img), Inches(LEFT + (max_w - w) / 2),
                         Inches(by + (max_h - h) / 2), Inches(w), Inches(h))
    if c.get("footer"):
        _callout(s, c["footer"])


BUILDERS = {
    "cover": s_cover, "section": s_section, "content": s_content,
    "centered": s_centered, "two_col": s_two_col, "columns3": s_columns3,
    "split": s_split, "output": s_output, "architecture": s_architecture,
    "results_chain": s_results_chain, "closing": s_closing, "image": s_image,
}


def build(content, out_path):
    prs = Presentation()
    prs.slide_width = Emu(int(SW * EMU_IN))
    prs.slide_height = Emu(int(SH * EMU_IN))
    for c in content:
        BUILDERS[c["type"]](prs, c)
    prs.save(out_path)
    return len(content)
