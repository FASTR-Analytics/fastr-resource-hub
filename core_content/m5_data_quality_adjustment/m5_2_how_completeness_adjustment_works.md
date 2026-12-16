---
marp: true
theme: fastr
paginate: true
---

## How completeness adjustment works

A facility that misses a month of reporting looks, in the raw data, like a sudden drop to zero — a fall in services that didn't actually happen. FASTR fills these gaps with estimates drawn from a seven-month rolling-average framework anchored to the facility's own reporting history.

| Priority | Method | When applied |
|---|---|---|
| 1 | Centered 7-month average | Sufficient data exists before and after the gap |
| 2 | Forward 7-month average | Gap sits at the start of the time series |
| 3 | Backward 7-month average | Gap sits at the end of the time series |
| 4 | Same month, previous year | When rolling averages aren't possible |
| 5 | Facility historical mean | Final fallback |

Only months within the facility's active reporting period are filled; months when the facility was inactive are not.

The result: temporary reporting gaps no longer translate into artificial declines in measured service volume.
