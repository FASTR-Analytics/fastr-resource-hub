---
marp: true
theme: fastr
paginate: true
---

## Indicator completeness

Indicator completeness checks whether facilities that should report an indicator actually do. It looks at specific data elements, not just whether the monthly form was submitted.

**Definition:** Percentage of facilities reporting each month out of facilities expected to report.
- A facility is "reporting" if there is a non-missing value for the indicator that month
- A facility is "expected to report" if it has reported any volume for that indicator at least once in the period analyzed

Higher and stable completeness improves data reliability.

<div style="background: #E8F4F3; border-left: 4px solid #1A8A8A; padding: 0.5em 1em; font-size: 0.75em; margin-top: 0.5em;">

**Notes on completeness:**

- High completeness does not mean the HMIS covers all service delivery in the country: some services are delivered outside facilities, and some facilities may not report.
- Where DHIS2 does not store zeros, indicator completeness may be underestimated if many facilities have low volumes for an indicator.

</div>
