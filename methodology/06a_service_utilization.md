# Service utilization analysis

## Background and purpose

### Objective of the module

The Service utilization module shows how much of each health service is delivered over time: how many antenatal visits, deliveries, vaccinations or consultations are recorded each month, and how those numbers change from one quarter to the next and from one year to the next. It also shows calculated indicators, such as rates and proportions, and a scorecard that colors each indicator against its own targets.

It answers the first question a program asks of its routine data: are more or fewer people using the service than before, and where? It does not say whether a change is unusual once the usual trend and seasonal pattern are taken into account. That question is answered by the [Disruption detection module](06b_disruption_detection.md), which estimates the expected volume for each month and flags the months that fall outside it.

### Analytical rationale

Raw monthly counts are hard to read directly. Volumes rise and fall with the season, a facility that stops reporting pulls the total down, and one wrong entry can double a district's figure for a month. The Service utilization module therefore starts from the adjusted data produced by the Data quality adjustments module, adds the counts up by area and period, and presents them in a few standard views that are easy to compare.

The analysis is descriptive: it shows what was recorded, not why. Reading it well depends on knowing which direction is good for each indicator. More deliveries in facilities is good news; more stillbirths is not.

### Key points

| Component | Details |
|-----------|---------|
| **Inputs** | Adjusted monthly counts from the Data quality adjustments module, using one count chosen in **Module defaults** (outlier-adjusted by default)<br>Population figures, for indicators whose formula uses a population |
| **Outputs** | One value per indicator, area and month, which the charts add up by quarter, year and area<br>Five ready-made views: Scorecard table; Indicator values over time (monthly); Quarterly change; Annual change; Annual change by Admin Area 2 |
| **Purpose** | Describe and compare service volumes and indicator values over time and across areas, as the starting point for interpretation |

---

## Analytical workflow

### Overview of analytical steps

1. **Start from adjusted data.** The Data quality adjustments module produces monthly counts for each facility and indicator in four versions: unadjusted, adjusted for outliers, adjusted for completeness, and adjusted for both. The Service utilization module uses one of them, set in **Module defaults** before a results package is generated. The default is the count adjusted for outliers.

2. **Add up by area.** Facility counts are added up to the administrative areas of the instance, month by month. Charts can then show any level of area and any period (month, quarter or year).

3. **Work out calculated indicators.** For indicators defined by a formula, for example a proportion of deliveries or a rate per population, the module prepares the parts of the formula (numerator, denominator, population). When a chart is drawn, the parts are added up for the area and period shown and the formula is applied once.

4. **Compare periods.** The quarterly and annual views show each period's total next to the previous one, with the percent change written on each bar. Changes larger than 10% in either direction are colored.

5. **Compare against targets.** The scorecard shows the latest 12 months for each indicator and area, colored green, yellow or red using the thresholds set for that indicator.

### Key decision points

**Which count to use**

The count adjusted for outliers is the default and the usual choice for reporting. Counts adjusted for completeness estimate what the volume would have been if every facility had reported; they are useful for planning but should be presented as estimates. The choice is made once in **Module defaults** and applies to every results package generated afterwards; each package keeps the setting it ran with. The Data quality adjustments module shows how much each adjustment changes the volumes.

**Geographic level**

National and regional totals are stable enough to read month by month. District totals are noisier, especially for low-volume indicators, where a small change in numbers becomes a large percentage. Check district changes against the regional trend before acting on them.

**Indicator direction**

For most maternal, newborn and child health service indicators an increase is good. For a few, such as stillbirths or maternal deaths, an increase is bad. Each indicator has a **Direction** (Higher is better or Lower is better) on the **Indicators** page, and its thresholds follow that direction. The direction drives the scorecard colors. It does not change the colors of the quarterly and annual change charts, which always show an increase in green unless the chart setting **Invert red/green for higher/lower** is ticked.

### Analysis outputs and visualization

The module comes with five ready-made views. Each can be filtered by indicator and area and adapted in the visualization editor.

**1. Scorecard table**

A table with one column per indicator and one row per region (Admin Area 2), covering the latest 12 months. Each cell is colored by that indicator's own rule: green when it meets the target, yellow when it is close, red when it is far off. The thresholds and direction are set for each calculated indicator on the **Indicators** page. Indicators without a rule are shown without color.

**2. Indicator values over time (monthly)**

A line chart of monthly values, with one panel per indicator. Use it to see the overall trend and to spot sudden drops or spikes.

