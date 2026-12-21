---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Methodology recap · Service utilization"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Methodology recap · Service utilization</span>

# Service utilization

<p class="meta-line"><strong>What the module does</strong> · <strong>How to read its outputs</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">What it does</p>

This module shows **how many services** are delivered each month (antenatal visits, deliveries, vaccinations, consultations) and how those numbers change from one quarter or one year to the next.

<p class="sb-label">The question it answers</p>

*"Are more or fewer people using this service than before, and where?"*

<p class="sb-label">Built on clean data</p>

It uses the **adjusted** data from the Data quality adjustments module, so a missing month or one wrong entry does not distort the totals.

</aside>
<div class="p1-main">

## How it works

The module adds up the monthly numbers of every facility, area by area. A chart can then show any level (national, region, district) and any period (month, quarter or year).

It comes with ready-made views:

- **Indicator values over time**: one line per indicator, month by month
- **Quarterly change** and **Annual change**: one bar per quarter or year, labeled with the percent change from the bar before
- **Annual change by region**: the same, side by side for each region
- **Scorecard**: the last 12 months for each indicator and region, colored green, yellow or red against the targets set for that indicator

For calculated indicators, such as a rate per population, the parts of the formula are added up first and the formula is applied once to the totals. A regional value is never an average of district percentages.

<div class="callout-footer">This module describes what was recorded. To find out whether a change is unusual once the normal season and trend are taken into account, use the Disruption detection module.</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Output 1 · month by month</span>

## Indicator values over time

![Monthly service volumes, one panel per indicator w:100%](../../../resources/default_outputs/Module3_5_Number_of_services_reported.png)

- **What it shows**: one panel per indicator, with the number of services recorded each month
- **How to read it**: follow each line for the overall direction (rising, flat or falling), then look for sudden steps or dips. Compare panels: a dip in the same months on several indicators points to something that hit the whole system, such as a strike or a stock-out
- **Watch for**: the last few months can still go up, because late reports arrive after the results are generated

<div class="callout-footer">Worked example: in this chart, Antenatal client 1st visit rises slowly from about 23,000 a month in 2019 to over 30,000 in 2025.</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Output 2 · how much moved</span>

## Annual and quarterly change

![Service volume by year, with the percent change from the year before w:100%](../../../resources/default_outputs/Module3_1_Change_in_service_volume.png)

- **What it shows**: the total for each year (or quarter), one row per indicator. The label on a bar is the percent change from the bar before it. A bar is **green** when it rose by more than 10%, **red** when it fell by more than 10%, and grey otherwise. The 10% can be changed in the chart settings
- **How to read it**: read along a row to see whether a service is growing, shrinking or stable, then read the label on any colored bar to see by how much
- **Watch for**: an incomplete last period. A year that stops in September is compared with a full previous year, so it will look like a drop. Always check the dates under the chart title before reading the last bar

<div class="callout-footer">Worked example: every indicator shows a red bar for 2025, around −13% to −19%. But the chart stops in September 2025, so 2025 has only 9 months against 12 in 2024. The monthly chart shows the same services still rising. These red bars are not a real fall.</div>
