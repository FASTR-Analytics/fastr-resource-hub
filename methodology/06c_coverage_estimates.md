# Coverage estimates

## Background and purpose

### Objective of the module

Coverage estimation quantifies health service coverage by combining adjusted service volumes from the Health Management Information System (HMIS), population projections from the United Nations World Population Prospects (UN WPP), and household survey data. The survey data currently come mainly from the Demographic and Health Surveys (DHS) and the Multiple Indicator Cluster Surveys (MICS), and other nationally representative surveys can be added as they become available. The result is the share of the target population that received a given health service, a standardized measure of service reach for monitoring, comparison, and further analysis.

The work is split across two modules that always run in sequence:

- **Coverage denominators** (part 1) builds the target populations (denominators) in several ways, computes coverage with each of them, and picks one denominator chain for the whole analysis by comparing the chains with UN WPP.

- **Coverage estimates** (part 2) applies the chosen chain, or a chain the user forces instead, and extends survey coverage into years without a survey using trends in the HMIS data.

Together, the two modules convert administrative service volumes into coverage estimates that can be followed over time and compared across geographic levels.

### Analytical rationale

Health service coverage is a core metric for assessing health system performance and equity. The Data quality adjustments module produces adjusted service volumes, but these figures on their own do not say how far services reach the people they are meant for. Coverage estimates put service delivery in context by relating service volumes to population need.

The modules address four challenges:

- **Multiple data sources**: HMIS data are combined with survey data and UN population projections

- **Denominator uncertainty**: different ways of estimating target populations give different results, so several are built and compared

- **Temporal gaps**: surveys take place every three to five years; the modules project estimates for the years in between using HMIS trends

- **Subnational analysis**: coverage can be followed at national, regional, and district levels

### Key points

| Component | Details |
|-----------|---------|
| **Inputs** | Adjusted HMIS service volumes (national and subnational) from the Data quality adjustments module<br>Survey coverage data (DHS, MICS and other surveys) and UN WPP population data, imported by the platform as pinned copies |
| **Outputs** | **Coverage denominators**: target populations for every denominator option, coverage with every option, and the denominator the chosen chain assigns to each indicator<br>**Coverage estimates**: final coverage per indicator and year, with HMIS-based, survey, and projected survey values side by side |
| **Purpose** | Estimate health service coverage by relating service volumes to target populations, anchored to survey values and checked against UN population projections |

> **Reminder: HMIS input must be counts, not coverage %**
>
> Coverage estimation works by dividing the number of services delivered (the **count** flowing through the data quality modules) by a target-population denominator that the platform builds itself. If your original HMIS extract contained pre-calculated coverage rates instead of service counts, there is nothing for this module to compute — the count is the numerator, and the platform supplies the denominator. See [Data extraction](02_data_extraction.md) for what to pull from your HMIS.

---

## Analytical workflow

### Overview of analytical steps

#### Part 1: Coverage denominators

**Step 1: Load and prepare data sources**
The module loads the adjusted HMIS volumes, the survey data, and the UN WPP data for the country. HMIS volumes are summed from months to years, and the number of reporting months is kept. For each year, the survey value used to build denominators comes from the surveys carried out that year (DHS first, then other surveys, then MICS) and is carried forward until the next survey.

**Step 2: Calculate several denominator options**
Each HMIS entry-point service gives its own estimate of the target population. The service volume is divided by the survey coverage for that service. For example, if 10,000 women received ANC1 and the survey says ANC1 coverage is 80%, the estimated number of pregnancies is 10,000 ÷ 0.80 = 12,500. From that starting point, demographic rates (pregnancy loss, twins, stillbirths, neonatal and post-neonatal mortality) give the other target populations: deliveries, births, live births, infants eligible for DPT, and children eligible for measles vaccines. At national level, a further set of denominators is built from UN WPP population projections.

**Step 3: Calculate coverage for each denominator**
Coverage is the service volume divided by each denominator option, so every indicator gets several coverage estimates, one per denominator.

**Step 4: Choose one denominator chain**
At national level, the module compares each HMIS-based chain (ANC1, delivery, Penta1) with UN WPP for the same target populations (pregnancies, live births, infants eligible for DPT). For each chain it takes the median of the ratios between the chain's values and the UN WPP values, and it picks the chain whose median ratio is closest to 1.0. The comparison uses every year in which both the chain value and the UN WPP value exist, for all three target populations, so it is not limited to survey years. The BCG chain is national-only and is left out of this automatic choice; it can only be chosen by hand. UN WPP is the yardstick for the comparison and is never itself chosen as the denominator. Surveys are not used to choose the chain.

**Step 5: Apply the chain to every indicator and geography**
The chosen chain is used for all indicators and for admin area 2 and admin area 3 as well as national level, so one consistent source feeds every geography. If no UN WPP values overlap with any chain, the module uses the delivery chain and writes a warning in the run log.

**Step 6: Save outputs**
The module saves the target populations for every denominator option, coverage for every option together with the chosen chain's coverage (marked `best`) and the survey values, and a table of the denominator the chain assigns to each indicator at each level.

#### Part 2: Coverage estimates

**Step 1: Choose the denominator**
The module has one setting, **Denominator to use for all coverage calculations**. The default, `auto`, keeps the chain chosen by the Coverage denominators module. The other options (`anc1`, `delivery`, `bcg`, `penta1`) force that chain for every indicator and every geographic level.

**Step 2: Keep the chosen chain**
The module keeps the coverage rows of the chosen chain and sets the survey values aside. This gives one HMIS-based coverage value per indicator, year, and area.

**Step 3: Find the survey anchor**
For each area and indicator, the most recent survey value is the anchor for the projection.

**Step 4: Project survey coverage forward**
For each year after the last survey, the projection is the last survey value plus the change in HMIS-based coverage since the survey year: last survey value + (HMIS coverage this year − HMIS coverage in the survey year). This keeps the level set by the survey and follows the trend seen in the HMIS data.

**Step 5: Combine and save**
Each output row holds three values side by side: the HMIS-based coverage, the survey value where a survey took place that year, and the projected survey value. One file is saved per geographic level.

### Key decision points

**1. Choice of denominator chain**

