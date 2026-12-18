---
marp: true
theme: fastr
paginate: true
---

## An HFA indicator is a small formula

| Part | What it does | Example |
|---|---|---|
| **Indicator code** | Gives each facility's value, yes/no or a number | `inf_07d == 1` (vehicle in working order, with fuel and driver) |
| **Filter code** | Decides which facilities are counted | `inf_07 == 1` (facility has a vehicle) |
| **Type** | Binary (yes/no) or numeric | Binary |
| **Aggregation** | Average or total across facilities | Average: % of facilities |

The code is written for each round, because a question can change between rounds. A standard set of indicators is the starting point.

<!--
PRESENTER NOTES:
- "== 1" means "the answer code is 1", usually the yes code. Two yes codes: "x IN (1, 2)".
- "Among facilities that..." always goes in the filter: the filter is the denominator.
- An index indicator (all items present, or a score) names other indicators by their id.
- Handouts: 06 Build the indicator set, 07 Write and check indicator code.
-->
