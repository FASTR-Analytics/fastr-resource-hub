# Disruption detection

## Background and purpose

In plain language, the module asks two questions about every health facility, every month. First, did the facility send its report? Second, when it did report, how many services did it deliver compared with what it usually delivers at that time of year? A national or district total can go down because some facilities did not report, or because the facilities that reported delivered fewer services, and only the second is a disruption in services. To keep the two apart, each month the module compares the reported numbers with the expected numbers for the same facilities only, so a facility that did not report is left out of both sides. A month is flagged when the reported number is clearly below or above what was expected, and the flag is a prompt to find out what happened in that month.

### Objective of the module

The Disruption detection module identifies months in which the volume of a health service was unusually low or unusually high compared with what the facilities that reported that month would normally deliver. It replaces the control-chart and panel-regression method that FASTR used until 2026, described briefly at the end of this page.

The module fits a two-part Bayesian model to facility-level monthly data. One part models whether each facility reports in a given month. The other part models how much service a facility delivers when it does report. Keeping these two questions separate is the central idea: a drop in the national total can come from facilities going silent, from facilities delivering less, or from both, and only the second is a service disruption.

For every indicator, month and geographic area, the module produces an observed volume, an expected volume, a 95% credible interval around that expectation, and a flag when the observed volume falls outside the interval.

### Analytical rationale

Aggregated service volumes move for many reasons: seasonality, long-term trend, facilities opening or closing, facilities that stop submitting reports for a few months, and genuine changes in service delivery. Earlier approaches modeled the aggregated series directly, so a month in which a tenth of facilities failed to report looked the same as a month in which every facility delivered a tenth less.

Modeling at facility level resolves this. The expected volume for a month is built only from the facilities that actually reported that month, so observed and expected are compared on the same set of facilities. A reporting gap does not create a false disruption, and a true decline among reporting facilities is not hidden by the arrival of a new reporter.

Facility-level modeling also handles heterogeneity. A facility random effect lets each facility have its own baseline level, so a large hospital and a small health post are each compared with their own history rather than with a national average.

### Key points

| Component | Details |
|-----------|---------|
| **Inputs** | Facility-level adjusted volumes from the Data quality adjustments module (`M2_adjusted_data.csv`)<br>Raw HMIS (`hmis_ISO3.csv`), only to attach administrative levels to facilities |
| **Outputs** | `M11_disruptions_analysis_admin_area_1.csv` to `_4.csv`: observed, expected, 95% credible bounds, reporting and service gaps, and deficit/surplus flags by indicator, month and area<br>`M11_disruptions_analysis.csv`: observed, expected and the two gaps at the deepest administrative level, without credible bounds, so the platform can add them up to any level |
| **Purpose** | Detect real changes in service delivery among reporting facilities, separately from changes in reporting completeness |
| **Prerequisite** | Data quality adjustments module |
| **Method** | Two-part Bayesian latent-intensity model (Bernoulli reporting model and negative binomial service model) fitted with INLA |

The model was developed by Mustapha Wasseja and integrated into the platform as module `m011`.

---

## Analytical workflow

### Overview of analytical steps

The module runs once per indicator at facility level, then aggregates the results to each administrative level. No separate model is fitted per province or district.

1. **Load the adjusted data.** Facility-level monthly counts come from the Data quality adjustments module. The count used is either the unadjusted count or the count adjusted for outliers. Completeness-imputed counts are deliberately refused: this module models reporting gaps itself, so it must see them in the data.

2. **Build the facility-by-month grid.** For each indicator, every facility is paired with every month in the period. A cell is marked as reported when a value is present and as not reported otherwise. Months before a facility's first-ever report are dropped by default, so a facility that opened partway through the period is not counted as silent before it existed.

3. **Apply the zero policy.** Some HMIS instances store an explicit zero when a facility reported no activity; others auto-fill zero when nothing was submitted. A configurable rule decides which zeros are real reports and which are reclassified as missing.

