# Slide engine plan

One layout for every output. The engine (`server/engine/`) reads a deck's Markdown, measures every line in Poppins, chooses a layout on the 12-column grid, and draws the screen preview, the PDF and the PowerPoint from that one result. It replaces Marp and the hand-written PowerPoint writer (`services/pptxGenerator.ts`).

**Rule (Claire, 23 December 2026): the preview in the app and the PowerPoint must look the same.**

Status as of 23 December 2026. Tick items here as they are done; add new ones where they belong.

## Done

- [x] Theme stands alone: Marp's built-in style removed from `fastr-theme.css`; all slides re-checked, nothing cut off.
- [x] Slide check on every push that touches slides or the theme (`.github/workflows/check-slides.yml`).
- [x] Poppins font files in `resources/fonts/poppins/` (OFL licence).
- [x] Engine core: reader, Poppins measurement (matches Chrome within 0.07 px), layout scoring, HTML drawing, PowerPoint drawing.
- [x] Slide kinds: content, cover (with logos), section, break, agenda (long days continue on a second slide), activity, centred.
- [x] Running head, footer and page number from the deck builder's directives.
- [x] Numbered lists: only top-level items are numbered, the author's start number is kept, and two-digit numbers get room.
- [x] PowerPoint: shape ids made unique on each slide (pptxgenjs repeated one on tables).
- [x] PowerPoint: opens without the repair prompt; every measured line written with its own break, so PowerPoint never re-wraps; teal bullets and correct numbering; table padding fixed; one paragraph-properties element per paragraph.
- [x] Colours meet WCAG AA; italic words now `#0C716B` (`#1FA29C` failed at 2.95:1). Test: `server/engine/contrast.test.ts`.
- [x] Whole decks through `buildMarkdown`: `npx tsx scripts/engine_deck.ts <workshop-id>`. Sierra Leone (84 slides, EN) and Mauritania (119, FR): nothing cut off, both open in PowerPoint, PowerPoint's PDF matches the screen line for line.

## 1. Finish what the engine draws

