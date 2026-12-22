---
marp: true
theme: fastr
paginate: true
---

## Estimating denominators from ANC-1

The survey says 80% of pregnant women receive ANC1 and the HMIS reports 10,000 ANC1 visits, so 10,000 ÷ 0.80 ≈ 12,500 pregnancies. FASTR then walks the cascade, applying one rate per step. Each rate is a module setting with a default the country can replace.

![Denominator cascade example h:320](../../resources/diagrams/denominator_cascade_example.svg)

<!--
PRESENTER NOTES:
- Walk the example slowly: ANC1 visits → coverage rate → pregnancies → cascade steps
- The 80% is from the survey, the 10,000 is from HMIS — that's the marriage of the two data sources
- The cascade steps: pregnancies → deliveries (apply pregnancy-loss rate) → births (add twins) → live births (apply stillbirth rate) → infants eligible for DPT and measles (apply neonatal and post-neonatal mortality)
- The chain ends with the population eligible for each downstream service (DPT, measles, vitamin A, full immunization) without needing to ask the survey for each one
- Each step's rate is country-specific; the numbers above the arrows in the diagram are illustrative
- End point with the default rates: ~11,613 children eligible for DPT vaccination (from 12,500 pregnancies)
- Numbers are illustrative — actual rates vary by country
-->
