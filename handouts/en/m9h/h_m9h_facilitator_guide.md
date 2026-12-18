---
marp: true
theme: fastr-handout
paginate: true
class: facilitator
footer: "FASTR · HFA in the platform · Facilitator"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

# Facilitator guide — HFA in the platform

<p class="meta-line"><strong>Facilitator guide</strong> · <strong>HFA in the platform</strong> · <strong>12 activities + FAQ · about 1.5 days</strong></p>

## Purpose

This module takes HFA analysts from a survey file to results they can trust in the FASTR platform. HFA means health facility assessment: a survey of health facilities, run in rounds. The platform calls a round a **time point**.

The module has two halves. **Setup** (activities 1 to 9) brings in the survey, builds the indicator set, checks it with the AI assistant and generates results. **Results** (activities 10 to 12) reads and presents them. The hardest part is not the clicks: it is reading indicator code against the questionnaire. Give activities 7 and 8 the most time.

By the end, each table should have one round imported, an indicator set with no errors, a set of indicators verified by a person, and a results package they can explain, including why a round may be missing from a chart.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Session at a glance

| # | Activity | Time | Format |
|---|----------|------|--------|
| 1 | Before you start: prepare the survey files | ~20 min | Tables |
| 2 | Set up the HFA configuration | ~10 min | Demo, then tables |
| 3 | Add a survey round | ~5 min | Demo, then tables |
| 4 | Import a survey round | ~25 min + server time | Demo, then tables |
| 5 | Add sampling weights | ~10 min | Tables |
| 6 | Build the indicator set | ~30 min | Demo, then tables |
| 7 | Write and check indicator code | ~40 min | Tables, pairs |
| 8 | Review indicators with the AI assistant | ~40 min | Tables, one driver |
| 9 | Generate HFA results | ~25 min | Demo, then tables |
| 10 | Explore HFA results | ~20 min | Pairs |
| 11 | Make an HFA chart or table | ~25 min | Pairs |
| 12 | Read HFA results carefully | ~20 min | Tables, discussion |
| — | FAQ | as needed | Reference |

The handout times are hands-on time only. Add about 10 minutes per demo and time for the room to catch up: plan about a day and a half.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Running the session

**Decide how tables share the platform.** Most of this module changes the whole instance: the configuration, the time points, the imported data, the indicator set and the module settings are shared by everyone on it. Forty people on one instance will overwrite each other. Choose one of two setups before the workshop:

- **One training instance per table.** Each table does every step for real. This is the better option when it is available.
- **One shared instance.** You do the instance-wide steps on screen (configuration, time points, import, weights, loading the indicator set, module settings, generating the package). Tables follow along in the handouts, then work in parallel on the indicator set, each table on its own categories. Only one person in the room clicks **Ask the AI to verify**.

<!-- TO CONFIRM: how many training instances can be made for a workshop, and who sets them up -->

**Accounts.** Every participant who will change the setup needs permission to configure data. Check this the day before on the **Users** page. A participant without it sees the pages but not the buttons.

**Room setup.** Tables of five or six, one laptop per pair at least, one screen per table if possible. Name one **driver** per table: the person whose hands are on the keyboard for the AI review and for package generation. The others read the questionnaire and check. Put a printed questionnaire with answer codes on every table: activities 7 and 8 depend on it.

**Files to prepare.** Put these in one shared folder, and load them once on each instance as existing files if you can, to save upload time:

- **Survey data (CSV)**: one round, one row per facility. Anonymize it: remove respondent names, phone numbers, GPS position and free-text answers. Keep the facility id and the admin area columns.
- **Questionnaire (XLSForm)**: the Excel form with its `survey` and `choices` sheets, matching the CSV. A questionnaire in Word or another format cannot be imported; convert it first.
- **Sampling weights (CSV)**: facility id and weight for the same round, optionally a stratum column.
- **Optional**: a country indicator file in Excel, if the analysis team has one.

Test the full chain once on the training instance before the day: import, weights, default indicators, AI review on a few indicators, package generation. Note how long the package takes.

**Pacing.** Activities 1 to 5 are a gate: a table without imported data cannot do anything after. Check each table has data before moving to the indicator set. Activity 8 runs long on a full set; let the AI work while tables continue reading code from activity 7.

**The message to carry through.** The AI can check hundreds of indicators fast. It does not know your country's questionnaire. A person reads the code against the questions and marks each indicator as verified.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## The activities

### 1–5. Setup: files, configuration, rounds, import, weights · ~70 min + demos

**What happens.** Tables check their files, set the HFA configuration, add the round as a time point, import the survey data with its questionnaire, and import the weights.

**Demonstrate.** One import from start to finish on screen, step by step, before tables try it. Stop on the **Mappings** step (facility id column, time point) and on **Review & launch**.

**Say something like.** *"An import replaces all the data of that round. If you import the wrong file, import the right one again for the same round."*

**Watch for.**
- Weights skipped: the weights were imported before the data. Import the data first, then the weights again.
- Deleting a time point also deletes its data and its weights.
- A round that spans several months still needs one month. <!-- TO CONFIRM: which month to choose (start or end of fieldwork) until rounds can be date ranges -->

### 6. Build the indicator set · ~30 min · demo, then tables

**What happens.** Participants open **Data → Indicators** under HFA, load the default set or a country file, read the **Status** and **Consistent** columns, and find indicators that fail in every round.

**Demonstrate.** **Import default indicators**, then filter **Status** on errors. Open one indicator that fails everywhere and show why: the variable does not exist in this survey.

