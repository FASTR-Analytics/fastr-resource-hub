---
marp: true
theme: fastr
paginate: true
---

## From detection to correction

<div class="columns">
<div>

The Data quality assessment module flagged the problems: extreme values, missing reports, internal inconsistencies. The Data quality adjustments module picks up from there.

Rather than discard flagged values, FASTR replaces them with estimates from each facility's own history, like replacing an illegible meter reading with the average of the neighboring months. Service utilization and coverage analyses then work from cleaner data.

</div>
<div>

For transparency, FASTR produces **four parallel datasets**:

- **Unadjusted:** original reported values
- **Outliers adjusted:** extreme values replaced
- **Completeness adjusted:** missing values imputed
- **Both adjusted:** all corrections applied

The next slides walk through each adjustment and its output.

</div>
</div>
