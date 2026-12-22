---
marp: true
theme: fastr
paginate: true
---

## Adding indicators: one table, four types

All indicators live in **one table**: **Data → HMIS → Indicators**.

<div class="columns-text-left">
<div>

| Type | Numbers come from |
|---|---|
| **DHIS2 element** | A DHIS2 import |
| **Uploaded** | A CSV file |
| **Sum** | Its member indicators |
| **Calculated** | A formula (`anc4 / anc1`) |

**Special** rows (`anc1`, `delivery`, `bcg`…): fill them, do not recreate them.

</div>
<div>

![w:100%](../../resources/screenshots/indicators_v2_en/02_indicator_list.png)

</div>
</div>

<!--
PRESENTER NOTES:
- Your instance already holds the priority RMNCAH-N indicators. It may not hold every indicator your reports need.
- DHIS2 element: one DHIS2 data element or indicator, filled by a DHIS2 import. Uploaded: values from a CSV file, loaded on the Imports page. Sum: other indicators added together, computed from its members. Calculated: a formula, computed by the Service utilization module at package generation.
- Special rows are read by the modules by ID, so fill them rather than recreating them.
-->