The Coverage denominators module picks one chain by comparing the HMIS-based chains with UN WPP at national level, and that chain is used for every indicator and every geographic level. In the Coverage estimates module, the setting **Denominator to use for all coverage calculations** keeps this choice (`auto`) or forces another chain (`anc1`, `delivery`, `bcg`, or `penta1`). The choice decides whether all coverage figures rest on, for example, ANC1 visits or Penta1 doses. When the setting is `auto`, the output's `denominator` column says `best` and does not name the chain; the chain used is listed in the Coverage denominators output that gives the denominator per indicator, and in its run log.

**2. Gaps between surveys**

Household surveys are carried out at irregular intervals, typically every three to five years. To build denominators, the Coverage denominators module carries each survey value forward until the next survey, which assumes constant coverage in between. The Coverage estimates module then projects coverage forward with HMIS trends, so changes in service delivery show in the years without a survey.

**3. National and subnational data**

Subnational coverage needs both subnational HMIS volumes and subnational survey values:

- If the survey data hold no subnational values for the country, the analysis falls back to national level only. The subnational output files are still written, but empty.

- If an indicator has no subnational survey value in an area, the national value is **not** used in its place. No HMIS-based denominator can be built for that indicator there, and it does not appear in the subnational outputs.

- If the BCG chain is forced, there are no subnational results, because the BCG chain is computed at national level only.

Two survey fallbacks apply at every level: when skilled birth attendance (SBA) has no survey value, the delivery value is used, and when postnatal care for the mother (`pnc1_mother`) has none, the `pnc1` value is used.

**4. Demographic adjustments**

Each indicator has its own target population, such as pregnant women for antenatal care or surviving infants for vaccination. The modules move between target populations with demographic rates for pregnancy loss, twins, stillbirths, and mortality. These rates are settings of the Coverage denominators module, with default values that countries can replace with their own.

### Data processing and outputs

**Input integration**

The modules combine annual HMIS service volumes by area, survey coverage values carried forward between survey years, and UN WPP population projections for the country.

**Denominator construction**

From the relationship between HMIS service volumes and survey coverage, the module derives HMIS-implied denominators: the population size consistent with the services delivered and the coverage the survey found. Demographic rates then turn each one into the target population of every other indicator.

**Coverage calculation**

Coverage is calculated with every denominator option. The chain used in the final estimates is chosen by its closeness to UN WPP at national level. The gap between each coverage value and the survey value is also computed, for review only; it plays no part in the choice.

**Temporal projection**

For years after the most recent survey, coverage is projected by adding the HMIS-based change since the survey year to the last survey value.

---

### Analysis outputs and visualization

Coverage estimates are shown at three geographic levels:

**1. Coverage calculated from HMIS data (national)**

National coverage trends, comparing HMIS-based estimates with survey values.

![Coverage calculated from HMIS data at national level.](resources/default_outputs/Module4_1_Coverage_HMIS_National.png)

**2. Coverage calculated from HMIS data (admin area 2)**

Coverage at the first subnational level (**admin_area_2**), showing differences between regions.

![Coverage calculated from HMIS data at admin area 2 level.](resources/default_outputs/Module4_2_Coverage_HMIS_Admin2.png)

**3. Coverage calculated from HMIS data (admin area 3)**

Coverage at a finer subnational level (**admin_area_3**), for more local monitoring.

![Coverage calculated from HMIS data at admin area 3 level.](resources/default_outputs/Module4_3_Coverage_HMIS_Admin3.png)

**Interpretation guide**

The coverage charts show up to three series:

- **Survey-based estimate (when available)**: the DHS, MICS, or other survey value, shown in survey years
- **Projected survey estimate (when survey data is missing)**: the last survey value carried forward with HMIS trends
- **Coverage calculated from HMIS data**: service volume divided by the chosen denominator

Coverage is shown as a percentage. Values above 100% point to a denominator that is too small or to over-reporting.

---

## Detailed reference

This section describes how the two modules compute their results, for analysts who want to check the method or read the output files. The settings are set by an administrator in **Module defaults** in the platform. In the code, Coverage denominators is module `m005` (it needs the adjusted data from `m002`, Data quality adjustments) and Coverage estimates is module `m006` (it needs `m005`). Output files from `m005` start with `M5_` and those from `m006` with `M6_`.

### Settings

??? "Coverage denominators (`m005`) settings"

    | Setting in the platform | Code name | Default |
    |---|---|---|
    | Count value to use | `SELECTED_COUNT_VARIABLE` | Count (adjusted for outliers), `count_final_outliers` |
    | Level to calculate coverage for | `ANALYSIS_LEVEL` | National and admin area 2, `NATIONAL_PLUS_AA2` |
    | Pregnancy loss rate | `PREGNANCY_LOSS_RATE` | 0.03 |
    | Twin rate | `TWIN_RATE` | 0.015 |
    | Stillbirth rate | `STILLBIRTH_RATE` | 0.02 |
    | Neonatal mortality rate | `P1_NMR` | 0.03 |
    | Postneonatal mortality rate | `P2_PNMR` | 0.02 |
    | Infant mortality rate | `INFANT_MORTALITY_RATE` | 0.05 |
    | Under 5 mortality rate | `UNDER5_MORTALITY_RATE` | 0.07 |

    The count options are Count (unadjusted), Count (adjusted for outliers), Count (adjusted for completeness), and Count (adjusted for outliers and completeness). The level options are National only, National and admin area 2, and National, admin area 2, and admin area 3. Rates are proportions (0.03 = 3%, or 30 per 1,000). Country-specific rates can be taken from DHS reports, the UN Inter-agency Group for Child Mortality Estimation (UN IGME), or national vital statistics.

??? "Coverage estimates (`m006`) setting"

    | Setting in the platform | Code name | Default | Options |
    |---|---|---|---|
    | Denominator to use for all coverage calculations | `DENOMINATOR_CHAIN` | `auto` | `auto`, `anc1`, `delivery`, `bcg`, `penta1` |

    `auto` uses the chain chosen by Coverage denominators. Any other value forces that chain for every indicator and level; `bcg` gives national results only. The geographic levels come from the Coverage denominators run: Coverage estimates processes every level for which that run produced results.

### Input data

