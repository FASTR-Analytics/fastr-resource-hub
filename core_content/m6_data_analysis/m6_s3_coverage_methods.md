---
marp: true
theme: fastr
paginate: true
---

## What is coverage?

In plain language, **coverage** tells you what share of the people who needed a service actually received it. It is a percentage: services delivered divided by the target population, times 100.

A high coverage means the system is reaching most of who it should. A low coverage means people who needed the service did not get it — either it was not available, not accessible, or not used.

---

## Coverage: the denominator problem

The numerator is easy — it's what facilities report in DHIS2. But the **denominator** (how many people needed the service) is not in DHIS2. Without it, you can count services delivered but you cannot say what share of the population that represents.

![Coverage equation](../../resources/diagrams/coverage_equation.svg)

---

## Denominators by service type

The denominator is not one number: it is a different group for every service.

| Service | Target population (denominator) |
|---|---|
| **ANC1, ANC4** | Pregnant women in the period |
| **Skilled delivery, BCG (at birth), PNC1 (first postnatal visit), PNC1 mother, PNC1 newborn** | Live births |
| **PENTA1, PENTA3** | Surviving infants in the age-eligible cohort |
| **Measles 1 (9 months)** | Surviving infants aged 9–12 months |

Postnatal care follows the DHS and MICS definition: a check within two days of birth. PNC1 mother and PNC1 newborn are compared with the share of mothers and of newborns checked in that time. PNC1 is used where mothers and newborns are not recorded separately, and is compared with the mothers' survey value.

---

## How FASTR deduces the denominator

**Example.** A survey says 80% of pregnant women receive ANC1, and the HMIS reports 10,000 ANC1 visits: so there are about **10,000 ÷ 0.80 = 12,500 pregnancies** in that period. The demographic cascade then gives deliveries, live births and surviving infants, using country rates for pregnancy loss, stillbirths, twins and infant mortality.

![The denominator calculation chain](../../resources/diagrams/denominator_cascade_example.svg)

<!--
PRESENTER NOTES:
- FASTR works back up the chain to estimate the target population from what facilities already report.
-->
