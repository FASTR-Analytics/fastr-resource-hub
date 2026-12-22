#!/usr/bin/env python3
"""Redraw FASTR diagrams in the GFF 2026 style (group C: webinar lists,
meeting norms, governance deck).

Same pattern as build_brand_diagrams.py: one function per diagram, all visible
text in a STRINGS table per language, text wraps instead of clipping.

Usage (from tools/):
    python3 brand_diagrams_group_c.py                 # all diagrams
    python3 brand_diagrams_group_c.py gov_cost_structure
"""
from __future__ import annotations

import sys

from diagram_style import (BLUE, DEEP, GREEN, GREY, INK, MID, RED, RED_TINT,
                           RULE, TEAL, TINT, TINT2, WHITE, OUT_DIRS, Svg, save,
                           text_width, wrap)

DIAGRAMS = {}


def diagram(fn):
    DIAGRAMS[fn.__name__] = fn
    return fn


def _vcenter(s, top, bottom):
    """Shift everything so content spanning top..bottom sits in the middle."""
    dy = (s.h - (bottom - top)) / 2 - top
    if abs(dy) > 1:
        s.parts = [f'<g transform="translate(0 {dy:.1f})">'] + s.parts + ["</g>"]


# ---------------------------------------------------------------------------
# shared: a list of (title, detail) rows
# ---------------------------------------------------------------------------
def _list(rows, W, H, numbered, title=""):
    """Rows on a tint band: marker, bold title column, detail column.
    numbered=True draws numbered circles joined by a line (a real sequence);
    otherwise each row gets a small square marker."""
    m, gap, ts, ds = 20, 10, 18, 16
    mk = 64                                     # marker column width
    longest = max(text_width(r[0], ts, "600") for r in rows)
    tw = min(max(longest + 4, 150), 250)        # title column, wraps beyond 250
    dx = m + mk + tw + 28
    dw = W - m - dx - 40            # wrap width; the estimate runs a little short
    need = []
    for t, d in rows:
        tl = len(wrap(t, tw, ts, "600"))
        dl = len(wrap(d, dw, ds))
        need.append(max(tl * ts * 1.3, dl * ds * 1.35, 36) + 26)
    n = len(rows)
    free = H - 2 * m - gap * (n - 1) - sum(need)
    if free > 0:
        need = [h + free / n for h in need]
    H = max(H, round(2 * m + gap * (n - 1) + sum(need)))
    s = Svg(W, H, title or rows[0][0])
    y = m
    centers = []
    for i, ((t, d), h) in enumerate(zip(rows, need)):
        s.rect(m, y, W - 2 * m, h, TINT)
        cy = y + h / 2
        centers.append(cy)
        s.block(m + mk, cy, t, tw, size=ts, weight="600", fill=DEEP, valign="middle")
        s.line(dx - 14, y + 14, dx - 14, y + h - 14, TINT2, 1.5)
        s.block(dx, cy, d, dw, size=ds, fill=INK, valign="middle")
        y += h + gap
    cx = m + mk / 2
    if numbered:
        r = 16
        for a, b in zip(centers, centers[1:]):
            s.line(cx, a + r, cx, b - r, TEAL, 2.5)
        for i, cy in enumerate(centers):
            s.circle(cx, cy, r, GREEN)
            s.text(cx, cy + 1, str(i + 1), 16, "600", WHITE, "middle")
    else:
        for cy in centers:
            s.rect(cx - 7, cy - 7, 14, 14, TEAL)
    return s.render()


