# FASTR Design System

Brand and product design system for the **FASTR Initiative** — *Frequent Assessments and Systems Tools for Resilience* — a program of the **Global Financing Facility for Women, Children and Adolescents (GFF)** at the World Bank.

FASTR produces decks, methodology documentation, and a deck-builder web app for workshops that teach health analysts in low- and middle-income countries how to monitor RMNCAH-N (Reproductive, Maternal, Newborn, Child, Adolescent Health, and Nutrition) service use through rapid-cycle analytics on routine HMIS / DHIS2 data.

This system serves two surfaces:

| Surface | Where it lives | Typeface | Primary palette |
|---|---|---|---|
| **Workshop decks** (Marp → PDF/PPTX) | `slides/`, `fastr-theme.css` upstream | Poppins | GFF deep green `#00413C` and logo green `#0A544F`, FASTR mid green `#0C716B` |
| **Deck Builder web app** | `web-app/client/` (tokens in `tailwind.config.js`) | Poppins headings, Inter text | The same GFF greens: deep green `#00413C` header, logo green `#0A544F` primary buttons, teal `#1FA29C` focus, blue `#21568C` links, GFF Tone `#FEF7F1` page, rules `#E6DDD3` |

Both palettes are tokenized in `colors_and_type.css`. The `--fastr-web-*` tokens and `ui_kits/web/` match the current Deck Builder (December 2026 redesign) and mirror `web-app/client/tailwind.config.js`.

> **GFF brand refresh, September 2026.** Tokens follow the *GFF Branding Guidelines 2026 Edition*: the shared greens use the exact GFF codes (`#00413C` deep, `#0A544F` logo green, `#1FA29C` teal, `#21568C` blue), the warm paper is GFF Tone `#FEF7F1`, and the old gold / coral / sky-blue / purple / orchid accents map to GFF Blush `#FFB09F`, Maroon `#68152B`, Sky `#91C2E8`, Purple `#501E50` and Orchid `#B673A2`. The full GFF palette is exposed as `--gff-*` tokens in `colors_and_type.css`. Lime `#D0CB17` and mid green `#0C716B` come from the FASTR logo itself and are kept (lime for the logo only, see Colors below). The GFF + World Bank lockup was replaced with the 2026 artwork (weave symbol, new wordmark) under the same file names; the 2025 files sit in `assets/logos/legacy_2025/`. Official logo files should still be requested from the GFF Comms team.

---

## Sources

Everything in this system was derived from materials the user provided:

