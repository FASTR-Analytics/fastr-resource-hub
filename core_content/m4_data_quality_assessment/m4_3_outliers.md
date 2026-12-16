---
marp: true
theme: fastr
paginate: true
---

## Outliers

The presence of outliers examines whether a data point in a series of values is extreme (either abnormally high or low) in relation to others in the series.

Outliers can be the result of changes in programmatic activities (such as an intensified campaign) or can be data quality problems.

For the FASTR analysis, we identify values that are far from the usual volume of services reported by the facility. Most flagged values are suspiciously high; an unusually low value can also be flagged, but only if the count is still above 100.

<!--
PRESENTER NOTES:
- The presence of outliers examines whether a data point in a series of values is extreme (either abnormally high or low) in relation to others in the series
- Outliers can be the result of changes in programmatic activities (such as an intensified campaign) or can be data quality problems
- For the FASTR analysis, outliers are values far from the usual volume of services reported by the facility. Most flagged values are unusually high; an unusually low value can also be flagged, but only if the count is still above 100
- Outliers are identified by assessing the within-facility variation in monthly reporting for each indicator
- An outlier is defined as: a value more than 10 times the median absolute deviation (MAD) away from the facility's median value for the indicator, OR a value that makes up more than 80% of the facility's volume for that indicator over the trailing 12 months
- AND for which: the volume is not missing and the volume is greater than 100
-->
