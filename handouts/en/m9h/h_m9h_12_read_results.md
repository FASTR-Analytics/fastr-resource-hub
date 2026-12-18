---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Explore</span> <span class="arrow">→</span> <span class="step done">Charts and tables</span> <span class="arrow">→</span> <span class="step current">Read carefully</span></div>

# Read HFA results carefully

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ You have an HFA table open, in Explore or as a visualization (previous handouts)
- ☐ Pen and paper for the checklist at the end

<p class="sb-label">Why it matters</p>

An HFA number looks simple: "62% of facilities have an improved water source". Behind it are choices about which facilities count, how they are weighted, and which round the value really comes from. Check these before you present a figure, so that the audience reads it the way the survey supports.

</aside>
<div class="p1-main">

## What you'll do

Go through seven checks on one HFA table, and fill in the checklist at the end for the figure you plan to present.

<h2 class="step-h"><span class="step-n">1</span><span>Know what the number is</span></h2>

Each HFA indicator has a **type** and an **aggregation**, and together they decide what its value means:

| Type | Aggregation | The value is |
|---|---|---|
| Yes/no | Average | % of facilities where the condition holds (the most common) |
| Yes/no | Total | Number of facilities where it holds |
| Number | Average | Average per facility, for example average number of nurses |
| Number | Total | Sum over all facilities |

A yes/no indicator only counts the facilities its filter keeps. "Vehicle has fuel and driver" may be counted among facilities that have a vehicle, not among all facilities. Read the indicator's long label: it should say so.

To see an indicator's type, aggregation and filter, open **Data** › **Indicators** under HFA (this needs the **View data** permission), or ask the AI assistant.

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Check whether the results are weighted</span></h2>

**Sampling weights** correct for facilities that were sampled with unequal chances, for example when hospitals were over-sampled. Weighted results represent all facilities in the country; unweighted results represent the facilities that were surveyed.

The weights are used only when the HFA module setting **Use sample weights for calculations** is on. **It is off by default.** To check a package, open **Results**, click the package, choose the **HFA** tab and the HFA module, and read **Settings**. Changing the setting is done in **Module defaults** and takes effect in the next package generated. <!-- TO CONFIRM: the setting may be removed soon, with weights used automatically whenever a round has them; update this step if so -->

<div class="screenshot-placeholder">
Screenshot: a results package's HFA tab with the HFA module chosen and Settings open, showing Use sample weights for calculations (EN) → resources/screenshots/hfa_v2_en/80_package_hfa_settings.png
</div>

Three more things to know:

- With the setting on, a facility with no weight counts with a weight of 1. A round with no weights imported is therefore unweighted.
- Weighted totals are estimates for all facilities, so they are not whole numbers.
- Weights designed for national or regional estimates can give unreliable results for small areas such as districts.

<h2 class="step-h"><span class="step-n">3</span><span>Look at the sample size</span></h2>

Turn on **Show sample sizes in column headers** (on the **Presentation** tab). A column with few facilities, such as one district or one facility type, gives a fragile value: one or two facilities more or less can change it a lot. Say so, or show a higher area level. <!-- TO CONFIRM: a minimum number of facilities below which the analysis team advises not to show a value (many survey programs use 25) -->

Each indicator also has its own number of facilities: its filter, blank answers and "don't know" answers all reduce it. The header shows the column's count, not each indicator's. <!-- TO CONFIRM: what the header n counts -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Separate measured values from carried ones</span></h2>

With carry-forward, a round where an indicator was not measured shows a copy of the nearest measured round (the previous one, or the next one if the gap is at the start). Those values are **not new data**:

- A flat line between two rounds may only mean the question was not asked in between.
- The change between a carried round and the round it was copied from is zero by construction. Do not report it as "stable".
- Tables and charts do not mark carried values yet. Add a footnote yourself (see *Make an HFA chart or table*, step 8).

To find the carried values, compare the same table with **Values** on **Observed** and on **With carry-forward** in Explore. Any cell empty under **Observed** is carried.

<div class="screenshot-placeholder">
Screenshot: the same Explore table under Observed and under With carry-forward, side by side, with the carried cells circled (EN) → resources/screenshots/hfa_v2_en/81_observed_vs_carried.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Use the don't-know and missing rates as a quality check</span></h2>

Open **Don't-know and missing rates** in Explore for the indicators you plan to show.

- **Don't know**: usually well below 10%. A higher rate points to a question respondents could not answer reliably. By default, the HFA module treats a "don't know" answer as missing, so those facilities drop out of the indicator.
- **Missing**: above 20% suggests a problem with the form's skip logic or with fieldwork. If the facilities with no answer differ from the others, for example if small facilities skipped the question more often, the indicator is biased.

A rate belongs to the indicator, not the question: one unanswered question raises the rate of every indicator that uses it. A "not applicable" answer currently counts as "no", unless the indicator's filter leaves those facilities out. <!-- TO CONFIRM: analysis team's decision on whether "not applicable" should count as "no" or leave the facility out of the denominator -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">6</span><span>Compare rounds with care</span></h2>

Each round is a snapshot taken at a different time, often with a different sample of facilities and sometimes a different questionnaire. Before you say an indicator "went up":

- Check the question was the same in both rounds: same wording, same answer options. The platform does not detect questionnaire changes yet. On **Data** › **Indicators**, the **Consistent** column shows when an indicator's code differs between rounds, which often means the question changed.
- Check the facilities were sampled the same way, and that both rounds are weighted (or both unweighted).
- Check neither value is carried (step 4).

Prefer "was 54% in round 1 and 61% in round 3" to "rose by 7 points", and show the rounds as separate bars rather than a continuous line.

<h2 class="step-h"><span class="step-n">7</span><span>Know what the platform cannot tell you yet</span></h2>

- **No confidence intervals or significance tests.** The platform gives a point estimate only, with no margin of error, so it cannot say whether a difference between rounds or areas is larger than chance. The stratum column in the weights file is stored but not used yet. To test a difference, download the data (**Download** › **Results file data**) and ask your survey statistician. Until then, write "observed difference", not "significant".
- **No link between HFA and HMIS facilities.** The HFA facility list is separate from the HMIS one, so you cannot put a facility's HFA results next to its routine data. Compare at area level only, and say that the facilities may not be the same.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Before you present an HFA figure

Fill this in for the figure you plan to show:

| Check | Your answer |
|---|---|
| What is the value: % of facilities, number, average or total? | |
| Among which facilities (the indicator's filter)? | |
| Weighted or unweighted? | |
| Smallest number of facilities in a column | |
| Any carried-forward values? Footnote added? | |
| Highest don't-know rate / highest missing rate | |
| Same question in every round compared? | |

## Checkpoint

You can:

- Say whether a value is a % of facilities, a count, an average or a total
- Find out whether a package used sampling weights
- Spot carried-forward values and add a footnote for them
- Read the don't-know and missing rates as a check on the data
- Explain why a difference between rounds is described as "observed", not "significant"

## What's next

Use the checklist with your team on the tables you plan to put in a report. The *HFA FAQ* answers the questions analysts ask most often about files, rounds, indicators and results.
