#!/usr/bin/env python3
"""Redraw FASTR diagrams in the GFF 2026 style, in EN, FR and PT.

Each diagram is a function that takes one language's strings and returns an
SVG. Text lives in the STRINGS tables below, so the three languages always
have the same drawing; long text wraps instead of being clipped.

Usage:
    python3 tools/build_brand_diagrams.py            # all diagrams
    python3 tools/build_brand_diagrams.py outlier_impact coverage_equation
"""
from __future__ import annotations

import sys

from diagram_style import (BLUE, DEEP, GREEN, GREY, GRID, INK, MID, ORCHID, RED, RULE, SKY_TINT,
                           SERIES, TEAL, TINT, TINT2, WHITE, Svg, save,
                           text_width, wrap)

DIAGRAMS = {}


def diagram(fn):
    DIAGRAMS[fn.__name__] = fn
    return fn


# ---------------------------------------------------------------------------
# coverage_equation
# ---------------------------------------------------------------------------
COVERAGE_EQUATION = {
    "en": dict(
        label="Service coverage",
        num="Population who received the service",
        den="Population who need the service (target population)",
        num_note="Numerator: service volumes from DHIS2, after data quality adjustment",
        den_note="Denominator: there are several ways to estimate it"),
    "fr": dict(
        label="Couverture des services",
        num="Population ayant reçu le service",
        den="Population ayant besoin du service (population cible)",
        num_note="Numérateur : volumes de services du DHIS2, après ajustement de la qualité des données",
        den_note="Dénominateur : il existe plusieurs façons de l'estimer"),
    "pt": dict(
        label="Cobertura do serviço",
        num="População que recebeu o serviço",
        den="População que necessita do serviço (população-alvo)",
        num_note="Numerador: volumes de serviços do DHIS2, após ajustamento da qualidade dos dados",
        den_note="Denominador: há várias formas de o estimar"),
}


@diagram
def coverage_equation(t):
    s = Svg(900, 240, t["label"])
    s.block(30, 120, t["label"], 190, size=22, weight="600", fill=DEEP, valign="middle")
    s.text(245, 118, "=", 34, "400", GREEN, "middle")
    fx, fw = 280, 320
    s.box(fx, 28, fw, 76, t["num"], fill=TINT, fg=DEEP, stroke=TEAL)
    s.line(fx, 120, fx + fw, 120, GREEN, 3)
    s.box(fx, 136, fw, 76, t["den"], fill=TINT2, fg=DEEP, stroke=GREEN)
    s.block(630, 66, t["num_note"], 250, size=14, fill=GREY, valign="middle")
    s.block(630, 174, t["den_note"], 250, size=14, fill=GREY, valign="middle")
    return s.render()


# ---------------------------------------------------------------------------
# analytical_pipeline
# ---------------------------------------------------------------------------
ANALYTICAL_PIPELINE = {
    "en": dict(
        dqa=("Data quality assessment", "Completeness, outliers, consistency"),
        adj=("Data quality adjustments", "Outliers replaced, missing months filled"),
        carry="Passes on adjusted and unadjusted data",
        outs=[("Service utilization", "Service volumes and trends"),
              ("Disruption detection", "Services below or above what was expected"),
              ("Coverage denominators and estimates", "Target populations, then coverage")]),
    "fr": dict(
        dqa=("Évaluation de la qualité des données", "Complétude, valeurs aberrantes, cohérence"),
        adj=("Ajustements de la qualité des données", "Valeurs aberrantes remplacées, mois manquants complétés"),
        carry="Transmet les données ajustées et non ajustées",
        outs=[("Utilisation des services", "Volumes de services et tendances"),
              ("Détection des perturbations", "Services en dessous ou au-dessus de l'attendu"),
              ("Dénominateurs et estimations de couverture", "Populations cibles, puis couverture")]),
    "pt": dict(
        dqa=("Avaliação da qualidade dos dados", "Exaustividade, valores anómalos, consistência"),
        adj=("Ajustamentos da qualidade dos dados", "Valores anómalos substituídos, meses em falta preenchidos"),
        carry="Transmite os dados ajustados e não ajustados",
        outs=[("Utilização de serviços", "Volumes de serviços e tendências"),
              ("Detecção de perturbações", "Serviços abaixo ou acima do esperado"),
              ("Denominadores e estimativas de cobertura", "Populações-alvo, depois cobertura")]),
}


