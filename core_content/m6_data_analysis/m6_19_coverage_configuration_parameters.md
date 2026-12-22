---
marp: true
theme: fastr
paginate: true
---

## Coverage: configuration parameters

<div style="font-size: 0.8em;">

| Parameter | Description |
|-----------|-------------|
| **Count value to use** | Which adjusted count to use |
| **Level to calculate coverage for** | National, provincial (admin area 2) or district (admin area 3) |
| **Pregnancy loss rate** | Share of pregnancies lost before delivery |
| **Twin rate** | Share of deliveries resulting in twins |
| **Stillbirth rate** | Share of births that are stillbirths |
| **Neonatal mortality rate** | Deaths in first 28 days per live birth |
| **Postneonatal mortality rate** | Deaths from 28 days to 1 year per live birth |
| **Infant mortality rate** | Deaths before age 1 per live birth |
| **Under 5 mortality rate** | Deaths before age 5 per live birth |

</div>

<!--
PRESENTER NOTES:
- Configuration parameters control denominator calculations
- Count variable: which adjusted data to use for the coverage calculation (default: adjusted for outliers)
- Analysis levels: national, provincial, district - choose based on data quality
- Demographic rates: defaults provided (e.g. neonatal 0.03, post-neonatal 0.02, infant 0.05, under-5 0.07) but should use country-specific values
- Sources for country-specific rates: DHS reports, UN IGME estimates, national vital statistics
- Mortality rates affect denominator calculations significantly
- Higher mortality = smaller surviving population denominators
-->
