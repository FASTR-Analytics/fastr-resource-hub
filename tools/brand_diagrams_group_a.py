#!/usr/bin/env python3
"""Redraw FASTR diagrams (group A) in the GFF 2026 style, in EN, FR and PT.

Same pattern as build_brand_diagrams.py: one function per diagram, all visible
text in a STRINGS table per diagram, sizes computed from the text so FR and PT
never clip.

Usage:
    python3 tools/brand_diagrams_group_a.py            # all diagrams
    python3 tools/brand_diagrams_group_a.py district_consistency
"""
from __future__ import annotations

import sys

from diagram_style import (BLUE, DEEP, GREEN, GREY, INK, MID, RED, RED_TINT,
                           RULE, SKY_TINT, TEAL, TINT, TINT2, WHITE, Svg, save,
                           text_width, wrap)

DIAGRAMS = {}


def diagram(fn):
    DIAGRAMS[fn.__name__] = fn
    return fn


def box_height(w, title, sub=None, size=16, sub_size=14, pad=16, vpad=16):
    """Height a Svg.box needs to hold its text with vpad above and below."""
    tl = len(wrap(title, w - 2 * pad, size, "600"))
    sl = len(wrap(sub, w - 2 * pad, sub_size)) if sub else 0
    return tl * size * 1.3 + (6 if sub else 0) + sl * sub_size * 1.35 + 2 * vpad


def check_mark(s, cx, cy, size, stroke=WHITE, sw=3):
    k = size / 2
    s.polyline([(cx - k * 0.55, cy + k * 0.02), (cx - k * 0.12, cy + k * 0.45),
                (cx + k * 0.6, cy - k * 0.45)], stroke, sw)


# ---------------------------------------------------------------------------
# completeness_illustration
# ---------------------------------------------------------------------------
COMPLETENESS = {
    "en": dict(rep="reported", miss="missing", big="80% complete",
               sub="48 of 60 monthly reports arrived"),
    "fr": dict(rep="déclaré", miss="manquant", big="80 % complet",
               sub="48 rapports mensuels sur 60 reçus"),
    "pt": dict(rep="comunicado", miss="em falta", big="80% completo",
               sub="chegaram 48 dos 60 relatórios mensais"),
}
# 5 facilities (rows) x 12 months (columns); 1 = report arrived. 48 of 60.
COMPLETENESS_GRID = ["111111111111", "110111101111", "101101110101",
                     "111111111111", "001110111000"]


@diagram
def completeness_illustration(t):
    W, m, gap = 760, 30, 8
    cw = (W - 2 * m - 11 * gap) / 12
    ch = 32
    s = Svg(W, 320, t["big"])
    for r, row in enumerate(COMPLETENESS_GRID):
        for c, v in enumerate(row):
            s.rect(m + c * (cw + gap), m + r * (ch + gap), cw, ch,
                   TEAL if v == "1" else "#E3E8E7")
    y = m + 5 * ch + 4 * gap + 58
    x = m
    for lab, col in ((t["rep"], TEAL), (t["miss"], "#E3E8E7")):
        s.rect(x, y - 10, 20, 20, col)
        s.text(x + 30, y, lab, 17, fill=INK)
        x += 30 + text_width(lab, 17) + 34
    s.text(W - m, y - 6, t["big"], 40, "700", DEEP, "end")
    s.text(W - m, y + 32, t["sub"], 16, fill=GREY, anchor="end")
    assert sum(r.count("1") for r in COMPLETENESS_GRID) == 48
    return s.render()