# ---------------------------------------------------------------------------
# mw_1_approaches
# ---------------------------------------------------------------------------
MW_1 = {
    "en": [("Service monitoring", "Routine HMIS data analysis: quality, trends, and coverage"),
           ("Phone surveys", "Rapid-cycle monitoring of PHC readiness and reform progress"),
           ("Household surveys", "Demand-side data: access, financial protection, experience"),
           ("Follow-on analyses", "Root cause analysis and implementation research")],
    "fr": [("Suivi des services", "Analyse des données SNIS : qualité, tendances et couverture"),
           ("Enquêtes téléphoniques", "Suivi rapide de la disponibilité des SSP"),
           ("Enquêtes ménages", "Données côté demande : accès, protection financière"),
           ("Analyses approfondies", "Analyse des causes profondes et recherche")],
    "pt": [("Monitorização do serviço", "Análise dos dados de rotina do HMIS: qualidade, tendências e cobertura"),
           ("Inquéritos telefónicos", "Acompanhamento de ciclo rápido da preparação dos CSP e dos progressos da reforma"),
           ("Inquéritos aos agregados familiares", "Dados do lado da procura: acesso, proteção financeira, experiência"),
           ("Análises de acompanhamento", "Análise da causa raiz e investigação da implementação")],
}


@diagram
def mw_1_approaches(t):
    return _list(t, 800, 296, numbered=False)


# ---------------------------------------------------------------------------
# mw_5_platform
# ---------------------------------------------------------------------------
MW_5 = {
    "en": [("Automated analysis", "Data quality, trends, and coverage in minutes"),
           ("Visualizations", "Interactive charts that update as you explore"),
           ("Slide decks", "Presentation-ready reports generated from your data"),
           ("AI assistant", "Ask questions about your data in plain language"),
           ("Subnational", "National, regional and district results in one place"),
           ("Collaboration", "Role-based access, work together with your team")],
    "fr": [("Analyse automatisée", "Qualité, tendances et couverture en quelques minutes"),
           ("Visualisations", "Graphiques interactifs qui se mettent à jour"),
           ("Présentations", "Rapports prêts à présenter depuis vos données"),
           ("Assistant IA", "Posez des questions en langage courant"),
           ("Infranational", "Résultats nationaux, régionaux et par district au même endroit"),
           ("Collaboration", "Accès par rôle, travail en équipe")],
    "pt": [("Análise automatizada", "Qualidade, tendências e cobertura dos dados em minutos"),
           ("Visualizações", "Gráficos interativos que se atualizam à medida que explora"),
           ("Apresentações de diapositivos", "Relatórios prontos para apresentação gerados a partir dos seus dados"),
           ("Assistente de IA", "Faça perguntas sobre os seus dados em linguagem simples"),
           ("Subnacional", "Resultados nacionais, regionais e por distrito no mesmo lugar"),
           ("Colaboração", "Acesso baseado em funções, trabalhe em conjunto com a sua equipa")],
}


@diagram
def mw_5_platform(t):
    return _list(t, 800, 420, numbered=False)


# ---------------------------------------------------------------------------
# mw_8_objectives
# ---------------------------------------------------------------------------
MW_8 = {
    "en": [("Understand", "The FASTR approach and its four technical pillars"),
           ("Identify", "Key data sources and RMNCAH-N indicators"),
           ("Recognize", "How the analytics platform supports decision-making"),
           ("Know", "What to expect from the workshop and follow-up"),
           ("Connect", "With the FASTR community of practice")],
    "fr": [("Comprendre", "L'approche FASTR et ses quatre piliers techniques"),
           ("Identifier", "Les sources de données et indicateurs SRMNIA-N"),
           ("Reconnaître", "Comment la plateforme soutient la prise de décision"),
           ("Savoir", "À quoi s'attendre pour l'atelier et le suivi"),
           ("Rejoindre", "La communauté de pratique FASTR")],
    "pt": [("Compreender", "A abordagem FASTR e os seus quatro pilares técnicos"),
           ("Identificar", "Principais fontes de dados e indicadores SRMNIA-N"),
           ("Reconhecer", "Como é que a plataforma analítica apoia a tomada de decisões"),
           ("Saber", "O que esperar da oficina e do seu seguimento"),
           ("Ligar-se", "À comunidade de prática FASTR")],
}


@diagram
def mw_8_objectives(t):
    return _list(t, 800, 360, numbered=False)