4. **Fit the reporting model (Part 1).** A Bernoulli model on the full grid estimates, for each facility and month, the probability that the facility reports. The model includes a linear time trend, Fourier seasonality terms and a facility random effect.

5. **Fit the service model (Part 2).** A negative binomial model on the reporting cells only estimates the latent service intensity for each facility and month, with the same trend, seasonality and facility effect.

6. **Aggregate to administrative levels.** For each area and month, the expected volume is the sum of the modeled intensities over the facilities that reported that month. The observed volume is the sum of their reported values. The 95% credible interval is built from the same facilities.

7. **Flag deviations.** A month is flagged as a deficit when the observed volume is below the lower bound of the interval and as a surplus when it is above the upper bound.

8. **Decompose the gap.** Two further expectations are computed over all facilities, reporting or not, to split the shortfall against a full-reporting counterfactual into a reporting part and a service part.

9. **Write outputs.** One file per administrative level, plus one file at the deepest level with the columns that can be added up. All are rewritten after every indicator so that a failure late in a long run loses nothing already computed.

### Key decision points

**Count variable**

The default is the outlier-adjusted count. The unadjusted count is available for instances where the outlier adjustment is not trusted. Counts imputed for completeness are not offered because they fill in the gaps the module exists to model.

**Seasonality terms**

Seasonality is represented by pairs of sine and cosine terms. The default of two pairs captures an annual and a semi-annual cycle. Indicators with sharp campaign spikes, such as vitamin A supplementation, may need three or four pairs.

**Zero policy**

Five settings are available. `all` treats every zero as a real report of zero activity and is the default. `none` treats every zero as missing. `auto` keeps a zero as real only when the facility submitted at least one other indicator that month, and `strict` additionally requires that other indicator to be greater than zero, for systems that auto-fill zeros across all indicators at once. `detect` chooses among `all`, `auto` and `strict` from the share and pattern of zeros in the data.

**New and closed facilities**

Pre-launch months are excluded by default. A grace window for presumed closure can also be set: grid months more than N months after a facility's last-ever report are dropped, while the first N silent months still count as non-reporting so that a genuine reporting collapse remains visible. This is off by default because trailing silence is ambiguous.

**Credible intervals at fine levels**

By default the interval for an area is the sum of the facility-level interval bounds. This is fast and slightly conservative, and it becomes approximate at district level and below. Joint posterior draws give properly calibrated intervals at every level, at roughly ten times the run time and a much larger memory footprint.

### Analysis outputs and visualization

The platform offers one band-chart metric per administrative level, and two metrics that work at any level. Labels below are as shown in the platform.

| Metric | Output file | Preset visualizations |
|--------|-------------|-----------------------|
| Bayesian disruption detection — observed vs expected with 95% CI, National | `M11_disruptions_analysis_admin_area_1.csv` | Disruptions chart by indicator |
| Same metric, Admin area 2 | `M11_disruptions_analysis_admin_area_2.csv` | Disruptions chart by indicator and Admin Area 2; for one Admin Area 2; for one indicator by Admin Area 2 |
| Same metric, Admin area 3 | `M11_disruptions_analysis_admin_area_3.csv` | Disruptions chart by indicator and Admin Area 3 for one Admin Area 2; for one Admin Area 3 |
| Same metric, Admin area 4 | `M11_disruptions_analysis_admin_area_4.csv` | Disruptions chart by indicator and Admin Area 4 for one Admin Area 3; for one Admin Area 4 |
| Difference between observed and expected services (%) | `M11_disruptions_analysis.csv` | Service disruption tables by Admin Area 2, 3 and 4; service disruption maps by Admin Area 2 and 3 |
| Observed and expected services | `M11_disruptions_analysis.csv` | None; for custom tables and charts |

The disruptions chart shows the observed volume as a solid black line and the expected volume as a dashed black line, over a grey band for the 95% credible interval. Where the observed line rises above the band the area between them is shaded green; where it falls below the band it is shaded red. For indicators where an increase is unfavorable, such as deaths, the colors can be reversed with the chart option **Invert red/green for surplus/deficit**, which is off by default.

