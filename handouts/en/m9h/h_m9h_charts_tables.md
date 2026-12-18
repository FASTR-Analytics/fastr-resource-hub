---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Explore</span> <span class="arrow">→</span> <span class="step current">Charts and tables</span> <span class="arrow">→</span> <span class="step">Read carefully</span></div>

# Make an HFA chart or table

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~25 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ You completed *Explore HFA results*
- ☐ You are on the **Products** page, in your own folder
- ☐ You know which category of indicators you want to show

<p class="sb-label">Why it matters</p>

A saved visualization keeps your table or chart, with its filters and colors, so you can reuse it and copy it into a deck or a report. Most HFA results are best shown as a table: indicators down the side, survey rounds or areas across the top.

</aside>
<div class="p1-main">

## What you'll do

Build a table of one category of HFA indicators by survey round, show the sample sizes, color it as a heatmap, break it down by facility type, and add a note when values are carried forward.

<h2 class="step-h"><span class="step-n">1</span><span>Start a new visualization</span></h2>

On the **Products** page click **New**, then **New visualization**. Keep the pinned results package and **All data** (or choose your own scope), and click **Next**.

In a deck or a report, the insert buttons offer **New visualization…**, which opens the same steps from **Insert visualization** onward.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Pick the HFA metric</span></h2>

The **Insert visualization** window has three steps: **Metric**, **Presets** and **Configure**. On the left, click the HFA module, **Health facility assessment**, listed under the HFA family. <!-- TO CONFIRM: module label as shown in the Metric step --> Its metrics are:

| Metric | What it holds |
|---|---|
| **HFA indicators**, observed only | The value of each indicator in each round, as measured |
| **HFA indicators**, with carry-forward | The same, with empty rounds filled from the nearest round that measured them |
| **HFA indicators by variant** | Indicators broken down by variant item, observed only or with carry-forward |
| **HFA don't-know rate** | Share of facilities that answered "don't know" |
| **HFA missing-data rate** | Share of facilities with no answer recorded |

<!-- TO CONFIRM: how the two "HFA indicators" cards (and the two "HFA indicators by variant" cards) are told apart in the Metric step: "Observed only" and "With carry-forward" on the card? -->

Click the first **HFA indicators** card (observed only), then **Next**.


---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="screenshot-placeholder">
Screenshot: the Insert visualization window, Metric step, with the HFA module chosen on the left and its metric cards (EN) → resources/screenshots/hfa_v2_en/70_new_viz_hfa_metrics.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Choose a preset</span></h2>

A **preset** is a ready-made way to draw a metric, previewed with your data. The HFA presets are:

- **Indicators by time point (per service category)**: indicators as rows, rounds as columns;
- **Indicators by time point, with carry-forward (per service category)**: the same with carried values;
- **Indicators by variant item (per category)** and its carry-forward version: indicators as rows, variant items as columns, one group of columns per round.

<!-- TO CONFIRM: the presets' labels say "per service category" but they split the table by indicator category; check which one the picker above the preview shows -->

Click **Indicators by time point (per service category)**, then **Insert**. The table opens in the editor.

The don't-know and missing-data rates have no preset. For those, click **Custom**, then **Next**, choose **Table** and click **Insert**. Indicator and round are always included.

<div class="screenshot-placeholder">
Screenshot: the Presets step for HFA indicators, with the preview of Indicators by time point (per service category) (EN) → resources/screenshots/hfa_v2_en/71_new_viz_hfa_presets.png
</div>

<h2 class="step-h"><span class="step-n">4</span><span>Choose the category and name the table</span></h2>

The preset shows one category of indicators at a time. A picker above the preview chooses the category; the ‹ and › arrows step through them. In a deck or report, the table shows the category chosen here. To print the category's name in the title, type **REPLICANT** in **Caption** on the **Text** tab.

Click the title at the top of the editor to rename the visualization, for example *HFA infrastructure, by round*. Changes save on their own.

<div class="screenshot-placeholder">
Screenshot: the editor with the HFA indicators table, the category picker above the preview and the Data tab open (EN) → resources/screenshots/hfa_v2_en/72_hfa_table_editor.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Show the sample sizes</span></h2>

On the **Presentation** tab, under **Display**, tick **Show sample sizes in column headers**. Each column header now shows "(n=…)", the number of facilities behind that column. This box exists only for HFA indicators.

<!-- TO CONFIRM: what n counts: facilities in the column (unweighted), or facilities with a value for the indicator; and whether it is the weighted or unweighted count when weights are on -->

