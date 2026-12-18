---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Rounds</span> <span class="arrow">→</span> <span class="step current">Import</span> <span class="arrow">→</span> <span class="step">Weights</span> <span class="arrow">→</span> <span class="step">Indicators</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Import a survey round

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~25 min + server time</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ The data file and questionnaire are checked (see **Prepare the survey files**)
- ☐ The HFA configuration is set
- ☐ The round's time point exists, or you will add it in step 2
- ☐ Your account has the **Configure data** permission

<p class="sb-label">Why it matters</p>

This import loads the answers and also builds the HFA facility list from the same file. Choices you make here, such as which row to keep for a duplicate or which region a facility belongs to, carry into every result.

</aside>
<div class="p1-main">

## What you'll do

Go through the six steps of the import window, launch the import and check that it finished. Nothing is saved until you click **Start import** at the end, so you can close the window at any step without harm.

<h2 class="step-h"><span class="step-n">1</span><span>Upload</span></h2>

Click **Data**, then **Data** under **HFA**, then **Imports** and **New import**. The window **New HFA import** opens.

Choose the **CSV Data File** (**Upload csv file**, or pick it under **Or select an existing file**) and the **XLSForm Questionnaire File**. The platform reads both at once; if they do not fit together, an error appears here. Click **Next**.

<div class="screenshot-placeholder">
Screenshot: New HFA import, Upload step, with a CSV data file and an XLSForm selected (EN) → resources/screenshots/hfa_v2_en/11_import_upload.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Mappings</span></h2>

- **Facility ID Column**: the column holding the facility ID. It is often filled in for you; check it.
- **Time Point**: the round this file belongs to, or **Add time point**.
- **Row Filter (optional)**: use it to leave out rows you do not want, such as test interviews or interviews marked incomplete. Click **Add condition**, pick a column, **equals** or **does not equal**, and a value, for example "consent does not equal 0". A row that fails any condition is left out. On a clean file with no test or incomplete rows you need no filter.

<div class="screenshot-placeholder">
Screenshot: Mappings step with the facility ID column, a time point selected and one row filter condition (EN) → resources/screenshots/hfa_v2_en/12_import_mappings.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Facilities</span></h2>

Type the country name for the first admin area level, then choose the file's column for each level below it. Map all levels or none; for the first import, all levels are needed. Then choose the columns for facility type, ownership and any custom column. A custom column that is not switched on yet asks for a label.

A **Correction column** is optional: where one of its cells is filled, it replaces the main column's value for that row. Use it when supervisors recorded corrected regions or types in a separate column.

Under each column, a preview shows how many different values it has, how many are blank and the most frequent ones. Look for spelling variants of the same district. Click **Next**.

<div class="screenshot-placeholder">
Screenshot: Facilities step with admin area columns mapped, a facility type column with its value preview, and a correction column picker (EN) → resources/screenshots/hfa_v2_en/13_import_facilities.png
</div>

<h2 class="step-h"><span class="step-n">4</span><span>Duplicates</span></h2>

Facilities with more than one row are listed. Pick the row to keep for each, or click **First row** or **Last row** to decide for all. If there are none, the step says so. Click **Next**.

<div class="screenshot-placeholder">
Screenshot: Duplicates step listing two facilities with two rows each, and the First row / Last row buttons (EN) → resources/screenshots/hfa_v2_en/14_import_duplicates.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Changes</span></h2>

This step lists what the import would change in the HFA facility list: new facilities, and known facilities whose region, type or other column differs from the file. For each group, click **Keep all** to keep the current values or **Take all** to take the file's. Click a group to decide facility by facility. A value you set by hand, or one from a later round, is kept unless you change it.

- **First import:** no facility ID is known yet, so tick **These facilities are new: add them**.
- **Areas affected:** the step also shows admin areas that would disappear, with the scopes and maps that name them, and new areas the file adds.
- **Reassign values:** tick values such as "Other" and choose the right one for each facility. If the file has an "other, specify" column, such as a column with the written type, show it next to the table to see what each facility wrote.

<div class="screenshot-placeholder">
Screenshot: Changes step with a group of facility type changes, Keep all / Take all, and the Reassign values table showing an "other, specify" column alongside (EN) → resources/screenshots/hfa_v2_en/15_import_changes.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Review & launch</span></h2>

Read the summary: files, facility ID column, time point, filters, column mappings, new facilities and changes taken. The import **replaces all existing data for that time point**. Click **Start import**.

<div class="screenshot-placeholder">
Screenshot: Review & launch step with the summary and the Start import button (EN) → resources/screenshots/hfa_v2_en/16_import_review.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">7</span><span>Follow the import</span></h2>

The Imports page shows **Import in progress**: **Staging...** while the file is read and checked, then **Integrating...** while it is saved. **Cancel import** stops it. You can close the page; the import keeps running on the server.

A clean file is saved by itself. If some rows had no facility ID, or new facilities had incomplete admin areas, an **Import needs review** box shows what was found. Click **Integrate anyway** to save the rest, or **Discard** to drop the import and fix the file.

<div class="screenshot-placeholder">
Screenshot: the Imports page with an Import needs review box, its staging results and the Integrate anyway / Discard buttons (EN) → resources/screenshots/hfa_v2_en/17_import_needs_review.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">8</span><span>Check the result</span></h2>

Finished imports are listed under **History**. Click one to see its details: rows left out and why, facilities new or already known, questions of the form with no column in the file, and columns of the file with no question.

<div class="screenshot-placeholder">
Screenshot: History tab with one finished HFA import opened, showing the staging details (EN) → resources/screenshots/hfa_v2_en/18_import_history.png
</div>

On the HFA **Data** page, each row of the **Data** tab is one survey variable in one round. Check that the round is there and that the variables you expect are listed.

<div class="screenshot-placeholder">
Screenshot: the HFA Data page, Data tab, with rows of variables for one time point (EN) → resources/screenshots/hfa_v2_en/19_hfa_data_tab.png
</div>

## Checkpoint

- The import is listed under **History** as finished
- The HFA **Facilities** page lists the facilities of the file
- The **Data** tab shows the round's variables

## What could go wrong

- **Many questions have no column in the file.** The form and the file are from different rounds or versions. Discard and import with the matching form.
- **Indicators show "Needs AI verification" again.** A new import for a round that already has indicator code sends those indicators back for checking. This is expected.
- **You imported the wrong file.** Import the right one into the same time point; it replaces the round's data. To remove the round's data without replacing it, use **Delete data** on the HFA **Data** page.

## What's next

**Add sampling weights** for this round, if your survey has them.