The percentage difference is (observed − expected) / expected, summed over the areas and months shown. Its table and map presets cover the last quarter by default and are colored at 5%, 10% and 20% below or above expected. These color steps are fixed thresholds: whether a difference lies outside the credible interval is shown only by the disruptions chart.

---

## Detailed reference

### Configuration parameters

Parameters are set in **Results → Module defaults** and apply to every results package generated afterward.

| Parameter | Options | Default | Purpose |
|-----------|---------|---------|---------|
| `SELECTEDCOUNT` | `count_final_none`, `count_final_outliers` | `count_final_outliers` | Count variable to model. Completeness-imputed counts are rejected. |
| `FOURIER_K` | integer | `2` | Number of sine/cosine pairs for seasonality. Raise to 3 or 4 for campaign-style indicators. |
| `USE_POSTERIOR_DRAWS` | yes / no | no | Joint posterior draws (500 samples) for calibrated subnational credible intervals. Slower and memory-heavy on large countries. |
| `ZEROS_REAL` | `all`, `detect`, `auto`, `strict`, `none` | `all` | How explicit zeros are treated. |
| `EXCLUDE_PRELAUNCH` | yes / no | yes | Drop grid months before a facility's first-ever report. |
| `POSTCLOSURE_GRACE` | integer months | `0` (off) | Drop grid months more than N months after a facility's last-ever report. |

### Input specifications

**`M2_adjusted_data.csv`** (from the Data quality adjustments module): one row per facility, indicator and month, with the adjusted count columns. Only the key columns and the selected count column are read, because the file can exceed 80 million rows.

**`hmis_ISO3.csv`**: used only to look up the administrative levels of each facility. The module detects the deepest `admin_area_N` column present and produces rollups up to that level.

### Output specifications

The four per-level files share the same columns, with one or more area columns in front:

| Column | Meaning |
|--------|---------|
| `admin_area_1` … `admin_area_4` | Area identifiers for the level of the file |
| `indicator_common_id` | Indicator |
| `period_id` | Month, as YYYYMM |
| `observed` | Sum of reported values over facilities that reported that month |
| `expected` | Sum of the modeled service intensity over the same facilities |
| `ppi_lwr`, `ppi_upr` | Lower and upper bounds of the 95% credible interval of `expected` |
| `expected_full` | Sum of the modeled intensity over all facilities in the area, reporting or not |
| `expected_as` | Sum of intensity weighted by the probability of reporting, over all facilities |
| `gap_reporting` | `expected_full − expected_as`: shortfall attributable to non-reporting |
| `gap_service` | `expected_as − observed`: shortfall attributable to service change |
| `flag_deficit` | 1 when `observed < ppi_lwr` |
| `flag_surplus` | 1 when `observed > ppi_upr` |
| `mean_p` | Mean modeled probability of reporting across facilities in the area |
| `n_facilities` | Number of facilities that reported that month |

Levels that do not exist in the country's data receive an empty file with the same columns.

A fifth file, `M11_disruptions_analysis.csv`, is at the deepest level the country's data has (admin area 4, or admin area 3 when there is no admin area 4). It holds only the columns that can be added up: `observed`, `expected`, `expected_full`, `expected_as`, `gap_reporting`, `gap_service` and `n_facilities`. The platform sums it to any level for the two metrics that are not tied to one level. The credible bounds, flags and `mean_p` stay in the per-level files, because they are computed for each level and cannot be added up from a finer one.

### Statistical model

Let $f$ index facilities and $t$ index months.

**Part 1, reporting.** Whether facility $f$ reports in month $t$ is modeled as

$$
\text{reported}_{f,t} \sim \text{Bernoulli}(p_{f,t}), \qquad
\text{logit}(p_{f,t}) = \alpha + \beta\, z_t + \sum_{k=1}^{K}\left(a_k \sin\tfrac{2\pi k m_t}{12} + b_k \cos\tfrac{2\pi k m_t}{12}\right) + u_f
$$

