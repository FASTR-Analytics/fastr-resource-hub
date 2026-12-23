#!/usr/bin/env python3
"""Redraw FASTR diagrams (group B) in the GFF 2026 style, in EN, FR and PT.

Same pattern as build_brand_diagrams.py: one function per diagram, all visible
text in a STRINGS table per language, sizes computed from the longest text so
FR and PT never clip.

Usage:
    python3 tools/brand_diagrams_group_b.py            # all diagrams
    python3 tools/brand_diagrams_group_b.py m9c_filter hfa_survey_cycle
"""
from __future__ import annotations

import math
import sys

from html import escape

from diagram_style import (BLUE, DEEP, FONT, GREEN, GREY, INK, MID, RULE,
                           SERIES, TEAL, TINT, TINT2, WHITE, Svg, save,
                           text_width, wrap)

DIAGRAMS = {}


def diagram(fn):
    DIAGRAMS[fn.__name__] = fn
    return fn


def _runs(s, x, y, runs, size):
    """One line of text made of runs (text, weight, fill), so the browser
    does the spacing between them."""
    sp = "".join(f'<tspan font-weight="{w}" fill="{f}">{escape(t)}</tspan>'
                 for t, w, f in runs)
    s.parts.append(f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" '
                   f'dominant-baseline="central" xml:space="preserve">{sp}</text>')


def _lines_h(s, width, size, weight="400", lh=1.35):
    return len(wrap(s, width, size, weight)) * size * lh


# ---------------------------------------------------------------------------
# ai_accelerator
# ---------------------------------------------------------------------------
AI_ACCELERATOR = {
    "en": dict(decides="Decides", supports="Supports", arrow="supports",
               human=("Human decision-maker", "Judgment, accountability, action"),
               ai=("FASTR AI assistant", "Grounded in your data"),
               roles=[("Interpretation", "Explains the patterns it sees"),
                      ("Querying", "Finds and surfaces relevant data"),
                      ("Outputs", "Drafts charts, slides, reports")]),
    "fr": dict(decides="Décide", supports="Soutient", arrow="soutient",
               human=("Décideur humain", "Jugement, responsabilité, action"),
               ai=("Assistant IA FASTR", "Ancré dans vos données"),
               roles=[("Interprétation", "Explique les schémas observés"),
                      ("Recherche", "Trouve les données pertinentes"),
                      ("Productions", "Génère graphiques, slides, rapports")]),
    "pt": dict(decides="Decide", supports="Apoia", arrow="apoia",
               human=("Decisor humano", "Julgamento, responsabilidade, ação"),
               ai=("Assistente de IA FASTR", "Baseado nos seus dados"),
               roles=[("Interpretação", "Explica os padrões que vê"),
                      ("Consulta", "Encontra e mostra os dados relevantes"),
                      ("Produtos", "Prepara gráficos, diapositivos, relatórios")]),
}


@diagram
def ai_accelerator(t):
    W, m = 720, 30
    s_title, s_sub = 22, 15
    # top: human box
    hw, hx = 420, (W - 420) / 2
    hy, hh = 52, 100
    # AI box
    aw, ah = 340, 84
    ax = (W - aw) / 2
    ay = hy + hh + 92
    # three roles as plain text (bold name, detail below), no boxes
    gap = 18
    rw = (W - 2 * m - 2 * gap) / 3
    rh = max(_lines_h(d, rw - 16, 15) for _, d in t["roles"]) + 17 * 1.3 + 6
    ry = ay + ah + 52
    H = ry + rh + m
    s = Svg(W, round(H), t["ai"][0])
    s.text(m, hy - 22, t["decides"], 15, "600", MID)
    s.box(hx, hy, hw, hh, t["human"][0], t["human"][1], fill=WHITE, fg=DEEP,
          sub_fg=GREY, stroke=GREEN, size=s_title, sub_size=s_sub)
    # divider and second label
    dy = hy + hh + 36
    s.line(m, dy, W - m, dy, RULE, 1)
    s.text(m, dy + 22, t["supports"], 15, "600", MID)
    # arrow up from the AI box to the human box, on the shared center line
    cx = W / 2
    s.arrow(cx, ay - 6, cx, hy + hh + 6, stroke=GREEN)
    s.text(cx + 14, (ay + hy + hh) / 2 + 10, t["arrow"], 15, "500", GREEN)
    s.box(ax, ay, aw, ah, t["ai"][0], t["ai"][1], fill=GREEN, sub_fg=TINT2,
          size=20, sub_size=15)
    # connector: trunk down from AI box, bar, drops to each role center
    bar_y = ay + ah + 22
    centers = [m + i * (rw + gap) + rw / 2 for i in range(3)]
    s.line(cx, ay + ah, cx, bar_y, GREEN, 2)
    s.line(centers[0], bar_y, centers[2], bar_y, GREEN, 2)
    for i, (title, detail) in enumerate(t["roles"]):
        s.line(centers[i], bar_y, centers[i], ry - 12, GREEN, 2)
        s.text(centers[i], ry + 17 * 0.65, title, 17, "600", DEEP, "middle")
        s.block(centers[i], ry + 17 * 1.3 + 6, detail, rw - 16, size=15,
                fill=GREY, anchor="middle")
    return s.render()


