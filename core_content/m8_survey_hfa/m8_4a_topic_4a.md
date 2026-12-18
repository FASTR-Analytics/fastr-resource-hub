---
marp: true
theme: fastr
paginate: true
---

## A survey round is a time point

Each round of the phone survey is stored as a **time point**: a label such as "Round 3" and a month.

- A round is imported from two files: the **data file**, one row per facility, and the **XLSForm questionnaire** that produced it.
- The import builds and updates the HFA facility list: admin areas, facility type, ownership.
- Importing a round again replaces that round's data. Other rounds are not touched.
- **Sampling weights** are uploaded per round, after the data.

> The order of the rounds on the **Time points** page is the order used in the results.

<!--
PRESENTER NOTES:
- Multiple-choice questions become one yes/no variable per option. Text questions are not stored.
- The import wizard has six steps; the Changes step is where facility attributes are kept or updated.
- Handouts: 03 Add a survey round, 04 Import a survey round, 05 Add sampling weights.
-->