Keep it on when you present: a column with few facilities gives fragile numbers.

<div class="screenshot-placeholder">
Screenshot: the HFA table with Show sample sizes in column headers ticked, n shown under each round (EN) → resources/screenshots/hfa_v2_en/73_hfa_sample_sizes.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Color it as a heatmap</span></h2>

A heatmap is a table whose cells are colored by their value. On the **Presentation** tab, under **Conditional formatting**:

- **Thresholds**: color bands between cut-offs, for example red below 70% and green from 80%. Choose a **Preset** such as **80% / 70% cutoffs**, and a **Direction** (**Higher is better** or **Lower is better**).
- **Scale**: a color gradient. Choose a **Palette**, or **Custom** with your own **From** and **To** colors.

The HFA presets start with color bands already on. <!-- TO CONFIRM: the HFA presets open with the 80% / 70% threshold bands --> For a numeric indicator, such as an average number of staff, the percentage cut-offs do not fit: use **Scale**, or type your own cut-offs. **Hide legend** appears once formatting is on.

<div class="screenshot-placeholder">
Screenshot: the HFA table as a heatmap, Conditional formatting on Thresholds with the 80% / 70% cutoffs preset (EN) → resources/screenshots/hfa_v2_en/74_hfa_heatmap.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Break it down by facility type</span></h2>

On the **Data** tab, in **Display (disaggregate)**, tick the facility type checkbox and choose **Columns** (or **Column groups**, to keep the rounds as columns). Then tick **Include results for all facilities** under it and choose **Start** or **End**: this adds an **All facilities** column with the result for every facility type together. <!-- TO CONFIRM: the facility type checkbox's label, and that the roll-up box reads "Include results for all facilities" for HFA -->

The facility type checkbox only appears when two things are true:

1. **Facility Types** is ticked in the HFA **Configuration**, or the type column was mapped in the import, so the platform holds each facility's type.
2. A **new results package** was generated after that. Older packages do not have it.

Both need the **Configure data** permission. If the checkbox is missing, ask your administrator.

The **All facilities** label cannot be changed yet. If your audience needs another word, explain it in the **Footnote**.

<div class="screenshot-placeholder">
Screenshot: the HFA table broken down by facility type, with the All facilities column (EN) → resources/screenshots/hfa_v2_en/75_hfa_facility_type.png
</div>

<h2 class="step-h"><span class="step-n">8</span><span>Add a note on carried-forward values</span></h2>

If you used a carry-forward metric, the table does not mark which values were carried yet. Open the observed table in Explore (or a copy of this table on the observed metric) and note which rounds are empty there. Then, on the **Text** tab, type a **Footnote**, for example:

> *Round 3 values for these indicators repeat round 2: the questions were not asked in round 3.*

<div class="screenshot-placeholder">
Screenshot: the Text tab with a footnote about carried-forward values, and the footnote under the table (EN) → resources/screenshots/hfa_v2_en/76_hfa_carry_forward_footnote.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">9</span><span>Download or reuse it</span></h2>

**Download**, in the header, saves the table as an **Image**, as **Table data (as shown)** for Excel, or as **Aggregated data for the visualization**. With a category picker, only the category on screen is downloaded.

To put the table in a deck or report, use **Existing visualization…** there and **Insert a copy**.

## Other shapes worth trying

- **Indicators by area**: in **Display (disaggregate)**, put the area level on **Rows** and keep one round in **Filter (subset)**. Switch **Presentation type** to **Map** for a map of one indicator.
- **One indicator over rounds**: **Bar chart** with the rounds as **Bars**. Rounds are survey snapshots, not a continuous series, so bars read more honestly than a line.
- **Don't-know and missing rates** next to the main table, to show which indicators rest on fewer answers.

## Checkpoint

You can:

- Start a visualization on the HFA module and pick a preset
- Switch the category with the picker above the preview
- Show sample sizes and color the table as a heatmap
- Add a facility type breakdown with an **All facilities** column, or say why it is missing
- Add a footnote when values are carried forward

## What could go wrong

- **No facility type checkbox.** Facility types are not on in the HFA configuration, or the package is older than that change. See step 7.
- **"Too many data points selected…"** Filter to fewer indicators, rounds or areas.
- **"You must select a replicant."** Choose a category in the picker above the preview.
- **A round is empty.** The indicator has no value in that round. Check *Read HFA results carefully* before you switch to carry-forward.