# ---------------------------------------------------------------------------
# mw_17_pipeline
# ---------------------------------------------------------------------------
MW_17 = {
    "en": [("Identify", "Detect and correct data quality issues"),
           ("Quantify", "Measure changes in priority service volumes"),
           ("Compare", "Assess coverage trends against country targets"),
           ("Generate", "Quarterly analyses for adaptive management")],
    "fr": [("Identifier", "Détecter et corriger les problèmes de qualité des données"),
           ("Quantifier", "Mesurer les variations des volumes de services"),
           ("Comparer", "Évaluer les tendances de couverture par rapport aux objectifs"),
           ("Générer", "Analyses trimestrielles pour la gestion adaptative")],
    "pt": [("Identificar", "Detetar e corrigir problemas de qualidade dos dados"),
           ("Quantificar", "Medir as alterações nos volumes de serviços prioritários"),
           ("Comparar", "Avaliar as tendências de cobertura em relação aos objetivos nacionais"),
           ("Gerar", "Análises trimestrais para a gestão adaptativa")],
}


@diagram
def mw_17_pipeline(t):
    return _list(t, 800, 296, numbered=True)


# ---------------------------------------------------------------------------
# mw_19_next_steps
# ---------------------------------------------------------------------------
MW_19 = {
    "en": [("Travel", "Finalize arrangements and confirmed itinerary"),
           ("Invitations", "Ministry of Health invitation letters"),
           ("Platform", "Register and log in before the workshop"),
           ("Collaboration", "Join the FASTR collaboration page"),
           ("Assessment", "Complete skills self-assessment at workshop start"),
           ("Posters", "Create country posters for cross-country learning")],
    "fr": [("Voyage", "Finaliser les préparatifs et l'itinéraire"),
           ("Invitations", "Lettres d'invitation du ministère de la Santé"),
           ("Plateforme", "S'inscrire et se connecter avant l'atelier"),
           ("Collaboration", "Rejoindre la page collaborative FASTR"),
           ("Évaluation", "Compléter l'auto-évaluation au début de l'atelier"),
           ("Affiches", "Créer des affiches pays pour l'apprentissage")],
    "pt": [("Viagens", "Finalizar os preparativos e confirmar o itinerário"),
           ("Convites", "Cartas de convite do Ministério da Saúde"),
           ("Plataforma", "Registar e iniciar sessão antes da oficina"),
           ("Colaboração", "Aderir à página de colaboração da FASTR"),
           ("Avaliação", "Completar a autoavaliação de competências no início da oficina"),
           ("Cartazes", "Criar cartazes nacionais para a aprendizagem entre países")],
}


@diagram
def mw_19_next_steps(t):
    return _list(t, 800, 420, numbered=True)


# ---------------------------------------------------------------------------
# meeting_norms
# ---------------------------------------------------------------------------
MEETING_NORMS = {
    "en": ["Sharing your experiences honestly", "Asking questions",
           "Recognizing this is a confidential space", "Limiting the use of technology",
           "Honoring time limits", "Being respectful of others' perspectives",
           "Speak slowly and into the mic for the interpreters"],
    "fr": ["Partager vos expériences honnêtement", "Poser des questions",
           "Respecter la confidentialité de l'espace", "Limiter l'utilisation de la technologie",
           "Respecter les horaires", "Respecter les perspectives des autres",
           "Parler lentement et dans le micro pour les interprètes"],
    "pt": ["Partilhar as suas experiências com honestidade", "Fazer perguntas",
           "Reconhecer que este é um espaço confidencial", "Limitar a utilização de tecnologia",
           "Respeitar os horários", "Respeitar as perspetivas dos outros",
           "Falar devagar e ao microfone para os intérpretes"],
}


