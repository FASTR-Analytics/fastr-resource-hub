---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Rounds</span> <span class="arrow">→</span> <span class="step done">Import</span> <span class="arrow">→</span> <span class="step done">Weights</span> <span class="arrow">→</span> <span class="step done">Indicators</span> <span class="arrow">→</span> <span class="step current">Code</span> <span class="arrow">→</span> <span class="step">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Write and check indicator code

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~40 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ The indicator set is loaded (*Build the indicator set*)
- ☐ The questionnaire is at hand, on paper or on screen, with its answer codes

<p class="sb-label">Why it matters</p>

An indicator's code is a short formula that the platform applies to each facility's answers. If the formula does not match the label, every chart built on it is wrong, and nothing on screen will show it. Reading code is a skill every HFA analyst needs, even when the AI writes most of it.

</aside>
<div class="p1-main">

## What you'll do

Open one indicator, read its code against the questionnaire, write a new indicator with a filter, and copy code across rounds.

<h2 class="step-h"><span class="step-n">1</span><span>Open the editor</span></h2>

Click any row on the **Indicators** tab. The editor has three parts.

**Left column**: what the indicator is.

- **Short label** (optional, for crowded charts) and **Long label** (the full definition). Do not write "% of facilities" or "average number of": the platform adds that wording.
- **Category**, **Sub-category**, **Service categories** and **Variant group**: where it sits in the lists.
- **Type**: **Boolean** (yes/no) or **Numeric** (a number).
- **Aggregation**: how facilities are combined. A yes/no indicator with an average gives the percentage of facilities. A number with an average gives the average per facility; with a sum, the total over all facilities.

**Middle**: one box per round (time point), each with **Indicator code** and **Filter code**. A round with no code has no result for this indicator.

**Right**: the **Variables** pane, for the code field you last clicked in.

</div>
</div>

<div class="screenshot-placeholder">
Screenshot: HFA indicator editor, left column fields, one box per time point with Indicator code and Filter code, Variables pane on the right (EN) → resources/screenshots/hfa_v2_en/35_editor_overview.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Use the Variables pane</span></h2>

The heading shows which round the pane is for. **In this code** lists the variables and indicators the field already uses: check them against the questionnaire. Below come all the variables of that round, then **Other indicators**. One search box filters both lists. Click a variable, an indicator or an operator to insert it where your cursor is. Hover over an operator to see what it means.

<div class="screenshot-placeholder">
Screenshot: Variables pane with In this code, the variable list with question labels, Other indicators and the search box (EN) → resources/screenshots/hfa_v2_en/36_variables_pane.png
</div>

<h2 class="step-h"><span class="step-n">3</span><span>Read the code: the rules</span></h2>

A variable is one question, or one option of a multiple-choice question, with a name such as `inf_19`. The survey stores each answer as a number, the answer code: for example 1 for yes, 2 for no.

| Rule | Write | Why |
| --- | --- | --- |
| Test for yes directly | `inf_19 == 1` | `==` means "is equal to". The facility counts as yes when its answer code is 1. |
| Two codes mean yes | `fin_ch_01a IN (1, 2)` | Yes when the answer is 1 or 2, such as "strongly agree" or "agree". |
| Never test "is not no" | not `inf_19 != 2` | `!=` means "is not". A "don't know" answer is not 2, so it would count as yes. |
| Compare with codes | `inf_19 == 1` | Not `inf_19 == "yes"`: the platform reads answer codes, not answer labels. |
| A multiple-choice option | `fin_01a_b == 1` | Each option is its own variable: 1 if ticked, 0 if not. |

**Special codes** such as "don't know", "refused", "not applicable" or "other" are never a yes. Check the questionnaire for their codes; they are often negative numbers such as -99. Testing for yes directly keeps them out.

**Blanks.** A facility with no answer to a question in the code is left out of that indicator, unless the result is clear without it. `a == 1 OR b == 1` is yes when `a` is 1, even if `b` is blank.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Put "among" conditions in the filter</span></h2>