??? "Input files and survey source rules"

    **HMIS volumes** come from Data quality adjustments: `M2_adjusted_data_national.csv` and `M2_adjusted_data_admin_area.csv`. Monthly counts are summed to years, and the number of reporting months per year (`nummonth`) is kept.

    **Survey data** (`survey_data_unified.csv`) and **UN WPP data** (`population_estimates_only.csv`) are files pinned with the module. The platform fetches and checks them when the module is installed or updated and copies them into the run; nothing is downloaded while the module runs. Both are filtered to the country's ISO3 code. Survey values are proportions between 0 and 1. Survey years from 2000 to the current year are used.

    **Which survey value is used.** Two rules apply:

    - For the denominators, only surveys actually carried out in a given year count, in the order DHS, then other surveys, then MICS. Modelled estimates (WUENIC, UN IGME, UN WPP, or rows marked as modelled) are left out. The chosen value is carried forward until the next survey year.
    - For the survey points shown next to the coverage estimates, the order is DHS, then MICS, then other surveys, and modelled estimates are used only in a year with no real survey.

    Mortality rates from the survey data (neonatal and infant) follow one source for the whole series: DHS if the country has any, otherwise the next available source, usually UN IGME. They are used only for the UN WPP measles denominators (see below). Post-neonatal mortality is infant mortality minus neonatal mortality.

    **UN WPP variables** used: crude birth rate (`crudebr_unwpp`), total population (`poptot_unwpp`), and under-1 population (`totu1pop_unwpp`).

### Denominator calculations

#### The demographic cascade

Denominators follow the biological sequence from pregnancy to the target population of each service. With the default rates, 10,000 pregnancies give:

```
Pregnancies:                                   10,000
→ Deliveries (pregnancy loss 3%):              10,000 × (1 − 0.03)        =  9,700
→ Births (twins add births, twin rate 1.5%):    9,700 ÷ (1 − 0.5 × 0.015)  =  9,773
→ Live births (stillbirth 2%):                  9,773 × (1 − 0.02)         =  9,578
→ Eligible for DPT (neonatal mortality 3%):     9,578 × (1 − 0.03)         =  9,290
→ Eligible for measles 1 (post-neonatal 2%):    9,290 × (1 − 0.02)         =  9,105
```

The twin step increases the number: one delivery of twins gives two births. Chains that start lower in the cascade (delivery, BCG, Penta1) run the same steps in reverse to reach the earlier populations.

#### Chains built from HMIS services

Each chain starts from an HMIS count divided by the survey coverage of the same service, where coverage is a proportion between 0 and 1:

$$
d_{\text{entry}} = \frac{\text{count}_{\text{service}}}{\text{survey coverage}_{\text{service}}}
$$

The table shows the entry point of each chain and the target populations it produces. All chains are computed at every geographic level except BCG, which is national only.

| Chain | Entry point | Target populations produced |
|---|---|---|
| ANC1 (`danc1_`) | Pregnancies | pregnancy, delivery, birth, livebirth, dpt, measles1, measles2 |
| Delivery (`ddelivery_`) | Live births | livebirth, birth, pregnancy, dpt, measles1, measles2 |
| SBA (`dsba_`) | Live births | same as delivery |
| Live births (`dlivebirths_`) | Live births | livebirth, pregnancy, delivery, birth, dpt, measles1, measles2 |
| Penta1 (`dpenta1_`) | Infants eligible for DPT | dpt, livebirth, birth, pregnancy, measles1, measles2 |
| BCG (`dbcg_`, national only) | Live births | livebirth, birth, pregnancy, dpt, measles1, measles2 |

Every chain with a live-birth value also gets vitamin A and full immunization denominators (see below). Only the ANC1, delivery, Penta1, and BCG chains can be chosen for the final estimates.

??? "Formulas for the HMIS-based chains"

    With PL = pregnancy loss rate, TW = twin rate, SB = stillbirth rate, NMR = neonatal mortality rate, and PNMR = post-neonatal mortality rate (the module settings):

    **Moving down the cascade** (used by the ANC1 chain):

    $$
    \text{delivery} = \text{pregnancy} \times (1 - PL)
    $$

    $$
    \text{birth} = \frac{\text{delivery}}{1 - 0.5 \times TW}
    $$

    $$
    \text{livebirth} = \text{birth} \times (1 - SB)
    $$

    **Moving up the cascade** (used by the delivery, SBA, BCG, and Penta1 chains):

    $$
    \text{birth} = \frac{\text{livebirth}}{1 - SB}
    $$

    $$
    \text{pregnancy} = \frac{\text{birth} \times (1 - 0.5 \times TW)}{1 - PL}
    $$

    For the Penta1 chain, live births come first from the DPT-eligible population:

    $$
    \text{livebirth} = \frac{\text{dpt}}{1 - NMR}
    $$

    The live-births chain computes pregnancies directly as livebirth × (1 − 0.5 × TW) ÷ ((1 − SB) × (1 − PL)), which gives the same result, and then deliveries as pregnancy × (1 − PL).

    **Vaccination target populations** (all HMIS chains):

    $$
    \text{dpt} = \text{livebirth} \times (1 - NMR)
    $$

    $$
    \text{measles1} = \text{dpt} \times (1 - PNMR)
    $$

    $$
    \text{measles2} = \text{dpt} \times (1 - 2 \times PNMR)
    $$

??? "Formulas for the UN WPP denominators (national only)"

    UN WPP denominators (`dwpp_`) are built from population projections instead of service volumes:

    $$
    d_{\text{wpp-livebirth}} = \frac{\text{crude birth rate}}{1000} \times \text{total population}
    $$

    $$
    d_{\text{wpp-pregnancy}} = \frac{d_{\text{wpp-livebirth}}}{1 - SB} \times \frac{1 - 0.5 \times TW}{1 - PL}
    $$

    $$
    d_{\text{wpp-dpt}} = \text{under-1 population}
    $$

    $$
    d_{\text{wpp-measles1}} = \text{under-1 population} \times \left(1 - \frac{\text{NMR}_{\text{survey}}}{1000}\right)
    $$

    $$
    d_{\text{wpp-measles2}} = \text{under-1 population} \times \left(1 - \frac{\text{NMR}_{\text{survey}}}{1000}\right) \times \left(1 - \frac{2 \times \text{PNMR}_{\text{survey}}}{1000}\right)
    $$

    The measles formulas use the neonatal and post-neonatal mortality rates per 1,000 from the survey data, not the module settings. When a year has fewer than 12 months of HMIS data, the UN WPP denominators are scaled by months reported ÷ 12 so that they match the period the volumes cover.