# ---------------------------------------------------------------------------
# consistency_illustration
# ---------------------------------------------------------------------------
CONSISTENCY = {
    "en": dict(title="District X: ANC services",
               a=("ANC1: 5,200 visits", "Women who start ANC"),
               b=("ANC4: 4,100 visits", "Women who complete 4 visits"),
               ok="Passes consistency check (ANC1 at least 95% of ANC4)"),
    "fr": dict(title="District X : services de CPN",
               a=("CPN1 : 5 200 visites", "Femmes qui commencent la CPN"),
               b=("CPN4 : 4 100 visites", "Femmes qui complètent 4 visites"),
               ok="Réussit le test de cohérence (CPN1 au moins 95 % de CPN4)"),
    "pt": dict(title="Distrito X: serviços de ANC",
               a=("ANC1: 5.200 visitas", "Mulheres que iniciam o ANC"),
               b=("ANC4: 4.100 visitas", "Mulheres que completam 4 visitas"),
               ok="Passa no controlo de coerência (ANC1 pelo menos 95% de ANC4)"),
}


@diagram
def consistency_illustration(t):
    W, H = 640, 400
    cx = W / 2
    s = Svg(W, H, t["title"])
    s.text(cx, 34, t["title"], 21, "600", DEEP, "middle")
    wa, wb, bh = 460, 340, 86
    ya, yb = 70, 70 + bh + 50
    s.box(cx - wa / 2, ya, wa, bh, t["a"][0], t["a"][1], fill=TINT2, fg=DEEP,
          sub_fg=GREY, size=20, sub_size=15)
    # funnel sides: bottom corners of ANC1 to top corners of ANC4
    s.line(cx - wa / 2, ya + bh, cx - wb / 2, yb, RULE, 2)
    s.line(cx + wa / 2, ya + bh, cx + wb / 2, yb, RULE, 2)
    s.box(cx - wb / 2, yb, wb, bh, t["b"][0], t["b"][1], fill=GREEN, fg=WHITE,
          sub_fg=TINT2, size=20, sub_size=15)
    # pass line, centered as a group
    yc = yb + bh + 52
    tw = text_width(t["ok"], 16, "600")
    sq = 30
    x0 = cx - (sq + 14 + tw) / 2
    s.rect(x0, yc - sq / 2, sq, sq, TEAL)
    check_mark(s, x0 + sq / 2, yc, sq * 0.8)
    s.text(x0 + sq + 14, yc, t["ok"], 16, "600", DEEP)
    return s.render()


# ---------------------------------------------------------------------------
# district_consistency
# ---------------------------------------------------------------------------
DISTRICT_CONSISTENCY = {
    "en": dict(rule="The rule: Penta1 at least 95% of Penta3",
               rule_sub="More children get the 1st vaccine dose than the 3rd (some drop out before finishing). The 5% margin allows for small reporting gaps",
               left=("One clinic", "Some children had their 1st dose elsewhere",
                     "Penta3 looks higher: can't judge here"),
               right=("Whole district", "Movement between clinics evens out",
                      "Penta1 above 95% of Penta3: passes"),
               add="Add up every clinic"),
    "fr": dict(rule="La règle : Penta1 au moins 95 % de Penta3",
               rule_sub="Plus d'enfants reçoivent la 1re dose de vaccin que la 3e (certains abandonnent avant de finir). La marge de 5 % tolère de petits écarts de rapportage",
               left=("Une formation", "Certains enfants ont eu leur 1re dose ailleurs",
                     "Penta3 paraît plus élevé : non jugeable ici"),
               right=("Tout le district", "Les déplacements entre formations se compensent",
                      "Penta1 au-dessus de 95 % de Penta3 : réussi"),
               add="Additionner chaque formation"),
    "pt": dict(rule="A regra: Penta1 pelo menos 95% de Penta3",
               rule_sub="Mais crianças recebem a 1.ª dose de vacina do que a 3.ª (algumas desistem antes de terminar). A margem de 5% tolera pequenas falhas de notificação",
               left=("Uma clínica", "Algumas crianças tomaram a 1.ª dose noutro local",
                     "Penta3 parece mais alto: não é possível julgar aqui"),
               right=("Todo o distrito", "As deslocações entre clínicas compensam-se",
                      "Penta1 acima de 95% de Penta3: passa"),
               add="Somar todas as clínicas"),
}


