---
marp: true
theme: fastr
paginate: true
---

## Four parallel chains, best fit wins

ANC1 is not the only entry point. FASTR runs the same back-calculation from **four different services**:

- **ANC1** → estimates pregnancies
- **Institutional delivery** → estimates live births
- **BCG** → estimates live births *(national only)*
- **Penta1** → estimates DPT-eligible infants

Each entry point produces a complete cascade. FASTR then compares the ANC1, delivery and Penta1 chains against UN World Population Prospects and **keeps the chain whose median ratio is closest to 1.0**. BCG is left out of this automatic choice and can only be chosen by hand. That selected chain is then applied uniformly to every indicator, so coverage estimates across the country are internally consistent.
