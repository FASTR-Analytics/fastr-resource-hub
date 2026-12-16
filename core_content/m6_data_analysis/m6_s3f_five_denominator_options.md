---
marp: true
theme: fastr
paginate: true
---

## Four entry points and one yardstick

FASTR builds the denominator from the data it does have. Four chains anchor on a routine HMIS service whose coverage is known from surveys; UN demographic projections serve as the yardstick.

- **ANC1** → back-calculates pregnancies
- **Institutional delivery** → back-calculates live births
- **BCG immunization** → back-calculates live births *(national only, chosen by hand only)*
- **Penta1 immunization** → back-calculates DPT-eligible infants
- **UN World Population Prospects** → national projections of births and infants, used to compare the chains *(never chosen as the denominator)*

Each chain produces a complete denominator cascade for every other indicator. FASTR compares the ANC1, delivery and Penta1 chains with UN WPP and keeps the closest — see the next slides.
