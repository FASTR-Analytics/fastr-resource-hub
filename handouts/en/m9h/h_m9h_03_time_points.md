---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step current">Rounds</span> <span class="arrow">→</span> <span class="step">Import</span> <span class="arrow">→</span> <span class="step">Weights</span> <span class="arrow">→</span> <span class="step">Indicators</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Add a survey round

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~5 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ Your account has the **Configure data** permission
- ☐ Your team has agreed on a name for each round, for example "Round 1" or "Baseline Dec 2024"
- ☐ You know the month each round should carry

<p class="sb-label">Why it matters</p>

In the platform, a survey round is called a **time point**. Every value you import, every sampling weight and every piece of indicator code belongs to one time point. Its name is the one people will read on every chart and table.

</aside>
<div class="p1-main">

## What you'll do

Create the time point for the round you are about to import, and learn how to rename, reorder or delete one.

<h2 class="step-h"><span class="step-n">1</span><span>Open the time points</span></h2>

Click **Data** in the side navigation, then **Time points** under **HFA**. From the HFA **Data** page, **Manage time points** opens the same list.

The first time, the list is empty and invites you to add one.

<div class="screenshot-placeholder">
Screenshot: the HFA Time points page with two rounds listed, each with a pencil, a bin and a drag handle, and the Add time point button (EN) → resources/screenshots/hfa_v2_en/08_time_points_list.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Add a time point</span></h2>

Click **Add time point** and fill in:

- **Label**: the round's name as people should read it, such as "Round 2" or "Endline Jun 2026"
- **Year** and **Month**: the calendar period of the round

Click **Save**.

You can also do this without leaving the import: in the import's **Mappings** step, **Add time point** opens the same small form, and the new time point is selected for you.

<div class="screenshot-placeholder">
Screenshot: the Add time point form with Label, Year and Month filled in, and Save (EN) → resources/screenshots/hfa_v2_en/09_add_time_point.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Choose the month for a round that spans several months</span></h2>

A time point holds one month. Data collection often runs over two or three months. The platform cannot store a start and an end month yet, so pick one month per round and use the same rule for every round. Whether that is the first month, the last month or the middle of data collection is a team choice; write it down so the next round follows it.

<!-- TO CONFIRM: month convention for multi-month rounds -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Rename, reorder or delete</span></h2>

- **Rename or change the month**: click the pencil on the row, change it, **Save**.
- **Reorder**: drag the rows into the order the rounds took place.
- **Delete**: click the bin on the row. This deletes the round's data and sampling weights as well. Do it only for a round created by mistake.

<!-- TO CONFIRM: does the drag order (rather than Year/Month) decide which round counts as "previous" when values are carried forward, and the order on charts? -->

<div class="screenshot-placeholder">
Screenshot: a time point row being dragged to a new position in the list (EN) → resources/screenshots/hfa_v2_en/10_reorder_time_points.png
</div>

## Checkpoint

- The time point for your round is in the list, with the agreed label and month
- The rounds are listed in the order they took place

## What could go wrong

- **You need to re-import a round.** Do not delete its time point. A new import for the same time point replaces that round's data and keeps its weights and indicator code. <!-- TO CONFIRM: sampling weights are kept when a round's data is re-imported (sources say so only for Delete data) -->
- **A label has a typo after results were published.** Fix it with the pencil. The next results package shows the new label.

<!-- TO CONFIRM: does a label change reach existing results packages, or only packages generated after the change? -->

## What's next

**Import a survey round**: upload the data file and the questionnaire into this time point.