- [x] **Diagrams from the diagram editor**: read from the stored JSON (the drawn SVG copy is ignored); screen draws the SVG, PowerPoint gets native editable shapes (`pptxDiagram.ts`). Text in diagram boxes no longer re-wraps in PowerPoint (also fixes today's export); arrowheads written at the large size. Tests in `server/engine/diagram.test.ts`.
- [x] **Imported PDF decks** (`external-slide`): a `page` slide, the page shown whole and centred, no running head or footer (today Marp draws them over the page). Imported modules (`imported_*`) are ordinary Markdown slides and need nothing special.
- [x] **Slides too long for one slide** (`server/engine/split.ts`): when no layout fits even at the smaller text step, the body is cut between whole pieces (block, list item with its sub-items, table row with the header repeated), shared evenly, titled "(1/2)", "(2/2)" like the agenda; numbering continues. Tests in `split.test.ts`.
- [x] **Slide number as PowerPoint's slide-number field**; page numbers follow the slides as drawn (a split slide adds pages). None on covers, sections and breaks.
- [x] **Slide classes:** `compact`, `dense-table` and `spacious` were manual size settings and are ignored (the engine sizes text itself); `engagement` has no style; `two-panel`/`panel-layout` and `split-panel` are columns (split-panel without its green panel and lime); `highlight` notes stay at body size.
- [x] The deck builder's PLACEHOLDER slide: own kind `placeholder` (theme `kinds.placeholder`): title, the word at 72 px bold with 0.15 em letter spacing, 15% of 09544F mixed into the background as a solid colour, centred in the top 65% of the body; duration line under it. Engine PDF and PowerPoint's own PDF match.
- [ ] **Deck themes.** The app has three (`classic`, `fastr2026`, `minimal` in `services/themeTokens.ts`); local decks use all three. Their own CSS is mostly lime ticks and underlines (ruled out); what remains is the 2026 theme's dark cover, section and break pictures, which reach the engine through the Markdown. Done: break slides over a dark picture take light text (they were unreadable). Decided 2026-12-24 (Claire): one theme, with the 2026 pictures. Done: the engine puts the 2026 pictures behind every cover, section and break (`backgrounds` in `themes/fastr.json`), replacing the stock pictures a deck names; a deck's own picture is kept. To do: the theme picker goes; the other two themes are retired once v2 is the default.
- [x] **Agenda table too tight** (Claire, 2026-12-24): rows now 6 px above and below, line height 1.3 (`kinds.agenda` in `themes/fastr.json`); a long day goes over two slides, shared evenly (Sierra Leone day 1: 10 + 9 rows).
- [x] **Smaller things** (checked on every library slide and template, EN/FR/PT):
  - Nested numbered lists: sub-items now numbered (1., 2.) instead of a dash. No library slide has one (the m9c_3 list is in presenter notes); it is for slides written in the editor.
  - Links in tables: already kept, as links, on screen and in PowerPoint.
  - `--`: two slides (Nigeria quarterly monitoring, EN/FR; PT had a hyphen) rewritten with a comma in the methodology source. No other library text has it.
  - Code blocks and pictures inside list items: none on any slide (code blocks only in README files). Not done: code blocks would lose runs of spaces (folder trees); do it if a slide ever needs one.
- [x] **Report** (`server/engine/report.ts`): per source slide, the layout chosen and each rule broken (cut off = error, the rest warnings; split slides report once). Tests in `report.test.ts`.
- [x] **Unit tests:**
  - `measure_chrome.test.ts`: 72 strings in 6 styles (EN/FR/PT accents, kerning pairs, ligatures, symbols, italic) against Chrome with the same font files: worst difference 0.07 px (limit 0.5). Chrome must load the fonts from file:// (a page from `setContent` cannot).
  - `roundtrip.test.ts`: every word of every library slide and template (EN/FR/PT, 1,088 files) is drawn on the slide; none lost.
  - `grid_score.test.ts`: grid spans the margins; no element outside them; a layout that fits always beats one that does not; lowest score chosen; author's columns kept.
  - These run locally (`npx vitest run`); no GitHub workflow runs the app tests.

## 2. Fonts

- [x] **Poppins inside the PowerPoint file** (`server/engine/embed_fonts.ts`): regular, bold, italic and bold italic as uncompressed EOT parts, about 0.7 MB per file. Tested in PowerPoint for Mac with a renamed copy no computer has: PowerPoint used the embedded font and matched the screen; without it, it fell back to Calibri.
- [ ] Check the embedded font in PowerPoint for Windows, Keynote (it opened the file but would not export by script) and Google Slides.
- [x] Check the PDF embeds Poppins (`pdffonts`): yes, all weights used. Poppins has no → or ▾: Chrome and PowerPoint take those from another font (6 of 84 Sierra Leone pages). Measuring them with Poppins' missing-glyph width is a small error; draw them in a fallback font the engine measures.
- [x] Symbol font: `resources/fonts/symbols/DeckSymbols-{Regular,Bold}.ttf`, a subset of DejaVu Sans (arrows, maths, box drawing, shapes, dingbats; licence alongside; rebuild with `tools/build_symbol_font.py`). Theme `fonts.symbols`. `measure.ts` measures those characters with it; HTML lists it after Poppins in `font-family`; PowerPoint writes them as separate runs in it and embeds it only when a deck uses it. Checked on 4 FR slides with →, ⋮, ✓: engine PDF and PowerPoint's own PDF give the same line breaks. ❌ and ✅ are colour emoji and stay with the system emoji font.

## 3. Connect it to the app

- [x] Switch in `routes/export.ts` (`server/engine/export.ts`): env `SLIDE_ENGINE=v2`, default off; `?engine=v2|v1` on the app address overrides it for one browser tab. PowerPoint from `draw_pptx.ts`; PDF by Chrome printing the engine's HTML. Export warnings list each slide's issues. Checked through the app on Sierra Leone: 84 slides, PDF 1280×720 with Poppins embedded.
- [x] Preview in the workspace from the engine's HTML (fonts from `/resources/fonts`, other pictures through `GET /api/export/engine-file`, pictures only, from the deck folders), behind the same switch. Slides keep their source for editing; a split slide's parts point to the same source. Page numbers restart per session, as in the Marp preview.
- [x] Preflight uses the engine report when the engine is on (`?engine=v2` passed by the client): findings `layout-*` on the right day/session/slide, messages EN/FR in `translations.ts`; ignored styling and missing pictures are not repeated. Checked on a copy of the local database: Sierra Leone 2, Abidjan 12, Addis 6, Mauritania 11 findings, mostly screenshots too small to read; the old check found none of these.
- [ ] Compare old and new on three past decks (Kenya, Niger, Mauritania): contact sheets side by side for Claire.

## 4. Every slide

- [x] Run all library slides in EN, FR and PT through the engine (24 December 2026): 1,088 files, 1,112 slides, no errors, nothing cut off. Left: screenshots too small (45), ignored styling (20 slides + 3 template), smaller text (20), picture small for its space (9), `<small>` tags on m7a_1 (3). Content items, in section 6.
- [x] Engine check in CI: `web-app/scripts/engine_check.ts` (all libraries EN/FR/PT; exit 1 on a cut-off slide; `--all` lists warnings, `--json=` writes them) and `roundtrip.test.ts` run in `check-slides.yml`, which now also runs on engine changes. Today: 1,112 slides, 0 cut off.
- [ ] When v2 is the default (step 5): drop the browser check (`tools/check_slides.mjs`, Marp) from the workflow.

## 5. Make it the default and remove the old path

- [ ] `SLIDE_ENGINE=v2` on by default; one release with both paths available.
- [ ] Remove Marp (`services/marpService.ts`, `@marp-team/*`), the old PowerPoint parsing (`parseMarkdown`, `detectSlideType`, `isIconImage`…), the LibreOffice round trip, `tools/overflow_map.json`, `tools/measure_overflow.mjs`, and `deckBrand.css` once nothing uses it.
- [ ] Update `ARCHITECTURE.md`, `README.md` and `DEPLOY.md`.

## 6. Content the engine cannot fix

- [ ] Diagrams with text too small at slide size, and diagram titles that repeat the slide title (fix the builders; Ashley's original figures are never restyled).
- [ ] Screenshots too wide to read (the engine flags them as `pic-shot`): crop or replace.
  - [x] Direct import (m2_2a ×3): cropped copies `platform/direct_import_{1,2}_crop.png`; now readable (45 → 42 warnings).
  - [x] Engine: text after columns was drawn above them (m9a_1b); fixed, test `column_order.test.ts`.
  - [x] Charts that sat in `screenshots/` (Ethiopia, Guinea, Nigeria examples, `ai_helpful_complex`) moved to `resources/figures/` (approved 27 Dec); 42 → 33 warnings. Other AI example charts (`ai_helpful_detail`, `ai_little_value_*`) still in `screenshots/`, not flagged.
  - [ ] Data Downloader (14): drawn at 35–45% but its UI text is large; readable. Accept.
  - [ ] Full-width app screens (m3_1 ×3 at 25%, m9a_1a/1b/1d/1h, m9b_2d/2f, mp_6; ~19): cropping cuts what the slide talks about. Needs fewer words beside the picture or the picture on its own slide: Claire to decide.
- [x] Inline styles on library slides (24 December 2026): 17 slides EN/FR/PT had a `font-size: 0.8/0.9em` wrapper or `align-items` on a column div, and m7a_1 had `<small>` (×3). All removed in the methodology sources (m9a_4a, which has none, directly); every one still fits in the old display (`check_slides.mjs`) and in the engine.
- [ ] `templates*/day_end.md` (×3): a flex div centres the speech-bubble icon; leave until the icons are redrawn (the engine draws the icon and ignores the div).
- [ ] **Icons** (Claire, 23 December 2026: they look random). `resources/icons/` has 15 files from different sources: 6 PNG and 9 SVG, with different line weights, fills and colours (coffee, lunch, email, globe and hands-on are PNG). `hands_on.svg` alone is on 57 slides across EN/FR/PT; 84 slide files use an icon in all.
  - Redraw one set in one style: GFF palette, one stroke weight, same canvas and padding, SVG only.
  - Use an icon only where it carries meaning (activity, demo, break, lunch); drop the decorative ones from slides.
  - The engine places them all the same way (one size, same position); check the result on a contact sheet.
  - Ashley's original figures are not icons and stay as they are.
  - [x] One icon sat inside a sentence ("DHIS2 Data Downloader", `demo.svg`, EN/FR/PT); removed, the sentence stays. No other slide or template has a picture inside text.

- [x] "Platform capabilities" (m3_1b, EN/FR/PT): the diagram repeated the six lines of text, was out of date and was English on the FR and PT slides. Removed from the slide; the text stays at full size. The diagram is still at the top of methodology chapter 3 (`platform_capabilities.svg`, all three languages), with the old wording.
- [ ] Slides that say the same thing twice (a diagram plus a text list of the same items): find the others the same way and keep one.

## 7. Repo tidy (later, ask Claire before moving anything)

- [ ] **Deprecated diagrams.** `resources/diagrams` (83 files), `diagrams_fr` (74), `diagrams_pt` (64). List each file with what uses it: slides, handouts, methodology, templates, decks, build scripts. Files used by nothing, or only by their own build script, go to `archive/diagrams*` after Claire approves the list. Known so far: `disruption_chart.png` is used by nothing; `platform_capabilities.svg` is used only by the chapter 3 intro and is out of date (update it to the v2 wording or replace it).
- [ ] EN/FR/PT diagram sets out of step: files in one language folder and not the others; FR/PT slides that point to an English diagram when a translation exists (none left after m3_1b, check again after each content change).
- [ ] `.html` workflow files in `resources/diagrams` (`mod1_workflow*.html`, `mod2_workflow*.html`): check whether anything still uses them.
- [ ] Folder tidy of the repo itself: loose files in `resources/` (Report_Instructions_File*), `outputs/` leftovers, old screenshot folders (m9b/c/d). Same rule: a list first, then move to `archive/` with approval, never delete.

## 8. Later

- [ ] Own PowerPoint writer (jszip + XML) in place of pptxgenjs, which needed three fixes after writing. About 3 to 5 weeks, after step 5.
- [ ] Package the engine for other clients: one theme file per brand, no FASTR inside the engine.

## 9. Other items from the architecture review (not the engine)

- [ ] Login hardening: two small changes, details with Tim (not written here: this repository is public).
- [x] AI model id in one place (`server/services/aiModel.ts`, env `AI_MODEL`), 24 December 2026. The import route was still on `claude-sonnet-4-20250514`, retired 15 June 2026, so AI import was failing; it now uses the app's model (`claude-sonnet-4-6`).
- [x] Moved to `claude-opus-5-5` (Claire agreed, 24 December 2026). All calls go through `askClaude()`: explicit effort (`low` for the clarify step, `medium` elsewhere), `max_tokens` raised for thinking (16,000; clarify 8,000), server-side fallback on a declined request (`fallbacks: "default"`), and a short message when the whole chain declines.
- [ ] Spot-check on the live site after the deploy: one AI assistant request, one workshop generation, one PowerPoint import.
- [ ] `npm audit fix` for the non-breaking server fixes; plan the breaking ones (zod 4, image-size 2, puppeteer 26) with tests.
- [x] Anthropic SDK 0.52 → 1.25 (API version 2026-10-21; key now sent as `Authorization: Bearer`). No sampling settings, documents, citations or admin calls were in the code.
- [ ] Upgrade mammoth (DOCX import).
- [ ] Delete a deck's asset folder when the deck is deleted; delete old export files on a schedule.
- [ ] Use the system Chrome in place of Puppeteer's download.
- [ ] Uploads and exports are lost when Render restarts (no persistent disk on the free plan): decide where they live.

- [ ] **Diagram colours:** dark text on the teal box fill is 3.68:1. That passes for large text only; diagram text set to small (14 px) fails. Either darken the teal fill, or allow small text only on the pale fills.

## Decisions for Claire

- [ ] **Output slides** ("Sortie du score…", heatmap plus text): the engine sometimes puts the picture above the text because it comes out much larger; today it is always on the left. Keep the engine's choice, or always follow the author's layout so all output slides look alike?
- [ ] **Line breaks in PowerPoint** are fixed so the file matches the screen. If someone retypes a paragraph in PowerPoint, the old line ends stay until removed. Acceptable?
- [x] **Deck themes:** one theme, with the 2026 pictures behind covers, sections and breaks (Claire, 2026-12-24).
- [x] **PLACEHOLDER slides:** keep the large faded word (Claire, 24 December 2026).

## How the work is checked

- `npm run build` and `npx vitest run` pass.
- `scripts/engine_deck.ts` on a past deck: nothing cut off; the .pptx opens in PowerPoint without the repair prompt; PowerPoint's own PDF matches the engine's screen render slide for slide.
- Contact sheets for Claire on each big change.