![Monthly service volumes, one panel per indicator.](resources/default_outputs/Module3_5_Number_of_services_reported.png)

**3. Quarterly change**

A bar chart of quarterly totals over the latest 12 months, with one row per indicator. Each bar is labeled with the percent change from the previous quarter.

![Quarterly change, one row per indicator.](resources/default_outputs/Module3_QoQ_change.png)

**4. Annual change**

A bar chart of yearly totals, with one row per indicator. Each bar is labeled with the percent change from the previous year.

**5. Annual change by Admin Area 2**

The same annual chart, with one column per region, to compare regions side by side.

**Reading the change charts**

- The height of a bar is the total for that quarter or year.
- The label is the percent change from the bar before it. The first bar has no label because there is nothing to compare it with.
- Green bars rose by more than 10%, red bars fell by more than 10%, and grey bars changed less than that. The threshold can be set between 0% and 25% in the chart settings.
- Annual change compares calendar-year totals. If the latest year is not complete, for example January to September only, its total will look much lower than the full previous year and the bar will show a large drop. The same applies to an incomplete last quarter. Check the date range under the chart title before reading the last bar.

---

## Detailed reference

### Inputs and settings

| Input | Source |
|-------|--------|
| Adjusted counts | Data quality adjustments module, one row per facility, month and indicator |
| Count used | **Module defaults** › Service utilization › Count variable to use: unadjusted, adjusted for outliers (default), adjusted for completeness, or adjusted for outliers and completeness |
| Indicator formulas | **Indicators** page: each indicator's type (Uploaded, DHIS2 element, Sum, Calculated) and, for calculated indicators, its formula |
| Population | Instance population figures, used only when a formula includes a population |

The module stores one row per indicator, area and month. When no formula uses a population, the rows are at the finest administrative level of the data. When any formula uses a population, they are at the level of the population figures, and finer levels are added up.

### Calculated indicators and rates

A calculated indicator is a formula built from other indicators and, if needed, a population. The module keeps the parts of each formula separately. A chart adds up each part for the area and period it shows and then applies the formula once. A regional or annual value is therefore the formula applied to the totals, never an average of monthly or district percentages.

The parts are prepared when a results package is generated, so a change to an indicator or its formula appears in the next package.

Rates per population are annualized: the numerator is divided by the population multiplied by the number of months covered and divided by 12. A monthly or quarterly rate therefore reads as a rate per year and can be compared directly with an annual one.

Population figures are spread between the yearly values and extended at most one year beyond the last one. Where an area or year has no population figure in that range, the rate has no value for that area and period, and larger totals include only the areas and periods that have one. A rate is only as precise as the population estimates behind it.

A row is kept only if the formula gives a number for it. An indicator whose formula cannot be computed anywhere, for example because one of its parts is never reported, does not appear in the package.

### Change metrics

**Quarterly change** compares a quarter's total with the previous quarter:

$$
\text{Quarterly change (\%)} = \frac{\text{this quarter} - \text{previous quarter}}{\text{previous quarter}} \times 100
$$

**Annual change** compares a calendar year's total (January to December) with the previous calendar year:

$$
\text{Annual change (\%)} = \frac{\text{this year} - \text{previous year}}{\text{previous year}} \times 100
$$

Both are computed for each indicator and area shown. When the previous value is zero or missing, no change is shown. Instances that use the Ethiopian calendar group quarters by that calendar.

### Colors and thresholds

| View | What sets the color |
|------|---------------------|
| Quarterly change, Annual change | The percent change against a threshold (10% by default, adjustable from 0% to 25%). Above the threshold is green, below minus the threshold is red, in between is grey. **Invert red/green for higher/lower** swaps red and green for indicators where a rise is bad. |
| Scorecard table | Each indicator's conditional formatting rule, set on the **Indicators** page. The rule follows the indicator's **Direction**. |

### Interpretation

- A colored bar asks a question; the answer comes from context. Check for campaigns, stockouts, strikes, policy changes and reporting problems in the same months.
- Before reading the last bar of an annual or quarterly chart, check that the period is complete.
- For low-volume indicators and small areas, read the change in numbers next to the percentage.
- Sustained movements over several periods carry more weight than a single colored quarter.
- The last months of a series are provisional, because late reports arrive after the package is generated.
- To check whether a change is larger than the usual trend and seasonal pattern would predict, use the Disruption detection module.

---

