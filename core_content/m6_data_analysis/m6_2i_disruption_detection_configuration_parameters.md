---
marp: true
theme: fastr
paginate: true
---

## Disruption detection: parameters

Set in Results → Module defaults; applies to packages generated afterward.

| Parameter | Description |
|-----------|-------------|
| **Count variable** | Outlier-adjusted (default) or unadjusted |
| **Fourier seasonality terms (K)** | Default 2; 3–4 for campaigns |
| **Posterior draws** | Default no; yes is much slower |
| **Zero handling** | Default all; also none, auto / strict, detect |
| **Exclude pre-launch months** | Default yes |
| **Closure grace (months)** | Default 0 (off) |

<!--
PRESENTER NOTES:
- Most countries run with the defaults. The two settings worth a conversation are the zero policy (does your DHIS2 auto-fill zeros?) and Fourier K for campaign indicators.
- Count variable: unadjusted or outlier-adjusted (default). Completeness-imputed counts are refused because the module models reporting gaps itself.
- Fourier K: sine/cosine pairs. Default 2 (annual + semi-annual); 3–4 for campaigns (vitamin A).
- Posterior draws: yes = calibrated credible bands at district level. They make the run about ten times slower and matter only when district-level bands will be used for decisions; for routine national and provincial monitoring the default is fine.
- Zero handling: all = every zero is a real report (default); none = zeros are missing; auto / strict = a zero is real only if another indicator was reported that month; detect = chosen from the data.
- Exclude pre-launch months: ignore months before a facility's first report, so new facilities are not counted as silent before they opened.
- Closure grace: drop months more than N after a facility's last report (presumed closed). For systems where many facilities go permanently dark, otherwise leave it off.
-->
