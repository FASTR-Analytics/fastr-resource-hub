---
marp: true
theme: fastr
paginate: true
---

## How completeness adjustment works

A missed month looks like a drop to zero in the raw data. FASTR fills the gap from the facility's own history, trying each method in order:

| Method | When applied |
|---|---|
| 1. Centered 7-month average | Enough data before and after the gap |
| 2. Forward 7-month average | Gap at the start of the series |
| 3. Backward 7-month average | Gap at the end of the series |
| 4. Same month, previous year | Rolling averages not possible |
| 5. Facility historical mean | Final fallback |

Months when the facility was inactive are not filled.

<!--
PRESENTER NOTES:
- A facility that misses a month of reporting looks, in the raw data, like a sudden drop to zero: a fall in services that didn't actually happen
- Only months within the facility's active reporting period are filled
- The result: temporary reporting gaps no longer translate into artificial declines in measured service volume
-->
