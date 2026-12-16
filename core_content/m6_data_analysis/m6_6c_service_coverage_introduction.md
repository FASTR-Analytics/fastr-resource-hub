---
marp: true
theme: fastr
paginate: true
---

## Two-part analytical process

The coverage estimation module operates in two sequential parts:

| Part | Components |
|------|------------|
| **Part 1: Coverage denominators** | Build candidate denominator chains by combining HMIS volumes with survey coverage at each entry point, then extending them with demographic rates. Compare the ANC1, delivery and Penta1 chains with UN WPP at national level and select the chain whose median ratio to UN WPP is closest to 1.0 (BCG can only be chosen by hand). |
| **Part 2: Coverage estimates** | Apply the selected chain to all indicators. Project survey values forward into post-survey years using HMIS year-on-year deltas. Generate final coverage estimates at national and subnational levels. |

<!--
PRESENTER NOTES:
- Coverage = services / target population - the challenge is knowing target population
- HMIS typically uses catchment populations which are often inaccurate
- Our approach: derive denominators from HMIS volumes and survey coverage, then choose one chain by comparing it with UN WPP
- Part 1 calculates the denominators and chooses the chain, Part 2 generates the estimates
- This enables tracking trends and subnational disparities in coverage
-->