@diagram
def district_consistency(t):
    W, m, mid = 900, 30, 140
    pw = (W - 2 * m - mid) / 2
    pad = 22
    note_w = pw - 2 * pad - 40
    n_note = max(len(wrap(p[1], note_w, 14)) for p in (t["left"], t["right"]))
    n_cap = max(len(wrap(p[2], pw - 2 * pad, 15, "600")) for p in (t["left"], t["right"]))
    sub_lines = wrap(t["rule_sub"], W - 2 * m, 15)
    top = 30 + 22 + len(sub_lines) * 20 + 20       # panels start
    head_h = 26 + 8 + n_note * 19 + 22
    chart_h = 200
    cap_h = n_cap * 21
    ph = head_h + chart_h + 46 + cap_h + 22
    H = round(top + ph + m)
    s = Svg(W, H, t["rule"])
    s.text(W / 2, 34, t["rule"], 20, "600", DEEP, "middle")
    s.block(W / 2, 54, t["rule_sub"], W - 2 * m, size=15, fill=GREY, anchor="middle")

    def panel(x, p, vals, fill, ok):
        s.rect(x, top, pw, ph, fill, None if ok else RULE, 1.5)
        s.text(x + pad, top + 30, p[0], 18, "600", DEEP)
        s.block(x + pad, top + 30 + 18, p[1], note_w, size=14, fill=GREY, italic=True)
        # status marker, top right
        sq = 30
        mx, my = x + pw - pad - sq, top + 30 - sq / 2
        if ok:
            s.rect(mx, my, sq, sq, TEAL)
            check_mark(s, mx + sq / 2, my + sq / 2, sq * 0.8)
        else:
            s.rect(mx, my, sq, sq, GREY)
            s.text(mx + sq / 2, my + sq / 2 + 1, "?", 19, "700", WHITE, "middle")
        base = top + head_h + chart_h
        s.line(x + pad, base, x + pw - pad, base, RULE, 1.5)
        bw = 64
        cxs = [x + pw * 0.33, x + pw * 0.67]
        vmax = max(vals)
        for v, c, lab in zip(vals, cxs, ("Penta1", "Penta3")):
            h = v / vmax * (chart_h - 40)
            s.rect(c - bw / 2, base - h, bw, h, TEAL)
            s.text(c, base - h - 14, f"{v}", 16, "600", DEEP, "middle")
            s.text(c, base + 18, lab, 15, "500", INK, "middle")
        s.block(x + pw / 2, base + 46, p[2], pw - 2 * pad, size=15, lh=1.4,
                weight="600", fill=GREEN if ok else GREY, anchor="middle")
        return base

    xl, xr = m, m + pw + mid
    base = panel(xl, t["left"], [18, 55], WHITE, False)
    panel(xr, t["right"], [520, 410], TINT, True)
    ay = top + head_h + chart_h / 2
    s.arrow(xl + pw + 14, ay, xr - 14, ay, TEAL, 3, 10)
    lines = wrap(t["add"], mid - 24, 14, "600")
    for i, ln in enumerate(lines):
        s.text(W / 2, ay - 16 - (len(lines) - 1 - i) * 19, ln, 14, "600", MID, "middle")
    return s.render()


# ---------------------------------------------------------------------------
# methodology_outlier (no text; same drawing in every language)
# ---------------------------------------------------------------------------
OUTLIER_BARS = [19, 25, 17, 23, 21, 26, 93, 20, 24, 18, 25, 22]   # old heights; 7th is the spike


