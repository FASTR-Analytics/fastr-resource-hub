---
marp: true
theme: fastr
paginate: true
---

## Using demographic relationships to estimate denominators

Once you have one entry point — for example, the number of pregnancies from ANC1 — you can chain demographic ratios to work out the target population for every other service. Each arrow in the cascade is a rate set in the module, with a default that can be replaced by national figures (DHS, UN IGME, vital statistics):

- Pregnancies → live births uses pregnancy loss, twin and stillbirth rates
- Live births → infants eligible for DPT uses neonatal mortality
- DPT-eligible infants → measles-eligible children uses post-neonatal mortality

Combine the chain and FASTR can back out the denominator for any service from any single input.
