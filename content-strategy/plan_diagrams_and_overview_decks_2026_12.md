# Plan: diagram refresh and reusable overview decks (December 2026)

## 1. Diagram refresh

**What there is.** 62 English diagrams in `resources/diagrams/`, mirrored in
`diagrams_fr/` (80) and `diagrams_pt/` (49); all but 2 are used in slides,
handouts or the methodology. They were made at different times in at least
five different styles.

**Problems seen on the contact sheet (2026-12-21):**
- Colors outside the GFF palette: flat web colors (orange, purple, bright
  blue, bright green) in `outlier_impact`, `learning_exchange_objectives`,
  `analytical_pipeline`, `coverage_example_anc4`, `coverage_equation`,
  `denominator_cascade(_example)`, `FASTR_rapid_cycle_analytics_approach`,
  `Technical_approaches_image`, `disruptions_framing/questions`,
  `hfa_survey_cycle`, `consistency_illustration`, `HMIS_data_flow`.
- Rounded shapes: arch cards in `Technical_approaches_image`, rounded boxes in
  `hfa_platform_flow`, `platform_capabilities`, `gov_security_layers`.
- All-caps spaced labels: `three_spheres_of_influence`, `ai_on_rails`,
  `measures_data_quality`, `scorecard_indicator_chain`, `scorecard_warehouse_shelf`.
- Lime decoration lines (Ashley disliked): `ai_on_rails`, `measures_data_quality`.
- Text too small to read on a slide or a printed page: `denominator_cascade(_example)`,
  `platform_capabilities`, `hfa_indicator_types`, `analytical_pipeline`,
  `Technical_approaches_image`.
- Content out of date with platform 2.x: `projects_within_instance` (projects
  no longer exist), `analytical_pipeline` (module numbers, old disruption
  module), `ai_on_rails` ("grounded in your project"), `disruption_chart_annotated`
  (old disruption method), `HMIS_data_flow` (check).
- Clipping in FR/PT when text is longer than in EN (fixed for
  `disruption_bayes_two_questions`; check all).

**Rules for every diagram:**
- Square corners. No shadows, gradients, pills or rounded cards.
- GFF palette only: Logo Green #0A544F, Deep Green #00413C, #0C716B, Teal
  #1FA29C, tints #E8F4F3/#CAE6E9, Blue #21568C, Sky #91C2E8; red #C53030 only
  for negative. No lime decoration.
- Poppins. Sentence case. No spaced capitals. Nothing smaller than 13 px at
  1200 px width.
- Same arrow (chevron polyline), same box, same step number everywhere.
- Every diagram drawn by a script from one text table per language, so EN, FR
  and PT always match and longer text wraps instead of clipping.

**Not touched:** the two GFF figures (`GFF-Rapid-Cycle-Analytics-Data-Use_Figure-1`,
`Technical-Rapid-cycle-analytics--V3`): they are GFF's own artwork.

**Steps:**
1. Shared style module `tools/diagram_style.py` (palette, fonts, box, arrow,
   step number, text wrap, EN/FR/PT output, browser render check).
2. First batch of about six diagrams redrawn, shown to Claire before the rest.
3. Remaining diagrams in batches by how often they are used (DQA, adjustment,
   disruption and coverage first, then platform, governance, AI, workshop).
4. Out-of-date diagrams: propose redraw or retire one by one (no deletion
   without approval).
5. After each batch: render EN/FR/PT, check fit, re-extract slides, rebuild
   handout PDFs, look at every changed page.
6. Same rules applied to the Deck Builder's built-in diagram templates
   (`web-app/server/services/diagramTemplates.ts`).

## 2. Overview decks as Deck Builder templates

One-off decks in `decks/` that present FASTR and the platform are worth
keeping as general, editable templates in the Deck Builder, in EN, FR and PT,
with no country content.

**Candidates:**
- `what_is_fastr` (EN) and `approche_fastr` (FR): what FASTR is, ~12 minutes
- `benin_intro_plateforme_fastr` (FR) and `plaidoyer_plateforme_fastr` (EN/FR):
  what the platform does and what makes it different
- `platform_security_sustainability` (EN/FR): hosting, security, cost, ownership. Still describes 1.x projects in ~20 places (roles per project, 'instance and projects' slide, annex on per-project databases, Project-Id header, AI log 'on which project'): rewrite against the 2.x access model (products, results packages, scopes; migration 202_drop_project_layer). Decided 2026-12-21.
- `analyse_couverture_pas_a_pas` (FR): coverage step by step