@diagram
def methodology_outlier(t):
    k = 1.5
    W, H = 570, 225
    s = Svg(W, H, t["title"])
    x0, x1, base = 33, 537, 188
    s.rect(x0, base - 29 * k, x1 - x0, 29 * k, TINT)
    s.line(x0, base, x1, base, TINT2, 2)
    s.line(x0, base - 22 * k, x1, base - 22 * k, TEAL, 2, "6 4")
    n = len(OUTLIER_BARS)
    step = (x1 - x0) / n
    bw = 27
    for i, v in enumerate(OUTLIER_BARS):
        cx = x0 + step * (i + 0.5)
        spike = v == max(OUTLIER_BARS)
        s.rect(cx - bw / 2, base - v * k, bw, v * k, RED if spike else TEAL)
        if spike:
            sq, my = 26, base - v * k - 26
            s.rect(cx - sq / 2, my - sq / 2, sq, sq, RED_TINT, RED, 2)
            d = 6
            s.line(cx - d, my - d, cx + d, my + d, RED, 2.5)
            s.line(cx + d, my - d, cx - d, my + d, RED, 2.5)
    return s.render()


METHODOLOGY_OUTLIER = {
    "en": dict(title="Outlier"),
    "fr": dict(title="Valeur aberrante"),
    "pt": dict(title="Valor anómalo"),
}


# ---------------------------------------------------------------------------
# denominator_cascade_example
# ---------------------------------------------------------------------------
DENOM_EXAMPLE = {
    "en": dict(
        start="ANC1 visits",
        stages=["Pregnancies", "Deliveries", "Births", "Live births",
                "Infants eligible for DPT1", "Infants eligible for measles"],
        steps=["Divide ANC1 by ANC1 coverage (from survey)", "Remove pregnancy losses",
               "Add half of twins", "Remove stillbirths", "Remove neonatal deaths",
               "Remove deaths at 1 to 9 months"],
        formulas=["Pregnancies = ANC1 ÷ ANC1 survey coverage",
                  "Deliveries = Pregnancies × (1 − pregnancy loss rate)",
                  "Births = Deliveries ÷ (1 − twin rate ÷ 2)",
                  "Live births = Births × (1 − stillbirth rate)",
                  "Infants eligible for DPT1 = Live births × (1 − NMR)",
                  "Infants eligible for measles = Infants eligible for DPT1 × (1 − PNMR)"],
        defaults_label="Default values*",
        defaults=["Pregnancy loss rate = 0.03", "Twin rate = 0.015", "Stillbirth rate = 0.02",
                  "NMR = 0.03", "PNMR = 0.02"],
        note="*An administrator can change these values in the Coverage denominators settings. "
             "NMR: neonatal mortality rate. PNMR: post-neonatal mortality rate."),
    "fr": dict(
        start="Visites CPN1",
        stages=["Grossesses", "Accouchements", "Naissances", "Naissances vivantes",
                "Nourrissons éligibles au DTC1", "Nourrissons éligibles à la rougeole"],
        steps=["Diviser CPN1 par la couverture CPN1 (enquête)",
               "Retirer les pertes de grossesse", "Ajouter la moitié des jumeaux",
               "Retirer les mort-nés", "Retirer les décès néonatals",
               "Retirer les décès de 1 à 9 mois"],
        formulas=["Grossesses = CPN1 ÷ couverture CPN1 de l'enquête",
                  "Accouchements = Grossesses × (1 − taux de perte de grossesse)",
                  "Naissances = Accouchements ÷ (1 − taux de gémellité ÷ 2)",
                  "Naissances vivantes = Naissances × (1 − taux de mortinatalité)",
                  "Nourrissons éligibles au DTC1 = Naissances vivantes × (1 − TMN)",
                  "Nourrissons éligibles à la rougeole = Nourrissons éligibles au DTC1 × (1 − TMPN)"],
        defaults_label="Valeurs par défaut*",
        defaults=["Taux de perte de grossesse = 0,03", "Taux de gémellité = 0,015",
                  "Taux de mortinatalité = 0,02", "TMN = 0,03", "TMPN = 0,02"],
        note="*Un administrateur peut modifier ces valeurs dans les paramètres de Dénominateurs "
             "de couverture. TMN : taux de mortalité néonatale. TMPN : taux de mortalité "
             "post-néonatale."),
    "pt": dict(
        start="Consultas ANC1",
        stages=["Gravidezes", "Partos", "Nascimentos", "Nados-vivos",
                "Crianças elegíveis para DTP1", "Crianças elegíveis para sarampo"],
        steps=["Dividir ANC1 pela cobertura de ANC1 (inquérito)",
               "Retirar perdas de gravidez", "Acrescentar metade dos gémeos",
               "Retirar nados-mortos", "Retirar mortes neonatais",
               "Retirar mortes de 1 a 9 meses"],
        formulas=["Gravidezes = ANC1 ÷ cobertura de ANC1 do inquérito",
                  "Partos = Gravidezes × (1 − taxa de perda de gravidez)",
                  "Nascimentos = Partos ÷ (1 − taxa de gemelaridade ÷ 2)",
                  "Nados-vivos = Nascimentos × (1 − taxa de nados-mortos)",
                  "Crianças elegíveis para DTP1 = Nados-vivos × (1 − TMN)",
                  "Crianças elegíveis para sarampo = Crianças elegíveis para DTP1 × (1 − TMPN)"],
        defaults_label="Valores por defeito*",
        defaults=["Taxa de perda de gravidez = 0,03", "Taxa de gemelaridade = 0,015",
                  "Taxa de nados-mortos = 0,02", "TMN = 0,03", "TMPN = 0,02"],
        note="*Um administrador pode alterar estes valores nas definições de Denominadores de "
             "cobertura. TMN: taxa de mortalidade neonatal. TMPN: taxa de mortalidade "
             "pós-neonatal."),
}