**Say something like.** *"About 475 indicators arrive at once. Some will fail because your country asked a question differently. That is expected. Our job is to find them and decide: fix or delete."*

**What a good result looks like.** Each table can name three indicators that fail everywhere and say why.

**Watch for.**
- Buttons greyed out: no time point exists.
- A table clicking **Replace all existing** on a shared instance. Agree beforehand who may load the set.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 7. Write and check indicator code · ~40 min · tables, pairs

**What happens.** Pairs read existing indicators against the questionnaire, then write one new indicator with a filter and copy it across rounds.

**Demonstrate.** Open "vehicle in working order" and read its code (`inf_07d == 1`) and filter (`inf_07 == 1`) aloud, with the questionnaire on screen.

**Say something like.** *"`== 1` means the answer code is 1, which is yes in this questionnaire. Always test for yes. Never write 'is not no', because 'don't know' is not no either."*

**What a good result looks like.** Each pair can explain one code and one filter in plain words and has written one indicator with no error.

**Watch for.**
- `!=` in code written by participants.
- Comparing with answer labels (`== "yes"`) instead of answer codes.
- "Among" conditions put in the code instead of the filter.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 8. Review indicators with the AI assistant · ~40 min · one driver per table

**What happens.** The driver clicks **Ask the AI to verify**. While the AI works, the table reads its short reports. Then the table steps through **Verify AI edits** together, using **Show changes**, and marks each indicator as verified or corrects it.

**Demonstrate.** Three indicators in **Verify AI edits**: one quick check, one check closely, one the AI created. For each, read the AI's note, open **Show changes**, and decide out loud.

**Say something like.** *"The AI tells you what it changed and what to look at. It is a colleague's draft, not a signature. When you click Mark as verified, you are the one saying it is right."*

**What a good result looks like.** Each table has verified at least 20 indicators and can name one the AI got wrong or one it could not decide.

**Watch for.**
- Participants clicking **Mark as verified** without reading. Ask them to explain the last one they marked.
- The AI stopping halfway on a large set: type "continue" in the chat.
- Someone saving an edit with **Save**: that indicator goes back to **Needs AI verification**. That is expected.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

### 9. Generate HFA results · ~25 min · demo, then tables

**What happens.** Participants check **Module defaults** for **Health facility assessment**, generate a package with HFA data, open it, and learn why a round can be missing.

**Demonstrate.** The three settings, then **Generate new results package** with **HFA data** ticked. While it runs, explain carry-forward with the missing-register-page example.

**Say something like.** *"Weights are off by default. If you imported weights and leave this off, your results are unweighted."*

**What a good result looks like.** A **Ready** package with an HFA tab, and participants able to explain **Observed** versus **With carry-forward**.

**Watch for.**
- Unweighted results: the weights setting was off.
- An indicator missing from every round: it had an error and was skipped.
- Pinning: decide who may pin. Pinning changes what every new deck starts on.

### 10–12. Results: explore, charts and tables, reading carefully · ~65 min

**What happens.** Pairs read the package in Explore, build charts and tables, then discuss as a table what the results can and cannot support.

**Watch for.**
- Carried-forward values presented as measured. Charts do not mark them yet; ask for a caption.
- Results compared across rounds when the question or the code changed between them. Check the **Consistent** column.
- Percentages from a few facilities in one area read as solid findings.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Common errors and fixes

| What participants see | Cause | Fix |
|---|---|---|
| Import and download buttons greyed out on the indicators page | No time point exists | Add a time point |
| Weights "skipped" | Facilities not in the HFA facility list yet | Import the round's data first, then the weights |
| The questionnaire is refused | Not an XLSForm, or missing a sheet | Use an XLSForm with `survey` and `choices` sheets |
| A multiple-choice option is missing from the variables | The option is in the data but not in the questionnaire's choice list | Add the option to the XLSForm and import again |
| Default indicators fail in every round | The country asked the question differently, for example as text | Fix the code or delete the indicator |
| Status shows an error with a variable that looks right | Spelling or upper/lower case differs from the survey | Insert the variable from the **Variables** pane instead of typing it |
| Indicators back to **Needs AI verification** | A save, a new import for that round, or a deleted category | Run the AI review again, then verify |
| Results unweighted | **Use sample weights for calculations** off | Turn it on, generate a new package |
| A round missing from a chart | No code for that round, or the indicator was skipped | Check the round's code and the **Status** column |
| Charts on the old set broken after a new import of indicators | Indicator ids changed with **Replace all existing** | Use **Add to existing**, or rebuild the charts |

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Wrapping up

Each table should leave with a short list: the indicators they deleted and why, the indicators they could not decide, and the questions for the analysis team. That list is the starting point for the country's own indicator set.

## Common questions

> **Q: Does the order of the setup steps matter?**
> A: Yes. Rounds before data, data before weights, at least one round before indicators, indicators before results.

> **Q: Can an indicator be left out of some rounds?**
> A: Yes. Code is set round by round, and a round can have none.

> **Q: Does importing an indicator file apply the code to every round?**
> A: When the file has one code column and you have several rounds, choose **Apply to all N time points** on the time-point step.

> **Q: How do I get results by facility type?**
> A: Turn on **Facility types** in the HFA **Configuration**, or map the type column when importing, then generate a new package.

## Backup plan

> If the platform is unavailable, run activities 7 and 12 on paper: print ten indicators with their code and filter next to the questionnaire pages they use, and ask tables to find the mistakes.