@diagram
def meeting_norms(t):
    W, m, gap, cols = 1200, 40, 24, 4
    tw = (W - 2 * m - gap * (cols - 1)) / cols
    pad, fs = 26, 24
    th = max(len(wrap(x, tw - 2 * pad, fs, "500")) for x in t) * fs * 1.35 + 2 * pad + 34
    th = max(th, 200)
    H = round(max(520, 2 * m + 2 * th + gap))
    oy = (H - 2 * th - gap) / 2
    s = Svg(W, H, t[0])
    rows = [t[:4], t[4:]]
    for r, items in enumerate(rows):
        x0 = m + (W - 2 * m - (len(items) * tw + (len(items) - 1) * gap)) / 2
        y = oy + r * (th + gap)
        for j, txt in enumerate(items):
            x = x0 + j * (tw + gap)
            s.rect(x, y, tw, th, TINT)
            s.rect(x, y, tw, 6, GREEN)
            s.rect(x + pad, y + pad + 6, 14, 14, TEAL)
            s.block(x + pad, y + pad + 40, txt, tw - 2 * pad, size=fs, weight="500",
                    fill=DEEP)
    return s.render()


# ---------------------------------------------------------------------------
# gov_security_dimensions
# ---------------------------------------------------------------------------
GOV_DIMENSIONS = {
    "en": dict(title="Five dimensions of platform and data security",
               items=[("Confidentiality", "Only authorized people see the data", "Who can access it?"),
                      ("Integrity", "Figures cannot be altered unnoticed", "Can the numbers be trusted?"),
                      ("Availability", "Accessible when needed", "What happens if a server fails?"),
                      ("Sovereignty", "Remains under national control", "Who ultimately holds the data?"),
                      ("Accountability", "Every action is logged", "Who did what, and when?")]),
    "fr": dict(title="Cinq dimensions de la sécurité des données et de la plateforme",
               items=[("Confidentialité", "Seules les personnes autorisées voient les données", "Qui peut y accéder ?"),
                      ("Intégrité", "Les chiffres ne peuvent être altérés à l'insu de tous", "Peut-on se fier aux chiffres ?"),
                      ("Disponibilité", "Accessibles quand il le faut", "Que se passe-t-il si un serveur tombe ?"),
                      ("Souveraineté", "Sous contrôle national", "Qui détient les données, in fine ?"),
                      ("Traçabilité", "Chaque action est journalisée", "Qui a fait quoi, et quand ?")]),
}


@diagram
def gov_security_dimensions(t):
    W, m, gap = 960, 30, 18
    cw = (W - 2 * m - 2 * gap) / 3
    pad = 18
    iw = cw - 2 * pad
    ch = max(len(wrap(a, iw, 19, "600")) * 25 + len(wrap(b, iw, 15)) * 20.5
             + len(wrap(c, iw, 15)) * 20.5 for a, b, c in t["items"]) + 2 * pad + 6 + 22
    ty = 30
    y1 = ty + 46
    H = round(max(420, y1 + 2 * ch + gap + 30))
    s = Svg(W, H, t["title"])
    s.text(W / 2, ty, t["title"], 21, "600", DEEP, "middle")
    for i, (a, b, c) in enumerate(t["items"]):
        r, k = divmod(i, 3)
        n = 3 if r == 0 else 2
        x0 = m + (W - 2 * m - (n * cw + (n - 1) * gap)) / 2
        x = x0 + k * (cw + gap)
        y = y1 + r * (ch + gap)
        s.rect(x, y, cw, ch, TINT)
        s.rect(x, y, cw, 6, GREEN)
        yy = y + 6 + pad
        yy += s.block(x + pad, yy, a, iw, size=19, weight="600", fill=DEEP, lh=1.3) + 8
        yy += s.block(x + pad, yy, b, iw, size=15, fill=INK, lh=1.37) + 14
        s.block(x + pad, yy, c, iw, size=15, fill=GREY, italic=True, lh=1.37)
    _vcenter(s, ty - 14, y1 + 2 * ch + gap)
    return s.render()


