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
    """Rows separated by hairlines: bold title column, detail column.
    No bands, bars or markers; numbered=True puts a plain bold number in front
    (only for a real sequence)."""
    m, ts, ds = 20, 18, 16
    mk = 44 if numbered else 0                  # number column width
    longest = max(text_width(r[0], ts, "600") for r in rows)
    tw = min(max(longest + 4, 150), 250)        # title column, wraps beyond 250
    dx = m + mk + tw + 36
    dw = W - m - dx - 36                      # width estimate runs ~4% short
    need = []
    for t, d in rows:
        tl = len(wrap(t, tw, ts, "600"))
        dl = len(wrap(d, dw, ds))
        need.append(max(tl * ts * 1.3, dl * ds * 1.35, 30) + 30)
    n = len(rows)
    free = H - 2 * m - sum(need)
    if free > 0:
        need = [h + free / n for h in need]
    H = max(H, round(2 * m + sum(need)))
    s = Svg(W, H, title or rows[0][0])
    y = m
    for i, ((t, d), h) in enumerate(zip(rows, need)):
        cy = y + h / 2
        if numbered:
            s.text(m, cy, str(i + 1), ts, "600", TEAL)
        s.block(m + mk, cy, t, tw, size=ts, weight="600", fill=DEEP, valign="middle")
        s.block(dx, cy, d, dw, size=ds, fill=INK, valign="middle")
        if i < n - 1:
            s.line(m, y + h, W - m, y + h, RULE, 1)
        y += h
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
    """Two columns of rows separated by hairlines; no cards, no markers."""
    W, m, gut, fs = 1200, 40, 80, 24
    cw = (W - 2 * m - gut) / 2
    cols = [t[:4], t[4:]]
    need = max(len(wrap(x, cw, fs, "500")) for x in t) * fs * 1.35 + 44
    H = 520
    rh = max(need, (H - 2 * m) / 4)
    H = round(max(H, 2 * m + 4 * rh))
    s = Svg(W, H, t[0])
    y0 = (H - 4 * rh) / 2
    for c, items in enumerate(cols):
        x = m + c * (cw + gut)
        for r, txt in enumerate(items):
            y = y0 + r * rh
            s.block(x, y + rh / 2, txt, cw, size=fs, weight="500", fill=DEEP,
                    valign="middle")
            if r < len(items) - 1:
                s.line(x, y + rh, x + cw, y + rh, RULE, 1)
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
    """A table without boxes: name, what it means, the question it answers."""
    W, m = 960, 40
    c1, c2 = m, m + 210
    c3 = m + 580
    w1, w2, w3 = 190, 340, W - m - c3
    ty = 30
    y1 = ty + 40
    need = []
    for a, b, c in t["items"]:
        need.append(max(len(wrap(a, w1, 18, "600")) * 18 * 1.3,
                        len(wrap(b, w2, 15)) * 15 * 1.37,
                        len(wrap(c, w3, 15)) * 15 * 1.37) + 30)
    n = len(need)
    free = 425 - 30 - y1 - sum(need)
    if free > 0:
        need = [h + free / n for h in need]
    H = round(max(425, y1 + sum(need) + 30))
    s = Svg(W, H, t["title"])
    s.text(m, ty, t["title"], 21, "600", DEEP)
    y = y1
    s.line(m, y, W - m, y, RULE, 1)
    for (a, b, c), h in zip(t["items"], need):
        cy = y + h / 2
        s.block(c1, cy, a, w1, size=18, weight="600", fill=DEEP, lh=1.3, valign="middle")
        s.block(c2, cy, b, w2, size=15, fill=INK, lh=1.37, valign="middle")
        s.block(c3, cy, c, w3, size=15, fill=GREY, italic=True, lh=1.37, valign="middle")
        y += h
        s.line(m, y, W - m, y, RULE, 1)
    _vcenter(s, ty - 14, y)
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
    """User -> three checks -> data as text columns with arrows; backup note
    below a hairline."""
    W, m = 960, 40
    ts, ds = 17, 15
    ew = max(text_width(t["user"], ts, "600"), text_width(t["data"], ts, "600")) + 4
    gap = 34
    cw = (W - 2 * m - 2 * ew - 4 * gap) / 3
    ty, y = 28, 84
    xs = [m] + [m + ew + gap + i * (cw + gap) for i in range(3)] + [W - m - ew]
    rights = [m + ew] + [xs[i + 1] + cw for i in range(3)]
    col_h = max(len(wrap(a, cw, ts, "600")) * ts * 1.3 + 8 + len(wrap(b, cw, ds)) * ds * 1.37
                for a, b in t["checks"])
    by = y + col_h + 40
    bt = wrap(t["backup"], W - 2 * m, 15)
    bh = 24 + 26 + len(bt) * 15 * 1.37
    H = round(max(420, by + bh + 40))
    s = Svg(W, H, t["title"])
    s.text(m, ty, t["title"], 21, "600", DEEP)
    ay = y + ts * 0.65                         # the line every column hangs from
    s.block(xs[0], y, t["user"], ew, size=ts, weight="600", fill=DEEP, lh=1.3)
    s.block(xs[4] + ew, y, t["data"], ew, size=ts, weight="600", fill=DEEP, lh=1.3,
            anchor="end")
    for i, (a, b) in enumerate(t["checks"]):
        x = xs[i + 1]
        hh = s.block(x, y, a, cw, size=ts, weight="600", fill=GREEN, lh=1.3)
        s.block(x, y + hh + 8, b, cw, size=ds, fill=INK, lh=1.37)
    for i in range(4):
        x1 = rights[i] + 8
        x2 = xs[i + 1] - 8 if i < 3 else xs[4] + ew - text_width(t["data"], ts, "600") - 8
        if i == 0:
            x1 = m + text_width(t["user"], ts, "600") + 8
        s.arrow(x1, ay, x2, ay)
    s.line(m, by, W - m, by, RULE, 1)
    s.text(m, by + 30, t["backup_t"], 16, "600", DEEP)
    s.block(m, by + 50, t["backup"], W - 2 * m, size=15, fill=INK, lh=1.37)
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
    """Three separate text columns with a red cross between them."""
    W, m, gap = 960, 40, 80
    cw = (W - 2 * m - 2 * gap) / 3
    y0, nh, ph = 40, 40, 48
    H = 380
    s = Svg(W, H, t["countries"][0])
    bottom = y0 + nh + 3 * ph
    for i, name in enumerate(t["countries"]):
        x = m + i * (cw + gap)
        s.text(x, y0 + 14, name, 20, "600", DEEP)
        s.line(x, y0 + nh, x + cw, y0 + nh, RULE, 1)
        for j, p in enumerate(t["parts"]):
            py = y0 + nh + j * ph
            s.block(x, py + ph / 2, p, cw, size=16, fill=INK, valign="middle")
            s.line(x, py + ph, x + cw, py + ph, RULE, 1)
    cy = y0 + nh + 1.5 * ph
    for i in range(2):
        cx = m + (i + 1) * cw + i * gap + gap / 2
        r = 12
        s.line(cx - r, cy - r, cx + r, cy + r, RED, 3.5)
        s.line(cx - r, cy + r, cx + r, cy - r, RED, 3.5)
    s.text(m, bottom + 44, t["note"], 16, "500", GREY, italic=True)
    _vcenter(s, y0, bottom + 54)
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
    """What the assistant can and cannot reach, as text; the assistant itself
    is the one solid block."""
    W, H, m = 960, 400, 40
    lw, gap1, aw, gap2 = 300, 80, 170, 40
    px = m + lw + gap1 + aw + gap2
    rw = W - m - px
    top, bot = 40, 360
    mid = (top + bot) / 2
    s = Svg(W, H, t["ai"])
    # allowed (upper half)
    hh = len(wrap(t["can"], lw, 17, "600")) * 17 * 1.3
    sh = len(wrap(t["can_sub"], lw, 15)) * 15 * 1.37
    ya = top + (mid - top - hh - 8 - sh) / 2
    s.block(m, ya, t["can"], lw, size=17, weight="600", fill=DEEP, lh=1.3)
    s.block(m, ya + hh + 8, t["can_sub"], lw, size=15, fill=INK, lh=1.37)
    s.line(m, mid, m + lw, mid, RULE, 1)
    # beyond (lower half)
    n = len(t["beyond_items"])
    bh = 17 * 1.3 + 10 + n * 15 * 1.6
    yb = mid + (bot - mid - bh) / 2
    s.text(m, yb + 11, t["beyond"], 17, "600", RED)
    for j, it in enumerate(t["beyond_items"]):
        s.text(m, yb + 17 * 1.3 + 10 + (j + 0.5) * 15 * 1.6, it, 15, "400", INK)
    # AI block spans both
    ax = m + lw + gap1
    s.box(ax, top, aw, bot - top, t["ai"], fill=GREEN, size=20)
    y1 = (top + mid) / 2
    s.arrow(m + lw + 10, y1, ax - 10, y1, GREEN, 3)
    y2 = (mid + bot) / 2
    s.line(m + lw + 10, y2, ax - 10, y2, RED, 3, dash="7 6")
    xc, r = m + lw + gap1 / 2, 11
    s.rect(xc - r - 4, y2 - r - 4, 2 * r + 8, 2 * r + 8, WHITE)
    s.line(xc - r, y2 - r, xc + r, y2 + r, RED, 3.5)
    s.line(xc - r, y2 + r, xc + r, y2 - r, RED, 3.5)
    # also: plain list with hairlines
    lines = [len(wrap(it, rw, 15)) * 15 * 1.37 for it in t["also_items"]]
    yy = ya                                    # same top as the left column
    s.text(px, yy + 11, t["also"], 17, "600", DEEP)
    yy += 17 * 1.3 + 14
    for it, h in zip(t["also_items"], lines):
        s.line(px, yy, px + rw, yy, RULE, 1)
        s.block(px, yy + 14, it, rw, size=15, fill=INK, lh=1.37)
        yy += h + 28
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
    """Three text columns; the estimate is the largest text, aligned at the
    bottom of every column."""
    W, m, gap = 960, 40, 40
    cw = (W - 2 * m - 2 * gap) / 3
    y0, nh = 40, 44
    body = max(len(wrap(b, cw, 16, "600")) * 16 * 1.3 + 8 + len(wrap(c, cw, 15)) * 15 * 1.37
               for a, b, c, d in t["cols"]) + 28
    ph = max(len(wrap(d, cw, 22, "600")) for a, b, c, d in t["cols"]) * 22 * 1.3
    bottom = y0 + nh + 18 + body + ph
    H = round(max(360, bottom + 90))
    s = Svg(W, H, t["cols"][0][0])
    for i, (a, b, c, d) in enumerate(t["cols"]):
        x = m + i * (cw + gap)
        s.text(x, y0 + 14, a, 20, "600", DEEP)
        s.line(x, y0 + nh, x + cw, y0 + nh, RULE, 1)
        yy = y0 + nh + 18
        yy += s.block(x, yy, b, cw, size=16, weight="600", fill=DEEP, lh=1.3) + 8
        s.block(x, yy, c, cw, size=15, fill=INK, lh=1.37)
        dl = wrap(d, cw, 22, "600")
        s.block(x, bottom - len(dl) * 22 * 1.3, d, cw, size=22, weight="600", fill=GREEN,
                lh=1.3)
    s.line(m, bottom + 22, W - m, bottom + 22, RULE, 1)
    s.text(m, bottom + 48, t["note"], 15, "500", GREY, italic=True)
    _vcenter(s, y0, bottom + 58)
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
    """A timeline: one line with a point per stage (today filled, next open,
    the 2030 goal larger in green), stage text hanging from each point; what a
    country needs below a hairline, on the same column grid."""
    W, m, gap = 960, 40, 60
    cw = (W - 2 * m - 2 * gap) / 3
    ly = 44                      # timeline
    y0 = ly + 30                 # stage text starts under the points
    sh = max(len(wrap(a, cw, 20, "600")) * 20 * 1.3 + 8 + len(wrap(b, cw, 16)) * 16 * 1.37
             + (len(wrap(c, cw, 14)) * 14 * 1.37 + 8 if c else 0) for a, b, c in t["stages"])
    ny = y0 + sh + 34
    nl = max(len(wrap(n, cw, 15)) for n in t["needs"])
    nh = 34 + 30 + nl * 15 * 1.37
    H = round(max(340, ny + nh + 40))
    s = Svg(W, H, t["stages"][0][0])
    xs = [m + i * (cw + gap) for i in range(3)]
    r = [7, 7, 10]
    cx = [x + r[i] for i, x in enumerate(xs)]
    s.line(cx[0], ly, cx[1], ly, DEEP, 2.5)
    s.line(cx[1], ly, cx[2], ly, DEEP, 2.5, dash="6 6")
    s.circle(cx[0], ly, r[0], DEEP)
    s.circle(cx[1], ly, r[1], WHITE, DEEP, 2.5)
    s.circle(cx[2], ly, r[2], GREEN)
    for i, (a, b, c) in enumerate(t["stages"]):
        x = xs[i]
        yy = y0 + s.block(x, y0, a, cw, size=20, weight="600",
                          fill=GREEN if i == 2 else DEEP, lh=1.3) + 8
        yy += s.block(x, yy, b, cw, size=16, fill=INK, lh=1.37)
        if c:
            s.block(x, yy + 8, c, cw, size=14, fill=GREY, italic=True, lh=1.37)
    s.line(m, ny, W - m, ny, RULE, 1)
    s.text(m, ny + 30, t["need_t"], 17, "600", DEEP)
    for j, n in enumerate(t["needs"]):
        s.block(m + j * (cw + gap), ny + 60, n, cw, size=15, fill=INK, lh=1.37)
    _vcenter(s, ly - r[2], ny + nh)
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