# ---------------------------------------------------------------------------
# platform_capabilities
# ---------------------------------------------------------------------------
PLATFORM_CAPABILITIES = {
    "en": dict(
        caps=[("Data management", "Import facility lists and indicator data from DHIS2 or files"),
              ("Data analysis", "Data quality, service use, disruptions and coverage, computed for you"),
              ("Visualization", "Explore results with interactive charts and tables"),
              ("Reporting", "Write a report and export findings to PowerPoint or PDF"),
              ("Collaboration", "Work together with your team on shared visualizations, reports and slide decks")],
        ai=("AI assistant", "Get help interpreting results and understanding your data"),
        where="Available inside visualizations, reports and slide decks"),
    "fr": dict(
        caps=[("Gestion des données", "Importer les listes de formations sanitaires et les données depuis DHIS2"),
              ("Analyse des données", "Qualité des données, utilisation des services, perturbations et couverture, calculées pour vous"),
              ("Visualisation", "Explorer les résultats avec des graphiques et tableaux interactifs"),
              ("Rapports", "Rédiger un rapport et exporter en PowerPoint ou PDF"),
              ("Collaboration", "Travailler ensemble avec votre équipe sur des visualisations, rapports et présentations partagés")],
        ai=("Assistant IA", "Aide à interpréter les résultats et comprendre vos données"),
        where="Disponible dans les visualisations, les rapports et les présentations"),
    "pt": dict(
        caps=[("Gestão de dados", "Importar listas de instalações e dados de indicadores do DHIS2 ou ficheiros"),
              ("Análise de dados", "Qualidade dos dados, utilização dos serviços, perturbações e cobertura, calculadas por si"),
              ("Visualização", "Explorar resultados com gráficos interativos e tabelas"),
              ("Relatórios", "Redigir um relatório e exportar os resultados para PowerPoint ou PDF"),
              ("Colaboração", "Trabalhar em conjunto com a sua equipa em visualizações, relatórios e apresentações partilhados")],
        ai=("Assistente de IA", "Obter ajuda para interpretar os resultados e compreender os seus dados"),
        where="Disponível em visualizações, relatórios e apresentações"),
}


@diagram
def platform_capabilities(t):
    W, m, gap = 960, 24, 24
    cw = (W - 2 * m - 4 * gap) / 5
    title_h = max(_lines_h(c, cw, 17, "600", 1.3) for c, _ in t["caps"])
    det_h = max(_lines_h(d, cw, 15) for _, d in t["caps"])
    y0 = 24
    # five plain text columns: bold name, hairline, detail; one shared grid
    rule_y = y0 + title_h + 10
    det_y = rule_y + 12
    bottom = det_y + det_h
    xs = [m + i * (cw + gap) for i in range(5)]
    # AI assistant sits under Visualization and Reporting (columns 2 and 3)
    ax = xs[2]
    aw = xs[3] + cw - ax
    acx = ax + aw / 2
    ay = bottom + 64
    at_h = _lines_h(t["ai"][0], aw, 18, "600", 1.3)
    as_h = _lines_h(t["ai"][1], aw, 15)
    where_w = aw + 160
    where_h = _lines_h(t["where"], where_w, 14)
    H = ay + at_h + 6 + as_h + 12 + where_h + 20
    s = Svg(W, round(H), t["caps"][0][0])
    for (title, detail), x in zip(t["caps"], xs):
        s.block(x, y0, title, cw, size=17, weight="600", fill=DEEP, lh=1.3)
        s.line(x, rule_y, x + cw, rule_y, RULE, 1)
        s.block(x, det_y, detail, cw, size=15, fill=INK)
    # arrows from the AI assistant up to columns 2 and 3
    for i in (2, 3):
        c = xs[i] + cw / 2
        s.arrow(c, ay - 12, c, bottom + 12, stroke=TEAL)
    s.block(acx, ay, t["ai"][0], aw, size=18, weight="600", fill=MID,
            anchor="middle", lh=1.3)
    s.block(acx, ay + at_h + 6, t["ai"][1], aw, size=15, fill=INK, anchor="middle")
    s.block(acx, ay + at_h + 6 + as_h + 12, t["where"], where_w, size=14,
            fill=GREY, anchor="middle", italic=True)
    return s.render()