# ---------------------------------------------------------------------------
# gov_security_layers
# ---------------------------------------------------------------------------
GOV_LAYERS = {
    "en": dict(title="Three checks stand between a user and the data",
               user="A user", data="The data",
               checks=[("1 · Sign-in", "Identity is verified at every request, not just at login"),
                       ("2 · Permissions", "Their role decides what they can open and which data they can see"),
                       ("3 · Encryption", "Unreadable to anyone who intercepts it on the way")],
               backup_t="Separately: protection against loss",
               backup="The database is backed up every 30 minutes and the full installation daily. "
                      "If a server fails, everything can be rebuilt."),
    "fr": dict(title="Trois contrôles séparent un utilisateur des données",
               user="Un utilisateur", data="Les données",
               checks=[("1 · Connexion", "L'identité est vérifiée à chaque requête, pas seulement à l'entrée"),
                       ("2 · Permissions", "Son rôle décide de ce qu'il peut ouvrir et des données qu'il peut voir"),
                       ("3 · Chiffrement", "Illisible pour quiconque l'intercepterait en chemin")],
               backup_t="À part : la protection contre la perte",
               backup="La base est sauvegardée toutes les 30 minutes et l'installation complète chaque jour. "
                      "Si un serveur tombe, tout peut être reconstruit."),
}


@diagram
def gov_security_layers(t):
    W, m = 960, 30
    ew, gap = 104, 30
    cw = (W - 2 * m - 2 * ew - 4 * gap) / 3
    pad = 14
    ch = max(len(wrap(a, cw - 2 * pad, 17, "600")) * 22 + 8 + len(wrap(b, cw - 2 * pad, 14)) * 19
             for a, b in t["checks"]) + 2 * pad + 8
    ch = max(ch, 140)
    ty, y = 28, 70
    cy = y + ch / 2
    bt = wrap(t["backup"], W - 2 * m - 40, 15)
    bh = 22 + 28 + len(bt) * 20.5 + 18
    by = y + ch + 36
    H = round(max(420, by + bh + 30))
    s = Svg(W, H, t["title"])
    s.text(W / 2, ty, t["title"], 21, "600", DEEP, "middle")
    xs = [m]
    xs += [m + ew + gap + i * (cw + gap) for i in range(3)]
    xs.append(W - m - ew)
    eh = 70
    s.box(xs[0], cy - eh / 2, ew, eh, t["user"], fill=TINT2, fg=DEEP, size=15, pad=8)
    s.box(xs[4], cy - eh / 2, ew, eh, t["data"], fill=TINT2, fg=DEEP, size=15, pad=8)
    fills = [GREEN, MID, TEAL]
    for i, (a, b) in enumerate(t["checks"]):
        s.box(xs[i + 1], y, cw, ch, a, b, fill=fills[i], size=17, sub_size=14, pad=pad,
              sub_fg=WHITE)
    rights = [xs[0] + ew] + [xs[i + 1] + cw for i in range(3)]
    for i in range(4):
        s.arrow(rights[i] + 6, cy, xs[i + 1] - 6, cy)
    s.rect(m, by, W - 2 * m, bh, TINT)
    s.rect(m, by, 6, bh, GREEN)
    s.text(m + 26, by + 22 + 2, t["backup_t"], 16, "600", DEEP)
    s.block(m + 26, by + 22 + 24, t["backup"], W - 2 * m - 40, size=15, fill=INK, lh=1.37)
    _vcenter(s, ty - 14, by + bh)
    return s.render()


# ---------------------------------------------------------------------------
# gov_country_isolation
# ---------------------------------------------------------------------------
GOV_ISOLATION = {
    "en": dict(countries=["Country A", "Country B", "Country C"],
               parts=["Its own platform", "Its own database", "Its own files"],
               note="No connection between countries, by design"),
    "fr": dict(countries=["Pays A", "Pays B", "Pays C"],
               parts=["Sa propre plateforme", "Sa propre base de données", "Ses propres fichiers"],
               note="Aucune connexion entre les pays, par conception"),
}