def _bind(f):
    """Keep '(1 − x' and '÷ 2)' together so formulas do not break inside them."""
    nb = "\u00a0"
    return (f.replace("(1 − ", f"(1{nb}−{nb}").replace(" ÷ 2)", f"{nb}÷{nb}2)"))


@diagram
def denominator_cascade_example(t):
    W, m, n = 1400, 30, 7
    gap = 26
    cw = (W - 2 * m - (n - 1) * gap) / n
    xs = [m + i * (cw + gap) for i in range(n)]
    pad, fsz = 12, 15
    labels = [t["start"]] + t["stages"]
    stage_h = max(len(wrap(x, cw - 24, 16, "600")) for x in labels) * 21 + 30
    step_h = max(len(wrap(x, cw - 2 * pad, 15, "600")) for x in t["steps"]) * 20 + 24
    formulas = [_bind(f) for f in t["formulas"]]
    f_h = max(len(wrap(x, cw - 2 * pad, fsz)) for x in formulas) * fsz * 1.35 + 24
    d_h = max(len(wrap(x, cw - 2 * pad, 15)) for x in t["defaults"] + [t["defaults_label"]]) * 20 + 24
    y1 = 26
    y2 = y1 + stage_h + 30
    y3 = y2 + step_h + 8
    y4 = y3 + f_h + 16
    note_lines = wrap(t["note"], W - 2 * m, 15)
    H = y4 + d_h + 18 + len(note_lines) * 21 + 20
    s = Svg(W, round(H), t["stages"][0])
    for i, x in enumerate(xs):
        s.box(x, y1, cw, stage_h, labels[i], fill=TEAL if i == 0 else GREEN, size=16, pad=12)
        if i < n - 1:
            s.arrow(x + cw + 3, y1 + stage_h / 2, xs[i + 1] - 3, y1 + stage_h / 2, head=7)
    for i in range(1, n):
        x = xs[i]
        # short down-tick from the stage to its step, centered on the column
        s.arrow(x + cw / 2, y1 + stage_h + 4, x + cw / 2, y2 - 4, TEAL, 2, 6)
        s.box(x, y2, cw, step_h, t["steps"][i - 1], fill=TINT, fg=DEEP, size=15, pad=pad)
        s.rect(x, y3, cw, f_h, WHITE, RULE, 1.5)
        s.block(x + pad, y3 + 12, formulas[i - 1], cw - 2 * pad, size=fsz, fill=INK)
    s.rect(m, y4, W - 2 * m, d_h, TINT2)
    s.block(xs[0] + pad, y4 + d_h / 2, t["defaults_label"], cw - 2 * pad, size=15,
            weight="600", fill=DEEP, valign="middle")
    for i in range(2, n):
        s.block(xs[i] + pad, y4 + d_h / 2, t["defaults"][i - 2], cw - 2 * pad, size=15,
                fill=INK, valign="middle")
    s.block(m, y4 + d_h + 16, t["note"], W - 2 * m, size=15, fill=GREY, lh=1.4)
    return s.render()