# ---------------------------------------------------------------------------
# hfa_platform_flow
# ---------------------------------------------------------------------------
HFA_PLATFORM_FLOW = {
    "en": [("Survey files", "Data file and XLSForm questionnaire"),
           ("Survey round", "One time point per survey wave"),
           ("Indicators", "Code for each round, checked by AI and you"),
           ("Results package", "Health facility assessment module: weights, don't know, carry-forward"),
           ("Results", "Explore, charts, tables, maps, reports")],
    "fr": [("Fichiers d'enquête", "Fichier de données et questionnaire XLSForm"),
           ("Vague d'enquête", "Un point temporel par vague"),
           ("Indicateurs", "Un code par vague, vérifié par l'IA et vous"),
           ("Paquet de résultats", "Module Évaluation des établissements de santé : pondérations, ne sait pas, valeurs reportées"),
           ("Résultats", "Explorer, graphiques, tableaux, cartes, rapports")],
    "pt": [("Ficheiros do inquérito", "Ficheiro de dados e questionário XLSForm"),
           ("Ronda do inquérito", "Um ponto temporal por ronda"),
           ("Indicadores", "Código por ronda, verificado pela IA e por si"),
           ("Pacote de resultados", "Módulo Avaliação de unidades sanitárias: ponderações, não sabe, valores transportados"),
           ("Resultados", "Explorar, gráficos, tabelas, mapas, relatórios")],
}


@diagram
def hfa_platform_flow(t):
    W, m, gap = 1120, 24, 34
    bw = (W - 2 * m - 4 * gap) / 5
    pad = 16
    th = max(_lines_h(a, bw - 2 * pad, 17, "600", 1.3) for a, _ in t)
    sh = max(_lines_h(b, bw - 2 * pad, 15) for _, b in t)
    bh = th + 6 + sh + 40
    y = 30
    H = y + bh + 30
    s = Svg(W, round(H), t[0][0])
    # one plain box per stage; the arrows carry the sequence
    for i, (title, sub) in enumerate(t):
        x = m + i * (bw + gap)
        s.box(x, y, bw, bh, title, sub, fill=WHITE, fg=DEEP, sub_fg=GREY,
              stroke=GREEN, size=17, sub_size=15, pad=pad)
        if i < 4:
            s.arrow(x + bw + 8, y + bh / 2, x + bw + gap - 8, y + bh / 2, stroke=GREEN)
    return s.render()


# ---------------------------------------------------------------------------
# hfa_survey_cycle
# ---------------------------------------------------------------------------
HFA_SURVEY_CYCLE = {
    "en": dict(center="Rapid-cycle telephone survey of health facilities",
               steps=["1. Survey planning", "2. Data collection", "3. Data analysis",
                      "4. Results and data uses"]),
    "fr": dict(center="Enquête téléphonique à cycle rapide des formations sanitaires",
               steps=["1. Conception", "2. Collecte des données", "3. Analyse des données",
                      "4. Résultats et utilisation"]),
    "pt": dict(center="Inquérito telefónico de ciclo rápido aos estabelecimentos de saúde",
               steps=["1. Planeamento", "2. Recolha de dados", "3. Análise de dados",
                      "4. Resultados e utilização"]),
}


