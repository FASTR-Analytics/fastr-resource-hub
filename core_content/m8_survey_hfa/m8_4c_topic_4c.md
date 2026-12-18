---
marp: true
theme: fastr
paginate: true
---

## Answers that are not real answers

Some answer codes do not mean yes or no: **don't know**, **refused**, **not applicable**, **other**. The platform recognizes them from the questionnaire's answer labels.

- Test for yes directly: `x == 1`. Never `x != 2` ("not no"), which lets "don't know" count as yes.
- **Don't know** in a yes/no indicator is left out by default: the facility drops out of that indicator. A module setting can count it as "no" instead.
- **Not applicable** is currently counted as an answer, so `x == 1` counts it as "no". Use a filter to leave those facilities out.

> The **don't-know rate** and **missing-data rate** show how many facilities each indicator really rests on.

<!--
PRESENTER NOTES:
- Counting "don't know" as yes or no changes the result; this is the most common error in indicator code.
- The treatment of "not applicable" is being discussed with the HFA team; check before presenting.
- Handout: 07 Write and check indicator code.
-->
