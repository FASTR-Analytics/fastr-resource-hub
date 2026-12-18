---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Rounds</span> <span class="arrow">→</span> <span class="step done">Import</span> <span class="arrow">→</span> <span class="step current">Weights</span> <span class="arrow">→</span> <span class="step">Indicators</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Add sampling weights

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~10 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ The round's data is imported
- ☐ A CSV with one row per facility: the facility ID and its weight, and the stratum if you have it
- ☐ Your account has the **Configure data** permission

<p class="sb-label">Why it matters</p>

A sampling weight says how many facilities of the country each surveyed facility stands for. Without weights, a survey that over-sampled hospitals gives national figures that look too good. With them, each facility counts in proportion to the facilities it represents.

</aside>
<div class="p1-main">

## What you'll do

Upload the weights of one round, then switch on the setting that makes the HFA results use them.

<h2 class="step-h"><span class="step-n">1</span><span>Prepare the weights file</span></h2>

A CSV with one row per facility and at least two columns: the **facility ID**, written exactly as in the round's data file, and the **weight**. A **stratum** column (the sampling group, such as region by facility type) is optional.

If the weights are already a column of your survey data file, they still need this separate upload: the data import does not read them. You can select the same data file here and map its facility ID and weight columns.

<!-- TO CONFIRM: does the weights import accept the full survey data file (many extra columns) as the weights CSV, and what happens if it has duplicate facility rows? -->

<div class="screenshot-placeholder">
Screenshot: a weights CSV open in Excel with facility ID, weight and stratum columns (EN) → resources/screenshots/hfa_v2_en/20_weights_csv.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Import the weights</span></h2>

Click **Data**, then **Sampling weights** under **HFA**.

1. Click **Import weights**.
2. **Upload CSV**, or pick the file under **Existing CSV file**. Click **Next**.
3. Under **Map columns**, choose the **Facility ID column** and the **Weight column**. If you have strata, tick **Stratum column** and choose it. Pick the **Time point**: one import covers one round. Click **Import**.

<div class="screenshot-placeholder">
Screenshot: Import weights, Map columns step with Facility ID column, Weight column, Stratum column ticked and Time point selected (EN) → resources/screenshots/hfa_v2_en/21_weights_map_columns.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Read the result</span></h2>

**Import complete** shows how many weights were imported and how many were skipped. A weight is skipped when its facility is not in the HFA facility list, usually because the round's data was not imported yet or the facility ID is written differently. With a stratum column, it also shows the number of strata and how many weights had no stratum.

Click **Import another round** to load the next round's weights, or **Done**.

<div class="screenshot-placeholder">
Screenshot: Import complete with the counts of weights imported and skipped, and the Import another round / Done buttons (EN) → resources/screenshots/hfa_v2_en/22_weights_import_complete.png
</div>

<!-- TO CONFIRM: does importing weights again for the same time point replace that round's weights? -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Switch the weights on</span></h2>

Uploading weights is not enough. The **Health facility assessment** module has a setting **Use sample weights for calculations**, and it is off by default. While it is off, results stay unweighted even with weights uploaded.

1. Click **Results**, then **Module defaults**.
2. Choose **Health facility assessment** on the left.
3. Set **Use sample weights for calculations** to Yes. Click **Apply**.
4. Generate a new results package. Packages made before the change keep the setting they ran with.

When the setting is on, a facility with no weight for a round counts with a weight of 1.

<!-- TO CONFIRM: a change to remove this setting (weights used automatically whenever a round has them) is planned; update this step when it ships -->

<div class="screenshot-placeholder">
Screenshot: Results › Module defaults with Health facility assessment selected and Use sample weights for calculations set to Yes, Apply at the top left (EN) → resources/screenshots/hfa_v2_en/23_module_defaults_weights.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Manage the weights</span></h2>

On the **Sampling weights** page, **Download** saves all weights as a CSV. **Delete all weights** removes the weights of every round.

## Checkpoint

- The **Sampling weights** page lists the weights of each round you imported
- **Use sample weights for calculations** is on, and a new results package has been generated

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## What could go wrong

- **Results are still unweighted.** The setting is off, or the package was generated before you switched it on. Check **Module defaults** and generate a new package.
- **Many weights skipped.** Import the round's data first, then check that the facility IDs match the data file.
- **You need confidence intervals or margins of error.** The stratum is stored but not used in calculations yet. The platform cannot do this yet: it gives weighted estimates only. Compute precision outside the platform if you need it.

## What's next

**Indicators**: load the HFA indicators that turn survey variables into results.
