---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step current">Files</span> <span class="arrow">→</span> <span class="step">Configuration</span> <span class="arrow">→</span> <span class="step">Rounds</span> <span class="arrow">→</span> <span class="step">Import</span> <span class="arrow">→</span> <span class="step">Weights</span> <span class="arrow">→</span> <span class="step">Indicators</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Before you start: prepare the survey files

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~20 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ The data file of one survey round, exported from ODK or your survey tool
- ☐ The questionnaire of that round as an XLSForm (an Excel file)
- ☐ Excel or a similar program to open both files

<p class="sb-label">Why it matters</p>

The platform reads your survey through these two files. Most import problems come from a column name that does not match the questionnaire, a missing facility ID or an answer code the questionnaire does not list. Ten minutes of checking here saves a failed import later.

</aside>
<div class="p1-main">

## What you'll do

Check that the data file and the questionnaire of one survey round fit together and follow the few rules the platform needs. Nothing is uploaded yet.

<h2 class="step-h"><span class="step-n">1</span><span>Know the two files</span></h2>

Each survey round is imported with two files:

- **The data file**, a CSV (a plain table saved as text, with commas between columns). One row per facility, one column per survey question, and one column with the **facility ID**, the code that identifies each facility.
- **The questionnaire**, an XLSForm. This is the Excel form used by ODK and similar tools, with a **survey** sheet (the questions) and a **choices** sheet (the answer options and their labels). The platform takes the question names, question labels and answer labels from it.

Use the questionnaire version that matches the round. If round 2 added or changed questions, import round 2 with the round 2 form.

<div class="screenshot-placeholder">
Screenshot: an XLSForm open in Excel, survey sheet with the type, name and label columns, choices sheet tab visible (EN) → resources/screenshots/hfa_v2_en/01_xlsform_survey_sheet.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Check the column names</span></h2>

The platform matches each column of the data file to a question of the form by its name.

- **Capital letters do not matter.** `SERV_08B` in the file matches the question `serv_08b`. In the platform every survey variable is stored in lowercase.
- **ODK group paths are fine.** A column named `section_a/SERV_08B` is matched on the part after the last slash, so it matches `serv_08b`.
- **Two columns cannot match the same question.** If the file has both `serv_08b` and `SERV_08B`, the import stops and names both.
- **Two questions cannot differ only by capital letters**, such as `Q1` and `q1`. The import stops.

Some names are reserved because the platform uses them itself. A question cannot be called `and`, `or`, `not`, `in`, `abs`, `coalesce` or `nullif`, an R programming word such as `if`, `else`, `for`, `while` or `function`, or `weight`, `time_point` or `facility_id`. If your form has one, rename the question in the form and the column in the data file before you import.

<!-- TO CONFIRM: are question names starting with admin_area_ or facility_ also refused at import, or only unusable in indicator code? -->

<h2 class="step-h"><span class="step-n">3</span><span>Check the answers</span></h2>

- **Text questions are not used.** Free-text answers, such as an "other, specify" box, do not become variables. Yes/no, single-choice, multiple-choice and number questions do.
- **A multiple-choice question becomes one variable per option.** Each variable holds 1 if the option was ticked and 0 if not. For the question `sh_03` with options `c` and `x`, you get `sh_03_c` and `sh_03_x`.
- **Every answer code must be in the choices sheet.** For a multiple-choice question, a code missing from the form's choice list is dropped without a message. This often happens with options a country added to the questionnaire but not to the form.
- **Keep the answer labels in words**, such as "Don't know" or "Not applicable". The platform uses these labels to recognize answers that are not a real yes or no.

<!-- TO CONFIRM: are date, calculate and other XLSForm question types also left out, like text? -->

<div class="screenshot-placeholder">
Screenshot: the choices sheet of an XLSForm, with list_name, name and label columns and a "Don't know" option (EN) → resources/screenshots/hfa_v2_en/02_xlsform_choices_sheet.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Check the facilities</span></h2>

- Every row has a facility ID. Rows without one are left out of the import.
- Each facility appears once. If a facility was interviewed twice, the import asks you which row to keep, so you can leave it, but it is quicker to know in advance.
- The file has one column for each admin area level below the country (for example region and district), with the same spelling in every row.
- Facility type and ownership, if you want results broken down by them, are columns of the file.

<div class="screenshot-placeholder">
Screenshot: the data file open in Excel, showing the facility ID, region, district and facility type columns followed by question columns (EN) → resources/screenshots/hfa_v2_en/03_csv_columns.png
</div>

## Checkpoint

Before you upload, you can answer yes to each of these:

- The data file is a CSV with one row per facility and a facility ID column
- The questionnaire is an XLSForm with a **survey** and a **choices** sheet, the version used for this round
- No question uses a reserved name
- No two columns or questions differ only by capital letters
- Every multiple-choice code in the data is listed in the choices sheet
- Test interviews and incomplete interviews are either removed or easy to spot with one column (you can filter them out during the import)

## What could go wrong

- **The questionnaire is a Word file or an Excel table that is not an XLSForm.** The platform cannot do this yet. Convert it to an XLSForm with a **survey** and a **choices** sheet first. <!-- TO CONFIRM: who helps countries convert a Word or Excel questionnaire (FASTR team contact)? -->
- **No column matches the form.** The import stops at once. You probably picked a form from another survey or round.

## What's next

**Set up the HFA configuration**: tell the platform how many admin area levels your survey uses and which facility columns it carries.
