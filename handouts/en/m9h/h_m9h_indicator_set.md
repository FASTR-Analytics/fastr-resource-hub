---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Rounds</span> <span class="arrow">→</span> <span class="step done">Import</span> <span class="arrow">→</span> <span class="step done">Weights</span> <span class="arrow">→</span> <span class="step current">Indicators</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Build the indicator set

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~30 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ At least one time point (survey round) exists
- ☐ Its data is imported
- ☐ Your account can configure data
- ☐ Optional: your country's indicator file, in Excel

<p class="sb-label">Why it matters</p>

The survey file holds answers, one column per question. An indicator turns those answers into a measure for each facility, such as "improved water source available". The platform only shows results for the indicators in this set. A wrong or missing indicator means a wrong or missing result.

</aside>
<div class="p1-main">

## What you'll do

Open the HFA indicators page, load a starting set, read the **Status** and **Consistent** columns, find the indicators that fail, and look for survey questions that no indicator uses yet.

<h2 class="step-h"><span class="step-n">1</span><span>Open the indicators page</span></h2>

Go to **Data**, and under **HFA** click **Indicators**. The page **HFA INDICATORS** has four tabs:

- **Indicators**: the list you will work in.
- **Categories**: the headings that group indicators, such as financing or human resources, with their sub-categories.
- **Service categories**: a second grouping by health service, such as maternal health. One indicator can belong to several.
- **Variant groups**: lists of items used to break one indicator down, such as delivery strategies for vaccination.

If no time point exists yet, **Download**, **Import default indicators** and the items of the **⋮** menu are greyed out. Add a time point first (handout *Add a survey round*).

<div class="screenshot-placeholder">
Screenshot: HFA INDICATORS page, Indicators tab, empty list with Add, Import default indicators, Download and the ⋮ menu (EN) → resources/screenshots/hfa_v2_en/30_indicators_page_empty.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Load a starting set</span></h2>

You rarely start from an empty list. There are two ways to load indicators at once.

- **Import default indicators** loads the standard FASTR set, about 475 indicators written for the standard questionnaire. Use it when your survey follows the standard questionnaire closely.
- **⋮ → Import Excel** loads a country file: an Excel workbook prepared for your survey, for example by the analysis team.

Both ask you to choose **Add to existing**, which only adds indicators that are not there yet, or **Replace all existing**, which deletes the current set first. For a replace, you type the phrase shown before **Import** works. Click **Download** first, to keep a copy of the current set. Charts already built on the old indicators may stop working after a replace. <!-- TO CONFIRM: whether a replace with the same indicator ids keeps existing visualizations working, or always breaks them -->

When an Excel file has one code column but you have several rounds, the import shows a time-point step. Choose **Apply to all N time points** (N is your number of rounds) to give every round the same code. Otherwise, match each column of the file to one round.

<div class="screenshot-placeholder">
Screenshot: Import Excel, time-point step with one code column and the Apply to all time points choice (EN) → resources/screenshots/hfa_v2_en/31_import_excel_apply_all.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Read the Status and Consistent columns</span></h2>

The platform checks each indicator's code against the survey variables of each round. Two columns give the result.

**Status** counts the rounds, for example "2 ready, 1 error". A dash means the indicator has no code in any round.

- **error**: the code cannot be read (a missing bracket, a misspelled word), or it names a variable that does not exist in that round. A variable spelled with the wrong upper or lower case also counts as missing.
- **type mismatch**: the result does not match the indicator's **Type**. A yes/no indicator whose code gives a number, or a number indicator whose code gives yes/no.
- **ready**: no problem found.

**Consistent** says **No** when the code differs between rounds. That is right when the question changed between rounds, and a mistake otherwise.

Click the filter icon on a column header to show only the indicators with errors, or only the inconsistent ones.

<div class="screenshot-placeholder">
Screenshot: Indicators tab after importing the default set, Status column showing ready, type mismatch and error counts and the Consistent column (EN) → resources/screenshots/hfa_v2_en/32_status_consistent_columns.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Fix or delete the indicators that fail everywhere</span></h2>

An indicator with errors in every round and no "ready" fails everywhere. The usual cause is a question that your country asked differently.

**Example.** In the standard questionnaire, the question on where the facility gets its medicines, `sh_03`, is a multiple-choice question. Each answer becomes a variable of its own: `sh_03_c`, `sh_03_d`, and so on. Six default indicators use them. In a country where `sh_03` was asked as a text question, those variables do not exist, because text answers are not brought into the platform. The six indicators fail in every round.

For each indicator that fails everywhere, decide:

- **Fix it** if your survey has the same information under another name. Open it and change the code (next handout).
- **Delete it** if your survey does not have the information. Open it and click **Delete**.

The platform does not yet flag "fails in every round" on its own. Sort or filter the **Status** column on errors and read the counts. <!-- TO CONFIRM: whether the default workbook has been corrected for sh_03 and similar text questions -->

<h2 class="step-h"><span class="step-n">5</span><span>Check unused variables</span></h2>

Click **⋮ → Check unused variables**. The window lists the survey variables that no indicator uses, round by round. Each is either a question worth an indicator, or something to leave out: interview details, dates, names, GPS position, consent, and "other, please specify" text.

**Add** next to a variable opens a form for a new indicator, with the question text filled in as its label. Choose its category, type and aggregation, and save. The new indicator has no code yet: click its row in the list and write the code (next handout).

<div class="screenshot-placeholder">
Screenshot: Check unused variables window, variables grouped by time point with an Add button on each row (EN) → resources/screenshots/hfa_v2_en/33_unused_variables.png
</div>

<h2 class="step-h"><span class="step-n">6</span><span>Keep the set in order</span></h2>

Until you sort by a column, the list shows the set order: the order the analysis reads the indicators in, and the order they appear in results. A new indicator goes at the end. There is no button to move indicators. To change the order, ask the AI assistant in the chat, for example "put each category's indicators together, in the order of the Categories tab". The AI review handout covers this.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Checkpoint

You can:

- Name the four tabs of the HFA indicators page
- Say when to use **Import default indicators** and when **Import Excel**
- Explain an error and a type mismatch in the **Status** column
- Find the indicators that fail in every round and the unused variables

## What could go wrong

- **The import buttons are greyed out.** No time point exists. Add one first.
- **Every indicator shows errors.** The variable names in your file differ from the standard questionnaire. Ask whether a country file exists before fixing them one by one.
- **After an import, only one round has code.** The time-point step mapped the code column to one round. Import again with **Apply to all N time points**.

## What's next

**Write and check indicator code**: open one indicator and read, fix or write its code.