??? "Vitamin A and full immunization denominators"

    For every live-birth denominator (from any chain, including UN WPP):

    $$
    d_{\text{vitaminA}} = d_{\text{livebirth}} \times (1 - \text{under-5 mortality rate}) \times 4.5
    $$

    $$
    d_{\text{fully immunized}} = d_{\text{livebirth}} \times (1 - \text{infant mortality rate})
    $$

    The factor 4.5 is the length in years of the vitamin A age range (6–59 months).

#### Which denominator each indicator uses

| Target population | Indicators |
|---|---|
| pregnancy | anc1, anc4 |
| livebirth | delivery, sba, bcg, pnc1, pnc1_mother |
| dpt | penta1, penta2, penta3, opv1, opv2, opv3, pcv1, pcv2, pcv3, rota1, rota2, ipv1, ipv2 |
| measles1 | measles1 |
| measles2 | measles2 |
| vitaminA | vitaminA |
| fully_immunized | fully_immunized |

Coverage is the HMIS count divided by the denominator, as a proportion. Years in which the count is zero give no coverage value.

A chain's own entry indicator is circular: ANC1 coverage measured against the ANC1 chain is simply the ANC1 survey value. These rows (for example `danc1_pregnancy` for `anc1`) are left out of the list of coverage by denominator. They remain in the `best` rows when the ANC1 chain is chosen automatically, and they are absent when the chain is forced by hand.

### Chain selection

??? "How the automatic choice works"

    $$
    \text{chosen chain} = \arg \min_{c} \left| \operatorname{median}_{t,p} \left( \frac{D_{c,p,t}}{D_{\text{wpp},p,t}} \right) - 1 \right|
    $$

    where $D_{c,p,t}$ is the national denominator of chain $c$ for target population $p$ in year $t$, $D_{\text{wpp},p,t}$ the matching UN WPP value, $c$ one of ANC1, delivery, or Penta1, and $p$ one of pregnancy, live birth, and DPT-eligible. Only pairs where both values are positive count, and all years where both exist are pooled.

    - BCG is left out because it is national only; it can still be forced.
    - UN WPP is the yardstick and cannot be chosen.
    - If there is no UN WPP denominator, or no chain overlaps with UN WPP, the delivery chain is used and a warning is written to the run log.
    - The gap between each coverage value and the survey value is computed for review only.
    - The run log prints each chain's median ratio and the chain chosen.

    In the combined results, the chosen chain's coverage is repeated under the label `best`, so that Coverage estimates can pick it without knowing which chain it is. `best` rows exist only for indicator-years with a survey value (observed or carried forward) for that indicator.

### Survey projection

??? "Projection formula"

    For each area, indicator, and denominator, let $t_s$ be the year of the last survey and $S_{t_s}$ its value. For each year $t > t_s$:

    $$
    \hat{C}_t = S_{t_s} + \left(C_{\text{HMIS},t} - C_{\text{HMIS},t_s}\right)
    $$

    In the survey year the projection equals the survey value. Years before the last survey have no projection. When HMIS coverage is missing in the survey year itself, the projection falls back to the last survey value plus the sum of the year-on-year HMIS changes since that year. If HMIS data only start a few years after the last survey, the survey value is carried over the gap years.

    The method keeps the level of the survey and follows the HMIS trend. It assumes the HMIS trend reflects real change in coverage, so it becomes less reliable further from the survey year and when HMIS data quality changes.

### Workflow execution steps

??? "Step-by-step run of both modules"

    **Coverage denominators (`m005`)**, for national level and then for each subnational level that has data:

    1. Load the HMIS volumes, survey data, and UN WPP data; filter to the country
    2. Check the subnational survey data and area names, and lower the analysis level when needed
    3. Sum HMIS counts to years; prepare survey values (carried forward) and UN WPP values
    4. Build every denominator, then the vitamin A and full immunization denominators
    5. Compute coverage for every indicator and denominator
    6. At national level, choose the chain automatically and apply it to all levels
    7. Save the denominators, combined results, and denominator-per-indicator table

    **Coverage estimates (`m006`)**, for each level with results:

    1. Read the combined results of Coverage denominators; skip levels with no rows
    2. Keep the `best` rows (with `auto`) or the rows of the forced chain
    3. Compute year-on-year changes in HMIS coverage
    4. Project the last survey value forward
    5. Combine HMIS coverage, survey values, and projections; fill gap years so each series is continuous
    6. Save one file per level, with an empty file for each level without data

### Output files

??? "Coverage denominators (`m005`) outputs"

    **`M5_denominators_national.csv`, `M5_denominators_admin2.csv`, `M5_denominators_admin3.csv`**

    Columns: `admin_area_1`, `admin_area_2` or `admin_area_3`, `year`, `denominator` (for example `danc1_livebirth`), `source_indicator` (for example `source_anc1`, `source_wpp`), `target_population` (for example `target_livebirth`), `value` (the estimated population). Rows start in 2016.

    **`M5_combined_results_national.csv`, `M5_combined_results_admin2.csv`, `M5_combined_results_admin3.csv`**

    Columns: `admin_area_1`, `admin_area_2` or `admin_area_3`, `year`, `indicator_common_id`, `denominator_best_or_survey`, `value`, `source`, `source_detail`.

    - `denominator_best_or_survey` is a denominator name (for example `ddelivery_livebirth` or `dwpp_dpt`), `best` (the chosen chain), or `survey` (a survey value)
    - `value` is coverage as a proportion (1 = 100%), or the survey value on `survey` rows
    - `source` and `source_detail` give the survey and its name or year on `survey` rows; they are empty on other rows

    Example:

    ```
    admin_area_1  year  indicator_common_id  denominator_best_or_survey  value
    Country_Name  2020  penta3               best                        0.853
    Country_Name  2020  penta3               survey                      0.842
    Country_Name  2020  penta3               ddelivery_dpt               0.853
    Country_Name  2020  penta3               dwpp_dpt                    0.821
    ```

    **`M5_selected_denominator_per_indicator.csv`**

    Columns: `indicator_common_id`, `denominator_national`, `denominator_admin2`, `denominator_admin3`. Each column gives the denominator the automatically chosen chain assigns to the indicator at that level (for example `danc1_pregnancy` for `anc1` when the ANC1 chain is chosen), or `NOT_AVAILABLE`. This file and the run log are where the chosen chain is recorded. Coverage denominators always makes the automatic choice; a chain forced in Coverage estimates does not change this file.

