---
marp: true
theme: fastr
paginate: true
---

## How the adjustment works

Outliers and missing values are replaced using **7-month rolling averages** from each facility's own historical data. The same hierarchical approach applies to both adjustments:

| Priority | Method | When applied |
|---|---|---|
| 1 | Centered 7-month average | Sufficient data before and after the value |
| 2 | Forward 7-month average | Value sits at the start of the series |
| 3 | Backward 7-month average | Value sits at the end of the series |
| 4 | Same month, previous year | When rolling averages aren't possible |
| 5 | Facility historical mean | Final fallback |

The replacement is based on the facility's own pattern, so each adjustment stays anchored to what that facility usually reports.
