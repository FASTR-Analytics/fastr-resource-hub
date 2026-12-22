---
marp: true
theme: fastr
paginate: true
---

## How FASTR estimates coverage

1. **Build denominators multiple ways.** Back-calculate target populations from each HMIS entry point (ANC1, institutional delivery, BCG, Penta1) using survey coverage values. *Example: 10,000 ANC1 visits at 80% surveyed coverage imply ~12,500 pregnancies.* In parallel, derive denominators from UN demographic projections.

2. **Select the best chain.** Compare the ANC1, delivery and Penta1 chains with the UN-projected denominators, year by year. The chain whose median ratio is closest to 1.0 is kept for all indicators.

3. **Project coverage forward.** From the last survey value, apply year-over-year HMIS trends to extend coverage into post-survey years.

> Surveys anchor the back-calculation; UN WPP arbitrates between chains; HMIS trends carry the estimate forward.
