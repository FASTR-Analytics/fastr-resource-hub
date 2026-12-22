---
marp: true
theme: fastr
paginate: true
---

## Data quality analysis: FASTR vs DHIS2

<div style="font-size: 0.8em;">

**Selection of indicators, measures, and thresholds (continued)**

- **Internal consistency:** DHIS2 DQA has four measures: outliers, consistency over time, consistency between related indicators, and agreement with original records (needs a site visit). FASTR uses outliers and related indicators, which can be checked remotely.
- **Outliers:** FASTR uses MADs, DHIS2 standard deviations. FASTR looks for VERY large outliers to adjust; DHIS2 flags values for facility follow-up.
- **Surveys and population data:** DHIS2 DQA may check these; FASTR uses them in the coverage analysis.

</div>

<!--
PRESENTER NOTES:
- The purpose of the data quality assessment guides the selection of indicators, measures, and thresholds.
- FASTR keeps outliers and consistency between related indicators because they matter for analysis and can be done routinely and remotely, without visits to health facilities.
- FASTR focuses on VERY large outliers that have undue influence on the analysis and will be adjusted. DHIS2 DQA flags outliers to follow up at the facility, so a few correct values flagged by mistake do no harm: they will be investigated.
- DHIS2 DQA may assess agreement with periodic population-based surveys and the consistency of population data used as coverage denominators. FASTR handles these in the coverage analysis instead of the data quality assessment.
-->