@diagram
def gov_country_isolation(t):
    W, m, gap = 960, 40, 80
    cw = (W - 2 * m - 2 * gap) / 3
    hh, ph, pg, pad = 52, 50, 14, 18
    y0 = 40
    body = pad + 3 * ph + 2 * pg + pad
    ch = hh + body
    H = 380
    s = Svg(W, H, t["countries"][0])
    for i, name in enumerate(t["countries"]):
        x = m + i * (cw + gap)
        s.box(x, y0, cw, hh, name, fill=GREEN, size=18)
        s.rect(x, y0 + hh, cw, body, TINT)
        for j, p in enumerate(t["parts"]):
            py = y0 + hh + pad + j * (ph + pg)
            s.box(x + pad, py, cw - 2 * pad, ph, p, fill=WHITE, fg=DEEP, stroke=TINT2,
                  size=15, pad=10)
    # red crosses centered in each gap, at the middle of the columns
    cy = y0 + ch / 2
    for i in range(2):
        cx = m + (i + 1) * cw + i * gap + gap / 2
        r = 13
        s.line(cx - r, cy - r, cx + r, cy + r, RED, 3.5)
        s.line(cx - r, cy + r, cx + r, cy - r, RED, 3.5)
    s.text(W / 2, y0 + ch + 34, t["note"], 16, "500", GREY, "middle", italic=True)
    _vcenter(s, y0, y0 + ch + 44)
    return s.render()


# ---------------------------------------------------------------------------
# gov_ai_boundary
# ---------------------------------------------------------------------------
GOV_AI = {
    "en": dict(can="What the signed-in user can see",
               can_sub="The results and totals they have access to",
               beyond="Beyond the user's permissions",
               beyond_items=["Products they cannot open", "Other countries' data", "System internals"],
               ai="AI assistant",
               also="It also",
               also_items=["Is bounded by the user's own permissions",
                           "Can search the public internet",
                           "Logs every question: who asked, and the usage"]),
    "fr": dict(can="Ce que l'utilisateur connecté peut voir",
               can_sub="Les résultats et totaux auxquels il a accès",
               beyond="Au-delà de ses permissions",
               beyond_items=["Les produits qu'il ne peut pas ouvrir", "Les données d'autres pays",
                             "Les rouages du système"],
               ai="Assistant IA",
               also="Il est aussi",
               also_items=["Borné aux permissions de l'utilisateur",
                           "Capable de chercher sur le web public",
                           "Journalisé : chaque question, avec l'auteur et l'usage"]),
}


@diagram
def gov_ai_boundary(t):
    W, H, m = 960, 400, 30
    lw, gap1, aw, gap2 = 330, 90, 170, 30
    rw = W - 2 * m - lw - gap1 - aw - gap2
    top, bot = 40, 360
    bh = (bot - top - 24) / 2
    s = Svg(W, H, t["ai"])
    # allowed
    ay = top
    s.rect(m, ay, lw, bh, TINT)
    s.rect(m, ay, 6, bh, TEAL)
    hh = s.block(m + 26, ay + 18, t["can"], lw - 46, size=17, weight="600", fill=DEEP)
    s.block(m + 26, ay + 18 + hh + 10, t["can_sub"], lw - 46, size=15, fill=INK)
    # beyond
    ry = top + bh + 24
    s.rect(m, ry, lw, bh, RED_TINT)
    s.rect(m, ry, 6, bh, RED)
    s.text(m + 26, ry + 30, t["beyond"], 17, "600", RED)
    for j, it in enumerate(t["beyond_items"]):
        iy = ry + 66 + j * 28
        s.rect(m + 26, iy - 4, 8, 8, RED)
        s.text(m + 44, iy, it, 15, "400", INK)
    # AI box spans both
    ax = m + lw + gap1
    s.box(ax, top, aw, bot - top, t["ai"], fill=GREEN, size=20)
    # arrows from each box's vertical center
    s.arrow(m + lw + 8, ay + bh / 2, ax - 8, ay + bh / 2, GREEN, 3)
    y2 = ry + bh / 2
    s.line(m + lw + 8, y2, ax - 8, y2, RED, 3, dash="7 6")
    xc, r = m + lw + gap1 / 2, 11
    s.rect(xc - r - 4, y2 - r - 4, 2 * r + 8, 2 * r + 8, WHITE)
    s.line(xc - r, y2 - r, xc + r, y2 + r, RED, 3.5)
    s.line(xc - r, y2 + r, xc + r, y2 - r, RED, 3.5)
    # also panel
    px = ax + aw + gap2
    s.rect(px, top, rw, bot - top, TINT)
    s.text(px + 20, top + 30, t["also"], 17, "600", DEEP)
    yy = top + 66
    for it in t["also_items"]:
        s.rect(px + 20, yy + 6, 8, 8, TEAL)
        yy += s.block(px + 38, yy, it, rw - 56, size=15, fill=INK, lh=1.37) + 20
    return s.render()


