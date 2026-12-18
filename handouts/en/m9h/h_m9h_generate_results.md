---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Rounds</span> <span class="arrow">→</span> <span class="step done">Import</span> <span class="arrow">→</span> <span class="step done">Weights</span> <span class="arrow">→</span> <span class="step done">Indicators</span> <span class="arrow">→</span> <span class="step done">Code</span> <span class="arrow">→</span> <span class="step done">AI review</span> <span class="arrow">→</span> <span class="step current">Results</span></div>

# Generate HFA results

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~25 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ The indicator set has no errors in the **Status** column
- ☐ Its indicators are verified, or you know which are not
- ☐ Your account can configure data

<p class="sb-label">Why it matters</p>

Indicators are only definitions. The platform calculates results when someone generates a **results package**: a saved, dated set of results from all the data at that moment. Charts, decks and Explore all read from a package. The settings chosen before generating decide whether results are weighted and how "don't know" answers count.

</aside>
<div class="p1-main">

## What you'll do

Check the HFA module's settings, generate a package with the HFA data, open it, and find out why a round may be missing from a chart.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">1</span><span>Check the module settings</span></h2>

Go to **Results** and click **Module defaults**. Choose **Health facility assessment** on the left. Three settings:

| Setting | Default | What it does |
| --- | --- | --- |
| **Use sample weights for calculations** | Off | Off: every facility counts the same, even if you imported weights. On: each facility counts by its weight. A facility with no weight counts as 1. |
| **How to treat "Don't know" (-99) responses in binary indicators** | Treat as missing | Missing: a facility answering "don't know" is left out of that yes/no indicator. "No": it counts as not meeting the indicator. |
| **Stop script if any single indicator fails** | Off | Off: an indicator whose code fails, for example because it names an unknown variable, is skipped and the rest are calculated. On: the whole package fails. |


<div class="screenshot-placeholder">
Screenshot: Module defaults page with Health facility assessment selected and its three settings (EN) → resources/screenshots/hfa_v2_en/45_module_defaults_hfa.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

If you imported sampling weights, turn on **Use sample weights for calculations**. If it stays off, results are unweighted. <!-- TO CONFIRM: the setting may be removed, with weights then used whenever a round has them; update this step if so -->

Change a value, then click **Apply** at the top left. The new values are used by packages generated from then on. A package already made keeps the settings it ran with: open it and look under **Settings**.

<h2 class="step-h"><span class="step-n">2</span><span>Generate a results package</span></h2>

1. On **Results**, click **Generate new results package**.
2. **Data**: tick **HFA data**. Tick **HMIS data** as well if the package should also hold the routine data analyses. Click **Next**.
3. **Modules**: check that **Health facility assessment** is ticked. Click **Next**.
4. **Confirm and launch**: change the **Label** if you like, for example "HFA rounds 1–3, Dec 2026". Click **Launch generation**.

The package's page opens with a progress bar. It runs in the background, so you can leave the page. <!-- TO CONFIRM: whether an HFA-only package is the usual choice in a workshop, or a package with HMIS and HFA together -->

<div class="screenshot-placeholder">
Screenshot: Generate results package window, Data step with HFA data ticked (EN) → resources/screenshots/hfa_v2_en/46_generate_data_step.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Open it and pin it</span></h2>

When the status says **Ready**, open the **HFA** tab of the package. The ready-made charts show the indicators by round. Click a card to look closer.

**Pin** makes this package the instance's main one: new decks and reports start on it, and Explore opens on it. Only pin a package you have checked. Ask your facilitator before pinning during the workshop.

If the package failed, the error is at the top. Click **Logs** next to the module to see what happened, fix the cause and generate a new package. There is no button to run the same package again.

<div class="screenshot-placeholder">
Screenshot: a Ready results package, HFA tab with the Health facility assessment module and its chart cards, Pin button top right (EN) → resources/screenshots/hfa_v2_en/47_package_ready_hfa.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Find out why a round is missing</span></h2>

A chart shows rounds 1 and 2 but not round 3. There are two usual causes.

- **The indicator has no code for that round.** Then it has no value for that round. Open the indicator and check the round's box.
- **The indicator failed and was skipped.** With **Stop script if any single indicator fails** off, an indicator with an error in any round, such as an unknown variable, is left out of the package completely. Check the **Status** column for errors before generating. <!-- TO CONFIRM: whether the module log lists the indicators it skipped -->

<h2 class="step-h"><span class="step-n">5</span><span>Observed values and carry-forward</span></h2>

In **Explore**, on the **HFA** tab, some views have a **Values** choice: **Observed** or **With carry-forward**.

- **Observed** shows only what the survey measured. A round where a question was not asked is empty.
- **With carry-forward** fills that gap with the value from the last round that measured the indicator. If the gap is before the first measured round, it uses the next one. The filled value is a copy, not a new measurement.

Think of a clinic register where one month's page is missing: you might write in last month's figure to keep the table readable, but you would not report it as new.

Charts and tables do not yet mark which values were carried forward. When you use carried values in a deck or report, say so in the caption or the notes.

<div class="screenshot-placeholder">
Screenshot: Explore, HFA tab, Indicators by survey round, Values set to Observed next to the same view With carry-forward (EN) → resources/screenshots/hfa_v2_en/48_explore_observed_carried.png
</div>

## Checkpoint

You can:

- Say what each of the three HFA module settings does, and its default
- Generate a package with HFA data and open its HFA tab
- Explain why a round can be missing from a chart
- Explain **Observed** and **With carry-forward** to a colleague

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## What could go wrong

- **HFA data is greyed out.** No HFA data has been imported yet.
- **A red message about invalid default values.** Fix that module in **Module defaults** first.
- **Results are unweighted although you imported weights.** **Use sample weights for calculations** was off. Turn it on and generate a new package.
- **An indicator is missing from every round.** It was skipped because of an error. Fix it on the indicators page and generate again.

## What's next

**Explore HFA results**: read the results in tables, charts and maps.