where $z_t$ is the standardized time index, $m_t$ the calendar month, $K$ the number of Fourier pairs, and $u_f$ an independent facility random effect.

**Part 2, service.** For the cells where a report exists, the count is modeled as

$$
y_{f,t} \sim \text{NegBin}(\mu_{f,t}, \phi), \qquad
\log(\mu_{f,t}) = \alpha' + \beta' z_t + \sum_{k=1}^{K}\left(a'_k \sin\tfrac{2\pi k m_t}{12} + b'_k \cos\tfrac{2\pi k m_t}{12}\right) + v_f
$$

with its own facility random effect $v_f$ and an overdispersion parameter $\phi$. The negative binomial family accommodates the extra-Poisson variation typical of facility counts.

**Priors and fitting.** Both facility random effects use a penalized-complexity prior on their precision, with $P(\sigma > 1) = 0.01$. Both models are fitted with integrated nested Laplace approximation (INLA), which gives posterior marginals without Markov chain Monte Carlo sampling and makes a per-facility model feasible on tens of thousands of facilities.

**Expected baseline and interval.** For an area $A$ and month $t$, with $R_{A,t}$ the set of facilities in $A$ that reported in $t$:

$$
\text{expected}_{A,t} = \sum_{f \in R_{A,t}} \tilde\mu_{f,t}
$$

where $\tilde\mu_{f,t}$ is the posterior median of $\mu_{f,t}$. The default interval sums the facility-level 2.5% and 97.5% quantiles over the same set. With joint posterior draws, 500 samples of $\mu$ are summed within each area and month and the 2.5% and 97.5% quantiles of those sums are taken instead.

**Gap decomposition.** For every grid cell, including non-reporting months, a predicted intensity $\hat\mu_{f,t}$ is rebuilt from the fixed effects and the facility effect. Then

$$
\text{expected\_full}_{A,t} = \sum_{f \in A} \hat\mu_{f,t}, \qquad
\text{expected\_as}_{A,t} = \sum_{f \in A} \tilde p_{f,t}\,\hat\mu_{f,t}
$$

and the two gaps follow as defined in the output table. The flags are always computed against `expected`, never against these counterfactuals.

### Interpretation

- A month with `flag_deficit = 1` means that the facilities that reported delivered less than the lower bound of the expected volume, after allowing for trend, seasonality and facility differences. Because observed and expected cover the same facilities, the flag is not caused by facilities going silent. It is a signal to investigate, not proof of a decline: the interval describes uncertainty about the expected volume, not the range in which reported counts normally fall, so ordinary month-to-month variation can also produce a flag.
- A month with `flag_surplus = 1` is the opposite case, for example a campaign or a catch-up.
- A month inside the band is not flagged and should not be read as a signal, even if the raw total moved.
- A large `gap_reporting` next to a small `gap_service` means the shortfall in the raw total is mostly missing reports, a data quality issue rather than a service one.
- `mean_p` tracks reporting completeness as the model sees it.

The last months of the series deserve caution for a different reason: late reports arrive after the analysis is run, so the most recent observed values can be revised upward in a later package.

### Usage notes

- **Run time and memory.** Each indicator fits two models at facility level. On a large network a run takes several hours. The default marginal-sum interval is the practical choice for routine packages; joint draws are better reserved for a targeted analysis of a few indicators.
- **Robustness.** An indicator that fails to converge or has degenerate data is skipped with a message in the generation log, and the run continues. Outputs are flushed after every indicator.
- **Choosing the zero policy.** Look at the share of zeros in the adjusted data and at whether all-zero facility-months span many indicators at once. If zeros are rare, `all` is right. If the system fills zeros wholesale, use `strict` or let `detect` choose.
- **Relation to the data quality modules.** Because the module models reporting itself, it must be fed counts that still contain the reporting gaps. Running it on completeness-imputed counts would make every month look fully reported and remove the information Part 1 needs.