??? "Coverage estimates (`m006`) outputs"

    **`M6_coverage_estimation_national.csv`, `M6_coverage_estimation_admin2.csv`, `M6_coverage_estimation_admin3.csv`**

    | Column | Description |
    |--------|-------------|
    | `admin_area_1` | Country |
    | `admin_area_2` or `admin_area_3` | Subnational area (admin2 and admin3 files only) |
    | `year` | Calendar year |
    | `indicator_common_id` | Indicator code |
    | `denominator` | `best` when the setting is `auto`; otherwise the forced chain's denominator (for example `danc1_pregnancy`) |
    | `coverage_cov` | Coverage calculated from HMIS data |
    | `coverage_original_estimate` | Survey value in survey years |
    | `coverage_avgsurveyprojection` | Survey value projected with HMIS trends |
    | `survey_raw_source` | Survey source of the survey value (for example `dhs`, `mics`); empty on other rows |
    | `survey_raw_source_detail` | Survey name or year as given in the survey data; empty on other rows |

    All coverage values are proportions between 0 and 1, shown as percentages in the platform.

### Safeguards and troubleshooting

??? "Safeguards built into the modules"

    - **Country**: survey and UN WPP data are filtered to the country's ISO3 code. With no survey data for the country, the run goes on with UN WPP only, where available.
    - **Analysis level**: with no subnational survey data, the run falls back to national only. For admin area 3, HMIS admin area 3 names must match the subnational survey areas, otherwise the run falls back to admin area 2.
    - **Area names**: when HMIS and survey admin area 2 names do not match, admin area 2 is skipped. If the HMIS admin area 3 names match the survey areas instead, the analysis runs at admin area 3.
    - **Missing indicators**: the run log lists expected indicators missing from the HMIS data, and points out HMIS ids that differ only by case or punctuation (for example `OPV1`), since ids are read by exact name.
    - **Empty levels**: a level without data still gets its output files, empty but with the right columns.

??? "Troubleshooting common issues"

    **No subnational results**
    Check that subnational survey data exist for the country and that admin area names match between the HMIS and the survey data. The run log says which levels were skipped and why.

    **Coverage above 100% for many indicators**
    The denominator may be too small or the HMIS may over-count. Review the Data quality adjustments results, compare the chains in the combined results, and try forcing another chain.

    **An indicator is missing from the results**
    The indicator may have no survey value at that level, its HMIS id may not match the expected id, or (in `auto` mode) it may have no survey value at all, since `best` rows need one.

    **Projection is implausible (below 0% or above 100%)**
    Large swings in HMIS coverage carry straight into the projection. Check the HMIS series for the years after the last survey.

??? "Validation checks"

    After a run, check:

    1. Coverage values outside the plausible range (negative or above 100%)
    2. Gaps in the time series
    3. Whether `coverage_cov` and `coverage_avgsurveyprojection` follow similar trends
    4. Which chain was chosen, in the denominator-per-indicator file or the run log, and how far each chain's median ratio was from 1.0
    5. How much the results change when another chain is forced
    6. Whether subnational trends are consistent with national ones
    7. How projections compare with a new survey when one becomes available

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

<!-- SLIDE:m6_5b -->
## Coverage estimation

We've covered service utilization — what was reported and where the volumes are changing. Coverage estimation answers a different question: **what share of the target population actually received each service**.

FASTR builds coverage in two parts:

- First, it constructs and validates the denominator chains.
- Then it applies the chosen chain to compute coverage, and projects values between surveys.

Splitting the two parts lets the denominator chain be reviewed and overridden independently.
<!-- /SLIDE -->

<!-- SLIDE:m6_6 -->
## Service coverage estimation

![Coverage equation h:180](../resources/diagrams/coverage_equation.svg)

**Coverage** = services delivered ÷ target population

HMIS tells us how many services were delivered (numerator), but not the target population size (denominator). Standard HMIS coverage uses catchment populations, which are often inaccurate. Surveys (DHS/MICS) provide reliable coverage but only every ~5 or more years.
<!-- /SLIDE -->

<!-- SLIDE:m6_6b -->
## Our approach to service coverage analysis

Our approach derives and validates population denominators, significantly improving coverage estimates reported from HMIS systems.

In countries with accurate data, this approach helps identify subnational inequities and updates outdated estimates, while in countries with less precise data, the trends still provide valuable insights into performance.

We use these estimates to track recent trends and subnational disparities in the coverage of selected health services.
<!-- /SLIDE -->

<!-- SLIDE:m6_6c -->
## Two-part analytical process

The coverage estimation module operates in two sequential parts:

| Part | Components |
|------|------------|
| **Part 1: Coverage denominators** | Build candidate denominator chains by combining HMIS volumes with survey coverage at each entry point, then extending them with demographic rates. Compare the ANC1, delivery and Penta1 chains with UN WPP at national level and select the chain whose median ratio to UN WPP is closest to 1.0 (BCG can only be chosen by hand). |
| **Part 2: Coverage estimates** | Apply the selected chain to all indicators. Project survey values forward into post-survey years using HMIS year-on-year deltas. Generate final coverage estimates at national and subnational levels. |

<!--
PRESENTER NOTES:
- Coverage = services / target population - the challenge is knowing target population
- HMIS typically uses catchment populations which are often inaccurate
- Our approach: derive denominators from HMIS volumes and survey coverage, then choose one chain by comparing it with UN WPP
- Part 1 calculates the denominators and chooses the chain, Part 2 generates the estimates
- This enables tracking trends and subnational disparities in coverage
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_7 -->
## Service coverage example

