---
marp: true
theme: fastr
paginate: true
---

## Coverage: configuration parameters

| Parameter | Description |
|-----------|-------------|
| **Count value to use** | Adjusted count to use |
| **Level to calculate coverage for** | National, provincial or district |
| **Pregnancy loss rate** | Pregnancies lost before delivery |
| **Twin rate** | Deliveries resulting in twins |
| **Stillbirth rate** | Births that are stillbirths |
| **Neonatal mortality rate** | Deaths in first 28 days |
| **Postneonatal mortality rate** | Deaths from 28 days to 1 year |
| **Infant mortality rate** | Deaths before age 1 |
| **Under 5 mortality rate** | Deaths before age 5 |

<!--
PRESENTER NOTES:
- Configuration parameters control denominator calculations
- Count variable: which adjusted data to use for the coverage calculation (default: adjusted for outliers)
- Analysis levels: national, provincial (admin area 2), district (admin area 3) - choose based on data quality
- Rates are shares: of pregnancies (loss), of deliveries (twins), of births (stillbirths); mortality rates are per live birth
- Demographic rates: defaults provided (e.g. neonatal 0.03, post-neonatal 0.02, infant 0.05, under-5 0.07) but should use country-specific values
- Sources for country-specific rates: DHS reports, UN IGME estimates, national vital statistics
- Mortality rates affect denominator calculations significantly
- Higher mortality = smaller surviving population denominators
-->
