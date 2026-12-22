---
marp: true
theme: fastr
paginate: true
---

## Step 3: import the data, four steps

**Data → HMIS → Data → Imports**, then **New DHIS2 import**.

<div class="columns-text-left">
<div>

| Step | What you do |
|---|---|
| **Indicators** | Tick the indicators to fetch |
| **Time** | **Now**, **Once, at a set time**, or **Recurring** |
| **Config** | Starting year and month, number of months |
| **Review & launch** | Check, then **Start import** |

</div>
<div>

![w:100%](../../resources/screenshots/m9a_setup/29_wizard_review_launch.png)

</div>
</div>

<!--
PRESENTER NOTES:
- The wizard uses the stored connection; there is nothing to type.
- Indicators: the top checkbox selects all.
- Config sets the period range.
- Review & launch: check the connection, indicators, window and the number of (element, month) pairs.
- Since version 1.76 the review step asks DHIS2 about your selection first. It warns when an ID points to a DHIS2 formula rather than a data element, or when DHIS2 no longer knows the ID.
-->
