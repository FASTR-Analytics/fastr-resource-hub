---
marp: true
theme: fastr
paginate: true
---

## Disruption detection: parameters

**Note:** Set in Results → Module defaults; applies to results packages generated afterward.

<div style="font-size: 0.75em;">

| Parameter | Description |
|-----------|-------------|
| **Count variable** | Unadjusted or outlier-adjusted (default). Completeness-imputed counts are refused |
| **Fourier seasonality terms (K)** | Sine/cosine pairs. Default 2 (annual + semi-annual); 3–4 for campaigns (vitamin A) |
| **Posterior draws** | Yes = calibrated credible bands at district level, much slower. Default no |
| **Zero handling** | all = every zero is a real report (default); none = zeros are missing; auto / strict = a zero is real only if another indicator was reported that month; detect = chosen from the data |
| **Exclude pre-launch months** | Ignore months before a facility's first report. Default yes |
| **Closure grace (months)** | Drop months more than N after a facility's last report (presumed closed). Default 0 (off) |

</div>

<!--
PRESENTER NOTES:
- Most countries run with the defaults. The two settings worth a conversation are the zero policy (does your DHIS2 auto-fill zeros?) and Fourier K for campaign indicators.
- Posterior draws make the run about ten times slower. They matter only when district-level bands will be used for decisions; for routine national and provincial monitoring the default is fine.
- Completeness-imputed counts are refused because the module models reporting gaps itself.
- Excluding pre-launch months means new facilities are not counted as silent before they opened.
- Closure grace is for systems where many facilities go permanently dark, otherwise leave it off.
-->
