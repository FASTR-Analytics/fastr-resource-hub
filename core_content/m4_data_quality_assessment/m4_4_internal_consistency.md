---
marp: true
theme: fastr
paginate: true
---

<style scoped>
table { font-size: 0.7em; }
td, th { padding: 4px 8px !important; }
</style>

## Consistency between related indicators

FASTR checks whether indicators with a predictable relationship show that relationship in the reported data.

<div class="columns">
<div>

| Indicator pair | Expected relationship |
|----------------|----------------------|
| ANC1 / ANC4 | Ratio should be ≥ 0.95 |
| Penta1 / Penta3 | Ratio should be ≥ 0.95 |
| BCG / Facility delivery | Within 30% (≥0.7 and ≤1.3) |
| Confirmed malaria / Treated with ACT (optional) | Within 10% (≥0.9 and ≤1.1) |

</div>
<div>

![Consistency illustration h:280](../../resources/diagrams/consistency_illustration.svg)

</div>
</div>

<!--
PRESENTER NOTES:
- Consistency checks logical relationships: ANC1 should always ≥ ANC4 (can't have 4th visit without 1st)
- We assess at DISTRICT level because patients move between facilities within a district
- Example: woman has ANC1 at health post, ANC4 at district hospital - still consistent at district level
- More pregnant women should have a first ANC visit than a fourth.
- BCG is a birth dose vaccine, so BCG and facility deliveries should be about equal; the 30% range allows for more variability in this relationship.
- BCG vs deliveries allows 30% tolerance because not all births happen in facilities
- The BCG/delivery pair is shown in the consistency outputs but is not counted in the DQA score
- The malaria pair is used only when it is chosen in the settings and the malaria indicators are in the data
- Ask: In your context, do patients commonly seek different services at different facilities?
-->