@diagram
def analytical_pipeline(t):
    s = Svg(1100, 330, t["dqa"][0])
    ox, ow, oh, gap = 650, 420, 84, 16
    ys = [30 + i * (oh + gap) for i in range(3)]
    mid = ys[1] + oh / 2            # the main line runs through the middle output
    bw, bh = 230, 110
    by = mid - bh / 2
    s.box(30, by, bw, bh, t["dqa"][0], t["dqa"][1], fill=GREEN, sub_fg=TINT2)
    s.arrow(30 + bw + 6, by + bh / 2, 310 - 6, by + bh / 2)
    s.box(310, by, bw, bh, t["adj"][0], t["adj"][1], fill=MID, sub_fg=TINT2)
    s.block(310 + bw / 2, by + bh + 14, t["carry"], bw, size=13, fill=GREY,
            anchor="middle", italic=True)
    # branch to three outputs
    trunk = 600
    s.line(310 + bw + 6, by + bh / 2, trunk, by + bh / 2, TEAL, 2.5)
    s.line(trunk, ys[0] + oh / 2, trunk, ys[2] + oh / 2, TEAL, 2.5)
    for (title, sub), y in zip(t["outs"], ys):
        s.arrow(trunk, y + oh / 2, ox - 6, y + oh / 2)
        s.rect(ox, y, ow, oh, TINT)
        s.rect(ox, y, 6, oh, TEAL)
        s.box(ox + 6, y, ow - 6, oh, title, sub, fill=TINT, fg=DEEP, sub_fg=GREY,
              align="start", pad=18)
    return s.render()