@diagram
def hfa_survey_cycle(t):
    """Four boxes at the corners of a square, joined clockwise."""
    W = H = 600
    m, bw, bh = 30, 220, 120
    xl, xr = m, W - m - bw
    yt, yb = m, H - m - bh
    pos = [(xl, yt), (xr, yt), (xr, yb), (xl, yb)]   # 1 TL, 2 TR, 3 BR, 4 BL
    s = Svg(W, H, t["center"])
    fs, lh = 19, 1.3
    for (x, y), lab in zip(pos, t["steps"]):
        # plain stage box; the step number (part of the label) in bold teal
        s.rect(x, y, bw, bh, WHITE, GREEN, 1.5)
        num = lab.split(" ", 1)[0]
        lines = wrap(lab, bw - 36, fs, "600")
        y0 = y + (bh - len(lines) * fs * lh) / 2
        for k, ln in enumerate(lines):
            yy = y0 + fs * lh * (k + 0.5)
            if k == 0:
                runs = [(num + " ", "700", TEAL), (ln[len(num) + 1:], "600", DEEP)]
            else:
                runs = [(ln, "600", DEEP)]
            sp = "".join(f'<tspan font-weight="{w}" fill="{f}">{escape(r)}</tspan>'
                         for r, w, f in runs)
            s.parts.append(f'<text x="{x + bw / 2:.1f}" y="{yy:.1f}" font-family="{FONT}" '
                           f'font-size="{fs}" text-anchor="middle" dominant-baseline="central" '
                           f'xml:space="preserve">{sp}</text>')
    g = 10
    cxl, cxr = xl + bw / 2, xr + bw / 2
    cyt, cyb = yt + bh / 2, yb + bh / 2
    s.arrow(xl + bw + g, cyt, xr - g, cyt, stroke=GREEN, sw=3, head=10)   # 1 -> 2
    s.arrow(cxr, yt + bh + g, cxr, yb - g, stroke=GREEN, sw=3, head=10)   # 2 -> 3
    s.arrow(xr - g, cyb, xl + bw + g, cyb, stroke=GREEN, sw=3, head=10)   # 3 -> 4
    s.arrow(cxl, yb - g, cxl, yt + bh + g, stroke=GREEN, sw=3, head=10)   # 4 -> 1
    s.block(W / 2, H / 2, t["center"], 200, size=19, weight="600", fill=DEEP,
            anchor="middle", valign="middle", lh=1.3)
    return s.render()


# ---------------------------------------------------------------------------
# steps_to_implement_rmncahn_service_chart
# ---------------------------------------------------------------------------
# EN and FR keep the original round PowerPoint figures (Ashley wants the OG
# intro visuals; decided May and Oct 2026, confirmed 2026-12-21). Only PT,
# which had no figure, is drawn here. Do not add "en" or "fr".
RMNCAHN_STEPS = {
    "pt": dict(center="Processo de monitorização da utilização dos serviços SRMNIA-N",
               steps=["1. Identificar questões e indicadores", "2. Extração de dados",
                      "3. Avaliação da qualidade dos dados",
                      "4. Ajustamento da qualidade dos dados", "5. Análise de dados",
                      "6. Comunicação dos resultados e utilização dos dados"]),
}


@diagram
def steps_to_implement_rmncahn_service_chart(t):
    """Six boxes in a clockwise loop: two columns of three, label in the middle."""
    W, m, bw, vgap = 620, 24, 210, 64
    pad, fs = 16, 17
    bh = max(_lines_h(x, bw - 2 * pad, fs, "600", 1.3) for x in t["steps"]) + 36
    xl, xr = m, W - m - bw
    ys = [m + i * (bh + vgap) for i in range(3)]
    H = ys[2] + bh + m
    # clockwise: 1 TL, 2 TR, 3 MR, 4 BR, 5 BL, 6 ML
    pos = [(xl, ys[0]), (xr, ys[0]), (xr, ys[1]), (xr, ys[2]), (xl, ys[2]), (xl, ys[1])]
    fills = [GREEN, MID, TEAL, BLUE, MID, GREEN]
    s = Svg(W, round(H), t["center"])
    for (x, y), lab, f in zip(pos, t["steps"], fills):
        s.box(x, y, bw, bh, lab, fill=f, size=fs, pad=pad)
    g = 9
    cxl, cxr = xl + bw / 2, xr + bw / 2
    kw = dict(stroke=GREEN, sw=3, head=10)
    s.arrow(xl + bw + g, ys[0] + bh / 2, xr - g, ys[0] + bh / 2, **kw)     # 1 -> 2
    s.arrow(cxr, ys[0] + bh + g, cxr, ys[1] - g, **kw)                     # 2 -> 3
    s.arrow(cxr, ys[1] + bh + g, cxr, ys[2] - g, **kw)                     # 3 -> 4
    s.arrow(xr - g, ys[2] + bh / 2, xl + bw + g, ys[2] + bh / 2, **kw)     # 4 -> 5
    s.arrow(cxl, ys[2] - g, cxl, ys[1] + bh + g, **kw)                     # 5 -> 6
    s.arrow(cxl, ys[1] - g, cxl, ys[0] + bh + g, **kw)                     # 6 -> 1
    s.block(W / 2, ys[1] + bh / 2, t["center"], xr - xl - bw - 36, size=17,
            weight="600", fill=DEEP, anchor="middle", valign="middle", lh=1.3)
    return s.render()