![Coverage example ANC4+ h:420](../resources/diagrams/coverage_example_anc4.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_8 -->
## Denominators by service type

Each health indicator corresponds to a specific target population:

| Service | Target population (denominator) |
|---------|--------------------------------|
| ANC1, ANC4 | Pregnant women |
| Institutional delivery | Live births |
| BCG | Live births |
| Penta1, Penta3 | Infants surviving the neonatal period |
| Measles1, Measles2 | Infants also surviving the post-neonatal period |

<!--
PRESENTER NOTES:
- Different services have different target populations
- ANC: pregnant women (before delivery)
- Delivery, BCG: live births (at or shortly after birth)
- Penta vaccines: infants who survived neonatal period (first 28 days)
- Measles vaccines: those infants, further reduced by post-neonatal deaths
- Understanding target populations is key to choosing correct denominators
- Demographic adjustments convert one target population to another
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_9 -->
## Expected relationships which help with estimating denominators

![Denominator cascade flowchart](../resources/diagrams/denominator_cascade.svg)

<!--
PRESENTER NOTES:
Demographic cascade shows how populations transform through life stages
- Start with pregnancies → apply pregnancy loss → deliveries
- Deliveries → adjust for twins → births
- Births → subtract stillbirths → live births
- Live births → subtract neonatal deaths → DPT-eligible
- DPT-eligible → subtract post-neonatal deaths → Measles-eligible
- Each step uses a demographic rate set in the Coverage denominators module (defaults can be replaced with country values)
- This logic works in both directions (forward and backward)

Key formulas:
- Preg = Del/(1-PLR)
- Del = Preg*(1-PLR)
- TB = Del/(1-0.5*TWR)
- Del = TB*(1-0.5*TWR)
- TB = LB/(1-SBR)
- LB = TB*(1-SBR)
- Preg = (LB*(1-0.5*TWR))/((1-SBR)*(1-PLR))

At provincial level, we use all default values!
-->
<!-- /SLIDE -->



<!-- SLIDE:m6_10 -->
## Estimating denominators from ANC-1

Worked example. The survey says 80% of pregnant women receive ANC1. The HMIS reports 10,000 ANC1 visits in the period, so 10,000 ÷ 0.80 ≈ 12,500 pregnancies. From pregnancies, FASTR walks the cascade: pregnancies → deliveries (apply pregnancy-loss rate) → births (add twins) → live births (apply stillbirth rate) → infants eligible for DPT and measles (apply neonatal and post-neonatal mortality). Each rate is a module setting with a default value that can be replaced with the country's own figures. The chain ends with the population eligible for each downstream service (DPT, measles, vitamin A, full immunization) without needing to ask the survey for each one.

![Denominator cascade example h:340](../resources/diagrams/denominator_cascade_example.svg)

<!--
PRESENTER NOTES:
- Walk the example slowly: ANC1 visits → coverage rate → pregnancies → cascade steps
- The 80% is from the survey, the 10,000 is from HMIS — that's the marriage of the two data sources
- Each step's rate is country-specific; the numbers above the arrows in the diagram are illustrative
- End point with the default rates: ~11,613 children eligible for DPT vaccination (from 12,500 pregnancies)
- Numbers are illustrative — actual rates vary by country
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_11 -->
## Deriving denominators from entry points

Each HMIS indicator (ANC1, deliveries, BCG, Penta1) serves as an **entry point** for calculating denominators. From any entry point, the cascade derives other populations in both directions:

- **Forward:** Apply mortality/attrition rates to move down the cascade
  - *Example:* DPT-eligible → Measles1-eligible → Measles2-eligible
- **Backward:** Reverse mortality rates (add deaths back) to move up the cascade
  - *Example:* Penta1 → Live births → Births → Pregnancies

This gives us **multiple independent denominator estimates** for each target population. The platform then keeps one chain by comparing the ANC1, delivery and Penta1 chains with UN WPP.

<!--
PRESENTER NOTES:
- Each HMIS indicator can serve as an entry point for denominator calculation
- Cascade works in two directions - forward and backward
- Forward: apply mortality rates to get downstream populations
- Backward: reverse the logic (add deaths back) to get upstream populations
- Example: from Penta1, can estimate live births, then births, then pregnancies
- Multiple entry points give us multiple independent denominator estimates
- Having multiple estimates allows comparison; one chain is kept, the one closest to UN WPP
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_13 -->
## Denominator selection methodology

FASTR builds **four candidate denominator chains**, each anchored on a different HMIS entry-point service (ANC1, deliveries, BCG, Penta1). For each chain, the platform:

1. **Back-calculates the entry-point population** by combining the HMIS service volume with the most recent survey coverage for that service. (Example: ANC1 volume ÷ ANC1 survey coverage → estimated pregnancies.)
2. **Extends through the demographic cascade** using country-specific parameters — pregnancy loss, stillbirth, neonatal and post-neonatal mortality — to derive the other target populations a chain needs (live births, surviving infants, etc.).

To pick between the ANC1, delivery and Penta1 chains, the platform compares each to **UN World Population Prospects (UN WPP)** at national level, over every year where both exist, and selects the chain whose median ratio to UN WPP is closest to 1.0. The BCG chain is national-only, so it is left out of the automatic choice and can only be chosen by hand.

**One chain, applied uniformly.** The chosen chain is then used for all indicators and all geographic levels.

**User override.** In the Coverage estimates module, an analyst can override the auto-selection with the setting **Denominator to use for all coverage calculations** (`anc1`, `delivery`, `bcg`, or `penta1`) if programmatic considerations argue for a different choice.

<!--
PRESENTER NOTES:
- The selection logic lives in m005's select_best_chain() function.
- UN WPP is the *anchor* used to compare chains; surveys are NOT the selection criterion.
- Median ratio closest to 1.0 = chain whose calculated population matches UN WPP most closely on average.
- The ratios pool every year where both the chain and UN WPP values exist, for pregnancies, live births and DPT-eligible infants. BCG is not part of the automatic choice.
- One chain applies to ALL indicators in the analysis — not different chains per indicator.
- Same chain applies to ALL geographic levels (national, admin2, admin3).
- Users can manually override via the DENOMINATOR_CHAIN parameter in m006.
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_14 -->
## Coverage output: National trends

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Coverage national h:320](../resources/default_outputs/Module4_1_Coverage_HMIS_National.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**What you see:** Line chart showing coverage over time. Black = survey, Gray = HMIS-derived, Red = projected.

**Formula:** Coverage % = (services / target population) × 100

**Interpretation:** Compare HMIS and survey values — large gaps suggest denominator issues. Projected values extend surveys using HMIS trends.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_14b -->
<!-- _class: output -->
## Coverage output: Subnational comparison

<div class="output-layout">
<div class="output-viz">

![Coverage subnational h:320](../resources/default_outputs/Module4_2_Coverage_HMIS_Admin2.png)

</div>
<div class="output-text">

**What you see:** Coverage estimates by subnational area, enabling geographic comparison.

**Formula:** Coverage % = (services / target population) × 100

**Interpretation:** Identify low-coverage areas for prioritization. Coverage >100% suggests denominator underestimate or double-counting.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_19 -->
## Coverage module: Configuration parameters

<div style="font-size: 0.8em;">

| Parameter | Description |
|-----------|-------------|
| **Count value to use** | Which adjusted count to use for coverage calculation |
| **Level to calculate coverage for** | Geographic levels for coverage estimation: national, provincial (admin area 2), or district (admin area 3) |
| **Pregnancy loss rate** | Proportion of pregnancies ending in loss before delivery |
| **Twin rate** | Proportion of deliveries resulting in twins |
| **Stillbirth rate** | Proportion of births that are stillbirths |
| **Neonatal mortality rate** | Deaths in first 28 days per live birth |
| **Postneonatal mortality rate** | Deaths from 28 days to 1 year per live birth |
| **Infant mortality rate** | Deaths before age 1 per live birth |
| **Under 5 mortality rate** | Deaths before age 5 per live birth |

</div>

Country-specific mortality rates may be obtained from DHS reports, UN IGME, or national vital statistics.

<!--
PRESENTER NOTES:
- Configuration parameters control denominator calculations
- Count variable: which adjusted data to use (default: adjusted for outliers)
- Analysis levels: national, provincial, district - choose based on data quality
- Demographic rates: defaults provided (e.g. neonatal 0.03, post-neonatal 0.02, infant 0.05, under-5 0.07) but should use country-specific values
- Sources for rates: DHS reports, UN IGME estimates, national vital statistics
- Mortality rates affect denominator calculations significantly
- Higher mortality = smaller surviving population denominators
-->
<!-- /SLIDE -->

<!-- ═══════════════════════════════════════════════════════════════════════════
     CONDENSED SLIDES: Methods + Interpretation Combined
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m6_s3 -->
## What is coverage?

In plain language, **coverage** tells you what share of the people who needed a service actually received it. It is a percentage: services delivered divided by the target population, times 100.

A high coverage means the system is reaching most of who it should. A low coverage means people who needed the service did not get it — either it was not available, not accessible, or not used.

---

## Coverage: the denominator problem

The numerator is easy — it's what facilities report in DHIS2. But the **denominator** (how many people needed the service) is not in DHIS2. Without it, you can count services delivered but you cannot say what share of the population that represents.

![Coverage equation h:280](../resources/diagrams/coverage_equation.svg)

---

## Denominators by service type

The denominator is not one number — it is a different group for every service. ANC measures against pregnancies, BCG against live births, Penta against surviving infants.

<div style="font-size: 0.85em;">

| Service | Target population (denominator) |
|---|---|
| **ANC1, ANC4** | Pregnant women in the period |
| **Skilled delivery** | Live births |
| **Postnatal care — mother** | Live births |
| **BCG (at birth)** | Live births |
| **PENTA1, PENTA3** | Surviving infants in the age-eligible cohort |
| **Measles 1 (9 months)** | Surviving infants aged 9–12 months |
| **PNC1 — newborn** | Live births |

</div>

---

## How FASTR deduces the denominator

FASTR works back up the chain to estimate the target population from what facilities already report.

**Example.** A survey says 80% of pregnant women receive ANC1. The HMIS reports 10,000 ANC1 visits. So there are roughly **10,000 ÷ 0.80 = 12,500 pregnancies** in that period.

From the pregnancy count, the demographic cascade gives deliveries, live births, and surviving infants — using country-specific rates for pregnancy losses, stillbirths, twins and infant mortality.

![The denominator calculation chain h:220](../resources/diagrams/denominator_cascade_example.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_s3c -->
## Service coverage example: ANC4+

What goes into the coverage rate for one indicator. **Numerator** = the number of pregnant women with four or more antenatal visits, taken directly from DHIS2. **Denominator** = the total number of pregnancies in the population over the same period.

The numerator is easy: facilities report it every month. The denominator is the hard part: DHIS2 does not hold a count of pregnancies. Without a defensible denominator the coverage percentage is meaningless.

The next few slides explain how FASTR builds that denominator from the data it does have.

![Coverage formula for ANC4+ h:280](../resources/diagrams/coverage_example_anc4.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_s3f -->
## Four entry points and one yardstick

FASTR builds the denominator from the data it does have. Four chains anchor on a routine HMIS service whose coverage is known from surveys; UN demographic projections serve as the yardstick.

- **ANC1** → back-calculates pregnancies
- **Institutional delivery** → back-calculates live births
- **BCG immunization** → back-calculates live births *(national only, chosen by hand only)*
- **Penta1 immunization** → back-calculates DPT-eligible infants
- **UN World Population Prospects** → national projections of births and infants, used to compare the chains *(never chosen as the denominator)*

Each chain produces a complete denominator cascade for every other indicator. FASTR compares the ANC1, delivery and Penta1 chains with UN WPP and keeps the closest — see the next slides.
<!-- /SLIDE -->

<!-- SLIDE:m6_s3ga -->
## Using demographic relationships to estimate denominators

Once you have one entry point — for example, the number of pregnancies from ANC1 — you can chain demographic ratios to work out the target population for every other service. Each arrow in the cascade is a rate set in the module, with a default that can be replaced by national figures (DHS, UN IGME, vital statistics):

- Pregnancies → live births uses pregnancy loss, twin and stillbirth rates
- Live births → infants eligible for DPT uses neonatal mortality
- DPT-eligible infants → measles-eligible children uses post-neonatal mortality

Combine the chain and FASTR can back out the denominator for any service from any single input.
<!-- /SLIDE -->

<!-- SLIDE:m6_s3h -->
## Expected relationships which help with estimating denominators

![Denominator cascade flowchart](../resources/diagrams/denominator_cascade.svg)
<!-- /SLIDE -->

<!-- SLIDE:m6_s3j -->
## Four parallel chains, best fit wins

ANC1 is not the only entry point. FASTR runs the same back-calculation from **four different services**:

- **ANC1** → estimates pregnancies
- **Institutional delivery** → estimates live births
- **BCG** → estimates live births *(national only)*
- **Penta1** → estimates DPT-eligible infants

Each entry point produces a complete cascade. FASTR then compares the ANC1, delivery and Penta1 chains against UN World Population Prospects and **keeps the chain whose median ratio is closest to 1.0**. BCG is left out of this automatic choice and can only be chosen by hand. That selected chain is then applied uniformly to every indicator, so coverage estimates across the country are internally consistent.
<!-- /SLIDE -->

<!-- SLIDE:m6_s3g -->
## How FASTR estimates coverage

Putting the pieces together, FASTR estimates coverage in three steps:

1. **Build denominators multiple ways.** Back-calculate target populations from each routine HMIS entry point (ANC1, institutional delivery, BCG, Penta1) by combining service volumes with survey coverage values. *Example: 10,000 ANC1 visits at a surveyed coverage of 80% imply ~12,500 pregnancies.* In parallel, derive denominators from UN demographic projections.

2. **Select the best chain.** Compare the denominators of the ANC1, delivery and Penta1 chains with the UN-projected ones, year by year. The chain whose median ratio sits closest to 1.0 is kept and applied uniformly across all indicators.

3. **Project coverage forward.** Anchor to the last available survey value and apply year-over-year HMIS trends to extend coverage estimates into post-survey years.

> Surveys anchor the back-calculation; UN WPP arbitrates between chains; HMIS trends carry the estimate forward.
<!-- /SLIDE -->

<!-- SLIDE:m6_s4 -->
## Coverage output: National trends

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Coverage national h:320](../resources/default_outputs/Module4_1_Coverage_HMIS_National.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**What you see:** Line chart showing coverage over time. Black = survey, Gray = HMIS-derived, Red = projected.

**Formula:** Coverage % = (services / target population) × 100

**Interpretation:** Compare HMIS and survey values - large gaps suggest denominator issues. Projected values extend surveys using HMIS trends.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_s4b -->
<!-- _class: output -->
## Coverage output: Subnational comparison

<div class="output-layout">
<div class="output-viz">

![Coverage subnational h:320](../resources/default_outputs/Module4_2_Coverage_HMIS_Admin2.png)

</div>
<div class="output-text">

**What you see:** Coverage estimates by subnational area, enabling geographic comparison.

**Formula:** Coverage % = (services / target population) × 100

**Interpretation:** Identify low-coverage areas for prioritization. Coverage >100% suggests denominator underestimate or double-counting.

</div>
</div>

<!--
PRESENTER NOTES:
- Two outputs shown: national trends and subnational comparison
- National: compare HMIS (gray), survey (black), projected (red)
- Gap between HMIS and survey indicates denominator accuracy
- Subnational: identify geographic disparities for prioritization
- Coverage >100%: denominator too small or services double-counted
- Coverage very low: denominator too large or under-reporting
- Use these outputs to inform program planning and resource allocation
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_s6 -->
## What the FASTR pipeline adds on top of DHIS2

DHIS2 holds the data; FASTR turns it into the analyses you've just seen. Three additions, matching the three sub-topics of this section:

- **Quality-adjusted volumes.** Outliers and reporting gaps are corrected before any analysis runs, so the trends, changes, and disruptions you read reflect service delivery — not data noise.
- **Disruption detection.** Service volumes are compared against the expected rhythm of each indicator (long-term trend + seasonality). Real drops and surpluses are flagged automatically; one-month noise is not.
- **Coverage with a derived denominator.** Denominators are back-calculated from HMIS entry points and benchmarked against UN World Population Prospects, giving a more defensible coverage figure than relying on catchment populations alone.

The same pipeline runs every quarter, so countries get findings on a routine rhythm rather than waiting for a one-off analysis.
<!-- /SLIDE -->

<!-- SLIDE:m6_s7 -->
## Key takeaway

> "FASTR will not give you all the answers, but it can tell you **where to look**."

**What FASTR can do:**

- Analyze service use and coverage trends across subnational areas and over time
- Assess service readiness of PHCs and get timely feedback from facility managers
- Identify 'red flags' or signals that need prompt follow-up

**This data allows you to:**

- **Guide resources** to programs, services, or districts that are lagging
- **Make course corrections** when programs aren't achieving intended results
- **Identify positive deviants** to learn from
- **Understand root causes** by triangulating with other data sources
<!-- /SLIDE -->

<!-- SLIDE:m6_20 -->
## What the FASTR pipeline adds on top of DHIS2

DHIS2 holds the data; FASTR turns it into the analyses you've just seen. Three additions, matching the three sub-topics of this section:

- **Quality-adjusted volumes.** Outliers and reporting gaps are corrected before any analysis runs, so the trends, changes, and disruptions you read reflect service delivery — not data noise.
- **Disruption detection.** Service volumes are compared against the expected rhythm of each indicator (long-term trend + seasonality). Real drops and surpluses are flagged automatically; one-month noise is not.
- **Coverage with a derived denominator.** Denominators are back-calculated from HMIS entry points and benchmarked against UN World Population Prospects, giving a more defensible coverage figure than relying on catchment populations alone.

The same pipeline runs every quarter, so countries get findings on a routine rhythm rather than waiting for a one-off analysis.
<!-- /SLIDE -->

<!-- SLIDE:m6_21 -->
## Key takeaway

> "FASTR will not give you all the answers, but it can tell you **where to look**."

**What FASTR can do:**

- Analyze service use and coverage trends across subnational areas and over time
- Assess service readiness of PHCs and get timely feedback from facility managers
- Identify 'red flags' or signals that need prompt follow-up

**This data allows you to:**

- **Guide resources** to programs, services, or districts that are lagging
- **Make course corrections** when programs aren't achieving intended results
- **Identify positive deviants** to learn from
- **Understand root causes** by triangulating with other data sources
<!-- /SLIDE -->
