---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# HFA FAQ

<p class="meta-line"><strong>Reference</strong> · <strong>HFA in the platform</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">What this sheet is</p>

Short answers to the questions HFA analysts ask most often when they set up a survey in the platform and read its results. Each answer ends with the handout that gives the steps.

<p class="sb-label">The handouts</p>

01 Preparing the survey files
02 Set up the HFA configuration
03 Add a survey round
04 Import a survey round
05 Add sampling weights
06 Build the indicator set
07 Write and check indicator code
08 Review indicators with the AI assistant
09 Generate HFA results
10 Explore HFA results
11 Make an HFA chart or table
12 Read HFA results carefully

</aside>
<div class="p1-main">

## Setup and maps

**Does the order of configuration matter?**
Yes, partly. Set the **Configuration** first, because the number of admin area levels cannot be changed once HFA facilities exist. Then add the survey round, import its data, and only then import its weights (a weight for a facility not yet in the list is skipped) and build the indicators (indicator tools stay greyed out until a round exists, and code is checked against that round's variables). Upload the maps after the first import, since the areas come from the facilities, and generate a results package last.
See: *02 Set up the HFA configuration*

**Is admin level 0 required for maps? Where should map files come from when there is no DHIS2?**
No. In the platform the first admin area level is the country itself, and you only upload a boundary file for each level you want to map, such as region or district. Without DHIS2, ask the ministry's mapping or GIS unit for its official boundary files, or use public boundaries such as those on the Humanitarian Data Exchange or geoBoundaries, saved as GeoJSON. The area names in the file are then matched to the areas of your facilities.
<!-- TO CONFIRM: recommended source for boundary files when there is no DHIS2, and whether the FASTR team can supply them -->
See: *02 Set up the HFA configuration*

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Files and import

**Should anything be done to the ODK dataset between collection and upload?**
Very little. Export one row per facility for the round, with a facility ID column, and keep the column names as the questionnaire's question names (ODK group prefixes are fine). Rename any question whose name the platform reserves, and make sure no two columns point to the same question. Duplicate rows, test interviews and facility type corrections can all be handled in the import itself.
<!-- TO CONFIRM: whether the analysis team wants any other cleaning before upload, for example recoding "Other" answers -->
See: *01 Preparing the survey files*

**Is the XLSForm needed at the facility step?**
No. Where the facility step asks for it, it is optional and labeled so. The XLSForm questionnaire is required for the data itself, in the first step of each import, because it gives the platform the questions and the labels of the answers.
<!-- TO CONFIRM: which screen "the facility step" refers to -->
See: *04 Import a survey round*

**Must the dataset's facility IDs match a sample file? Is it fine to upload the dataset as the sample file?**
There is no separate facility or sample file to upload. Each data import creates and updates the HFA facility list from the survey file itself, so the IDs in your dataset are the list. Use the same facility IDs in every round, so the platform recognizes a facility it already knows.
See: *04 Import a survey round*

**Is the HFA facility upload a job for the HMIS team?**
No. The HFA facility list is separate from the HMIS facility list, and the two are not linked. The HFA team builds and maintains its own list through its data imports.
See: *04 Import a survey round*

**In the Data tab, is each row a variable in one round?**
Yes. Each row is one survey variable in one round. A question asked in three rounds therefore has three rows.
See: *04 Import a survey round*

**When is a row filter needed on a clean dataset?**
On a truly clean file, never. Use one when the file holds rows that should not count for this round, such as test interviews, refused or incomplete interviews, or facilities from another round or outside the sample. A row that fails any condition is left out before duplicates are checked.
<!-- TO CONFIRM: the analysis team's standard rule for incomplete or refused interviews -->
See: *04 Import a survey round*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

**How is a facility type of "Other" handled when the file has an "other, specify" column?**
In the import's **Changes** step, under **Reassign values**, add the "other, specify" column as a display column next to the table. You then see what each facility wrote and can assign it to the right type, or to a new one.
See: *04 Import a survey round*

**How are extra facility attributes, such as type tags, added?**
Map the column as a custom column in the import's **Facilities** step and give it a label. The import switches the column on in the HFA configuration for you.
See: *04 Import a survey round*

**As rounds are added, is "Add new facilities and update existing ones" the standard import mode?**
That choice belongs to the HMIS facility import. The HFA import has no mode to choose: it adds the facilities that are new in the round, and in the **Changes** step you decide whether to keep or take each change to an existing facility. Facilities missing from the new round's file stay in the list, and the import replaces only that round's data.
<!-- TO CONFIRM: that facilities absent from a later round's file are kept, not removed -->
See: *04 Import a survey round*

## Rounds and weights

**What month and year does a time point get when a round spans months?**
A round has one month and year for now. Use the month fieldwork ended, and put the full range in the label, for example "Round 2 (Mar–May 2025)". Giving a round a start and an end month is not possible yet.
<!-- TO CONFIRM: end month as the team's convention -->
See: *03 Add a survey round*

**Do weights need a separate upload when they are a column in the dataset?**
Yes. The data import does not read weights. On **Sampling weights**, choose the same data file and map its facility ID and weight columns, one round at a time. Then turn on **Use sample weights for calculations** before you generate results.
See: *05 Add sampling weights*

**Is one questionnaire covering rounds 1 to 4 better, or one per round? Can an indicator be left out of some rounds?**
Upload, with each round, the questionnaire used in that round; if the same form served several rounds, use the same file each time. Indicator code is set round by round, so an indicator can have no code in a round where the question was not asked.
See: *04 Import a survey round* and *07 Write and check indicator code*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Indicators

**How are categorical variables such as facility type or region set up as indicators? Is one indicator per EmONC signal function right?**
Facility type and region are not indicators: they are facility columns, used to break results down (facility type needs **Facility Types** on in the configuration). For a single-choice survey question, make one yes/no indicator per answer you want to report, such as `q == 2`; each option of a multiple-choice question is already a variable of its own. One yes/no indicator per EmONC signal function, as one family, is the right pattern, with an "all signal functions" index built from them if needed.
<!-- TO CONFIRM: the analysis team's standard for EmONC signal functions and the index -->
See: *06 Build the indicator set* and *07 Write and check indicator code*

**Does an indicator import apply the code to every time point?**
Yes, if you ask it to. When the Excel file has one code column and you have several rounds, choose **Apply to all N time points** on the time-point step.
See: *06 Build the indicator set*

**What does `== 1` mean in the code, and is it needed?**
`== 1` means "the answer code is 1", which is usually "yes". It is needed: a yes/no indicator must give yes or no, and without the comparison it gives the raw number. Always test for the "yes" code; never write `!= 2` ("is not 2, the no code"), which lets "don't know" count as yes.
See: *07 Write and check indicator code*

**Why do some default indicators name two variables for one question, e.g. `chal_02_a==1 & chal_01_a==1`?**
The first variable is usually a follow-up question, asked only when the second one, the screening question, was answered "yes". Joining them counts a facility as "yes" only when both hold, and as "no" when the screening answer was "no". If the indicator should count only among facilities that answered "yes" to the screening question, the screening condition belongs in the filter instead.
<!-- TO CONFIRM: analysis team's intent for these default indicators (all facilities, or only among those reporting the challenge) -->
See: *07 Write and check indicator code*

**Which cases are a type mismatch and which an error in the Status column?**
An error is code that cannot be read (the editor shows where), or a name that is neither a variable of that round nor another indicator, including a variable written in the wrong case. A type mismatch is code whose result does not match the indicator's type, such as a number on a yes/no indicator. Code that differs between rounds is shown in the separate **Consistent** column.
See: *06 Build the indicator set* and *07 Write and check indicator code*

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Results

**Why are round 3 and round 4 results missing from a figure?**
An indicator with no code for a round has no observed value in that round; it is only filled in the carry-forward results. And when **Stop script if any single indicator fails** is off (the default), an indicator whose code names an unknown variable is skipped entirely. Check the indicator's code and **Status** for those rounds, then generate a new package. The verification state does not affect the results.
See: *09 Generate HFA results* and *12 Read HFA results carefully*

**Where is the facility-type disaggregation for figures?**
Turn on **Facility Types** in the HFA configuration, or map the type column in the import, then generate a new results package. The facility type breakdown then appears in the visualization editor.
See: *11 Make an HFA chart or table*