# ---------------------------------------------------------------------------
# three_spheres_of_influence
# ---------------------------------------------------------------------------
THREE_SPHERES = {
    "en": ["Sphere of concern", "Sphere of influence", "Sphere of control"],
    "fr": ["Sphère de préoccupation", "Sphère d'influence", "Sphère de contrôle"],
    "pt": ["Esfera de preocupação", "Esfera de influência", "Esfera de controlo"],
}


@diagram
def three_spheres_of_influence(t):
    W = H = 400
    c = W / 2
    r1, r2, r3 = 194, 132, 66
    s = Svg(W, H, t[0])
    s.circle(c, c, r1, TINT, TINT2, 2)
    s.circle(c, c, r2, TINT2, TEAL, 2)
    s.circle(c, c, r3, GREEN)

    def ring_fit(label, r_out, r_in):
        y = c - (r_out + r_in) / 2
        dy = c - y + 8   # chord at the lower edge of the text line
        chord = 2 * math.sqrt(r_out ** 2 - dy ** 2) - 24
        size = 16
        while size > 13 and text_width(label, size, "600") > chord:
            size -= 1
        return y, size

    rings = [ring_fit(t[0], r1, r2), ring_fit(t[1], r2, r3)]
    size = min(sz for _, sz in rings)   # one size for both ring labels
    for (y, _), label in zip(rings, t[:2]):
        s.text(c, y, label, size, "600", DEEP, "middle")
    s.block(c, c, t[2], 2 * r3 - 24, size=16, weight="600", fill=WHITE,
            anchor="middle", valign="middle", lh=1.3)
    return s.render()


# ---------------------------------------------------------------------------
# m9c_filter
# ---------------------------------------------------------------------------
M9C_FILTER = {
    "en": dict(word="Filter", rest="= choose what to show", all="All indicators are available",
               tick="Tick ANC1", picked="You ticked ANC1: only ANC1 shows",
               items=["ANC1", "ANC4", "BCG", "Penta"],
               lead="You pick what you want to see.",
               body="Whatever you don't tick isn't shown, like a spotlight."),
    "fr": dict(word="Filtrer", rest="= choisir ce qu'on affiche",
               all="Tous les indicateurs sont disponibles",
               tick="Cocher CPN1", picked="Vous cochez CPN1 : seul CPN1 s'affiche",
               items=["CPN1", "CPN4", "BCG", "Penta"],
               lead="Vous choisissez ce que vous voulez voir.",
               body="Ce que vous ne cochez pas ne s'affiche pas, comme un projecteur."),
    "pt": dict(word="Filtrar", rest="= escolher o que mostrar",
               all="Todos os indicadores estão disponíveis",
               tick="Assinalar ANC1", picked="Escolheu ANC1: só aparece ANC1",
               items=["ANC1", "ANC4", "BCG", "Penta"],
               lead="Escolhe o que quer ver.",
               body="O que não assinalar não é mostrado, como um holofote."),
}


def _checklist(s, x, y, w, items, checked=None, rh=22):
    s.rect(x, y, w, rh * len(items), WHITE, RULE, 1.5)
    for i, it in enumerate(items):
        cy = y + rh * i + rh / 2
        if i:
            s.line(x, y + rh * i, x + w, y + rh * i, RULE, 1)
        on = checked is not None and i == checked
        off = checked is not None and not on
        if on:
            s.rect(x + 10, cy - 6, 12, 12, MID)
            s.polyline([(x + 12.5, cy), (x + 15, cy + 3), (x + 19.5, cy - 3)], WHITE, 2)
        else:
            s.rect(x + 10, cy - 6, 12, 12, WHITE, RULE if off else GREY, 1.3)
        s.text(x + 32, cy, it, 13, "600" if on else "400",
               "#A9B4B2" if off else (DEEP if on else INK))


