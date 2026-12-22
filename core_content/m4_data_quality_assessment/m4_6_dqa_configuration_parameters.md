---
marp: true
theme: fastr
paginate: true
---

## DQA module: configuration parameters

- **Proportion threshold for outlier detection**: proportional-contribution threshold for flagging a facility-month as an outlier
- **Minimum count threshold for consideration**: minimum count for a facility-month to be considered an outlier
- **Number of MADs**: a value is an outlier if it is more than X median absolute deviations (MAD) from the facility's median for the indicator
- **Indicators subjected to DQA**: indicators assessed for outliers and completeness and included in the DQA score
- **Consistency pairs used**: indicator pairs used for consistency (expected ratio ranges are fixed in the module)
- **Admin level used to join facilities to corresponding geo-consistency**: admin level at which consistency is assessed (default admin_area_3)

<!--
PRESENTER NOTES:
- An administrator sets these parameters in **Module defaults** (under **Results**); they apply to every results package generated afterward
- Default values work well for most contexts but can be customized
- MAD multiplier of 10 is conservative - only flags extreme outliers
- Minimum count of 100 prevents low-volume facilities from being over-flagged
- Consistency pairs can be modified based on which indicators you're analyzing
-->
