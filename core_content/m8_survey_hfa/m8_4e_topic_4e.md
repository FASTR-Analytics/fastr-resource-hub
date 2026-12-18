---
marp: true
theme: fastr
paginate: true
---

## Check weights and settings before generating results

The HFA module runs when a results package is generated with HFA data. Three settings in **Module defaults** shape the results:

| Setting | Default | Effect |
|---|---|---|
| **Use sample weights for calculations** | Off | When off, every facility counts the same, even if weights were uploaded |
| **How to treat "Don't know" (-99) responses in binary indicators** | Treated as missing | The facility is left out of that indicator |
| **Stop script if any single indicator fails** | Off | Indicators whose code cannot run are skipped; the rest are computed |

> If the sample was designed with weights, switch weights on before generating the package.

<!--
PRESENTER NOTES:
- With weights on, a facility without a weight counts with a weight of 1.
- The sampling stratum is stored but not used yet: no confidence intervals.
- Settings cannot be changed in the Generate window; change Module defaults first, then generate a new package.
- Handout: 09 Generate HFA results.
-->
