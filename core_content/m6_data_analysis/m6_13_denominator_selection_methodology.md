---
marp: true
theme: fastr
paginate: true
---

## Denominator selection methodology

FASTR builds **four candidate denominator chains**, one per HMIS entry point (ANC1, deliveries, BCG, Penta1). For each chain, the platform:

1. **Back-calculates the entry-point population**: HMIS volume ÷ latest survey coverage for that service (e.g. ANC1 volume ÷ ANC1 coverage → pregnancies)
2. **Extends through the demographic cascade** with country parameters (pregnancy loss, stillbirth, neonatal and post-neonatal mortality) to get the other target populations

It compares the ANC1, delivery and Penta1 chains with **UN World Population Prospects (UN WPP)** at national level, over every year where both exist, and keeps the chain whose median ratio to UN WPP is closest to 1.0. The BCG chain is national-only, so it can only be chosen by hand.

**One chain, applied uniformly** to all indicators and all geographic levels.

**User override.** In the Coverage estimates module, the setting **Denominator to use for all coverage calculations** (`anc1`, `delivery`, `bcg`, or `penta1`) replaces the automatic choice.

<!--
PRESENTER NOTES:
- The selection logic lives in m005's select_best_chain() function.
- UN WPP is the *anchor* used to compare chains; surveys are NOT the selection criterion.
- Median ratio closest to 1.0 = chain whose calculated population matches UN WPP most closely on average.
- The ratios pool every year where both the chain and UN WPP values exist, for pregnancies, live births and DPT-eligible infants. BCG is not part of the automatic choice.
- The cascade derives the other populations a chain needs: live births, surviving infants, etc.
- One chain applies to ALL indicators in the analysis — not different chains per indicator.
- Same chain applies to ALL geographic levels (national, admin2, admin3).
- Analysts override the automatic choice when programmatic considerations argue for a different chain (DENOMINATOR_CHAIN parameter in m006).
-->
