# Style guide

> **Note:** Follow these conventions for consistency, but they are not set in stone. If you find something that doesn't work or have suggestions for improvement, flag it for discussion and we can update the guide.

This document defines the typographic and formatting conventions for FASTR methodology documentation.

---

## Language and spelling

### American English for all English content

All English content in this repo uses American spelling: **visualization** (not visualisation), **finalize** (not finalise), **color** (not colour), **analyze** (not analyse), **organize** (not organise), and so on.

| American (use) | British (do not use) |
|---|---|
| visualization | visualisation |
| analyze (verb) | analyse |
| finalize | finalise |
| color | colour |
| organize | organise |
| optimize | optimise |
| utilize | utilise |

Two exceptions:

- **DHIS2 field names** stay as the platform writes them — e.g. the column `organisationunitid` keeps the British "s" because that's the literal API identifier.
- **The plural noun `analyses`** is the same in American and British English (it's the plural of `analysis`). Use it freely — only the verb form differs.

---

## Headings

### Capitalization: sentence case

Use sentence case for all headings. Only capitalize the first word and proper nouns (like FASTR, DHIS2, RMNCAH-N).

| Correct | Incorrect |
|---------|-----------|
| `## Why focus on high volume indicators?` | `## Why Focus on High Volume Indicators?` |
| `### What do we mean by answerable?` | `### What Do We Mean by Answerable?` |
| `## Data quality assessment` | `## Data Quality Assessment` |
| `### FASTR core indicators` | `### Fastr Core Indicators` |

### Heading hierarchy

| Level | Usage | Example |
|-------|-------|---------|
| `#` | Module title only (one per file) | `# Data extraction` |
| `##` | Major sections | `## Overview`, `## How it works` |
| `###` | Subsections | `### Why monthly facility level data?` |
| `####` | Technical details, sub-subsections | `#### Input file structure` |

### Questions as headings

When phrasing headings as questions, use sentence case with a question mark:

```markdown
### What do we mean by answerable?
### Why focus on high volume indicators?
### Is my question a relevant priority?
```

---

## Text formatting

### Bold

Use bold (`**text**`) for:

- **Key terms** on first introduction
- **Labels** before descriptions
- **Emphasis** on critical concepts
- **Step/Part labels**

#### Sentence case for bold labels

Bold labels must use sentence case, just like headings. Only capitalize the first word and proper nouns.

| Correct | Incorrect |
|---------|-----------|
| `**Geographic level selection**:` | `**Geographic Level Selection**:` |
| `**Data completeness approach**:` | `**Data Completeness Approach**:` |
| `**Input transformation**:` | `**Input Transformation**:` |
| `**Step 1: Load and prepare data**` | `**Step 1: Load and Prepare Data**` |
| `**Part 1: Denominator calculation**` | `**Part 1: Denominator Calculation**` |
| `**Interpretation guide**:` | `**Interpretation Guide**:` |
| `**Key features**:` | `**Key Features**:` |

#### Step and Part labels

Use consistent formatting for sequential steps or parts:

```markdown
**Step 1: Load and prepare data**
**Step 2: Detect outliers**
**Step 3: Assess completeness**

**Part 1: Denominator calculation**
**Part 2: Coverage projection**
```

#### Example usage

```markdown
**Inputs**
- Raw HMIS data (`hmis_ISO3.csv`)
- Geographic identifiers

**Purpose**: Loads and prepares data for analysis.

**Geographic level selection**: The module can analyze at different scales.

**Step 1: Load and prepare data**
The module reads facility-level data...
```

### Inline code

Use backticks (`` ` ``) for:

- Filenames: `` `hmis_data.csv` ``
- Variable names: `` `facility_id` ``, `` `period_id` ``
- Function names: `` `load_data()` ``
- Parameter values: `` `count > 0` ``
- Package names: `` `data.table` ``

### Italics

Use sparingly for:
- Emphasis within sentences
- Placeholder text: *Content to be developed*

---

## Lists

### Bullet points

- No periods for single-line items
- Add periods only when items contain multiple sentences
- Use consistent indentation for sub-bullets

**Single-line items (no periods):**
```markdown
- Raw HMIS data
- Geographic identifiers
- Standardized indicator names
```

**Multi-sentence items (with periods):**
```markdown
- Captures medium-term trends. Reduces impact of short-term fluctuations.
- Sufficient data points for stable averages. Works well with quarterly reporting.
```

### Numbered lists

Use for sequential steps or ordered information:

```markdown
1. Load and prepare data
2. Assess data quality
3. Apply adjustments
```

For sub-steps, use nested numbering:

```markdown
1. First step
   1. Sub-step A
   2. Sub-step B
2. Second step
```

---

## Tables

Use markdown pipe tables with clear headers:

```markdown
| Component | Description |
|-----------|-------------|
| **Inputs** | Raw HMIS data |
| **Outputs** | Adjusted dataset |
```

Guidelines:
- Headers in sentence case
- Use bold for emphasis when needed
- Left-align text columns

---

## Code blocks

### Inline code

Use single backticks for inline code: `` `variable_name` ``

### Code blocks

Use triple backticks with language specification:

````markdown
```r
COUNTRY_ISO3 <- "GIN"
GEOLEVEL <- "admin_area_3"
```
````

Common language tags:
- `r` for R code
- `python` for Python
- `csv` for CSV format
- `text` for plain text output

---

## Blockquotes

Use `>` for:
- Important notes or warnings
- Quoted content
- Highlighted definitions

```markdown
> **Note:** This content was hidden in the original presentation but may be useful to include.
```

---

## Expandable sections

Use `???` for collapsible technical content:

```markdown
??? "Configuration parameters"

    **Parameter**: `THRESHOLD`

    **Default**: 0.05

    **Description**: Sets the outlier detection threshold.
```

Use for:
- Technical documentation
- Function specifications
- Algorithm explanations
- Troubleshooting sections

---

## Mathematical notation

### Inline math

Use single `$` delimiters:

```markdown
The formula is $\text{MAD} = \text{median}(|x - \text{median}(x)|)$
```

### Display math

Use double `$$` on separate lines:

```markdown
$$
\text{Coverage} = \frac{\text{Numerator}}{\text{Denominator}} \times 100
$$
```

---

## Links

### Internal links

Link to other methodology files:

```markdown
See [Data quality adjustment](05_data_quality_adjustment.md) for details.
```

### External links

```markdown
Visit the [DHIS2 documentation](https://docs.dhis2.org) for more information.
```

---

## Abbreviations

Define on first use, then use abbreviation:

```markdown
The Health Management Information System (HMIS) provides routine data.
HMIS data is collected monthly at facility level.
```

Common abbreviations:
- FASTR (always capitalized)
- DHIS2
- HMIS
- RMNCAH-N
- DQA (Data Quality Assessment)

---

## Slide markers

For content that should appear in workshop slides, use:

```markdown
<!-- SLIDE:m4_1 -->
## Slide title

Slide content here.

<!-- /SLIDE -->
```

Naming convention: `m[module]_[section][subsection]`
- `m1_1` - Module 1, section 1
- `m1_2a` - Module 1, section 2, subsection a

---

## Slide layout

Every slide is laid out on one grid, in the preview, the PDF and the
PowerPoint export alike. The grid is defined once in
`web-app/server/services/pptxGrid.ts` and repeated as CSS variables at the top
of `fastr-theme.css`; `web-app/server/services/gridSync.test.ts` fails if the
two drift apart.

**The grid.** 1280 × 720 px (13.333 × 7.5 in). Margin 62.4 px (0.65 in) on
every side; 12 columns with a 31.2 px gap; 12 rows with a 15.6 px gap. The
running heads (topic, day and session) sit in the top margin, and the footer
and page number in the bottom margin, under a hairline.

**Type sizes.** Title 36 pt, subheading 24 pt, body 18 pt, tables and notes
16 pt, running heads 10 pt. A slide that is too long steps down to 16 pt body
(and 14 pt in the PowerPoint export, which also splits a slide that still
doesn't fit). 14 pt is the floor for projected text: never set a smaller size
by hand.

**Where things go.**
- The title starts on the first row. A title on two lines is fine: the body
  then starts one row lower. One line is better when the wording allows it,
  but never reword a title only to save a line.
- Body text is at most 9 columns wide (about 65 characters a line), so lines
  stay readable. The rest of the width stays empty.
- Tables, pictures and column blocks use the full 12 columns.
- Everything starts on the first column: no indents, no centred blocks.

**Layouts.** Use these and nothing else:

| Layout | How to write it |
|--------|-----------------|
| Text | Paragraphs and bullets under the title |
| Picture | One picture on its own line; it fills the space under the title |
| Text and picture | `<div class="columns-image-right">` (text 5 columns, picture 7 on the right) or `columns-text-left` (text 7 on the left, picture 5) |
| Two columns | `<div class="columns">` (6 and 6) |
| Table | A Markdown table, with at most one sentence before it and one note after it |
| Picture and interpretation | `<!-- _class: output -->` (picture 7 columns, notes 5) |

**Pictures.**
- Don't set picture sizes by hand (`![h:300](...)`, `width=`, `style=`). The
  layout sizes the picture to its space. A hand-set size overrides that and
  is reported by `tools/check_slide_layout.py`.
- One picture per slide. A second picture means a second slide.
- Crop screenshots to the part the slide talks about. A full screen is
  unreadable on a projector, even at 8 columns.
- Draw diagrams in the shape of the space they fill, without an empty border
  inside the drawing.
- A caption sits against its picture.

**Empty space.** A short slide starts at the top and leaves the rest of the
space empty. Don't add a picture, icon or extra spacing to fill it. When a
slide has few words, the PowerPoint export sets it one size larger on its own.

**Checking.**
- `python3 tools/check_slide_layout.py` lists slides that still set sizes by
  hand, use inline `style=` code, or have more than one picture.
- `node tools/measure_overflow.mjs` finds slides that run past the bottom in
  the preview and writes `tools/overflow_map.json` (the Deck Builder steps
  those slides down to 16 pt).
- The PowerPoint export reports slides it had to set smaller or split.

Pictures live under `resources/` at the repo root; see
[`resources/README.md`](../resources/README.md) for the folder layout and the
per-language diagram folders (`resources/diagrams_fr/`, `resources/diagrams_pt/`).

---

## File structure

Each methodology file should include:

1. **Module title** (`#`)
2. **Overview section** (`##`) - what and why
3. **Main content sections** (`##`)
4. **ASCII separator** (for slide content)
5. **Slide content** (using `<!-- SLIDE:xxx -->` markers)

---

## Footer

End each methodology file with:

```markdown
---

**Last updated**: DD-MM-YYYY
**Contact**: FASTR Project Team

---
```

---

## Quick reference

| Element | Convention |
|---------|------------|
| Headings | Sentence case (capitalize first word + proper nouns only) |
| Bold labels | Sentence case (same rule as headings) |
| Step/Part labels | Sentence case: `**Step 1: Load data**` not `**Step 1: Load Data**` |
| Inline code | Filenames, variables, functions |
| Lists | No periods for single items |
| Tables | Sentence case headers |
| Code blocks | Include language tag |
| Abbreviations | Define on first use in each chapter |
| Slide markers | `<!-- SLIDE:m#_# -->` |
| Terminology | Use "Step" or "Part", never "Stage" |
