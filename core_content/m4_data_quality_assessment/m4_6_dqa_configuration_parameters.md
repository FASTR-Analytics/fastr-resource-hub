---
marp: true
theme: fastr
paginate: true
---

## DQA module: configuration parameters

| Parameter | Description |
|-----------|-------------|
| **Proportion threshold for outlier detection** | Adjusts the threshold for proportional contribution to flag a facility-month as an outlier |
| **Minimum count threshold for consideration** | Defines the minimum count required for a facility-month to be considered an outlier |
| **Number of MADs** | Outliers are defined as observations more than X times the median absolute deviation (MAD) away from the facility's median value for the indicator |
| **Indicators subjected to DQA** | Defines which indicators are included for assessment of outliers and completeness for inclusion in the DQA score |
| **Consistency pairs used** | Defines which indicator pairs are used for consistency analysis (the expected ratio ranges are fixed in the module) |
| **Admin level used to join facilities to corresponding geo-consistency** | Defines the administrative level at which consistency is assessed (default admin_area_3) |

<!--
PRESENTER NOTES:
- An administrator sets these parameters in **Module defaults** (under **Results**); they apply to every results package generated afterward
- Default values work well for most contexts but can be customized
- MAD multiplier of 10 is conservative - only flags extreme outliers
- Minimum count of 100 prevents low-volume facilities from being over-flagged
- Consistency pairs can be modified based on which indicators you're analyzing
-->
