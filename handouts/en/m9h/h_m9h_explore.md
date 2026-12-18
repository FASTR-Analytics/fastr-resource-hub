---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step current">Explore</span> <span class="arrow">→</span> <span class="step">Charts and tables</span> <span class="arrow">→</span> <span class="step">Read carefully</span></div>

# Explore HFA results

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ You are signed in to the platform
- ☐ A results package with HFA results is ready (see *Generate HFA results*)
- ☐ You know one category of indicators you care about, for example infrastructure or medical supplies

<p class="sb-label">Why it matters</p>

Explore shows every HFA indicator the platform has already calculated, round by round and area by area, without building anything. Look here first to see what the survey says, then build the charts you want to keep.

</aside>
<div class="p1-main">

## What you'll do

Open the HFA results in Explore, read one category of indicators across survey rounds, see what carry-forward adds, look at the results by area and on a map, check the don't-know and missing rates, and limit what you see with a scope.

<h2 class="step-h"><span class="step-n">1</span><span>Open the HFA tab</span></h2>

Click **Explore** in the side navigation, then the **HFA** tab at the top. Two dropdowns sit on the right of that row:

- The **results package**. The pinned one, marked "(pinned)", is chosen when you open Explore. Each package is one complete run of the analyses; a new survey round only appears after someone generates a new package.
- The **scope**. **All data** shows everything. A scope is a saved set of limits, for example one region or some rounds only (step 7).

<div class="screenshot-placeholder">
Screenshot: Explore with the HFA tab selected, the results package dropdown showing the pinned package and the scope dropdown on All data (EN) → resources/screenshots/hfa_v2_en/60_explore_hfa_tab.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Choose the module and the view</span></h2>

On the row below, open the **module** dropdown and choose **Health facility assessment**. <!-- TO CONFIRM: module label as shown in the Explore dropdown, and whether it sits under Primary results --> Then open the **view** dropdown. The HFA module has four views:

| View | What it shows |
|---|---|
| **Indicators by survey round** | One row per indicator, one column per round |
| **Indicators by area** | One row per area, one column per indicator, as a table or a map |
| **Indicators by variant item** | Indicators broken down by item, for example by delivery strategy |
| **Don't-know and missing rates** | How often the answers behind each indicator were "don't know" or blank |

<h2 class="step-h"><span class="step-n">3</span><span>Read indicators by survey round</span></h2>

Choose **Indicators by survey round**. The filters row above the table has:

- a dropdown to pick the **category** of indicators shown, one category at a time (type to search); <!-- TO CONFIRM: the table is faceted by indicator category (not service category); check the dropdown's label on screen -->
- the indicators box, which reads **All indicators (N)** until you tick some;
- the survey rounds to show.

Each cell is one indicator in one round. Point at a cell to see its row, column and value on the line under the table. **Find column** jumps to a round, and **Download** saves the table as a CSV file that opens in Excel.

<div class="screenshot-placeholder">
Screenshot: the Indicators by survey round table for one category, Values on Observed, indicators as rows and rounds as columns (EN) → resources/screenshots/hfa_v2_en/61_explore_by_round_observed.png
</div>

**Write down:** one indicator of your category, its value in the first round and in the latest round.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Compare Observed and With carry-forward</span></h2>

The **Values** control has two choices:

- **Observed**: only what the survey measured. If a question was not asked in a round, or the indicator has no code for that round, the cell is empty.
- **With carry-forward**: the empty rounds are filled. A round with no value for an indicator takes the value of the previous round that measured it. If the gap is at the start (the first rounds), it takes the value of the next round that measured it.

Switch from **Observed** to **With carry-forward** and look for cells that were empty and now have a number. Those numbers are copies, not new data: a carried value is always exactly the same as the round it was copied from.

<div class="screenshot-placeholder">
Screenshot: the same table with Values on With carry-forward, a round that was empty under Observed now filled (EN) → resources/screenshots/hfa_v2_en/62_explore_by_round_carried.png
</div>

Carry-forward only fills a round where the indicator has no value at all, anywhere in the country. It does not fill one region that happens to have no facilities in a round. The order of rounds used to decide "previous" and "next" is the order on the **Time points** page. <!-- TO CONFIRM: carry-forward follows the drag order on the Time points page rather than Year and Month -->