# ---------------------------------------------------------------------------
# gov_cost_structure
# ---------------------------------------------------------------------------
GOV_COST = {
    "en": dict(cols=[("Hosting", "Fixed annual fee", "A fixed yearly amount for the country's server", "≈ USD 500–800 / year"),
                     ("AI assistant", "Metered by use", "You pay only for what people use", "≈ USD 350 / month"),
                     ("People", "Shared across countries", "Updates, monitoring, backups, user support", "≈ USD 7–10k / year, shared")],
               note="Planning estimates at 2026 prices. No license fees, no per-user charges."),
    "fr": dict(cols=[("Hébergement", "Montant annuel fixe", "Un montant annuel fixe pour le serveur du pays", "≈ 500–800 USD / an"),
                     ("Assistant IA", "Facturé à l'usage", "Vous ne payez que ce qui est utilisé", "≈ 350 USD / mois"),
                     ("Personnes", "Coût partagé entre pays", "Mises à jour, supervision, sauvegardes, appui aux utilisateurs", "≈ 7–10 k USD / an, partagé")],
               note="Estimations de planification, prix 2026. Ni licences ni frais par utilisateur."),
}


@diagram
def gov_cost_structure(t):
    W, m, gap = 960, 40, 24
    cw = (W - 2 * m - 2 * gap) / 3
    hh, pad = 54, 20
    iw = cw - 2 * pad
    body = max(len(wrap(b, iw, 16, "600")) * 21 + 10 + len(wrap(c, iw, 15)) * 20.5
               + 22 + len(wrap(d, iw, 18, "600")) * 24 for a, b, c, d in t["cols"]) + 2 * pad
    y0 = 40
    H = round(max(360, y0 + hh + body + 70))
    s = Svg(W, H, t["cols"][0][0])
    for i, (a, b, c, d) in enumerate(t["cols"]):
        x = m + i * (cw + gap)
        s.box(x, y0, cw, hh, a, fill=GREEN, size=19)
        s.rect(x, y0 + hh, cw, body, TINT)
        yy = y0 + hh + pad
        yy += s.block(x + pad, yy, b, iw, size=16, weight="600", fill=DEEP, lh=1.3) + 10
        s.block(x + pad, yy, c, iw, size=15, fill=INK, lh=1.37)
        # price aligned to the bottom of every column
        dl = wrap(d, iw, 18, "600")
        py = y0 + hh + body - pad - len(dl) * 24
        s.line(x + pad, py - 12, x + cw - pad, py - 12, TINT2, 1.5)
        s.block(x + pad, py, d, iw, size=18, weight="600", fill=GREEN, lh=1.33)
    s.text(W / 2, y0 + hh + body + 32, t["note"], 15, "500", GREY, "middle", italic=True)
    _vcenter(s, y0, y0 + hh + body + 42)
    return s.render()


# ---------------------------------------------------------------------------
# gov_ownership_roadmap
# ---------------------------------------------------------------------------
GOV_ROADMAP = {
    "en": dict(stages=[("Today", "Hosted centrally while the platform is built out", None),
                       ("Next", "Ministry teams run users, data imports and updates", None),
                       ("Goal for 2030", "Hosted and managed by the country", "End of the GFF strategy period")],
               need_t="What a country needs to take over",
               needs=["A server (its own or rented in the cloud)", "An IT team to look after it",
                      "A budget for hosting and AI use"]),
    "fr": dict(stages=[("Aujourd'hui", "Hébergée de façon centralisée pendant le développement", None),
                       ("Ensuite", "Les équipes du ministère gèrent utilisateurs, imports et mises à jour", None),
                       ("Objectif pour 2030", "Hébergée et gérée par le pays", "Fin de la période stratégique du GFF")],
               need_t="Ce qu'il faut au pays pour prendre le relais",
               needs=["Un serveur (le sien ou loué dans le cloud)", "Une équipe informatique pour l'entretenir",
                      "Un budget hébergement et IA"]),
}