@diagram
def m9c_filter(t):
    W = 720
    tx = 300 + 170 + 26
    tw = W - tx - 12
    lead_h = _lines_h(t["lead"], tw, 15, "600")
    body_h = _lines_h(t["body"], tw, 14)
    H = round(max(58 + 88, 58 + lead_h + 6 + body_h) + 14)
    s = Svg(W, H, t["word"])
    _runs(s, 20, 18, [(t["word"] + " ", "700", DEEP), (t["rest"], "400", INK)], 18)
    ly, lw, rh = 58, 170, 22
    lx, rx = 20, 300
    s.text(lx, 44, t["all"], 13, "600", GREY)
    _checklist(s, lx, ly, lw, t["items"], rh=rh)
    s.text(rx, 44, t["picked"], 13, "600", MID)
    _checklist(s, rx, ly, lw, t["items"], checked=0, rh=rh)
    my = ly + rh * len(t["items"]) / 2
    s.arrow(lx + lw + 14, my + 10, rx - 14, my + 10, stroke=GREEN, sw=2.5)
    s.text((lx + lw + rx) / 2, my - 8, t["tick"], 13, "600", GREEN, "middle")
    top = ly
    s.block(tx, top, t["lead"], tw, size=15, weight="600", fill=DEEP)
    s.block(tx, top + lead_h + 6, t["body"], tw, size=14, fill=GREY)
    return s.render()


# ---------------------------------------------------------------------------
# m9c_disaggregate
# ---------------------------------------------------------------------------
M9C_DISAGGREGATE = {
    "en": dict(word="Disaggregate", quote="“ANC1 by district”", rest=": four ways to display the parts",
               dist="Dist", district="District", visits="Visits", n1000="1,000",
               ways=[("Lines", "one line per district"), ("Grid", "a mini chart for each"),
                     ("Rows", "one row per district"), ("Columns", "one column per district")]),
    "fr": dict(word="Désagréger", quote="« CPN1 par district »",
               rest=" : quatre façons d'afficher les parties",
               dist="Dist", district="District", visits="Visites", n1000="1 000",
               ways=[("Lignes", "une courbe par district"), ("Grille", "un mini graphique chacun"),
                     ("Rangées", "une rangée par district"), ("Colonnes", "une colonne par district")]),
    "pt": dict(word="Desagregar", quote="“ANC1 por distrito”",
               rest=": quatro formas de apresentar as partes",
               dist="Dist", district="Distrito", visits="Visitas", n1000="1 000",
               ways=[("Linhas", "uma linha por distrito"), ("Grelha", "um mini-gráfico para cada"),
                     ("Linhas de tabela", "uma linha por distrito"),
                     ("Colunas", "uma coluna por distrito")]),
}

_DIS_VALUES = [900, 850, 1000, 800]
_DIS_SERIES = [[30, 42, 36, 60, 48], [44, 40, 50, 46, 58], [20, 26, 22, 30, 34],
               [56, 50, 58, 52, 44]]


