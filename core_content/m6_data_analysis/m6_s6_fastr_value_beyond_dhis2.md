---
marp: true
theme: fastr
paginate: true
---

## What the FASTR pipeline adds on top of DHIS2

DHIS2 holds the data; every quarter, FASTR turns it into the analyses you've just seen. Three additions:

- **Quality-adjusted volumes.** Outliers and reporting gaps are corrected before any analysis runs, so the trends, changes, and disruptions you read reflect service delivery, not data noise.
- **Disruption detection.** Service volumes are compared against the expected rhythm of each indicator (long-term trend + seasonality). Real drops and surpluses are flagged automatically; one-month noise is not.
- **Coverage with a derived denominator.** Denominators are back-calculated from HMIS entry points and benchmarked against UN World Population Prospects, which is more defensible than catchment populations alone.

<!--
PRESENTER NOTES:
- The same pipeline runs every quarter, so countries get findings on a routine rhythm rather than waiting for a one-off analysis.
-->