@diagram
def gov_ownership_roadmap(t):
    W, m, gap = 960, 40, 50
    cw = (W - 2 * m - 2 * gap) / 3
    pad = 18
    iw = cw - 2 * pad
    sh = max(len(wrap(a, iw, 19, "600")) * 25 + 8 + len(wrap(b, iw, 15)) * 20.5
             + (len(wrap(c, iw, 14)) * 19 + 6 if c else 0) for a, b, c in t["stages"]) + 2 * pad
    sh = max(sh, 130)
    y0 = 36
    nw = (W - 2 * m - 40 - 2 * 24) / 3
    nl = max(len(wrap(n, nw - 20, 15)) for n in t["needs"])
    nh = 20 + 26 + nl * 20.5 + 22
    ny = y0 + sh + 36
    H = round(max(340, ny + nh + 30))
    s = Svg(W, H, t["stages"][0][0])
    fills = [GREEN, MID, TEAL]
    for i, (a, b, c) in enumerate(t["stages"]):
        x = m + i * (cw + gap)
        s.rect(x, y0, cw, sh, fills[i])
        tot = len(wrap(a, iw, 19, "600")) * 25 + 8 + len(wrap(b, iw, 15)) * 20.5 \
            + (len(wrap(c, iw, 14)) * 19 + 6 if c else 0)
        yy = y0 + (sh - tot) / 2
        yy += s.block(x + cw / 2, yy, a, iw, size=19, weight="600", fill=WHITE,
                      anchor="middle", lh=1.316) + 8
        yy += s.block(x + cw / 2, yy, b, iw, size=15, fill=WHITE, anchor="middle", lh=1.367)
        if c:
            s.block(x + cw / 2, yy + 6, c, iw, size=14, fill=TINT, anchor="middle",
                    italic=True, lh=1.357)
        if i < 2:
            s.arrow(x + cw + 8, y0 + sh / 2, x + cw + gap - 8, y0 + sh / 2, GREEN, 3)
    s.rect(m, ny, W - 2 * m, nh, TINT)
    s.rect(m, ny, 6, nh, GREEN)
    s.text(m + 26, ny + 26, t["need_t"], 16, "600", DEEP)
    for j, n in enumerate(t["needs"]):
        x = m + 26 + j * (nw + 24)
        s.rect(x, ny + 52 + 6, 8, 8, TEAL)
        s.block(x + 18, ny + 52, n, nw - 20, size=15, fill=INK, lh=1.37)
    _vcenter(s, y0, ny + nh)
    return s.render()


STRINGS = {
    "mw_1_approaches": MW_1,
    "mw_5_platform": MW_5,
    "mw_8_objectives": MW_8,
    "mw_17_pipeline": MW_17,
    "mw_19_next_steps": MW_19,
    "meeting_norms": MEETING_NORMS,
    "gov_ai_boundary": GOV_AI,
    "gov_cost_structure": GOV_COST,
    "gov_country_isolation": GOV_ISOLATION,
    "gov_ownership_roadmap": GOV_ROADMAP,
    "gov_security_dimensions": GOV_DIMENSIONS,
    "gov_security_layers": GOV_LAYERS,
}


def main(names):
    for name in names or DIAGRAMS:
        for lang, table in STRINGS[name].items():
            # only languages that already exist in the repo
            if not (OUT_DIRS[lang] / f"{name}.svg").exists():
                continue
            print(save(name, lang, DIAGRAMS[name](table)))


if __name__ == "__main__":
    main(sys.argv[1:])
