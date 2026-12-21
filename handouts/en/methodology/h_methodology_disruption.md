---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Methodology recap · Disruption detection"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Methodology recap · Disruption detection</span>

# Disruption detection

<p class="meta-line"><strong>What the module does</strong> · <strong>How to read its outputs</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">What it does</p>

This module finds the months when a service was **clearly lower or higher than expected**, once the usual seasonal pattern, the long-term trend and each facility's own level are taken into account.

<p class="sb-label">The question it answers</p>

*"Did the facilities that reported deliver less than they normally would at this time of year?"*

<p class="sb-label">Built on clean data</p>

It uses the data from the Data quality adjustments module with outliers corrected, but **without** filling in missing reports. It needs to see the gaps, because it treats them separately.

</aside>
<div class="p1-main">

## How it works

A total can go down for two reasons: some facilities did not send their report, or the facilities that reported delivered fewer services. Only the second is a disruption in services. So the module asks two questions about every facility, every month:

1. **Did the facility report?**
2. **When it reported, how much did it deliver** compared with what it usually delivers at that time of year?

From each facility's own history, the module works out an **expected** number of services for each month. It then adds up, for each area, the expected numbers of **only the facilities that reported** that month, and compares them with what those same facilities reported. A facility that stayed silent is left out of both sides, so it cannot create a false disruption.

Around the expected number, the module draws a **band** showing how sure it is. A month is flagged as a **deficit** when the reported number falls below the band, and as a **surplus** when it rises above it.

<div class="callout-footer">The method is Bayesian: it works out how likely each expected value is from the data, and the band covers the expected number with 95% probability.</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">How it works · visually</span>

## Two questions for every facility

![Two questions per facility: did it report this month, and when it reported, how much did it deliver w:100%](../../../resources/diagrams/disruption_bayes_two_questions.svg)

The grid shows three facilities over six months. Grey squares are months with no report. The first question is asked for every square; the second only for the squares with a report.

Each facility is compared with its **own** history, so a large hospital and a small health post each have their own expected level.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Output 1 · the disruptions chart</span>

## Reading the chart

![Observed line, dashed expected line and grey 95% band, with red where observed falls below the band and green where it rises above w:100%](../../../resources/diagrams/disruption_bayes_chart.svg)

- **What it shows**: the number reported each month (**solid line**), the expected number (**dashed line**) and the grey **band** around it. Where the solid line falls below the band the gap is shaded **red** (a deficit); where it rises above, **green** (a surplus). One panel per indicator, at national level or for each region or district
- **How to read it**: a month inside the band is normal variation and is not flagged. A single red month is worth a look; several red months in a row are the pattern to act on. Red in the same months on several indicators points to something that hit the whole system
- **Watch for**: the last months can still change, because late reports arrive after the results are generated. For indicators where a rise is bad, such as deaths, tick **Invert red/green for surplus/deficit** in the chart settings. The band is wider for small areas and rare services, because there is less data

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Output 2 · in the platform</span>

## Disruptions chart and difference table

![The disruptions chart in the platform: one panel per indicator, solid observed line, dashed expected line and grey band w:100%](../../../resources/screenshots/platform_v2_en/13h_explore_disruption.png)

- **Disruptions chart**: in **Explore**, choose **Disruption detection** and the observed vs expected metric. Change the area level to see regions or districts
- **Difference table and map**: the percentage difference between reported and expected, (reported − expected) ÷ expected, by region or district, for the last quarter by default. Cells are colored at 5%, 10% and 20% below or above expected. These are fixed steps: only the chart shows whether a month falls outside the band

<div class="callout-footer">A red month says the facilities that reported delivered less than expected. It is a prompt to ask what happened in those months (stock-outs, strikes, insecurity, a campaign), not proof of a decline.</div>
