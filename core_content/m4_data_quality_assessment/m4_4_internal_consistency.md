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

Program indicators with a predictable relationship are examined to determine whether the expected relationship exists between them. In other words, this process examines whether the observed relationship between the indicators, as shown in the reported data, is that which is expected.

<div class="columns">
<div>

| Indicator pair | Expected relationship |
|----------------|----------------------|
| ANC1 / ANC4 | Ratio should be ≥ 0.95 |
| Penta1 / Penta3 | Ratio should be ≥ 0.95 |
| BCG / Facility delivery | Within 30% (≥0.7 and ≤1.3) |
| Confirmed malaria / Treated with ACT (optional) | Within 10% (≥0.9 and ≤1.1) |

We expect the number of pregnant women receiving a first ANC visit will always be higher than the number of pregnant women receiving a fourth ANC visit.

BCG is a birth dose vaccine so we expect that these indicators will be equal. However, we recognize there may be more variability in this predicted relationship thus we set a range of within 30%.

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
- BCG vs deliveries allows 30% tolerance because not all births happen in facilities
- The BCG/delivery pair is shown in the consistency outputs but is not counted in the DQA score
- The malaria pair is used only when it is chosen in the settings and the malaria indicators are in the data
- Ask: In your context, do patients commonly seek different services at different facilities?
-->
