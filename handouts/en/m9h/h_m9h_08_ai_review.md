---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step done">Configuration</span> <span class="arrow">→</span> <span class="step done">Rounds</span> <span class="arrow">→</span> <span class="step done">Import</span> <span class="arrow">→</span> <span class="step done">Weights</span> <span class="arrow">→</span> <span class="step done">Indicators</span> <span class="arrow">→</span> <span class="step done">Code</span> <span class="arrow">→</span> <span class="step current">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Review indicators with the AI assistant

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~40 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ The indicator set is loaded and you can read code (*Write and check indicator code*)
- ☐ The questionnaire is at hand
- ☐ One person per table runs the AI; the others check

<p class="sb-label">Why it matters</p>

A full set has hundreds of indicators. The AI assistant can check them all against the survey in one go and fix most problems. It does not know your country. Every indicator still needs a person to read what the AI did and mark it as verified.

</aside>
<div class="p1-main">

## What you'll do

Read the **Verification** column, ask the AI to verify the set, then step through its edits one by one and mark each indicator as verified.

<h2 class="step-h"><span class="step-n">1</span><span>Read the Verification column</span></h2>

Each indicator moves through three states:

1. **Needs AI verification**: nobody has checked it yet, or it changed since.
2. **Needs human verification**: the AI has checked it. The AI also says how much attention it needs: **Check closely** or **Quick check**.
3. **Verified**: a person has checked it.

An indicator goes back to **Needs AI verification** when someone saves a change to it with **Save** or **Save and close**, when a new data import replaces a round it has code for, or when a category, service category or variant item it uses is deleted.

**How verification works**, in the top bar, opens a short explanation of these states.

<div class="screenshot-placeholder">
Screenshot: Indicators tab with the box above the table (counts needing AI and human verification, Ask the AI to verify, Verify AI edits) and the Verification column (EN) → resources/screenshots/hfa_v2_en/40_verification_box_column.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Ask the AI to verify</span></h2>

While any indicator is not verified, a box above the table says how many need AI verification and how many need human verification. Click **Ask the AI to verify**. The AI assistant opens in a new conversation and works through the whole set on its own:

- it checks each indicator that needs AI verification against the survey, and either fixes it or records it as right;
- it adds indicators for survey questions that no indicator uses yet;
- it puts the set in order, category by category;
- after each piece of work, it says in a line or two what it changed.

It asks you only what the survey cannot answer, and it always asks before it deletes anything. Read the question, and answer from what you know of your country's survey. If you do not know, say so: the indicator stays for a person to decide.

A large set takes a while. If the AI stops before it has finished, type "continue" in the chat, or click **Ask the AI to verify** again. It carries on with what is left.

You can also ask it directly in the chat, for example to rename a category or to change the order of the set.

<div class="screenshot-placeholder">
Screenshot: AI assistant panel during verification, with a short summary of what it changed and a question to the user (EN) → resources/screenshots/hfa_v2_en/41_ai_verifying.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">3</span><span>Step through the AI's edits</span></h2>

Click **Verify AI edits**. The editor opens on the first indicator that needs human verification, in the set order. The top bar shows where you are, such as "3 of 48", with **Previous** and **Next**.

The box at the top of the left column shows the state and the AI's note: what it changed and what to look at, or why it left the indicator as it was. When the AI changed the indicator, **Show changes** opens the indicator before the AI's edits on the left and after on the right, with the differences highlighted. For an indicator the AI created, the left side is empty. **Close** returns to the editor.

For each indicator:

1. Read the note, then **Show changes** if there is one.
2. Read the labels and the code against the questionnaire.
3. If it is right, click **Mark as verified**. The next indicator opens.
4. If it is wrong, correct it and click **Mark as verified**. Your change is saved and counted as checked.
5. If it should not exist, click **Delete**. The next indicator opens.

**Previous** and **Next** are greyed out while you have unsaved changes. Save, cancel or mark as verified first.

<div class="screenshot-placeholder">
Screenshot: editor in review mode, top bar with "3 of 48", Previous, Next and Mark as verified; verification box with the AI's note and Show changes (EN) → resources/screenshots/hfa_v2_en/42_verify_ai_edits.png
</div>

<div class="screenshot-placeholder">
Screenshot: Show changes window, before on the left and after on the right, changes highlighted (EN) → resources/screenshots/hfa_v2_en/43_show_changes.png
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Know what to check closely</span></h2>

Your name is on the results, not the AI's. A **Quick check** is enough for a new item of a family that copies its neighbors exactly, such as one more medicine in "medication available". Read slowly, with the questionnaire, when:

- the label has "among", a time period or a unit, and the code or filter must match it;
- the code uses `!=`, a special code such as "don't know", or an agreement scale;
- the indicator differs from the others in its family, or has no family;
- the code differs between rounds;
- the indicator is an index, or names other indicators;
- the type and aggregation are not yes/no with average;
- the AI created it.

Treat **Check closely** as a request, not a verdict. The AI may also miss a problem and say **Quick check**.

<h2 class="step-h"><span class="step-n">5</span><span>When Mark as verified does not work</span></h2>

If the indicator changed after you opened it, for example because the AI saved another edit to it, **Mark as verified** shows a message and does not mark it. Close it and open it again to see the latest version.

## Checkpoint

You can:

- Name the three verification states and what sends an indicator back to the first one
- Start the AI review and continue it when it stops
- Step through the AI's edits with **Show changes**, **Mark as verified** and **Next**
- Say which indicators deserve a close check

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## What could go wrong

- **Ask the AI to verify is missing.** Nothing needs AI verification, or no time point exists.
- **The counts go back up after an import.** A new import resets the indicators with code for that round. Run the AI review again.
- **Two people edit the same indicator at once.** **Mark as verified** refuses the second one. Let one person per table step through the edits while the others read along with the questionnaire.

## What's next

**Generate HFA results**: set the HFA module's settings and generate a results package.
