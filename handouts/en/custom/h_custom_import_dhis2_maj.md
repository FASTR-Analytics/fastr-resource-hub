---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Updating your data"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# Updating your data with the latest months

<p class="meta-line"><strong>Step-by-step guide</strong> · <strong>~15 min + processing time</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ You can sign in to your FASTR instance
- ☐ You have the **Configure data** permission
- ☐ You know up to which month DHIS2 is filled in

</aside>
<div class="p1-main">

## What this guide is for

Every month, facilities enter new reports in DHIS2. They reach your FASTR charts only after someone does the update. It has three steps:

1. **Import** the new months from DHIS2
2. **Generate a results package**, which recalculates the analyses
3. **Update your products**: the decks, reports and visualizations you already have

**The example in this guide:** the data in FASTR stops at **April 2025**. DHIS2 now has reports up to **June 2025**. We want to add May and June.

</div>
</div>

| Step | Where | What it does |
|---|---|---|
| 1. Import | **Data** → HMIS → **Data** → **Imports** | Brings the new months into FASTR |
| 2. Generate a package | **Results** → **Generate new results package** | Recalculates the analyses with the new months |
| 3. Update your products | Package label at the top of each deck or report | Shows the new numbers in your charts |

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">1</span><span>Import the new months</span></h2>

1. Click **Data** in the left menu. Under **HMIS**, click the **Data** row.

   ![h:215](../../../resources/screenshots/update_data_v2_en/01_data.png)

2. Find the last month you have. Each column is one month, and a green square means there is data. Here, the last column is April 2025. Then click **Imports**.

   ![h:180](../../../resources/screenshots/update_data_v2_en/02_hmis.png)

3. Click **New DHIS2 import**. A window opens with four screens: **Indicators**, **Time**, **Config**, **Review & launch**.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

4. **Indicators.** Tick the box at the top of the list to select every indicator. Click **Next**.

   ![h:270](../../../resources/screenshots/update_data_v2_en/05_ind_all.png)

5. **Time.** Keep **Now**. Click **Next**.

   ![h:130](../../../resources/screenshots/update_data_v2_en/06_time.png)

6. **Config.** Move the two handles to choose the first and last month. Here: **February 2025 to June 2025**. Click **Next**.

   ![h:130](../../../resources/screenshots/update_data_v2_en/08_config_set.png)

> **Why start in February when only May and June are missing?** Some facilities enter their reports late, so recent months in DHIS2 keep changing. Importing the last few months again replaces the old numbers with the current ones.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

7. **Review & launch.** Check the number of indicators and the months (here `202502–202506`, February to June 2025). Click **Start import**.

   ![h:290](../../../resources/screenshots/update_data_v2_en/09_review.png)

> **Red text at the top** means some indicators were not found in DHIS2. Those indicators will not be updated. The demo site used for these pictures shows this message. If you see it on your instance, contact the FASTR team.

8. Follow the import under **Current**. It can take a few minutes, or much longer with many months and indicators. When it ends, open **History** and check that its status is **Complete**.

   ![h:80](../../../resources/screenshots/update_data_v2_en/10_imports_tabs.png)

You cannot generate a package with HMIS data while an import is running.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Generate a results package</span></h2>

The new months are in FASTR, but the analyses have not been recalculated yet.

1. Click **Results** in the left menu, then **Generate new results package**.

   ![h:210](../../../resources/screenshots/update_data_v2_en/11_results.png)

2. **Data.** Keep **HMIS data** ticked. Click **Next**.

3. **Modules.** Every module is ticked. Keep the ones your team uses. If one module needs another, FASTR adds it. Click **Next**.

   ![h:270](../../../resources/screenshots/update_data_v2_en/13_gen_modules.png)

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

4. **Confirm and launch.** Give the package a clear name, such as "Data to June 2025" (20 characters at most). Click **Launch generation**. You can leave the page while it runs.

   ![h:270](../../../resources/screenshots/update_data_v2_en/14_gen_confirm.png)

5. When the status is **Ready**, open the package and look at the results. If they look right, click **Pin**, at the top right.

   ![h:195](../../../resources/screenshots/update_data_v2_en/15_package.png)

> **What Pin does.** New decks and reports will start on the pinned package. Decks and reports that already exist keep their old package until you do step 3.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Update your products</span></h2>

Do this for each deck, report or visualization that should show the new months.

1. Open it. The label at the top shows the package it uses. Click the label.

2. Choose the new package in the **Results package** list. FASTR tells you how many visualizations need updating. Click **Save**.

   ![h:255](../../../resources/screenshots/update_data_v2_en/19_pkg_chosen.png)

3. In a deck or report, click **Update all visualizations**.

   ![h:255](../../../resources/screenshots/update_data_v2_en/20_deck_stale.png)

4. **Reread the text.** FASTR updates the charts, but not the sentences you typed. If a sentence gives a number, compare it with the new chart.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Check the result

Open a chart that shows months. It should now go up to **June 2025**.

## If something is not right

| What you see | Why | What to do |
|---|---|---|
| The new month is missing everywhere | The import did not cover it, or the package is older than the import | Check **History** in Imports, then generate a new package |
| The new month is missing in one deck | The deck still uses the old package | Do step 3 for that deck |
| One indicator has no new months | It was not found in DHIS2, or its import failed | Open the import in **History** to see the error, then contact the FASTR team |
| A recent number is different from DHIS2 | Reports were entered after your import | Import that month again, then generate a new package |

## Every month

- Import the new months, plus the few months before them
- Check in **History** that the import is **Complete**
- Generate a results package, look at it, pin it
- Move your products to the new package
- Reread the text in your decks and reports

**To save time:** on the **Time** screen, **Recurring** repeats the import on a schedule, for example every month. Steps 2 and 3 are still done by hand.