# ---------------------------------------------------------------------------
# denominator_cascade
# ---------------------------------------------------------------------------
DENOMINATOR_CASCADE = {
    "en": dict(
        stages=["Pregnancies", "Deliveries", "Births", "Live births",
                "Infants eligible for DPT1", "Infants eligible for measles"],
        start="Each step starts from the one before it",
        steps=["Remove pregnancy losses", "Add half of twins", "Remove stillbirths",
               "Remove neonatal deaths", "Remove deaths at 1 to 9 months"],
        formulas=["Deliveries = Pregnancies × (1 − pregnancy loss rate)",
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
        stages=["Grossesses", "Accouchements", "Naissances", "Naissances vivantes",
                "Nourrissons éligibles au DTC1", "Nourrissons éligibles à la rougeole"],
        start="Chaque étape part de la précédente",
        steps=["Retirer les pertes de grossesse", "Ajouter la moitié des jumeaux",
               "Retirer les mort-nés", "Retirer les décès néonatals",
               "Retirer les décès de 1 à 9 mois"],
        formulas=["Accouchements = Grossesses × (1 − taux de perte de grossesse)",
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
        stages=["Gravidezes", "Partos", "Nascimentos", "Nados-vivos",
                "Crianças elegíveis para DTP1", "Crianças elegíveis para sarampo"],
        start="Cada passo parte do anterior",
        steps=["Retirar perdas de gravidez", "Acrescentar metade dos gémeos",
               "Retirar nados-mortos", "Retirar mortes neonatais",
               "Retirar mortes de 1 a 9 meses"],
        formulas=["Partos = Gravidezes × (1 − taxa de perda de gravidez)",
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


@diagram
def denominator_cascade(t):
    W, m, cw = 1200, 30, 170
    gap = (W - 2 * m - 6 * cw) / 5
    xs = [m + i * (cw + gap) for i in range(6)]
    pad, fsz = 12, 14
    # heights driven by the longest text across columns
    stage_h = max(len(wrap(x, cw - 24, 15, "600")) for x in t["stages"]) * 20 + 30
    step_h = max(len(wrap(x, cw - 2 * pad, 14, "600")) for x in t["steps"]) * 19 + 24
    f_h = max(len(wrap(x, cw - 2 * pad, fsz)) for x in t["formulas"]) * fsz * 1.35 + 24
    d_h = max(len(wrap(x, cw - 2 * pad, 14)) for x in t["defaults"] + [t["defaults_label"]]) * 19 + 24
    y1 = 24
    y2 = y1 + stage_h + 14
    y3 = y2 + step_h + 8
    y4 = y3 + f_h + 14
    note_lines = wrap(t["note"], W - 2 * m, 13)
    H = y4 + d_h + 16 + len(note_lines) * 18 + 16
    s = Svg(W, round(H), t["stages"][0])
    for i, x in enumerate(xs):
        s.box(x, y1, cw, stage_h, t["stages"][i], fill=GREEN, size=15, pad=12)
        if i < 5:
            s.arrow(x + cw + 3, y1 + stage_h / 2, xs[i + 1] - 3, y1 + stage_h / 2, head=6)
    s.block(xs[0], y2 + 4, t["start"], cw - 8, size=13, fill=GREY, italic=True)
    for i in range(1, 6):
        x = xs[i]
        s.box(x, y2, cw, step_h, t["steps"][i - 1], fill=TINT, fg=DEEP, size=14, pad=pad)
        s.rect(x, y3, cw, f_h, WHITE, RULE, 1.5)
        s.block(x + pad, y3 + 12, t["formulas"][i - 1], cw - 2 * pad, size=fsz, fill=INK)
    # defaults row aligned to the step that uses each value
    s.rect(m, y4, W - 2 * m, d_h, TINT2)
    s.block(xs[0] + pad, y4 + d_h / 2, t["defaults_label"], cw - 2 * pad, size=14,
            weight="600", fill=DEEP, valign="middle")
    for i in range(1, 6):
        s.block(xs[i] + pad, y4 + d_h / 2, t["defaults"][i - 1], cw - 2 * pad, size=14,
                fill=INK, valign="middle")
    s.block(m, y4 + d_h + 14, t["note"], W - 2 * m, size=13, fill=GREY, lh=1.38)
    return s.render()


# ---------------------------------------------------------------------------
# learning_exchange_objectives
# ---------------------------------------------------------------------------
LEARNING_EXCHANGE = {
    "en": ["Hands-on use of the FASTR analytics platform and disruption analysis",
           "Skills to interpret results, generate insights and create key messages",
           "Peer mentoring from experienced countries to accelerate learning",
           "Action plans and knowledge products for national decision-making"],
    "fr": ["Utilisation pratique de la plateforme d'analyse FASTR et de l'analyse des perturbations",
           "Compétences pour interpréter les résultats, dégager des constats et formuler des messages clés",
           "Mentorat par les pairs de pays expérimentés pour accélérer l'apprentissage",
           "Plans d'action et produits de connaissance pour la prise de décision nationale"],
    "pt": ["Utilização prática da plataforma de análise FASTR e da análise de perturbações",
           "Competências para interpretar resultados, gerar conhecimento e criar mensagens-chave",
           "Orientação pelos pares de países experientes para acelerar a aprendizagem",
           "Planos de ação e produtos de conhecimento para a tomada de decisão nacional"],
}


@diagram
def learning_exchange_objectives(t):
    W, m, rh, gap = 900, 30, 78, 14
    s = Svg(W, m * 2 + 4 * rh + 3 * gap, t[0])
    for i, line in enumerate(t):
        y = m + i * (rh + gap)
        s.rect(m, y, W - 2 * m, rh, TINT)
        s.rect(m, y, 8, rh, [GREEN, MID, TEAL, BLUE][i])
        s.block(m + 32, y + rh / 2, line, W - 2 * m - 60, size=18, fill=DEEP,
                weight="500", valign="middle")
    return s.render()


# ---------------------------------------------------------------------------
# ai_on_rails
# ---------------------------------------------------------------------------
AI_ON_RAILS = {
    "en": dict(title="FASTR AI assistant", sub="Grounded in your data", head="Four sources",
               items=[("Your data", "Data quality scores, coverage estimates, disruptions"),
                      ("Your charts", "Time series, bar charts, data tables"),
                      ("The code", "R scripts, formulas applied, parameters set"),
                      ("The methods", "Indicator definitions, guides, interpretation tips")]),
    "fr": dict(title="Assistant IA FASTR", sub="Ancré dans vos données", head="Quatre sources",
               items=[("Vos données", "Scores de qualité des données, estimations de couverture, perturbations"),
                      ("Vos graphiques", "Séries temporelles, graphiques à barres, tableaux de données"),
                      ("Le code", "Scripts R, formules appliquées, paramètres définis"),
                      ("Les méthodes", "Définitions des indicateurs, guides, conseils d'interprétation")]),
    "pt": dict(title="Assistente de IA FASTR", sub="Fundamentado nos seus dados", head="Quatro fontes",
               items=[("Os seus dados", "Pontuações de qualidade dos dados, estimativas de cobertura, perturbações"),
                      ("Os seus gráficos", "Séries temporais, gráficos de barras, tabelas de dados"),
                      ("O código", "Scripts R, fórmulas aplicadas, parâmetros definidos"),
                      ("Os métodos", "Definições dos indicadores, guias, dicas de interpretação")]),
}


@diagram
def ai_on_rails(t):
    W, m = 520, 24
    tw = W - 2 * m - 50
    rows = []
    for title, detail in t["items"]:
        n = len(wrap(detail, tw, 15))
        rows.append(26 + n * 21 + 22)
    H = m + 96 + 30 + 40 + sum(rows) + m
    s = Svg(W, round(H), t["title"])
    s.box(m, m, W - 2 * m, 96, t["title"], t["sub"], fill=GREEN, size=21, sub_size=15,
          sub_fg=TINT2)
    rail_x = m + 18
    y = m + 96 + 30
    s.text(m + 50, y, t["head"], 15, "600", MID)
    y += 26
    top = y
    centers = []
    for (title, detail), h in zip(t["items"], rows):
        s.text(m + 50, y + 16, title, 18, "600", DEEP)
        s.block(m + 50, y + 34, detail, tw, size=15, fill=GREY, lh=1.4)
        centers.append(y + 16)
        y += h
        if (title, detail) != t["items"][-1]:
            s.line(m + 50, y - 8, W - m, y - 8, RULE, 1)
    s.line(rail_x, m + 96, rail_x, centers[-1], TEAL, 3)
    for c in centers:
        s.rect(rail_x - 7, c - 7, 14, 14, TEAL)
    return s.render()


# ---------------------------------------------------------------------------
# outlier_impact
# ---------------------------------------------------------------------------
OUTLIER_DATA = {  # % per quarter, 2023-Q3 to 2024-Q3, South West Region (Nigeria)
    "Ekiti": [51, 49, 46, 52, 49],
    "Lagos": [78, 76, 75, 80, 80],
    "Ogun": [18, 17, 15, 36, 45],
    "Ondo": [70, 71, 69, 71, 65],
    "Osun": [20, 22, 30, 27, 29],
    "Oyo": [22, 22, 22, 26, 30],
}
OUTLIER_SPIKE = ("Ekiti", 3, 2568)

OUTLIER_IMPACT = {
    "en": dict(title="Proportion of institutional deliveries monitored with a partograph, South West Region",
               y="Total value (%)", q="Q", state="{} State",
               left="A single outlier inflates the scale and hides the variation in the other states",
               right="Excluding the outlier shows the real trends and allows comparison"),
    "fr": dict(title="Proportion d'accouchements en établissement suivis avec un partographe, région Sud-Ouest",
               y="Valeur totale (%)", q="T", state="État {}",
               left="Une seule valeur aberrante gonfle l'échelle et cache la variation des autres États",
               right="Exclure la valeur aberrante montre les vraies tendances et permet la comparaison"),
    "pt": dict(title="Proporção de partos institucionais monitorizados com partograma, Região Sudoeste",
               y="Valor total (%)", q="T", state="Estado de {}",
               left="Um único valor anómalo inflaciona a escala e esconde a variação nos outros Estados",
               right="Excluir o valor anómalo mostra as tendências reais e permite a comparação"),
}


def _panel(s, x0, t, ymax, ticks, with_spike, caption):
    pl, pt_, pw, ph = x0 + 62, 78, 374, 210
    quarters = [f"2023-{t['q']}3", f"2023-{t['q']}4", f"2024-{t['q']}1",
                f"2024-{t['q']}2", f"2024-{t['q']}3"]
    X = lambda i: pl + 22 + i * (pw - 44) / 4
    Y = lambda v: pt_ + ph - v / ymax * ph
    for v in ticks:
        s.line(pl, Y(v), pl + pw, Y(v), GRID if v else RULE, 1)
        s.text(pl - 8, Y(v), str(v), 13, fill=GREY, anchor="end")
    s.text(x0 + 4, pt_ + ph / 2, t["y"], 13, fill=GREY, anchor="middle", rotate=-90)
    for i, q in enumerate(quarters):
        s.text(X(i), pt_ + ph + 16, q, 13, fill=GREY, anchor="middle")
    for (name, vals), col in zip(OUTLIER_DATA.items(), SERIES):
        vals = list(vals)
        if with_spike and name == OUTLIER_SPIKE[0]:
            vals[OUTLIER_SPIKE[1]] = OUTLIER_SPIKE[2]
        s.polyline([(X(i), Y(v)) for i, v in enumerate(vals)], col, 2.5)
    if with_spike:
        i, v = OUTLIER_SPIKE[1], OUTLIER_SPIKE[2]
        s.circle(X(i), Y(v), 9, "none", RED, 2.5)
        s.text(X(i) + 14, Y(v) + 2, f"{v}%", 14, "600", RED)
    s.block(pl, pt_ + ph + 40, caption, pw, size=14, fill=INK, weight="500")


@diagram
def outlier_impact(t):
    s = Svg(1000, 430, t["title"])
    s.block(30, 22, t["title"], 940, size=17, weight="600", fill=DEEP)
    _panel(s, 30, t, 2600, [0, 500, 1000, 1500, 2000, 2500], True, t["left"])
    _panel(s, 520, t, 100, [0, 20, 40, 60, 80, 100], False, t["right"])
    # legend, centered
    labs = [t["state"].format(n) for n in OUTLIER_DATA]
    ws = [30 + text_width(l, 13) + 28 for l in labs]
    x, y = (1000 - sum(ws) + 28) / 2, 405
    for lab, col, w in zip(labs, SERIES, ws):
        s.line(x, y, x + 22, y, col, 3)
        s.text(x + 30, y, lab, 13, fill=INK)
        x += w
    return s.render()



# ---------------------------------------------------------------------------
# products_folders_scopes (strings from build_platform_structure_diagram.py)
# ---------------------------------------------------------------------------
def _pfs_strings():
    from build_platform_structure_diagram import T
    out = {}
    for lang, t in T.items():
        t = dict(t)
        for k in ("pk1", "sc1"):
            t[k] = t[k].replace(" · ", ", ")
        out[lang] = t
    return out


@diagram
def products_folders_scopes(t):
    W, H, m = 1000, 560, 24
    s = Svg(W, H, t["title"])
    s.rect(m, m, W - 2 * m, H - 2 * m, WHITE, GREEN, 2)
    tw = text_width(t["title"], 18, "600") + 48
    s.rect(m, m, tw, 44, GREEN)
    s.text(m + 24, m + 22, t["title"], 18, "600", WHITE)
    # products panel
    px, py, pw = m + 24, m + 68, 560
    s.rect(px, py, pw, 40, TEAL)
    s.text(px + 18, py + 20, t["products"], 16, "600", WHITE)
    y = py + 40

    def folder(y, name):
        s.rect(px + 18, y + 10, 10, 10, MID)
        s.text(px + 38, y + 15, name, 15, "600", MID)
        s.text(px + pw - 18, y + 15, t["folder"], 13, fill=GREY, anchor="end")
        return y + 34

    def product(y, name, typ, chip_pkg, chip_scope):
        x, w, h = px + 38, pw - 56, 74
        s.rect(x, y, w, h, WHITE, RULE, 1.5)
        s.text(x + 16, y + 20, name, 15, "600", DEEP)
        s.text(x + w - 16, y + 20, typ, 13, fill=GREY, anchor="end")
        cx = x + 16
        for lab, fill, fg in ((chip_pkg, TINT, MID), (chip_scope, SKY_TINT, BLUE)):
            cw = text_width(lab, 13, "500") + 20
            s.rect(cx, y + 40, cw, 24, fill)
            s.text(cx + 10, y + 52, lab, 13, "500", fg)
            cx += cw + 8
        return y + h + 10

    y = folder(y + 8, t["f1"])
    y = product(y, t["p1"], t["p1t"], t["chip1"], t["chip2"])
    y = product(y, t["p2"], t["p2t"], t["chip1"], t["chip3"])
    y = folder(y + 4, t["f2"])
    y = product(y, t["p3"], t["p3t"], t["chip1"], t["chip2"])
    s.rect(px, py, pw, y + 8 - py, "none", TEAL, 1.5)
    bottom = y + 8
    # packages and scopes
    rx, rw = px + pw + 30, W - m - 24 - (px + pw + 30)
    ph = (bottom - py - 24) / 2

    def panel(y, head, rows, col, tint):
        s.rect(rx, y, rw, ph, WHITE, col, 1.5)
        s.rect(rx, y, rw, 40, col)
        s.text(rx + 18, y + 20, head, 16, "600", WHITE)
        for i, r in enumerate(rows):
            yy = y + 56 + i * 46
            if i == 0:
                s.rect(rx + 16, yy, rw - 32, 36, tint)
            else:
                s.rect(rx + 16, yy, rw - 32, 36, WHITE, RULE, 1.5)
            s.text(rx + 30, yy + 18, r, 14, "600" if i == 0 else "400", DEEP)

    panel(py, t["packages"], [t["pk1"], t["pk2"]], MID, TINT)
    panel(py + ph + 24, t["scopes"], [t["sc1"], t["sc2"]], BLUE, SKY_TINT)
    s.text(W / 2, H - m - 22, t["caption"], 15, "600", DEEP, "middle")
    return s.render()


# ---------------------------------------------------------------------------
# workflow_manual_vs_fastr (strings from build_workflow_comparison_diagram.py)
# ---------------------------------------------------------------------------
def _wf_strings():
    from build_workflow_comparison_diagram import T
    return T


@diagram
def workflow_manual_vs_fastr(t):
    W, m, gap = 1000, 30, 30
    s = Svg(W, 10, t["title_a"])

    def row(y, title, sub, steps, foot, fill, num_fill, title_col):
        s.text(m, y, title, 20, "600", title_col)
        s.text(m, y + 26, sub, 14, fill=GREY)
        n = len(steps)
        cw = (W - 2 * m - (n - 1) * gap) / n
        tw = cw - 32
        h = max(len(wrap(h_, tw, 15, "600")) * 20 + len(wrap(d, tw, 14)) * 19
                for _, h_, d in steps) + 78
        top = y + 48
        for i, (num, head, detail) in enumerate(steps):
            x = m + i * (cw + gap)
            s.rect(x, top, cw, h, fill)
            s.rect(x + 16, top + 16, 28, 28, num_fill)
            s.text(x + 30, top + 30, num, 15, "600", WHITE, "middle")
            hh = s.block(x + 16, top + 56, head, tw, size=15, weight="600", fill=DEEP, lh=1.33)
            s.block(x + 16, top + 62 + hh, detail, tw, size=14, fill=INK, lh=1.36)
            if i < n - 1:
                s.arrow(x + cw + 5, top + h / 2, x + cw + gap - 5, top + h / 2, title_col, head=7)
        fh = s.block(m, top + h + 14, foot, W - 2 * m, size=14, fill=GREY, italic=True)
        return top + h + 14 + fh

    y = row(m + 12, t["title_a"], t["sub_a"], t["a"], t["foot_a"], "#F1F3F3", GREY, GREY)
    s.line(m, y + 24, W - m, y + 24, RULE, 1)
    y = row(y + 64, t["title_b"], t["sub_b"], t["b"], t["foot_b"], TINT, TEAL, GREEN)
    s.h = round(y + m)
    return s.render()


# ---------------------------------------------------------------------------
# scorecard diagrams (Nigeria scorecard handout, English only)
# ---------------------------------------------------------------------------
SCORECARD_CHAIN = {"en": dict(
    boxes=[("Data element", "anc1", "copied from DHIS2", "Steps 1 and 2"),
           ("Calculated indicator", "anc1_coverage", "anc1 / (population_total × 0.05)",
            "Step 3: the formula and its rule"),
           ("Results package", "Service utilization", "evaluates every formula", "Step 4")],
    card="Scorecard", rows=[("Kano", "84%"), ("Lagos", "73%"), ("Yobe", "65%")],
    card_note="Step 5: one colored cell per state",
    note="The rule (format, direction, cutoffs) lives on the calculated indicator. "
         "Every scorecard that shows it colors it the same way.")}

SCORECARD_SHELF = {"en": dict(
    inst="The instance", inst_sub="shared by everyone",
    ind=("Indicators", "data elements, sums, formulas and their rules", "Steps 1 and 3"),
    data=("Data", "monthly counts copied from DHIS2", "Step 2"),
    gen="generate",
    pkg=("Results package", "a frozen copy of the data and the rules at that moment, "
         "with every formula evaluated", "Step 4"),
    choose="choose",
    prod="Your product", prod_sub="reads one package",
    card=("The scorecard table", "shows the package it is on; new columns and new colors "
          "arrive with the next package", "Step 5"),
    note="A scorecard left on an old package keeps showing old numbers. Move it to the new package.")}


def _head_box(s, x, y, w, h, head, main, line, step, col):
    s.rect(x, y, w, h, WHITE, col, 2)
    s.rect(x, y, w, 34, col)
    s.text(x + w / 2, y + 17, head, 14, "600", WHITE, "middle")
    s.text(x + w / 2, y + 56, main, 16, "600", DEEP, "middle")
    s.block(x + w / 2, y + 74, line, w - 24, size=13, fill=INK, anchor="middle")
    s.text(x + w / 2, y + h - 16, step, 13, fill=GREY, anchor="middle")


@diagram
def scorecard_indicator_chain(t):
    W, H = 1000, 232
    s = Svg(W, H, t["card"])
    ws = [190, 270, 210, 190]
    gap = (W - 20 - sum(ws)) / 3
    xs, x = [], 10
    for w in ws:
        xs.append(x)
        x += w + gap
    y, h = 10, 172
    for (head, main, line, step), col, x, w in zip(t["boxes"], [BLUE, ORCHID, GREEN], xs, ws):
        _head_box(s, x, y, w, h, head, main, line, step, col)
        s.arrow(x + w + 5, y + h / 2, x + w + gap - 5, y + h / 2, GREEN, head=7)
    x, w = xs[3], ws[3]
    s.rect(x, y, w, h, WHITE, MID, 2)
    s.rect(x, y, w, 34, MID)
    s.text(x + w / 2, y + 17, t["card"], 14, "600", WHITE, "middle")
    for i, ((lab, v), col) in enumerate(zip(t["rows"], ["#2E7D4F", "#B7791F", RED])):
        yy = y + 44 + i * 26
        s.rect(x + 14, yy, w - 28, 22, col)
        s.text(x + 24, yy + 11, lab, 13, "600", WHITE)
        s.text(x + w - 24, yy + 11, v, 13, "600", WHITE, "end")
    s.block(x + w / 2, y + 126, t["card_note"], w - 20, size=13, fill=GREY, anchor="middle")
    s.block(W / 2, y + h + 14, t["note"], W - 40, size=13, fill=GREY, anchor="middle")
    return s.render()


@diagram
def scorecard_warehouse_shelf(t):
    W, H = 1000, 284
    s = Svg(W, H, t["inst"])
    y, h = 10, 224

    def framed(x, w, title, sub, col, fill):
        s.rect(x, y, w, h, fill, col, 1.5)
        s.text(x + w / 2, y + 22, title, 15, "600", col, "middle")
        s.text(x + w / 2, y + 42, sub, 13, fill=GREY, anchor="middle")

    def inner(x, w, head, body, step, col, fill=WHITE):
        yy, hh = y + 62, 146
        s.rect(x, yy, w, hh, fill, col, 1.5)
        s.text(x + w / 2, yy + 20, head, 14, "600", col, "middle")
        s.block(x + w / 2, yy + 36, body, w - 20, size=13, fill=INK, anchor="middle")
        s.text(x + w / 2, yy + hh - 14, step, 13, fill=GREY, anchor="middle")

    framed(10, 390, t["inst"], t["inst_sub"], GREEN, TINT)
    inner(26, 175, *t["ind"], ORCHID)
    inner(209, 175, *t["data"], BLUE)
    px, pw = 470, 220
    s.rect(px, y + 30, pw, h - 60, WHITE, GREEN, 2)
    s.text(px + pw / 2, y + 54, t["pkg"][0], 15, "600", GREEN, "middle")
    s.block(px + pw / 2, y + 72, t["pkg"][1], pw - 24, size=13, fill=INK, anchor="middle")
    s.text(px + pw / 2, y + h - 46, t["pkg"][2], 13, fill=GREY, anchor="middle")
    fx, fw = 760, 230
    framed(fx, fw, t["prod"], t["prod_sub"], MID, WHITE)
    inner(fx + 14, fw - 28, *t["card"], MID, TINT)
    mid = y + h / 2
    for x1, x2, lab in ((400, px, t["gen"]), (px + pw, fx, t["choose"])):
        s.arrow(x1 + 6, mid, x2 - 6, mid, GREEN, head=7)
        s.text((x1 + x2) / 2, mid - 14, lab, 13, fill=GREY, anchor="middle")
    s.block(W / 2, y + h + 18, t["note"], W - 40, size=13, fill=GREY, anchor="middle")
    return s.render()


# ---------------------------------------------------------------------------
# why_adjust_outliers: one clinic, one spike replaced (m002 adjust_outliers_step:
# centred 7-month rolling mean of valid months, i.e. 3 before and 3 after)
# ---------------------------------------------------------------------------
SPIKE_VALUES = [42, 45, 40, 47, 44, 48, 312, 46, 43, 49, 45, 47]
SPIKE_AT = 6
SPIKE_FIX = round(sum(SPIKE_VALUES[3:6] + SPIKE_VALUES[7:10]) / 6)   # 46

WHY_ADJUST = {
    "en": dict(title="One clinic, first antenatal visits per month",
               months="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),
               before="Before: July reports 312 visits",
               after=f"After: July becomes {SPIKE_FIX}",
               before_note="The spike squeezes every other month flat",
               bracket=f"Average of the 3 months before and the 3 after = {SPIKE_FIX}",
               y="Visits"),
    "fr": dict(title="Une formation sanitaire, premières visites prénatales par mois",
               months="jan fév mar avr mai juin juil août sep oct nov déc".split(),
               before="Avant : juillet déclare 312 visites",
               after=f"Après : juillet devient {SPIKE_FIX}",
               before_note="Le pic écrase tous les autres mois",
               bracket=f"Moyenne des 3 mois avant et des 3 mois après = {SPIKE_FIX}",
               y="Visites"),
    "pt": dict(title="Uma unidade sanitária, primeiras consultas pré-natais por mês",
               months="jan fev mar abr mai jun jul ago set out nov dez".split(),
               before="Antes: julho regista 312 consultas",
               after=f"Depois: julho passa a {SPIKE_FIX}",
               before_note="O pico achata todos os outros meses",
               bracket=f"Média dos 3 meses antes e dos 3 meses depois = {SPIKE_FIX}",
               y="Consultas"),
}


def _bars(s, x0, t, vals, ymax, ticks, heading, fixed):
    pl, pt_, pw, ph = x0 + 52, 92, 400, 200
    s.text(x0, 64, heading, 16, "600", DEEP)
    Y = lambda v: pt_ + ph - v / ymax * ph
    for v in ticks:
        s.line(pl, Y(v), pl + pw, Y(v), GRID if v else RULE, 1)
        s.text(pl - 8, Y(v), str(v), 13, fill=GREY, anchor="end")
    s.text(x0 + 4, pt_ + ph / 2, t["y"], 13, fill=GREY, anchor="middle", rotate=-90)
    step = pw / 12
    bw = step * 0.62
    for i, v in enumerate(vals):
        cx = pl + step * (i + 0.5)
        if i == SPIKE_AT:
            fill = MID if fixed else RED
        elif fixed and (3 <= i <= 9):
            fill = TEAL
        else:
            fill = TEAL if not fixed else TINT2
        s.rect(cx - bw / 2, Y(v), bw, Y(0) - Y(v), fill)
        s.text(cx, Y(0) + 15, t["months"][i], 13, fill=GREY, anchor="middle")
        if i == SPIKE_AT:
            s.text(cx, Y(v) - 12, str(v), 14, "600", MID if fixed else RED, anchor="middle")
    return pl, pt_, pw, ph, step, Y


@diagram
def why_adjust_outliers(t):
    W = 1000
    s = Svg(W, 372, t["title"])
    s.block(30, 18, t["title"], 940, size=17, weight="600", fill=DEEP)
    pl, pt_, pw, ph, _, _ = _bars(s, 30, t, SPIKE_VALUES, 320, [0, 100, 200, 300],
                                  t["before"], False)
    s.block(pl, pt_ + ph + 36, t["before_note"], pw, size=14, weight="500")
    vals = list(SPIKE_VALUES)
    vals[SPIKE_AT] = SPIKE_FIX
    pl, pt_, pw, ph, step, Y = _bars(s, 530, t, vals, 60, [0, 20, 40, 60], t["after"], True)
    # bracket under the six neighbouring months
    by = pt_ + ph + 34
    x1, x2 = pl + step * 3.2, pl + step * 9.8
    s.polyline([(x1, by - 6), (x1, by), (x2, by), (x2, by - 6)], GREEN, 2)
    s.block(pl, by + 10, t["bracket"], pw, size=14, weight="500")
    return s.render()


STRINGS = {
    "coverage_equation": COVERAGE_EQUATION,
    "analytical_pipeline": ANALYTICAL_PIPELINE,
    "denominator_cascade": DENOMINATOR_CASCADE,
    "learning_exchange_objectives": LEARNING_EXCHANGE,
    "ai_on_rails": AI_ON_RAILS,
    "outlier_impact": OUTLIER_IMPACT,
    "products_folders_scopes": _pfs_strings(),
    "workflow_manual_vs_fastr": _wf_strings(),
    "scorecard_indicator_chain": SCORECARD_CHAIN,
    "scorecard_warehouse_shelf": SCORECARD_SHELF,
    "why_adjust_outliers": WHY_ADJUST,
}


def main(names):
    for name in names or DIAGRAMS:
        for lang in STRINGS[name]:
            print(save(name, lang, DIAGRAMS[name](STRINGS[name][lang])))


if __name__ == "__main__":
    main(sys.argv[1:])
