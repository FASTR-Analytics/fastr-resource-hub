---
marp: true
theme: fastr
paginate: true
---

## How the adjustment works

Outliers and missing values are replaced from each facility's own history, trying each method in this order:

| Priority | Method | When applied |
|---|---|---|
| 1 | Centered 7-month average | Sufficient data before and after the value |
| 2 | Forward 7-month average | Value sits at the start of the series |
| 3 | Backward 7-month average | Value sits at the end of the series |
| 4 | Same month, previous year | When rolling averages aren't possible |
| 5 | Facility historical mean | Final fallback |