- **GitHub repository** — `FASTR-Analytics/fastr-resource-hub` (private; the org is at https://github.com/FASTR-Analytics)
  - `fastr-theme.css`, `fastr-clean.css`, `fastr-bold.css` — Marp deck themes (source of truth for slide colors / type)
  - `templates/*.md` — Marp slide templates (title, section divider, agenda, welcome, …)
  - `methodology/*.md` — long-form documentation; canonical style guide at `help and instructions/05_style_guide.md`
  - `resources/logos`, `resources/icons`, `resources/backgrounds`, `resources/diagrams` — the brand asset library
  - `web-app/client/` — React + Vite + Tailwind Deck Builder
  - `web-app/client/tailwind.config.js` — source of truth for web-app palette
- **Uploaded logos** — `FASTR_Primary_01_FullName.png`, `FASTR_White_FullName.png`, `FASTR_White_Horiz.png`, `GFF_Logo_Horizontal_White_En.png`, `GFF_Logo_trimmed.png`
- **Uploaded background reference** — `ppt design.jpg` (the official cover-slide pattern: solid teal with offset concentric arc / quarter-circle pattern in the bottom-right)
- **Brand context** — https://data.gffportal.org/key-theme/FASTR

---

## Repository index

| File / folder | What it is |
|---|---|
| `README.md` | This file — start here |
| `SKILL.md` | Agent-skill front matter; makes this folder Claude-Code-compatible |
| `colors_and_type.css` | All design tokens (colors, type scale, spacing, radii, shadows) for both surfaces |
| `assets/logos/` | FASTR + GFF logos (primary, white, horizontal). Use the white variants on deep-green backgrounds. |
| `assets/backgrounds/` | `cover_slide.png` (rich), `cover_slide_clean.png` (flat with arc pattern), `section_slide.png` — drop-in slide backgrounds. |
| `assets/icons/` | Workshop activity icons (lecture, hands-on, demo, debrief, sticky notes, coffee, lunch, …) as PNG + a few SVG. |
| `fonts/` | (Loaded from Google Fonts CDN — see `colors_and_type.css`. No local TTFs.) |
| `preview/` | Small HTML cards rendered into the Design System tab. |
| `slides/` | Sample slide templates (title, section divider, content, agenda, two-column, output, dark-section, quote, closing) — drop-in HTML 1280×720. |
| `ui_kits/web/` | Recreation of the current Deck Builder web app (December 2026): home page and deck workspace. |

---

## Content fundamentals

FASTR copy is **dry, instructive, and technical** — written for public-health analysts, ministry of health staff, and researchers in workshop and methodology settings. It is never marketing-flavored.

**Casing.** Sentence case for everything — headings, bold labels, table headers. The only exceptions are proper nouns and brand acronyms which are *always* fully capitalized: `FASTR`, `DHIS2`, `HMIS`, `RMNCAH-N`, `GFF`, `DQA`.

| Right | Wrong |
|---|---|
| Why focus on high volume indicators? | Why Focus on High Volume Indicators? |
| Data quality assessment | Data Quality Assessment |
| **Step 1: Load and prepare data** | **Step 1: Load and Prepare Data** |

**Voice.** Mostly **second-person and imperative** to the workshop participant ("you", "load the file", "review the output"). Methodology pages drift more impersonal ("the module reads facility-level data…"). Almost never first-person "we", and never first-person singular.

**Tone.** Confident, plain, and concrete. Prefers "what you see vs what it means" over editorial framing. Headings are often phrased as questions ("Why monthly facility level data?", "Is my question a relevant priority?"). Bold is used surgically — for **key terms on first introduction**, **labels** before descriptions (e.g. `**Inputs**:`), and step/part markers.

**Bullets.** No periods on single-line items. Periods only when the bullet contains more than one sentence. Lists are common; long paragraphs are rare.

**Vocabulary.** Use "Step" or "Part", never "Stage". Always define an abbreviation on first use, then use the abbreviation. Filenames, variables, parameters in `inline code`.

**Vibe.** Workshop facilitator who respects the audience: "here is the data, here are the trade-offs, here is what we recommend, your call." Never patronizing, never breathless. Plays well with French translation — every English page has a French sibling in `core_content_fr/`.

**Emoji.** Not used in long-form content. Rarely a checkmark or arrow appears inline in tooling UI, but the deck theme and methodology pages have none. **Do not add emoji to slides or docs.**

**Examples** (verbatim phrasing patterns from the repo):

> Use sentence case for all headings.
> **Inputs**
> - Raw HMIS data (`hmis_ISO3.csv`)
> - Geographic identifiers
> **Purpose**: Loads and prepares data for analysis.
> **Note:** This content was hidden in the original presentation but may be useful to include.

---

## Visual foundations

**Colors.** The brand is unmistakably green. GFF deep green `#00413C` carries slide titles and dark surfaces, GFF logo green `#0A544F` and FASTR mid green `#0C716B` carry subheads and emphasis, and teal `#1FA29C` is the bridge to lighter UI. Pale teal `#E8F4F3` / light cyan `#CAE6E9` are for tinted panels and hairlines. GFF Tone `#FEF7F1` is the warm paper and may be the background of content slides. **Lime `#D0CB17` belongs to the FASTR logo and is not used for decoration**: no lime underlines, ticks, dashes, bullet markers or rules (the GFF team disliked them, December 2026). Blue `#21568C` is for links. The secondary GFF colors (Sky, Navy, Blush, Orchid, Purple, Maroon) are for charts and diagrams, one accent per section, never mixed.

**Typography.** **Poppins** is the GFF brand typeface for everything presentation-facing (400/500/600/700). Slide sizes follow the GFF guidelines for PowerPoint (title 36–44 pt, body 16–28 pt): see *PowerPoint slides* below. Titles are Poppins Bold in deep green with no underline or rail; subheads are SemiBold mid green. The web app uses Poppins for headings and **Inter** for everything else, for product UI density. No serifs anywhere.

**Spacing.** Slides follow the 12 × 12 grid in *PowerPoint slides* below: one margin unit (0.65 in), column gap M/2, row gap M/4, and fixed space between paragraphs. The web app uses a standard 4-pt scale. Headings get more space above than below.

**Backgrounds.** This is where the brand asserts itself. Cover slides use a **solid dark-teal field with an offset pattern of concentric quarter-arcs in the bottom-right corner** (see `assets/backgrounds/cover_slide_clean.png` and the user-uploaded `ppt design.jpg`). The pattern is geometric — never hand-drawn — and lives in the lower-right ~30% of the frame, leaving the upper-left clean for type. Section-divider slides use a similar treatment. No photography for backgrounds; no gradients in the clean variant; the rich `cover_slide.png` allows a subtle diagonal linear gradient from deep green → dark green. **Never full-bleed photos.** **No hand-drawn illustrations.**

**Animation.** Decks are static — Marp output. The web app uses calm Tailwind transitions: 150–200 ms ease for hover/border color shifts, no bouncy springs, no entrance choreography. The vibe is "instrument panel that responds", not "delight".

**Hover states.** Links sprout a 2px bottom border in the matching link color. Buttons darken by ~10–15% on hover (no opacity tricks). Web app: the 1px rule around a panel or row darkens to `#C9BFB4`, or the row takes a pale-teal `#E8F4F3` fill. Nothing zooms, nothing tilts.

**Press states.** Buttons drop one shade; no scale animation. Form inputs and buttons gain a 2px focus ring in teal `#1FA29C`.

**Borders.** Thin: `1px solid #DEE2E6` for ordinary dividers, and a 1px light-cyan hairline for the slide footer rule and table rows. No colored rails under or beside headings. Callout boxes may keep a left edge in their themed color (never lime). Screenshots, and pictures with a white edge, get a **0.5 pt black outline** so they do not melt into the slide. Panels, tables and cards in the web app: 1px `#E6DDD3` rule; inputs and secondary buttons: 1px `#C9BFB4`.

**Shadows.** None on slides. The web app keeps shadows off cards and panels: a 1px border is enough. Only menus and dialogs lift (`shadow-elevated`). No inner shadows anywhere.

**Capsules vs gradients.** No pills or capsule buttons, on slides or in the web app: corners stay nearly square. The rich cover background may keep its subtle gradient. **No gradient buttons, no glassmorphism, no neon, no glow.**

**Layout.** Slides are 1280×720 (13.333 × 7.5 in) on the 12 × 12 grid; zones, logo placement and slide types are set out in *PowerPoint slides* below. The HTML deck classes (`.columns`, `.output`, `.agenda`, …) in `fastr-theme.css` still exist for the web preview and are being brought in line with the same grid.

**Transparency & blur.** Used only for tinted panel backgrounds (`rgba(216,168,34,0.15)` etc) — never on text, never as overlays.

**Imagery vibe.** When photos appear, they are **clinic-and-community** documentary stills with no heavy color grade — health workers in real settings. Icons are crisp, single-color or two-color flat illustrations (see the `assets/icons/` set: lecture, hands-on, debrief, etc.). No grain, no warm-tone filters, no b&w treatment.

**Radii.** Nearly square everywhere: 0–4 px on slide tables and panels, 2–4 px in the web app (no 16 px cards, no full-round pills). Images stay square.

**Cards.** Not used on slides: related items are grouped with whitespace or a pale-teal panel instead. Web app: white, 1px `#E6DDD3` border, 2–4 px corners, no shadow.

---

## PowerPoint slides

These rules apply to the Deck Builder PowerPoint export and to any slide template. They come from the *GFF Branding Guidelines 2026 Edition* (sizes, font, colors) and from the FASTR layout grid.

**Size and grid.** 16:9, 13.333 × 7.5 in (1280 × 720 px). One spacing unit, the margin M = 0.65 in. Inside the margins: 12 columns with a gap of M/2 (0.325 in) and 12 rows with a gap of M/4 (0.1625 in). Every text box and picture starts on a column and row edge and spans whole columns and rows; positions are computed, never placed by eye. Only color blocks and full-bleed images may cross the margin. Text boxes have no inner padding, so text sits exactly on the column edge.

**Zones, the same on every content slide.** The topic line and the footer are running heads: they sit in the top and bottom margins, close to the slide edges, not on the grid rows. Top margin: topic (left) and day and session (right), centered in the margin band. Rows 1–2: title (rows 1–3 when the title runs to two lines). Body: the rows from there to row 12. Bottom margin: a hairline rule a quarter-margin below the grid, then footer text (left) and page number (right) centered in the rest of the band.

**Type (points).**

| Role | Size | Style |
|---|---|---|
| Cover title | 48 | Poppins Bold, white on the cover background |
| Section divider title | 40 | Poppins Bold, white on deep green |
| Slide title | 36 | Poppins Bold, deep green `#00413C` |
| Subhead | 24 | Poppins SemiBold, mid green `#0C716B` |
| Short slide, or one message beside a chart | 22 | Poppins SemiBold, mid green |
| Body | 18 | Poppins Regular, ink `#1A1F1E` |
| Tables, notes, captions | 16 | Poppins Regular |
| Topic, day and session, footer, page number | 10 | Poppins Medium / Regular, sentence case |

The guidelines also list subheadings at 32–40 pt; at that size a subhead would match or exceed the title, so FASTR uses 24 pt (to confirm with GFF Comms). Line spacing is 1.3 times the font size for body text and 1.15 for titles. Space after a paragraph is 12 pt, after a bullet 8 pt, and before a subhead 12 pt, so text never looks squeezed. Lines hold 60–75 characters: body text alone spans about 9 of the 12 columns, and the space beside it is left empty on purpose.

**Topic line and footer.** Sentence case, never all capitals. No lime tick or other mark before the topic. Footer text reads like "FASTR workshop, Kenya, 10 March 2026".

**Background.** Content slides are white or GFF Tone `#FEF7F1`, one choice for the whole deck. Section dividers are deep green. The cover uses `assets/backgrounds/cover_slide_clean.png` with the white FASTR logo top left and the white GFF logo at the bottom (check logo use with GFF Comms).

**Pictures.** A picture spans whole columns and keeps its shape. Beside text it gets the most columns the text allows. Screenshots and pictures with a white edge get a 0.5 pt black outline.

**One main thing per slide.** Related items are grouped (two use cases side by side, text beside a pale-teal panel of key questions, a chart with its one message beside it). Empty columns are a choice, not a leftover.

**When content does not fit,** keep it on one slide: a sentence, a picture or one table row alone on a second slide is worse than smaller text. Long text first goes into two columns on the same slide; then the text steps down (body/table 18/16, then 16/14, then 14/13 pt; 14 pt body is the floor) when that keeps the slide whole; only then onto a second slide titled "(2/2)". Never squeeze the gaps or move something off the grid. The export lists every slide set smaller or split, so the source slide can be shortened.

**Checks.** `tools/check_pptx_grid.py deck.pptx` reports anything off the grid, outside the margins, overlapping, overflowing (measured with the real font) or out of place from slide to slide. `tools/measure_pptx_fill.py` reports how much of the body each slide uses.

**Design reference.** The Figma file *Deck Builder redesign*, page *PowerPoint slides (grid)*, shows each slide type on the grid.

---

## Iconography

**One stroke family, used everywhere: Lucide.** The web app uses `lucide-react` for UI icons. Slide content uses `lucide-static` SVGs in FASTR deep-green `#09544F` at stroke-width 2.4 (the same look, just rendered into Marp). The diagram builder uses a curated subset of ~30 Lucide icons across five categories (Data, Health, Communication, Actions, People).

This replaces an earlier mix of PNGs and SVGs (some duplicated, inconsistent stroke weights) and an emoji-based icon picker. The current set in `assets/icons/`:

- **Workshop slide icons (SVG)** — `lecture.svg`, `communication.svg`, `thought.svg`, `pinned-notes.svg`, `raise-hand.svg`, `hands_on.svg`, `demo.svg`, `hospital_clinic.svg`, `people_group.svg` — Lucide-style line icons, 24×24 viewBox, FASTR-green stroke. Drop into Marp at ~120 px tall.
- **Legacy PNG icons** — still present for `coffee`, `lunch`, `debrief`, `email`, `globe`, `post-it`, `sticky-note`. Migrate to SVG when slides need them; do not add new PNGs.

For **product UI** (Deck Builder web app), use `lucide-react` directly — stroke icons at 16/20/24 px, `stroke-width: 1.5–2.4`. For **slide assets** referenced in `templates/*.md` or `core_content/`, use the SVGs from `resources/icons/` (FASTR-green stroke). For **diagram content** generated by the Diagram Builder, the picker stores a Lucide id (e.g. `chart-bar`) and the server resolves it to inline SVG via `lucide-static`.

When mocking the web app statically, link Lucide from a CDN:

```html
<script type="module">
  // Static mockups: https://unpkg.com/lucide-static@latest/icons/<name>.svg
  // React mockups:  https://esm.sh/lucide-react
</script>
```

**Emoji** — not in decks, not in methodology, not in the web app, not in diagram content. Avoid.

**Unicode pictograms** — avoid. The chevron motif `»` you see in the logo is a *typographic logo element*, not a textual character — never substitute `»` for it.

**Substitution flags.** Lucide is the canonical source. If the design needs a workshop-style illustration that isn't in Lucide (e.g. the bespoke `hospital_clinic.svg`), keep it Lucide-styled (24×24 viewBox, fill="none", stroke `#09544F`, stroke-width 2.4, round caps + joins) so it sits alongside the rest without visual seam.

---

## Fonts — substitution flag

This system **loads Poppins and Inter from Google Fonts CDN** rather than shipping TTFs. Both are the canonical fonts used by the upstream codebase, so this is not a substitution — but it does mean offline rendering won't have the brand typeface. If you need offline rendering (e.g. air-gapped Marp builds), download Poppins 400/500/600/700 + Inter 400/500/600/700 from Google Fonts and drop the TTFs into a `fonts/` folder, then swap the `@import url(...)` line in `colors_and_type.css` for `@font-face` blocks.

---

## How to use

1. **Slides.** Open `slides/index.html` to browse the sample templates. Copy a `<section>` block, swap in your content, save as a standalone 1280×720 HTML file. Or, if you're working in Marp natively, lift the rules from `fastr-theme.css` upstream.
2. **Web product.** Open `ui_kits/web/index.html` (through a local web server) to see the Deck Builder recreation: the home page and the deck workspace (outline, slide, session panel, add-content list). Components are in `components.jsx` alongside.
3. **Anything else.** Pull in `colors_and_type.css`, give your root `class="fastr-deck"` (or `fastr-web`), and the cascade does the rest.

---

## Caveats

- The UI kit recreates the home page and the deck workspace of the web app; it is *not* a 1:1 port of every feature (no Library or Settings pages, AI assistant panel or dialogs).
- No local TTF fonts shipped (Google Fonts CDN only).
- French / Arabic / Spanish localizations exist in the upstream repo but are not part of this system — extend as needed.