# ---------------------------------------------------------------------------
# coverage_example_anc4
# ---------------------------------------------------------------------------
COVERAGE_ANC4 = {
    "en": dict(label="Coverage of ANC4+", num="# ANC4+", den="# Pregnancies",
               top=("Number of pregnant women who had 4+ ANC visits", "From DHIS2"),
               bot=("Total pregnancies in the population", "Not available in DHIS2")),
    "fr": dict(label="Couverture CPN4+", num="# CPN4+", den="# Grossesses",
               top=("Nombre de femmes enceintes ayant eu 4+ visites CPN", "Depuis le DHIS2"),
               bot=("Total des grossesses dans la population", "Non disponible dans le DHIS2")),
    "pt": dict(label="Cobertura de ANC4+", num="# ANC4+", den="# Gravidezes",
               top=("Número de mulheres grávidas que tiveram 4+ consultas de ANC", "Do DHIS2"),
               bot=("Total de gravidezes na população", "Não disponível no DHIS2")),
}


@diagram
def coverage_example_anc4(t):
    W, H = 900, 600
    bw = 480
    cx = 600                       # center of the fraction, boxes and arrows
    s = Svg(W, H, t["label"])
    th = box_height(bw, t["top"][0], t["top"][1], 17, 15)
    bh = box_height(bw, t["bot"][0], t["bot"][1], 17, 15)
    fy = H / 2                     # fraction bar
    ty, by = 40, H - 40 - bh
    s.box(cx - bw / 2, ty, bw, th, t["top"][0], t["top"][1], fill=TINT, fg=DEEP,
          sub_fg=MID, stroke=TEAL, size=17, sub_size=15)
    s.box(cx - bw / 2, by, bw, bh, t["bot"][0], t["bot"][1], fill=TINT2, fg=DEEP,
          sub_fg=RED, stroke=GREEN, size=17, sub_size=15)
    fw = 300
    s.text(cx, fy - 30, t["num"], 26, "700", DEEP, "middle")
    s.line(cx - fw / 2, fy, cx + fw / 2, fy, DEEP, 3)
    s.text(cx, fy + 32, t["den"], 26, "700", DEEP, "middle")
    s.arrow(cx, ty + th + 6, cx, fy - 56, TEAL, 2.5, 9)
    s.arrow(cx, by - 6, cx, fy + 58, GREEN, 2.5, 9)
    ex = cx - fw / 2 - 30
    s.text(ex, fy, "=", 32, "400", GREEN, "middle")
    s.block(ex - 26, fy, t["label"], ex - 26 - 30, size=24, weight="700", fill=DEEP,
            anchor="end", valign="middle")
    return s.render()