<!--
////////////////////////////////////////////////////////////////////
//                                                                //
//   _____ _     _____ ____  _____    ____ ___  _   _ _____ _   _ //
//  / ____| |   |_   _|  _ \| ____|  / ___/ _ \| \ | |_   _| \ | |//
//  | (___ | |     | | | | | | |__   | |  | | | |  \| | | | |  \| |//
//   \___ \| |     | | | | | |  __|  | |  | | | | . ` | | | | . ` |//
//   ____) | |___ _| |_| |_| | |____ | |__| |_| | |\  | | | | |\  |//
//  |_____/|_____|_____|____/|______| \____\___/|_| \_| |_| |_| \_|//
//                                                                //
//            Edit workshop slides below this line                //
//                                                                //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m6_0 -->
## From adjusted data to analysis

The Data quality adjustments module produced the adjusted dataset: outliers replaced, gaps imputed.

Service utilization uses **one count**, chosen in **Module defaults** before a results package is generated: unadjusted, or adjusted for outliers, completeness or both. The default is adjusted for outliers.

The next slides cover two views of service delivery:

- **Service utilization**: volumes and calculated indicators over time, quarterly and annual change, and the scorecard
- **Disruption detection**: a statistical model that flags when volumes deviate from what the facility's history predicts

<!--
PRESENTER NOTES:
- Service utilization analysis is where the adjustment work pays off
- Adjusted data tells you about underlying patterns; unadjusted data tells you what was actually reported
- Coverage estimation, which divides services by a target population, comes after
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_1 -->
## Service utilization analysis

Service utilization analysis measures changes in health service volumes over time. By comparing service delivery across consecutive years, this analysis identifies increases or decreases in utilization patterns across regions and indicators.

The primary metric is **year-over-year percent change**, which quantifies shifts in service delivery between consecutive years. The formula calculates the difference between current and previous year volumes, expressed as a percentage of the previous year. Changes exceeding ±10% are colored for review, as these typically represent meaningful shifts in service delivery rather than normal variation. The comparison uses calendar-year totals, so an incomplete latest year shows as a drop.
<!-- /SLIDE -->

