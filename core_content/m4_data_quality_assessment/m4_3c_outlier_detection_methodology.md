---
marp: true
theme: fastr
paginate: true
---

## Outlier detection methodology

Outliers are identified by assessing the within-facility variation in monthly reporting for each indicator.

An outlier is defined as:

A value more than **10 times the median absolute deviation (MAD)** away from the facility's median value for the indicator (above or below), **OR** a value that makes up **more than 80%** of the facility's volume for that indicator over the trailing 12 months

**AND** for which:

- The volume is **not missing**
- The volume is **greater than 100**

<!--
PRESENTER NOTES:
- For the FASTR analysis, the time period considered for identifying outliers using the MAD approach spans the entire dataset. This means that if the dataset includes five years of data, the median value for each indicator will be calculated across the entire five-year period
- For the FASTR analysis, the proportional approach uses a trailing 12-month window: each month's count is compared with the total of that month and the 11 months before it. At the start of the data, where fewer months exist, the total covers only the months available
- The MAD rule measures the distance from the median in both directions, so a month far below the facility's usual level can be flagged too. The count floor of 100 keeps most low months out: a low month is flagged only at facilities whose usual volume is high
- Missing data from a DHIS2 system can be due to non-reporting or reporting of zero services delivered (zeros are often not stored in DHIS2). We cannot distinguish between missing due to non-reporting and missing due to reporting zero services. As such, missing values are excluded from the analysis
- We restrict outlier detection to service volumes greater than 100 as this helps in focusing on meaningful, stable, and operationally significant data. It reduces noise due to small volume volatility and focuses on more impactful outliers (e.g. large volumes are likely to have more significant implications of the analysis)
-->
