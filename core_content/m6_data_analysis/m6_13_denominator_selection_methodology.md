---
marp: true
theme: fastr
paginate: true
---

## Denominator selection methodology

FASTR builds **four candidate denominator chains**, one per HMIS entry point (ANC1, deliveries, BCG, Penta1). For each chain, the platform:

1. **Back-calculates the entry-point population**: HMIS volume ÷ latest survey coverage (e.g. ANC1 volume ÷ ANC1 coverage → pregnancies)
2. **Extends through the demographic cascade** with country parameters to get the other target populations

The ANC1, delivery and Penta1 chains are compared with **UN World Population Prospects (UN WPP)** at national level. The chain whose median ratio to UN WPP is closest to 1.0 is applied to all indicators and levels. BCG can only be chosen by hand.

**User override:** the Coverage estimates setting **Denominator to use for all coverage calculations** replaces the automatic choice.

<!--
PRESENTER NOTES:
- The selection logic lives in m005's select_best_chain() function.
- Cascade parameters: pregnancy loss, stillbirth, neonatal and post-neonatal mortality.
- UN WPP is the *anchor* used to compare chains; surveys are NOT the selection criterion.
- Median ratio closest to 1.0 = chain whose calculated population matches UN WPP most closely on average.
- The ratios pool every year where both the chain and UN WPP values exist, for pregnancies, live births and DPT-eligible infants. BCG is national-only and not part of the automatic choice.
- The cascade derives the other populations a chain needs: live births, surviving infants, etc.
- One chain applies to ALL indicators in the analysis — not different chains per indicator.
- Same chain applies to ALL geographic levels (national, admin2, admin3).
- Override values: `anc1`, `delivery`, `bcg`, or `penta1`. Analysts override the automatic choice when programmatic considerations argue for a different chain (DENOMINATOR_CHAIN parameter in m006).
-->