# ---------------------------------------------------------------------------
# disruptions_questions
# ---------------------------------------------------------------------------
DISRUPTIONS_Q = {
    "en": dict(p=[("Funding shifts", "External health financing is changing"),
                  ("What's affected?", "Which RMNCAH-N services and areas are changing"),
                  ("FASTR", "Reads the DHIS2 data you already collect. No new surveys.")],
               act="Act in time",
               items=["Detect disruptions early", "Prioritize what matters", "Plan and advocate"]),
    "fr": dict(p=[("Le financement change", "Le financement externe de la santé évolue"),
                  ("Qu'est-ce qui change ?", "Quels services et zones SRMNIA-N sont concernés"),
                  ("FASTR", "Analyse les données DHIS2 que vous collectez déjà. Aucune nouvelle enquête.")],
               act="Agir à temps",
               items=["Repérer les perturbations", "Prioriser l'essentiel", "Planifier et plaider"]),
    "pt": dict(p=[("Mudanças de financiamento", "O financiamento externo da saúde está a mudar"),
                  ("O que é afetado?", "Que serviços e zonas de SRMNIA-N estão a mudar"),
                  ("FASTR", "Lê os dados do DHIS2 que já recolhe. Sem novos inquéritos.")],
               act="Agir a tempo",
               items=["Detetar precocemente as perturbações", "Dar prioridade ao que é importante",
                      "Planear e defender"]),
}


@diagram
def disruptions_questions(t):
    W, m, n, gap = 1000, 24, 4, 40
    pw = (W - 2 * m - (n - 1) * gap) / n
    pad = 18
    tw = pw - 2 * pad
    icon = 48
    titles = [p[0] for p in t["p"]] + [t["act"]]
    t_lines = max(len(wrap(x, tw, 18, "600")) for x in titles)
    d_lines = max(len(wrap(p[1], tw, 15)) for p in t["p"])
    i_lines = sum(len(wrap(x, tw - 20, 15)) for x in t["items"])
    body = max(d_lines * 20.5, i_lines * 20.5 + 2 * 6)
    ph = 26 + icon + 20 + t_lines * 23 + 10 + body + 26
    H = round(ph + 2 * 34)
    top = (H - ph) / 2
    s = Svg(W, H, t["p"][0][0])
    styles = [(RED_TINT, RED, RED, INK, RED),
              (SKY_TINT, BLUE, BLUE, INK, BLUE),
              (GREEN, WHITE, TINT2, TINT2, WHITE),
              (TINT, DEEP, TEAL, INK, TEAL)]
    for i in range(n):
        x = m + i * (pw + gap)
        fill, tcol, icol, dcol, stroke = styles[i]
        s.rect(x, top, pw, ph, fill, None if i == 2 else stroke, 1.5)
        cx, cy = x + pw / 2, top + 26 + icon / 2
        s.circle(cx, cy, icon / 2, icol)
        g = DEEP if i == 2 else WHITE
        if i == 0:           # down arrow
            s.arrow(cx, cy - 12, cx, cy + 12, g, 3, 9)
        elif i == 1:
            s.text(cx, cy + 1, "?", 26, "700", g, "middle")
        elif i == 2:         # small bar chart
            for k, hh in enumerate((10, 18, 26)):
                s.rect(cx - 13 + k * 10, cy + 12 - hh, 7, hh, GREEN)
        else:
            check_mark(s, cx, cy, 28, g, 3.5)
        ty = top + 26 + icon + 20
        tl = wrap(titles[i], tw, 18, "600")
        for k, ln in enumerate(tl):
            s.text(cx, ty + 11 + k * 23, ln, 18, "600", tcol, "middle")
        by = ty + t_lines * 23 + 10
        if i < 3:
            s.block(cx, by, t["p"][i][1], tw, size=15, fill=dcol, anchor="middle", lh=1.37)
        else:
            yy = by
            for it in t["items"]:
                s.rect(x + pad, yy + 10.25 - 4, 8, 8, TEAL)
                yy += s.block(x + pad + 18, yy, it, tw - 20, size=15, fill=dcol, lh=1.37) + 6
        if i < n - 1:
            ax = x + pw
            s.polyline([(ax + gap / 2 - 6, top + ph / 2 - 12), (ax + gap / 2 + 6, top + ph / 2),
                        (ax + gap / 2 - 6, top + ph / 2 + 12)], TEAL, 3)
    return s.render()