Country decks stay as they are (Benin plaidoyer, Chad BNIS and training,
Madagascar, IHME methods).

**Steps:**
1. Agree which decks and their outline.
2. Remove country content; check every platform claim against the docs and
   the platform code.
3. Write the slides into the slide library (EN, FR, PT) so the Deck Builder
   can use them, with the new diagrams.
4. Add each deck as a template (`web-app/server/data/deck-templates/`), like
   the 1-day introduction, so a user starts from it and adjusts it.
5. Export check in the Deck Builder: PowerPoint and PDF, all three languages.


### Decisions (Claire, 2026-12-21)

- All four decks become templates: What is FASTR, The FASTR platform,
  Security costs and ownership, Coverage step by step. EN, FR and PT.
- Country material: screens and figures from the demo site; country-specific
  slides become short fill-in slides the presenter completes.
- Reuse first: a template picks existing library slides where they say the
  same thing; new slides only for what the library lacks.

### Where they live in the repo

- New slides: one manually-managed set per deck in `core_content/`,
  `core_content_fr/`, `core_content_pt/`, each with `_meta.yaml` and a
  `modules.yaml` entry, like `mg_platform_governance`. No methodology source:
  the drift guard only checks `mai`/`m<N>` ids, and the extractor never writes
  these folders.
  - `mo_what_is_fastr` (id `mo`)
  - `mp_platform_overview` (id `mp`)
  - `mg_platform_governance` (exists, EN/FR; rewrite for 2.x, add PT, add annex)
  - `mc_coverage_step_by_step` (id `mc`)
- Templates: `web-app/server/data/deck-templates/<id>.<lang>.json`, one per
  deck and language (12 files), sessions picking topics from these sets and
  from m0, m3, m6, m8, mai.
- The one-off decks in `decks/` stay as they are (sources only).

### Outline proposal (to agree before writing)

**1. What is FASTR (~15 min)**: from what_is_fastr (EN) + approche_fastr (FR)
- Reuse: m0_1 what is FASTR, m0_2 what we try to achieve, m0_3 cycle,
  m0_4 four pillars, m0_6 six steps, m0_7 analysis to action, m8_0 HFA
  approach, m3_1c by hand vs with FASTR, mai_2 accelerator not decision maker
- New (mo): why FASTR now (surveys every five years, facilities every month);
  what the analysis produces (four outputs); one platform end to end;
  a result is a signal, not an answer
- Fill-in (mo): FASTR in [country]: where it stands and the questions it
  answers; next steps: what, when, who

**2. The FASTR platform (~20 min)**: from the Benin intro (2.x) + plaidoyer
- Reuse: m3_1c by hand vs with FASTR, m3_2a country instance, m3_2c products
  folders scopes, mai_1 AI assistant
- New (mp), demo screens: the question; connected to DHIS2; a results
  package; Explore; disruption analysis; coverage aligned with Countdown;
  a chart in a few clicks; reports and slide decks that stay current;
  what sets it apart (does / does not); the data stay the country's
- Fill-in (mp): getting started in [country]
- Plaidoyer slides on projects are dropped (no projects in 2.x)

**3. Security, costs and ownership (~20 min + annex)**: mg set
- Rewrite mg_1 to mg_10 for 2.x (no projects: products, results packages,
  scopes); check every claim in the platform code; add PT
- New: technical annex (architecture, sign-in and access, data protection,
  AI integration, interoperability, if patient-level data were hosted)

**4. Coverage step by step (~25 min)**: from analyse_couverture_pas_a_pas (FR)
- New (mc): the problem told with one example (4,000 children vaccinated,
  what coverage?; where today's number comes from; people move between
  censuses); the FASTR idea (survey says 8 in 10, DHIS2 says 8,000, so
  10,000); pregnancies to children; 43% coverage
- Reuse for the platform steps: m6_s3f entry points, m6_s3g how FASTR
  estimates, m6_s3h relationships, m6_s3j four chains, m6_s4/s4b reading
  the output, m6_19 settings
- Check: "the five rates are your country's" (FR slide 23) is wrong: they
  are defaults an administrator can change (m005)

**Order of work:** deck 1 first (shortest, most reuse), shown in the Deck
Builder before the others.