The filter decides which facilities are counted at all. Use it when the label says "among facilities that…".

**Example.** "Vehicle in working order, with fuel and driver", among facilities that have a vehicle:

- **Indicator code**: `inf_07d == 1`
- **Filter code**: `inf_07 == 1` (the facility has a vehicle)

Without the filter, facilities without a vehicle count as no, and the result answers a different question. Say the condition in the label too.

The filter also drops impossible answers. "Number of female doctors": code `hr_02a`, filter `hr_02a <= hr_02` (female doctors are no more than all doctors).

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">5</span><span>Numbers and indexes</span></h2>

For a **Numeric** indicator, the code can do arithmetic with `+`, `-`, `*` and `/`. A duration asked in years and months becomes months: `sh_04a_y * 12 + sh_04a_m`.

An **index** combines other indicators. Name them by their id, shown under **Other indicators**, such as `ind118`. A yes counts as 1 and a no as 0.

- All items present (yes/no): `ind118 == 1 AND ind124 == 1 AND ind130 == 1`
- Share of items present (number, average): `(ind118 + ind124 + ind130) / 3`

Building from indicators rather than raw variables means a fix to one item carries into the index. An indicator must never name itself, directly or through another indicator.

<h2 class="step-h"><span class="step-n">6</span><span>Write one, save it, copy it</span></h2>

1. Click **Add** on the **Indicators** tab, fill in the labels, category, type and aggregation, and save. Click its row to open the editor.
2. Click in **Indicator code** for the first round. Insert the variable from the pane, then type `== 1`. Add a filter if the label has "among".
3. Read any message under the field. It names the problem, such as a variable that does not exist in that round.
4. With several rounds, click **Copy to other time points** on the box you wrote. Then check each round: if the question changed, adjust that round's code; if it was not asked, leave that round empty.
5. Click **Save** or **Save and close**. **Cancel** drops your changes.

Any save sends the indicator back to **Needs AI verification** (next handout). **Mark as verified** saves and marks it checked by you. **Delete** removes it.

<div class="screenshot-placeholder">
Screenshot: editor with code and filter filled for round 1, Copy to other time points on the box, Save and Save and close in the top bar (EN) → resources/screenshots/hfa_v2_en/37_code_filter_copy.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## Common questions

**Why do some default indicators name two variables for one question?** For example `chal_02_a == 1 & chal_01_a == 1`. Usually the second question is only asked when the first is yes, so the code counts a facility only when both are yes. Where the first question is a condition ("among facilities affected"), it belongs in the filter instead. <!-- TO CONFIRM (analysis team): the intent of chal_01/chal_02 pairs in the default set, and whether they should move to code + filter -->

**How do I make indicators from facility type or region?** Make one yes/no indicator per value, for example "facility type: health center" with `id_fac_type == 2`. Use the code from the questionnaire. For results *broken down* by facility type or region, you do not need indicators: turn on **Facility types** in the HFA **Configuration** and generate a new results package. <!-- TO CONFIRM: whether one indicator per value is the standard, and whether these belong in an "ID" category -->

**And the EmONC signal functions?** One yes/no indicator per signal function, in one family with the same label opening, for example "EmONC signal function performed in the last 3 months: assisted vaginal delivery". An index can then count facilities that performed all of them. <!-- TO CONFIRM: one indicator per signal function is the standard; label wording and the 3-month period -->

**Can an indicator have no code in some rounds?** Yes. That round then has no observed value; the results handout explains how it can still appear.

## What could go wrong

- **"Variable not found".** The variable does not exist in that round, or its name differs. Search for it in the pane.
- **A type mismatch.** A yes/no indicator gives a number: you forgot `== 1`.
- **The result looks too high.** Check for `!=` and for a missing filter.

## What's next

**Review indicators with the AI assistant**: let the AI check the whole set, then check its work.
