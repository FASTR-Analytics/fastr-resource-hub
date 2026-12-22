---
marp: true
theme: fastr
paginate: true
---

## How outlier adjustment works

Each flagged value is replaced by a **rolling average** of the surrounding months, from the facility's own history. If a centered window isn't possible, FASTR falls back in order:

| Method | When applied |
|---|---|
| 1. Centered 7-month average | 3 months before + 3 after, at least 3 valid |
| 2. Forward 7-month average | Outlier near the start of the series |
| 3. Backward 7-month average | Outlier near the end of the series |
| 4. Same month, previous year | Rolling averages not possible |
| 5. Facility historical mean | Final fallback |

<!--
PRESENTER NOTES:
- The seven-month window captures the facility's typical reporting level without being distorted by the outlier itself
- Centered window: 3 months before + the month + 3 months after, with at least 3 valid months
- Same month, previous year is useful for strongly seasonal indicators
- Facility historical mean is the final fallback when no recent comparable data exists
- The replacement is always anchored in the facility's own reporting history, never imported from another facility or a national average
-->