**Write down:** one indicator that changes between **Observed** and **With carry-forward**, and the round it was copied from.

<h2 class="step-h"><span class="step-n">5</span><span>Look by area, then on a map</span></h2>

Choose the view **Indicators by area**. Now each row is an area and each column an indicator.

- The level dropdown sets the rows: **National**, or one of your country's area levels (the names are your country's, such as Region or District).
- The round filter picks the round shown. <!-- TO CONFIRM: in Indicators by area, is the round chosen in the period/round filter, one round at a time? -->
- **Values** works as in step 4.

Click **Map** to color the areas by one indicator. If the page says there is no map, no boundary file has been uploaded for that level in the HFA data; use the table instead.

<div class="screenshot-placeholder">
Screenshot: Indicators by area as a map at the first area level, one indicator, one round (EN) → resources/screenshots/hfa_v2_en/63_explore_by_area_map.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">6</span><span>Check the variant items and the response rates</span></h2>

**Indicators by variant item** lists only the indicators that have a variant group: one indicator broken down by item, each item with its own code. For example, "childhood vaccinations: delivery" broken down by fixed strategy, mobile strategy, and both. The items do not have to add up to the indicator's overall value: a facility can count under several items, or under none.

<div class="screenshot-placeholder">
Screenshot: Indicators by variant item, one indicator as a row and its variant items as columns (EN) → resources/screenshots/hfa_v2_en/64_explore_variant_items.png
</div>

**Don't-know and missing rates** has a **Rate** control instead of **Values**:

- **Don't know**: the share of facilities that answered "don't know" to a question behind the indicator.
- **Missing**: the share of facilities with no answer recorded, because the question was skipped or not filled in.

Both count only the facilities the indicator applies to. A high rate means the indicator rests on fewer real answers than it seems. *Read HFA results carefully* explains what to do with these rates.

<div class="screenshot-placeholder">
Screenshot: Don't-know and missing rates with Rate on Don't know, indicators as rows and rounds as columns (EN) → resources/screenshots/hfa_v2_en/65_explore_dont_know_missing.png
</div>

**Write down:** the indicator with the highest missing rate in your category, in the latest round.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Limit what you see with a scope</span></h2>

To show only some rounds, categories or areas, use a scope. Click **Scopes** in the side navigation, then **New scope**. Type a **Label**, open the **HFA** tab and set:

- **Geography**: **Every area**, or one area;
- **Limit time points**: only some rounds;
- **Limit categories**: only some categories of indicators;
- **Limit service categories**: only the indicators linked to some health services;
- **Limit indicators**, if you need a short list.

Each "Limit" box, once ticked, needs at least one value. Click **Save**, go back to **Explore** and choose your scope in the scope dropdown. Users whose access is limited to certain scopes cannot create one: ask an administrator.

<div class="screenshot-placeholder">
Screenshot: the New scope window on the HFA tab, with Limit time points and Limit categories ticked and values chosen (EN) → resources/screenshots/hfa_v2_en/66_scope_hfa_limits.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">8</span><span>Share your numbers</span></h2>

Compare your three numbers with your neighbor's. Same package, same scope, same **Values** choice, same numbers? If not, find the setting that differs.

## Checkpoint

You can:

- Open the HFA tab in Explore and choose the package, the scope, the module and the view
- Say what **With carry-forward** adds and why those values are not new data
- Show indicators by area, at national level and at an area level, as a table and as a map
- Find the don't-know and missing rates for an indicator
- Make a scope that limits the rounds or the categories

## What could go wrong

- **There is no HFA tab.** The package has no HFA results. Choose another package, or ask an administrator to generate one with HFA data.
- **A round is missing.** It was added after the package was made. Choose a newer package.
- **The table is empty.** The filters or the scope leave nothing. Widen them, or go back to **All data**.
- **"This selection has too many values to show."** Choose fewer indicators or fewer rounds.
- **A view is not in the list.** **Indicators by variant item** only appears when some indicators have a variant group.

## Explore or a visualization?

Explore is for looking: nothing is saved, and it has no button to put a table in a deck or report. To keep or share an HFA table, build it as a visualization. That is the next handout, *Make an HFA chart or table*.
