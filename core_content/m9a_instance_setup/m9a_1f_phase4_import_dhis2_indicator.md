---
marp: true
theme: fastr
paginate: true
---

## Calculated indicators: formula and rules

<div class="columns-text-left">
<div>

Click **Add indicator**, choose **Calculated**, then set:

- **Formula**: indicators and population figures, e.g. `anc4 / anc1`. **Insert indicator** and **Insert population** paste the names.
- **Format**: number, percent, or rate per 10,000.
- **Direction**: **Higher is better** or **Lower is better**.
- **Target** (optional) and **Conditional formatting rule**: thresholds, e.g. 70 and 80, for the red, yellow and green bands.

No values until the **Service utilization** module runs in a results package.

</div>
<div>

![w:100%](../../resources/screenshots/indicateurs_v2/07_creer_calcule.png)

</div>
</div>

<!--
PRESENTER NOTES:
- Population figures come from the instance **Population** page. Another formula example: `anc1 / population_pregnancies`.
- Direction starts as **Not set**; the conditional formatting rule needs one.
- Thresholds are ascending.
- Once set, the rule colors the indicator on every scorecard.
-->