### Further reading

- Rue, H., Martino, S. and Chopin, N. (2009). Approximate Bayesian inference for latent Gaussian models by using integrated nested Laplace approximations. *Journal of the Royal Statistical Society: Series B*, 71(2), 319–392.
- Simpson, D., Rue, H., Riebler, A., Martins, T. G. and Sørbye, S. H. (2017). Penalising model component complexity: a principled, practical approach to constructing priors. *Statistical Science*, 32(1), 1–28.

---

## Earlier method (control charts, used until 2026)

Until 2026, FASTR detected disruptions with control charts and panel regression applied to service volumes added up by province or district. That method was replaced by the Bayesian model described above because it modeled the area total rather than each facility. Missing reports were filled in and then modeled with the rest, so a month in which some facilities did not report could look like a drop in services, and deviations were judged against fixed thresholds rather than against the uncertainty of the model. Results from the two methods are not directly comparable: disruption figures in reports produced with the earlier method should not be set side by side with figures from the Disruption detection module. The code of the earlier method remains in the history of the [FASTR-Analytics/modules](https://github.com/FASTR-Analytics/modules) repository, as module `m003`.

| | Earlier method | Bayesian method |
|---|---|---|
| **Unit modeled** | District or province total | Each facility |
| **Missing reports** | Filled in, then modeled | Modeled as a separate question |
| **Expected volume** | Trend + season on the total | Trend + season + each facility's own level |
| **Uncertainty** | Fixed thresholds | 95% credible interval |
| **A facility stops reporting** | Looks like a drop | Removed from both sides of the comparison |

---

<!--
////////////////////////////////////////////////////////////////////
//                                                                //
//   _____ _     _____ ____  _____    ____ ___  _   _ _____ _   _ //
//  / ____| |   |_   _|  _ \| ____|  / ___/ _ \| \ | |_   _| \ | |//
//  | (___ | |     | | | | | | |__   | |  | | | |  \| | | | |  \| |//
//   \___ \| |     | | | | | |  __|  | |  | | | | . ` | | | | . ` |//
//   ____) | |___ _| |_| |_| | |____ | |__| |_| | |\  | | | | |\  |//
//  |_____/|_____|_____|____/|______| \____\___/|_| \_| |_| |_| \_|//
//                                                                //
//            Edit workshop slides below this line                //
//                                                                //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m6_2e -->
<!-- _class: output -->
## The Bayesian way: two questions per facility

<div class="output-layout">
<div class="output-viz">

![Two questions per facility w:640](../resources/diagrams/disruption_bayes_two_questions.svg)

</div>
<div class="output-text">

**Question 1:** did this facility report this month? Asked for every facility and every month.

**Question 2:** when it reports, how much does it deliver? Asked only for the months with a report.

**Why separate them:** a low total can come from facilities going silent or from facilities delivering less. Only the second is a service disruption.

</div>
</div>

<!--
PRESENTER NOTES:
- This is the Disruption detection module in the platform. It replaced the earlier control-chart method in 2026.
- The model works facility by facility, month by month, then adds up to province and district. No separate model per area.
- Question 1 is a yes/no model of reporting. Question 2 is a count model of service volume, fitted only where a report exists.
- Each facility gets its own baseline level, so a hospital and a health post are each compared with their own history.
- Trend and season are in both questions, so a dry-season dip or a slow national rise is not called a disruption.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2f -->
## How the expected volume is built

For each area and month, the model compares expected and reported volume for **only the facilities that reported that month**.

<div style="font-size: 0.9em;">

| | Earlier approach | Bayesian approach |
|---|---|---|
| **Unit modeled** | District or province total | Each facility |
| **Missing reports** | Filled in, then modeled | Modeled separately |
| **Expected volume** | Trend + season on the total | Trend + season + facility level |
| **Uncertainty** | Fixed thresholds | 95% credible band |
| **Facility stops reporting** | Looks like a drop | Removed from both sides |

</div>

<!--
PRESENTER NOTES:
- For each area and month, the model adds up the expected volume of only the facilities that reported that month, and compares it with what those same facilities actually reported.
- Missing reports are modeled as a separate question; the expected volume includes each facility's own level.
- The key line is the last one. When a facility stops reporting, the old model saw a drop in the total. The new model drops that facility from both observed and expected for that month, so the comparison stays like for like.
- "Credible band": the range that holds the expected volume with 95% probability, given the data. It describes how sure the model is about the expected volume, not where every reported count must fall. Observed outside the band is a signal to look at; inside is not flagged.
- The band is wider for small areas and low-volume indicators, which is right: less data, less certainty.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2g -->
<!-- _class: output -->
## Reading the Bayesian disruptions chart

<div class="output-layout">
<div class="output-viz">

![Bayesian disruptions chart h:300](../resources/diagrams/disruption_bayes_chart.svg)

</div>
<div class="output-text">

**What you see:** observed volume (solid line), expected volume (dashed line), and the 95% credible band (grey).

**What it shows:** red where observed falls below the band, a deficit; green where it rises above, a surplus. Inside the band is normal variation.

**Interpretation:** a red stretch means the facilities that reported delivered less than expected. Ask what happened in those months: stock-outs, strikes, insecurity, a campaign elsewhere.

</div>
</div>

<!--
PRESENTER NOTES:
- Illustrative chart, drawn with the platform's colors. In the platform: Results packages → the disruptions chart with 95% credible band, at national level or by admin area 2, 3 or 4.
- A single red month is worth a look; several red months in a row are the pattern to act on.
- For indicators where an increase is bad (stillbirths, deaths), the colors are not swapped automatically: tick **Invert red/green for surplus/deficit** in the chart settings. It is off by default.
- The last months can change: late reports arrive after the package is generated.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2h -->
<!-- _class: output -->
## Reporting gap or service gap?

<div class="output-layout">
<div class="output-viz">

![Reporting gap vs service gap h:300](../resources/diagrams/disruption_bayes_gaps.svg)

</div>
<div class="output-text">

**What you see:** three bars for one area and month: what was expected if every facility had reported, what was expected given who usually reports, and what was observed.

**What it shows:** the first step down is the **reporting gap**, missing reports. The second is the **service gap**, a real change in delivery.

**Interpretation:** a large reporting gap is a data problem to fix with the facilities. A large service gap is a program question.

</div>
</div>

<!--
PRESENTER NOTES:
- These two gaps are in the module output (gap_reporting, gap_service) for every area and month, next to the observed and expected values.
- Also in the output: mean_p, the average chance of reporting in the area that month. It tracks completeness as the model sees it.
- Practical order: check the reporting gap first. If it explains most of the shortfall, go back to data quality before asking the program why services fell.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_2i -->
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
<!-- /SLIDE -->

<!-- SLIDE:m6_s2c -->
<!-- _class: output -->
## Disruption detection (Bayesian): what to look at

<div class="output-layout">
<div class="output-viz">

![Bayesian disruptions chart h:300](../resources/diagrams/disruption_bayes_chart.svg)

</div>
<div class="output-text">

**What you see:** observed (solid) vs expected (dashed) with a grey 95% band, for the facilities that reported each month.

**What it shows:** red below the band is a deficit among reporting facilities, not missing reports. Green above is a surplus.

**Interpretation:** several red months in a row are the pattern to act on. Check the reporting gap first, then ask the program what happened.

</div>
</div>

<!--
PRESENTER NOTES:
- Condensed version of m6_2e to m6_2h. The model asks two questions per facility: did it report, and how much did it deliver when it did.
- Because expected and observed use the same facilities each month, a facility going silent does not show as a disruption.
- In the platform: Disruption detection.
-->
<!-- /SLIDE -->
