---
marp: true
theme: fastr
paginate: true
---

## How outlier adjustment works

For each flagged value, FASTR computes a **rolling average** from the surrounding months — a seven-month window that captures the facility's typical reporting level without being distorted by the outlier itself. The outlier is then replaced by that average.

When a centered seven-month window isn't possible (e.g., the outlier sits near the start or end of the time series), FASTR falls back through a hierarchy of alternatives:

| Priority | Method | When applied |
|---|---|---|
| 1 | Centered 7-month average | 3 months before + the month + 3 months after, with at least 3 valid months |
| 2 | Forward 7-month average | Insufficient preceding data (outlier near start of series) |
| 3 | Backward 7-month average | Insufficient following data (outlier near end of series) |
| 4 | Same month, previous year | When rolling averages aren't possible; useful for strongly seasonal indicators |
| 5 | Facility historical mean | Final fallback when no recent comparable data exists |

The replacement is always anchored in the facility's own reporting history — never imported from another facility or a national average.