<!-- SLIDE:m6_1c -->
## Service utilization output

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Number of services reported h:300](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**What you see:** Line chart showing absolute service volumes over time by indicator.

**What it shows:** Count of services delivered each month/quarter.

**Interpretation:** Look for overall trends (increasing/decreasing) and sudden drops or spikes that may need investigation.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1d -->
## Quarter-on-quarter change

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Quarter-on-quarter change h:300](../resources/default_outputs/Module3_QoQ_change.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**What you see:** Bar chart of quarterly totals. Each bar is labeled with the percent change from the previous quarter; changes beyond ±10% are colored green (rise) or red (fall).

**Formula:** QoQ change % = (current quarter – previous quarter) / previous quarter × 100

**Interpretation:** Flagged changes require follow-up — is this a real program change, data issue, or expected event?

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1e -->
<!-- _class: output -->
## Year-over-year change output

<div class="output-layout">
<div class="output-viz">

![Change in service volume h:300](../resources/default_outputs/Module3_1_Change_in_service_volume.png)

</div>
<div class="output-text">

**What you see:** Bar chart of calendar-year totals. Each bar is labeled with the percent change from the previous year; changes beyond ±10% are colored green (rise) or red (fall). An incomplete latest year shows as a large drop.

**Formula:** YoY change % = (this year - last year) / last year × 100

**Interpretation:** Flagged changes require follow-up — is this a real program change, data issue, or expected event?

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1f -->
## Indicator directionality

A flagged change only becomes a finding once you know which direction you want the indicator to move.

- **Service-use indicators** (ANC visits, skilled birth attendance, immunizations) should **rise** as systems strengthen.
- **Morbidity and mortality indicators** (maternal deaths, severe malnutrition, disease incidence) should **fall**.
- **Range indicators** sit between two thresholds. The C-section rate is the canonical case — too low means under-access, too high means over-medicalization.

A 15% rise in postnatal care is good news; the same rise in maternal deaths is not. Always check the direction before reading the signal.
<!-- /SLIDE -->





<!-- ═══════════════════════════════════════════════════════════════════════════
     CONDENSED SLIDES: Methods + Interpretation Combined
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m6_s00 -->
## Data analysis

Three things FASTR does with your data:

1. **Service utilization** — how many services were delivered, how that changed quarter-on-quarter and year-on-year, and what direction "good" means for each indicator.
2. **Disruption detection** — separating real drops in service from normal seasonal variation by learning the expected rhythm of each indicator.
3. **Coverage** — combining the numerator (HMIS volume) with a defensible denominator (target population) to estimate the share of people who needed a service and received it.

Each sub-topic ends with the FASTR outputs you'll see in the platform, and how to read them.
<!-- /SLIDE -->

<!-- SLIDE:m6_s0b -->
## What is service utilization?

Service utilization measures **how many health services are being delivered** — antenatal visits, vaccinations, deliveries, outpatient consultations — for whom, where, and over time.

Tracking it tells you whether the system is meeting demand. A rising trend may show better access; a falling one may signal a stockout, a strike, a shock, or a real drop in need.

FASTR computes service utilization from HMIS data, broken down by indicator, geography and time period. The outputs that follow show the volume itself, how it has changed quarter-on-quarter and year-on-year, and which direction is good news for each indicator.
<!-- /SLIDE -->

<!-- SLIDE:m6_s2 -->
## Service utilization: detecting changes

Service volumes naturally go up and down — more malaria cases in the rainy season, for example. How do you tell a **normal variation** from a **real disruption**?

**FASTR learns the normal rhythm** of each indicator in each area:
- Long-term trend (are services growing or shrinking?)
- Seasonality (which months are usually higher?)

Then it compares **observed volumes** to **expected volumes**:

- **Below** expected → potential disruption (stockout? strike? conflict?)
- **Above** expected → unusual increase (vaccination campaign? new program?)

The module measures **how many services were lost or gained** and over what period.
<!-- /SLIDE -->


<!-- SLIDE:m6_s1 -->
## Service utilization analysis

Service utilization analysis tracks how many health services are being delivered over time, identifying trends, anomalies, and comparisons across areas.

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Number of services reported h:300](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**What you see:** Line chart showing absolute service volumes over time by indicator.

**What it shows:** Count of services delivered each month/quarter.

**Interpretation:** Look for overall trends (increasing/decreasing) and sudden drops or spikes that may need investigation.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_s1b -->
<!-- _class: output -->
## Year-over-year change output

<div class="output-layout">
<div class="output-viz">

![Change in service volume h:300](../resources/default_outputs/Module3_1_Change_in_service_volume.png)

</div>
<div class="output-text">

**What you see:** Bar chart of calendar-year totals. Each bar is labeled with the percent change from the previous year; changes beyond ±10% are colored green (rise) or red (fall). An incomplete latest year shows as a large drop.

**Formula:** YoY change % = (this year - last year) / last year × 100

**Interpretation:** Flagged changes require follow-up - is this a real program change, data issue, or expected event?

</div>
</div>

<!--
PRESENTER NOTES:
- Condensed version combining service trends and YoY comparison
- First chart shows absolute volumes - identify overall patterns
- Second chart shows relative changes - easier to compare across indicators
- YoY changes >±10% are colored - the threshold is configurable
- Check the date range: an incomplete latest year shows as a drop
- For flagged changes, ask: data quality issue, real program change, or external event?
- Count indicators don't require population denominators - useful when denominators are uncertain
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_s0c -->
## Indicator directionality

A flagged change only becomes a finding once you know which direction you want the indicator to move.

- **Service-use indicators** (ANC visits, skilled birth attendance, immunizations) should **rise** as systems strengthen.
- **Morbidity and mortality indicators** (maternal deaths, severe malnutrition, disease incidence) should **fall**.
- **Range indicators** sit between two thresholds. The C-section rate is the canonical case — too low means under-access, too high means over-medicalization.

A 15% rise in postnatal care is good news; the same rise in maternal deaths is not. Always check the direction before reading the signal.
<!-- /SLIDE -->

<!-- SLIDE:m6_s1a -->
## Quarter-on-quarter change

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Quarter-on-quarter change h:300](../resources/default_outputs/Module3_QoQ_change.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**What you see:** Bar chart of quarterly totals. Each bar is labeled with the percent change from the previous quarter; changes beyond ±10% are colored green (rise) or red (fall).

**Formula:** QoQ change % = (current quarter – previous quarter) / previous quarter × 100

**Interpretation:** Flagged changes require follow-up — is this a real program change, data issue, or expected event?

</div>
</div>

<!--
PRESENTER NOTES:
- QoQ changes >±10% are colored — the threshold is configurable
- For flagged changes, ask: data quality issue, real program change, or external event?
- Count indicators don't require population denominators — useful when denominators are uncertain
- Complementary to the year-over-year view: captures more recent changes
-->
<!-- /SLIDE -->