@diagram
def m9c_disaggregate(t):
    W, m, gap = 720, 12, 12
    widths = [150, 150, 150, 210]
    xs = [m]
    for w in widths[:-1]:
        xs.append(xs[-1] + w + gap)
    ty = 18
    py, ph = 40, 124          # panel area
    lab_y = py + ph + 10
    det_h = max(_lines_h(d, w - 8, 13) for (_, d), w in zip(t["ways"], widths))
    name_h = max(_lines_h(n, w - 8, 14, "600") for (n, _), w in zip(t["ways"], widths))
    H = lab_y + name_h + det_h + 12
    s = Svg(W, round(H), t["word"])
    _runs(s, m, ty, [(t["word"] + " ", "700", DEEP), (t["quote"], "600", DEEP),
                     (t["rest"], "400", INK)], 17)
    names = [f"{t['dist']} {c}" for c in "ABCD"]
    vals = [t["n1000"] if v == 1000 else str(v) for v in _DIS_VALUES]
    cols = SERIES[:4]

    # Lines
    x0, w0 = xs[0], widths[0]
    ax0, ax1, ay0, ay1 = x0 + 14, x0 + w0 - 12, py + 14, py + ph - 14
    s.line(ax0, ay0, ax0, ay1, RULE, 1.5)
    s.line(ax0, ay1, ax1, ay1, RULE, 1.5)
    for ser, col in zip(_DIS_SERIES, cols):
        pts = [(ax0 + 8 + i * (ax1 - ax0 - 16) / 4, ay1 - 6 - v / 70 * (ay1 - ay0 - 12))
               for i, v in enumerate(ser)]
        s.polyline(pts, col, 2.5)

    # Grid: 2 x 2 mini bar charts, one per district
    x0, w0 = xs[1], widths[1]
    cg = 6
    cw, chh = (w0 - 3 * cg) / 2, (ph - 3 * cg) / 2
    for k in range(4):
        cx = x0 + cg + (k % 2) * (cw + cg)
        cy = py + cg + (k // 2) * (chh + cg)
        s.rect(cx, cy, cw, chh, WHITE, RULE, 1)
        s.text(cx + cw / 2, cy + 11, names[k], 13, "400", GREY, "middle")
        base = cy + chh - 5
        bwid, bgap = 9, 5
        bx0 = cx + (cw - (4 * bwid + 3 * bgap)) / 2
        for j, v in enumerate(_DIS_SERIES[k][1:]):
            bh = v / 60 * (chh - 26)
            s.rect(bx0 + j * (bwid + bgap), base - bh, bwid, bh, cols[k])

    # Rows: table, one row per district
    x0, w0 = xs[2], widths[2]
    rh = ph / 5
    s.rect(x0, py, w0, ph, WHITE, RULE, 1)
    c2 = x0 + w0 * 0.58
    s.text(x0 + 10, py + rh / 2, t["district"], 13, "600", DEEP)
    s.text(c2 + 8, py + rh / 2, t["visits"], 13, "600", DEEP)
    for i in range(4):
        yy = py + rh * (i + 1)
        s.line(x0, yy, x0 + w0, yy, RULE, 1)
        s.text(x0 + 10, yy + rh / 2, names[i], 13, "400", INK)
        s.text(c2 + 8, yy + rh / 2, vals[i], 13, "400", INK)
    s.line(c2, py, c2, py + ph, RULE, 1)

    # Columns: table, one column per district
    x0, w0 = xs[3], widths[3]
    th = 2 * rh
    ty0 = py + (ph - th) / 2
    s.rect(x0, ty0, w0, th, WHITE, RULE, 1)
    s.line(x0, ty0 + rh, x0 + w0, ty0 + rh, RULE, 1)
    cwid = w0 / 4
    for i in range(4):
        cx = x0 + cwid * i
        if i:
            s.line(cx, ty0, cx, ty0 + th, RULE, 1)
        s.text(cx + cwid / 2, ty0 + rh / 2, names[i], 13, "600", DEEP, "middle")
        s.text(cx + cwid / 2, ty0 + rh * 1.5, vals[i], 13, "400", INK, "middle")

    # labels under each panel
    for (name, det), x0, w0 in zip(t["ways"], xs, widths):
        c = x0 + w0 / 2
        nh = s.block(c, lab_y, name, w0 - 8, size=14, weight="600", fill=DEEP,
                     anchor="middle")
        s.block(c, lab_y + nh, det, w0 - 8, size=13, fill=GREY, anchor="middle")
    return s.render()


STRINGS = {
    "ai_accelerator": AI_ACCELERATOR,
    "platform_capabilities": PLATFORM_CAPABILITIES,
    "hfa_platform_flow": HFA_PLATFORM_FLOW,
    "hfa_survey_cycle": HFA_SURVEY_CYCLE,
    "steps_to_implement_rmncahn_service_chart": RMNCAHN_STEPS,
    "three_spheres_of_influence": THREE_SPHERES,
    "m9c_filter": M9C_FILTER,
    "m9c_disaggregate": M9C_DISAGGREGATE,
}


def main(names):
    for name in names or DIAGRAMS:
        for lang, strings in STRINGS[name].items():
            print(save(name, lang, DIAGRAMS[name](strings)))


if __name__ == "__main__":
    main(sys.argv[1:])