# ---------------------------------------------------------------------------
# from_analysis_to_action
# ---------------------------------------------------------------------------
ANALYSIS_ACTION = {
    "en": dict(head="FASTR outputs are starting points, not endpoints",
               steps=[("Analyze", "DQA, utilization, coverage estimates"),
                      ("Identify", "Trends, gaps, priorities"),
                      ("Investigate", "Root causes, context, data quality"),
                      ("Act", "Decide and respond")],
               loop="Continuous cycle: each round builds on previous findings"),
    "fr": dict(head="Les résultats FASTR sont des points de départ, pas des conclusions",
               steps=[("Analyser", "AQD, utilisation, estimations de couverture"),
                      ("Identifier", "Tendances, lacunes, priorités"),
                      ("Investiguer", "Causes profondes, contexte, qualité des données"),
                      ("Agir", "Décider et répondre")],
               loop="Cycle continu : chaque itération s'appuie sur les résultats précédents"),
    "pt": dict(head="Os resultados FASTR são pontos de partida, não pontos de chegada",
               steps=[("Analisar", "DQA, utilização, estimativas de cobertura"),
                      ("Identificar", "Tendências, lacunas, prioridades"),
                      ("Investigar", "Causas profundas, contexto, qualidade dos dados"),
                      ("Agir", "Decidir e responder")],
               loop="Ciclo contínuo: cada ronda baseia-se nos resultados anteriores"),
}


@diagram
def from_analysis_to_action(t):
    W, m, n, gap = 900, 30, 4, 44
    bw = (W - 2 * m - (n - 1) * gap) / n
    bh = max(box_height(bw, a, b, 18, 14, pad=14) for a, b in t["steps"])
    y = 80
    loop_y = y + bh + 44
    H = round(loop_y + 46)
    s = Svg(W, H, t["head"])
    s.block(W / 2, 36, t["head"], W - 2 * m, size=17, weight="600", fill=DEEP,
            anchor="middle", valign="middle")
    xs = [m + i * (bw + gap) for i in range(n)]
    for i, (a, b) in enumerate(t["steps"]):
        last = i == n - 1
        s.box(xs[i], y, bw, bh, a, b, fill=GREEN if last else TINT,
              fg=WHITE if last else DEEP, sub_fg=TINT2 if last else GREY,
              stroke=None if last else TEAL, size=18, sub_size=14, pad=14)
        if not last:
            s.arrow(xs[i] + bw + 5, y + bh / 2, xs[i + 1] - 5, y + bh / 2)
    # return loop: from the bottom of Act back up into Analyze
    c0, c3 = xs[0] + bw / 2, xs[-1] + bw / 2
    s.polyline([(c3, y + bh + 4), (c3, loop_y), (c0, loop_y), (c0, y + bh + 6)],
               TEAL, 2, dash="6 5")
    s.polyline([(c0 - 7, y + bh + 14), (c0, y + bh + 6), (c0 + 7, y + bh + 14)], TEAL, 2)
    lw = text_width(t["loop"], 14) * 1.06 + 36
    s.rect(W / 2 - lw / 2, loop_y - 12, lw, 24, WHITE)
    s.text(W / 2, loop_y, t["loop"], 14, fill=GREY, anchor="middle", italic=True)
    return s.render()


STRINGS = {
    "completeness_illustration": COMPLETENESS,
    "consistency_illustration": CONSISTENCY,
    "district_consistency": DISTRICT_CONSISTENCY,
    "methodology_outlier": METHODOLOGY_OUTLIER,
    "denominator_cascade_example": DENOM_EXAMPLE,
    "coverage_example_anc4": COVERAGE_ANC4,
    "disruptions_questions": DISRUPTIONS_Q,
    "from_analysis_to_action": ANALYSIS_ACTION,
}


def main(names):
    for name in names or DIAGRAMS:
        for lang in ("en", "fr", "pt"):
            print(save(name, lang, DIAGRAMS[name](STRINGS[name][lang])))


if __name__ == "__main__":
    main(sys.argv[1:])
