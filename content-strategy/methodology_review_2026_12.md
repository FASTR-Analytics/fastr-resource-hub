# Methodology review: all issues found (16 Dec 2026)

## Context
Ashley flagged that fastr-analytics.org has no page on the Bayesian disruption method. The site copy (PR FASTR-Analytics/site#2) fixes that, but the preview showed more problems, so Claire asked for a full review of the methodology markdown before anything else is fixed. Five reviewers read every chapter in English, French and Portuguese and checked claims against the platform code (clone of 11 Dec) and the modules repo (14 Dec). I re-checked the biggest claims myself (marked ✔).

Legend: **[site]** = visible on fastr-analytics.org; **[slides]** = only in slide blocks (not on the site, but used in decks); "verify" = reviewer could not confirm.

---

## A. Problems across all chapters
1. **Old names.** "Indicator values" module (now **Service utilization**) in ch. 2, 3, 6a, 7 (EN/FR/PT). "Projects" in ch. 2, 5, 11 (no projects since 2.x). Module numbers ("Module 1", "M5 (Part 1)", "M3") in user-facing text in ch. 4, 5, 6c and FR 6b. [site]
2. **French and Portuguese never reviewed.** Most FR/PT files are still marked AUTO-TRANSLATED (00, 01, 02, 04, 05, 06a, 06b, 06c, 08, disclaimer, index). Many FR/PT copies are missing sections or still hold text EN has dropped.
3. **Mixed French terms.** SIGS vs **SNIS** (platform says SNIS), EQD vs AQD, complétude vs exhaustivité, "installations" for facilities, EES/FOSA. [site]
4. **Title Case headings and labels** against the style guide: ch. 4, 5, 6b (old part), 6c, 7, 8, disclaimer. [site]
5. **British spelling in EN**: judgement, organisational, colours, artefact, grey, anaemia, institutionalised, immunisations. Mostly [slides].
6. **"95 %" with a space** (French typography) in EN 6a, 6b, 7.
7. **Detailed reference sections written for running R by hand**: dead function names, `setwd`/`source()` examples for files that no longer exist, snippets that fail on the real output columns. Nothing says settings live in **Module defaults** in the platform. Ch. 4, 5, 6b, 6c.
8. **Portuguese markdown broken in many places**: unclosed bold, lost code blocks (`__CÓDIGO_BLOCO_n__` in pt/04), broken acronym table (pt/00), broken Key points table (pt/06c), broken links/images.

## B. Chapter by chapter

### 00 Introduction [site]
- Links to chapter 03 and 11, which the site does not publish → dead links.
- Says "six automated modules" but lists five; Service utilization bullet lacks its platform label.
- Acronyms table in the middle of the chapter → move to the end.
- COVID "over 20 countries" sentence appears twice.
- FR: two sections missing ("How do countries use FASTR?", "From analysis to action"); URLs had their case changed (likely broken); FASTR name translated wrongly.
- PT: acronyms table broken; one link and two bold labels broken.
- Small: "decision making is", "dimension" vs "domain", near-duplicate outlier bullets, redundant "approach… approach".

### 01 Identify questions and indicators [site]
- Overview promises two sections that don't exist.
- "FASTR core indicators" never lists the indicators (list is only in a slide).
- "Preparing for data extraction" is an empty stub.
- Internal notes ("draws on presentation materials") on the published page.
- PT missing five slides (Ghana, RMET, two activities).

### 02 Data extraction [site]
- ✔ The "Extract counts, not percentages" box shows as raw `!!! warning` text on the site (the copy script only converts `???` boxes). EN and FR.
- Import section says "not what projects see. Projects read from a results package" → rewrite for products/packages.
- "Indicator values module" → Service utilization.
- Refers to "the Data Downloader described above", but it is only described in slides, which the site drops.
- "Tools for data extraction" is a placeholder ("to be developed").
- Says missing months are filled with "rolling averages of past counts"; the code uses surrounding months, then fallbacks.
- Says disruptions are found with "regression": now Bayesian.
- FR/PT button labels don't match the platform ("Démarrer l'importation", "Rever e iniciar").

### 03 Platform and 03b AI assistant (not on site; feed slides)
- 03 lists "indicator values" instead of Service utilization; says calculated indicators are computed at import (they are computed when a package is generated); gives three indicator types (there are four); says EN + FR only (PT exists).
- Instance, products and collaboration explanations written twice.
- 03b never says how to open the assistant (AI button). Conversation storage described wrongly on a slide.
- Old Jan 2026 screenshots; one FR image path doesn't exist.

### 04 Data quality assessment [site]
- ✔ Says only high values are flagged as outliers; the code uses the absolute distance from the median, so unusually low values over 100 can be flagged too (code or text to fix; verify which is intended).
- EN says the 80% rule is per calendar year; code uses the last 12 months (FR already right). Presenter notes repeat the old rule.
- Worked MAD example numbers are wrong (correct result: MAD ≈ 2.22; 150 still flagged).
- Inactive example uses 4 missing months; code needs 6+.
- "If no pairs available, score = 0" is outdated (now left out).
- BCG/delivery pair is always removed from the DQA score; never said clearly.
- Malaria consistency pair missing.
- Says any subset of consistency pairs can be chosen; only 9 combinations are offered.
- Contradiction: 12 vs 6 months of data recommended.
- 80/60% score bands not in the code (verify source).
- FR: one section missing, six old sections EN dropped, corrupted code, wrong titles. PT: structurally broken.
- Typos: "heath facilities", "many not be", "it less important".

### 05 Data quality adjustment [site]
- Heatmap reading is wrong: the platform metric is an absolute value, so it is never negative; "negative = outlier effect" and the formula are wrong. Fourth output (comparison line chart) missing.
- ✔ Window is 7 months with at least 3 valid; text says 6 and "at least 6".
- Missing the same-month-last-year step for completeness.
- Stillbirths are also excluded (pattern `death|still_?birth`); not said.
- Inactive and never-reported months are never filled; not said, and it matters.
- Worked example contradicts the code (fills a value that isn't missing).
- Old function `apply_adjustments()` no longer exists.
- "for every project", "Module 1".
- Unclosed `*`/`**` break the formatting.

### 06a Service utilization [site]
- Describes the old charts, not the current module: the "volume under each adjustment scenario" output belongs to Data quality adjustments; says colors flip automatically by direction (it's a manual setting; Direction drives the scorecard); calls bar charts "heatmaps".
- Missing what the module now does: calculated indicators, rates, the **Scorecard table** preset. Output names don't match the current presets.
- Year-over-year compares calendar years, so a partial year shows a big drop; the example figure shows exactly that (Jan–Sep 2025 vs 2024, all red) and has the wrong legend.
- The EN chapter shows a chart with French labels. All images are old (`Module3_*`).
- One slide ("detecting changes") is about disruption detection → move to 6b.

### 06b Disruption detection [site]
- **71% of the page (lines 205–1174) is the retired control-chart method**: old R code, examples and troubleshooting for code deleted from the modules repo. Some of its headings repeat the Bayesian ones, so the page menu shows duplicates.
- Calls it the "retired service utilization module", which clashes with the current Service utilization module. Same confusing phrase in the opening paragraph.
- Bayesian part: says admin levels 3–4 have no charts (they do); misses the "% difference observed vs expected" metric and a fifth output file; says red/green swap automatically for "lower is better" indicators (manual setting); band described as where volumes fall 95 times in 100 (it's the range of the expected mean, verify with Mustapha); "every flag is a real decline" overclaims.
- No plain-language explanation near the top; it opens with Bernoulli, negative binomial, INLA. The plain wording exists only in slides.
- Slide notes point to slides that were removed.
- FR: same errors; retired part out of sync with EN; one untranslated iframe title. PT: mistranslated "posterior draws".

### 06c Coverage estimates [site]
- ✔ The October fix to the chain-choice slide was undone: it was made in `core_content/` only and the automatic slide extraction overwrote it from the methodology file. Slide still says "four chains" (EN/FR/PT); FR notes went back to the old method.
- Workflow diagram still shows the old per-indicator survey method.
- Usage notes and other passages still say the chain is chosen per indicator by survey comparison, and that UN WPP can be "selected as best" (it can't).
- ✔ Default mortality rates wrong: code 0.03 / 0.02 / 0.05 / 0.07; text 0.039 / 0.028 / 0.067 / 0.103.
- Count variable default: code block says `both`, text and platform say `outliers`; a slide note recommends `both`.
- Formulas wrong for BCG pregnancy, UN WPP pregnancy and measles; Penta1 and BCG chains produce more targets than stated; cascade example numbers wrong.
- With no UN WPP overlap the code falls back to the delivery chain, not "not available".
- In auto mode the output says `best` and does not record which chain was used.
- Values are fractions (0–1), not percentages; two new output columns missing; survey and UN WPP data are now copies imported by the platform, not fetched from GitHub.
- Denominators now start in 2016; not mentioned.
- Heavy duplication: workflow steps ×2, troubleshooting ×2, validation ×3, output columns ×3, Part 1/2 overview ×3. About 70% of 12,750 words is code-level reference.
- Slides m6_s3f, s3j, s3g, 6c, 8, 10 have several wrong chain facts; two slide pairs are identical.
- FR: HMIS translated as "household information system", duplicated slide, untranslated block. PT: Key points table broken, "PPT da ONU".

### 07 Results communication [site]
- Scorecard section: "Indicator values" ×4 (EN/FR/PT); tells users to switch on Indicator coloring, which the Scorecard table preset already does; Population page described as months instead of annual figures; "Ledger" not explained.
- Overview lists sections that don't exist; internal "subject to revision" note on the page.
- "Action plan for FASTR moving forward" talks to workshop participants.
- Heading that is a sentence ("The goal of storytelling…"). Two different roadmap lists.
- Somalia figures have no year or source; result/takeaway example contradicts its own rule.
- FR: whole "Three spheres of influence" section missing. PT: preset label wrong, your new "Not set" sentence missing, many unclosed bold.
- Note: EN/FR 07 hold your own unfinished edits.

### 08 HFA phone survey [site]
- Title in Title Case. Acronyms (PHC, HHFA, SARA, SPA, SDI, EmONC, MPDSR, GFF) not spelled out.
- Ghana validation study (n = 63) has no citation.
- "Service volume changes" described as "changes in coverage".
- DHIS2 "quarterly" in two tables, "monthly" elsewhere.
- FR/PT auto-translated; FR mixes SIGS/SNIS, EES/FOSA; PT missing the validity slide.

### Disclaimer [site; the site repo owns its copy]
- Citation links to the old fastr-analytics.github.io address; title "FASTR RMNCAH-N Service Use Monitoring" and 2025 date stale; © 2024 vs 2025.
- "Rights and Permissions", "Acknowledgements" → sentence case, American spelling. FR missing ©.

### Not published, stale
- `index.md`: chapter list missing 03b, 07, 08; MkDocs syntax.
- `11_user_guide.md`: describes projects and module installation (v1); names a staff member and email.
- `README.md`: still says "MkDocs site config"; folder tree missing `pt/` and new 06 names.
- `EDITING.md`: says the site picks up changes "within an hour"; it's a manual copy.
- `references.bib`: WHO DQA year probably 2022 not 2017; three entries with wrong pages, missing DOI or volume.

---

## C. Order of fixes
1. **Save this list** in the repo as `content-strategy/methodology_review_2026_12.md` so it can be shared with Ashley and Tim.
2. **Quick site fixes, then update PR #2:** raw `!!!` box in ch. 2; old module name and "projects" (ch. 2, 5, 6a; ch. 7 once Claire's edits are ready); dead links in ch. 0; Title Case headings; disclaimer fixed in the site repo.
3. **6b:** replace the retired-method section (lines 205–1174) with one short "Earlier method (control charts, used until 2026)" paragraph; fix the Bayesian facts; add a plain-language paragraph from slides m6_2e/2f.
4. **6c:** restore the chain-choice slide fix in `methodology/` (not `core_content/`); fix rates, formulas, defaults, fallback; cut duplicates; move code reference into one analyst box.
5. **6a:** rewrite to describe the current Service utilization module and presets; move the adjustment chart to ch. 5 and the "detecting changes" slide to 6b; new screenshots.
6. **4 and 5:** fix the method facts against m001/m002; cut the R-by-hand examples, add one line on Module defaults.
7. **FR then PT:** regenerate from the fixed EN, harmonize terms (SNIS, AQD, établissements), mark REVIEWED.
8. **Housekeeping:** index, 11_user_guide, README, EDITING, references.bib.
9. Items marked "verify" (outlier direction, band meaning, score bands, indicator list) → questions for Mustapha/Tim, not guesses.

Each EN change mirrored in FR and PT; methodology is the source, then `tools/00_extract_slides.py` regenerates slides (restore `modules.yaml` if it rewrites it).

## Verification
- Re-run the site copy, `npx pnpm build` in the site clone, check every page's heading outline and that no `!!!`, `???`, "Indicator values", "project" or Title Case headings remain .
- Check images resolve on the Netlify preview of PR #2.
- `python3 tools/validate_content.py` and slide extraction in this repo; check `git diff` of `core_content/` only shows intended slide changes.
- Numbers re-checked against `modules/m001`, `m002`, `m005`, `m006`, `m011`, `m012`.
