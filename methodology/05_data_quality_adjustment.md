# Data quality adjustment

## Background and purpose

### Objective of the module

The Data Quality Adjustment module addresses two common limitations of routine health facility data: extreme values resulting from reporting or data entry errors (**outliers**) and gaps arising from incomplete reporting (**missing data**). Rather than excluding affected observations, the module replaces these values with statistically derived estimates informed by each facility’s historical reporting patterns.

The adjustment process applies time-series smoothing methods that draw on observed trends and seasonality within facility-level data. Rolling averages and facility-specific historical profiles are used to correct anomalous values while preserving underlying service delivery patterns.

To support transparency and analytical flexibility, the module generates four parallel datasets: unadjusted data, data with outlier corrections only, data with missing values imputed only, and data with both adjustments applied. This allows users to assess the sensitivity of results to different data quality assumptions and select the dataset most appropriate for their analytical purpose.

### Analytical rationale

Routine health management information system (HMIS) data frequently contain reporting errors and gaps that can distort observed trends and obscure underlying patterns in service delivery. Extreme values may create artificial spikes in service volumes, while incomplete reporting can result in apparent declines that reflect data quality issues rather than true changes in service provision. These limitations are particularly consequential when HMIS data are used for performance tracking, comparison across geographic units, or trend analysis.

By systematically addressing outliers and missing data prior to analysis, this module improves the consistency and interpretability of HMIS data. This helps ensure that subsequent analytical outputs are based on observed service delivery patterns rather than artifacts introduced by reporting variability or data quality constraints.

### Key points

| Component | Details |
|-----------|---------|
| **Inputs** | Raw HMIS data (`hmis_ISO3.csv`)<br>Outlier flags from the Data quality assessment module (`M1_output_outliers.csv`)<br>Completeness flags from the Data quality assessment module (`M1_output_completeness.csv`) |
| **Outputs** | Facility-level adjusted data (`M2_adjusted_data.csv`)<br>Subnational aggregated data (`M2_adjusted_data_admin_area.csv`)<br>National aggregated data (`M2_adjusted_data_national.csv`)<br>Exclusion metadata (`M2_low_volume_exclusions.csv`) |
| **Purpose** | Replace outlier values and fill missing data using facility-specific historical patterns; produces four adjustment scenarios (none, outliers only, completeness only, both) |

---

## Analytical workflow

### Overview of analytical steps

The module applies a standardized, multi-step process to adjust routine health facility data while preserving underlying service delivery patterns:

**Step 1: Load and prepare data**
The module integrates three inputs: reported facility-level service volumes (`hmis_ISO3.csv`), outlier flags identifying anomalous values (`M1_output_outliers.csv` from the Data quality assessment module), and completeness flags indicating months with incomplete reporting (`M1_output_completeness.csv` from the Data quality assessment module). Indicators for which adjustment is not appropriate (any indicator whose name contains `death`, `still_birth` or `stillbirth`, case-insensitive) are identified and excluded from subsequent adjustment steps.

**Step 2: Identify low-volume indicators**
Before any adjustments are applied, each indicator is assessed for sufficient volume. Indicators that never reach 100 reported events in any month across the full time series (`count >= 100`) are flagged and excluded from adjustment, as statistical smoothing methods are not meaningful for consistently low-count indicators. The list of excluded low-volume indicators is saved to `M2_low_volume_exclusions.csv`.

**Step 3: Adjust outlier values**
For observations flagged as outliers, the module estimates replacement values based on the facility’s own historical reporting patterns. A hierarchical set of methods is applied sequentially:

- Centered seven-month rolling average (the month itself with the three months before and the three months after)

- Forward seven-month rolling average (the month and the six months after)

- Backward seven-month rolling average (the month and the six months before)

A rolling average is used only if at least three of its seven months have valid values.

- Same calendar month in the previous year

- Facility-specific historical mean

**Step 4: Fill missing and incomplete data**
For months identified as missing or incomplete, values are imputed using the same sequence applied to outlier adjustment: centered, forward and backward rolling averages, then the same month in the previous year, then the facility mean. This approach prevents artificial drops to zero caused by temporary reporting gaps while maintaining consistency with facility-specific trends.

Only months within a facility's active reporting period are filled. Months when the facility was inactive (six or more consecutive missing months before its first report or after its last report) and indicators the facility never reported are not filled, because they are not in the completeness output of the Data quality assessment module.

**Step 5: Create multiple scenarios**
To support transparency and sensitivity analysis, the module produces four parallel datasets:

- Unadjusted data (original reported values)

- Data with outlier adjustments only

- Data with adjustments for missing or incomplete reporting only

- Data with both outlier and completeness adjustments applied

**Step 6: Aggregate to geographic levels**
Following adjustment, facility-level data are aggregated to subnational and national levels. All adjustment scenarios are preserved at each geographic level, allowing analysis at different administrative scales.

**Step 7: Export results**
The module generates structured output files for facility-level, subnational, and national datasets, along with a metadata file documenting indicators excluded from adjustment and the reasons for their exclusion.

### Workflow diagram

<iframe src="../resources/diagrams/mod2_workflow.html" width="100%" height="800" style="border: 1px solid #ccc; border-radius: 4px;" title="Data quality adjustments interactive workflow"></iframe>

### Key decision points

**Identification of values subject to adjustment**

The module applies adjustments to two categories of observations:

- Values flagged as outliers through the statistical detection procedures implemented in the Data quality assessment module  
- Values corresponding to months identified as incomplete or missing due to reporting gaps, within the facility's active reporting period  

Months when a facility was inactive, and indicators a facility never reported, are not filled. This matters when reading the completeness-adjusted volumes: a facility that stopped reporting for six months or more at the end of the series adds nothing for those months.


Certain indicators are explicitly excluded from adjustment:

- Mortality and stillbirth indicators (any `indicator_common_id` whose name contains `death`, `still_birth` or `stillbirth`, case-insensitive — covering under-five deaths, maternal deaths, neonatal deaths, stillbirths, etc.), as these represent discrete events for which smoothing or imputation is not appropriate  
- Low-volume indicators that never reach 100 reported events in any month, for which statistical adjustment is not meaningful  

**Selection of adjustment scenario**

The module generates four adjustment scenarios to accommodate different analytical contexts and data quality conditions:

- **No adjustment**: Retains reported values and is suitable for validation exercises or settings where data quality is assessed as high  
- **Outlier adjustment only**: Applies corrections where extreme values are present but reporting completeness is otherwise stable  
- **Completeness adjustment only**: Addresses gaps in reporting while preserving reported values in periods with complete data  
- **Outlier and completeness adjustments**: Applies both corrections where data quality limitations are present in both dimensions  

### Data processing and outputs

**Input structure**  
The module receives facility-level monthly service volumes together with data quality flags generated in the Data quality assessment module, including outlier indicators and completeness status. Each facility–indicator–month combination is treated as a distinct observation for potential adjustment.

**Application of adjustments**  
Based on the selected scenario, adjusted service counts are generated. Observations flagged as outliers are replaced with values derived from facility-specific historical averages excluding anomalous periods. For months with incomplete or missing reporting, values are imputed using facility-level historical patterns to maintain continuity in the time series.

**Generation of parallel datasets**  
Four parallel versions of the adjusted counts are produced: unadjusted values, outlier-adjusted values, completeness-adjusted values, and values with both adjustments applied. This structure enables downstream analyses to explicitly assess sensitivity to different data quality assumptions.

**Aggregation and output structure**  
Adjusted facility-level data are aggregated to district, subnational, and national levels, with all four adjustment scenarios retained. Each output record includes the geographic unit, indicator, time period, and the corresponding service counts under each scenario, supporting flexible analysis across use cases and analytical objectives.

### Analysis outputs and visualization

The FASTR analysis generates four main visual outputs comparing service volumes before and after adjustments:

**1. Outlier adjustment impact**

Heatmap table (**Outlier adjustment impact table**) showing the percent change in service volume due to outlier adjustment, by indicator and geographic area.

![Percent change in volume due to outlier adjustment.](resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

**2. Completeness adjustment impact**

Heatmap table (**Completeness adjustment impact table**) showing the percent change in service volume due to completeness (missing data) adjustment, by indicator and geographic area.

![Percent change in volume due to completeness adjustment.](resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

**3. Combined adjustment impact**

Heatmap table (**Combined adjustment impact table**) showing the percent change in service volume when both outlier and completeness adjustments are applied.

![Percent change in volume due to both outlier and completeness adjustment.](resources/default_outputs/Default_3._Percent_change_in_volume_due_to_both_outlier_and_completeness_adjustment.png)

**4. Data quality adjustment comparison**

Line chart comparing annual service volume under each of the four scenarios (reported volume, adjusted for outliers, adjusted for completeness, adjusted for outliers and completeness), with one panel per indicator.

**Interpretation guide**

For all heatmaps (outputs 1-3):

- **Rows**: Geographic areas (zones/regions)
- **Columns**: Health indicators
- **Values**: Size of the change in service volume after adjustment, as a share of the reported volume: |unadjusted − adjusted| / unadjusted. The value is never negative: it shows how much the volume changed, not in which direction

For the outlier adjustment heatmap (output 1):

- Replacing outliers usually lowers the volume, because most flagged values are unusually high
- Values near zero indicate few outliers detected

For the completeness adjustment heatmap (output 2):

- Filling missing months raises the volume
- Values near zero indicate reporting was already complete

For the combined adjustment heatmap (output 3):

- Shows the size of the net change after both adjustments
- The outlier step usually lowers the volume and the completeness step raises it, so the two can partly cancel out. A small value does not always mean few adjustments; compare with outputs 1 and 2

For the comparison chart (output 4):

- Shows the direction of each adjustment: whether each adjusted line sits above or below the reported volume

---

## Detailed reference

### Configuration parameters

**The Data quality adjustments module has no settings in Module defaults** — adjustments run with the same internal logic for every results package. The settings documented below are hard-coded inside the module and are described here for transparency, not for configuration.

??? "Excluded indicators (hard-coded)"

    Some indicators are excluded from all adjustments due to their sensitive nature. Exclusion is done via a case-insensitive regular expression match on `indicator_common_id`:

    ```r
    EXCLUDED_PATTERN <- "death|still_?birth"
    ```

    This matches any indicator whose name contains `death` (e.g. `u5_deaths`, `maternal_deaths`, `neonatal_deaths`), `still_birth` or `stillbirth`. For these indicators, the original raw `count` is preserved in every scenario column (`count_final_none`, `count_final_outliers`, `count_final_completeness`, `count_final_both`).

    **Rationale**: Mortality and stillbirth counts should not be smoothed or imputed as they represent discrete events that may have genuine temporal variation. Adjusting these could mask important epidemiological patterns or outbreak signals.

??? "Low volume exclusions (hard-coded)"

    Indicators are also automatically excluded from **adjustment** if no facility-month observation ever reaches 100 (`count >= 100`) anywhere in the dataset. This prevents meaningless statistical adjustment on indicators with consistently low counts. Excluded low-volume indicators have their raw `count` preserved across all four scenario columns, just like the excluded mortality/stillbirth indicators.

    **Exclusion logic**:

    ```r
    low_volume_check <- raw_data[, .(has_volume = any(count >= 100, na.rm = TRUE)),
                                 by = indicator_common_id]
    low_volume_check[, low_volume_exclude := !has_volume]
    LOW_VOLUME_INDICATORS <- low_volume_check[has_volume == FALSE, indicator_common_id]
    ```

    The full list (with a `low_volume_exclude` TRUE/FALSE flag per indicator) is saved to `M2_low_volume_exclusions.csv` for transparency.

??? "Rolling window configuration (hard-coded)"

    The module uses a **7-month window** for all rolling averages (`WINDOW_MONTHS <- 7`; an odd width, so the centered window is symmetric). A window is used only if at least 3 of its 7 months have valid values (`MIN_VALID_MONTHS <- 3`). This choice balances:

    **Advantages**:

    - Captures medium-term trends
    - Reduces impact of short-term fluctuations
    - Sufficient data points for stable averages
    - Works well for both stable and seasonal indicators

    **Trade-offs**:

    - May not capture rapid changes in service delivery
    - Could over-smooth in cases of genuine programmatic shifts
    - Requires at least 3 valid months in the window; otherwise the next method is tried

### Input/output specifications

??? "Input files"

    The module requires three input files from previous processing steps:

    | File | Source | Description | Key variables |
    |------|--------|-------------|---------------|
    | `hmis_ISO3.csv` | Raw HMIS data | Facility-level service volumes | `facility_id`, `indicator_common_id`, `period_id`, `count`, admin area columns |
    | `M1_output_outliers.csv` | Data quality assessment module | Outlier flags for each facility-month-indicator | `facility_id`, `indicator_common_id`, `period_id`, `outlier_flag` |
    | `M1_output_completeness.csv` | Data quality assessment module | Completeness flags for each facility-month-indicator | `facility_id`, `indicator_common_id`, `period_id`, `completeness_flag` |

??? "Input data structure"

    **Raw HMIS data (`hmis_ISO3.csv`)**:

    ```text
    facility_id | admin_area_1 | admin_area_2 | admin_area_3 | period_id | indicator_common_id | count
    ------------|--------------|--------------|--------------|-----------|---------------------|-------
    FAC001      | ISO3         | Province_A   | District_A   | 202301    | anc1                | 145
    FAC001      | ISO3         | Province_A   | District_A   | 202302    | anc1                | 152
    FAC001      | ISO3         | Province_A   | District_A   | 202303    | anc1                | 890  # Outlier
    ```

    There is no row for 202304: the facility did not report that month.

    **Outlier flags (`M1_output_outliers.csv`)**:

    ```text
    facility_id | indicator_common_id | period_id | outlier_flag
    ------------|---------------------|-----------|-------------
    FAC001      | anc1                | 202301    | 0
    FAC001      | anc1                | 202302    | 0
    FAC001      | anc1                | 202303    | 1           # Flagged as outlier
    ```

    **Completeness flags (`M1_output_completeness.csv`)**:

    ```text
    facility_id | indicator_common_id | period_id | completeness_flag
    ------------|---------------------|-----------|------------------
    FAC001      | anc1                | 202301    | 1             # Complete
    FAC001      | anc1                | 202302    | 1             # Complete
    FAC001      | anc1                | 202303    | 1             # Complete
    FAC001      | anc1                | 202304    | 0             # Incomplete (not reported)
    ```

??? "Output files"

    The module generates four output files:

    | File | Level | Description | Key columns |
    |------|-------|-------------|-------------|
    | `M2_adjusted_data.csv` | Facility | Adjusted volumes for all scenarios at facility level | `facility_id`, admin areas (excl. admin_area_1), `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_adjusted_data_admin_area.csv` | Subnational | Aggregated adjusted volumes at subnational admin areas | Admin areas (excl. admin_area_1), `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_adjusted_data_national.csv` | National | Aggregated adjusted volumes at national level | `admin_area_1`, `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_low_volume_exclusions.csv` | Metadata | Indicators excluded from adjustment due to low volumes | `indicator_common_id`, `low_volume_exclude` |

??? "Output data structure"

    **Facility-level output** (`M2_adjusted_data.csv`):

    ```text
    facility_id | admin_area_2 | admin_area_3 | period_id | indicator_common_id | count_final_none | count_final_outliers | count_final_completeness | count_final_both
    ------------|--------------|--------------|-----------|---------------------|------------------|----------------------|--------------------------|------------------
    FAC001      | Province_A   | District_A   | 202301    | anc1                | 145              | 145                  | 145                      | 145
    FAC001      | Province_A   | District_A   | 202302    | anc1                | 152              | 152                  | 152                      | 152
    FAC001      | Province_A   | District_A   | 202303    | anc1                | 890              | 148.5                | 890                      | 148.5
    FAC001      | Province_A   | District_A   | 202304    | anc1                | NA               | NA                   | 148.5                    | 148.5
    ```

    With only four months of data, no 7-month window has 3 valid values, so both the outlier (202303) and the missing month (202304) are replaced by the facility mean of the valid values, (145 + 152) / 2 = 148.5.

    Each `count_final_*` column represents a different adjustment scenario:

    - `count_final_none`: No adjustments applied (original values)
    - `count_final_outliers`: Only outlier adjustment applied
    - `count_final_completeness`: Only completeness adjustment applied
    - `count_final_both`: Both outlier and completeness adjustments applied

### Key functions documentation

??? "Required libraries"

    The module depends on the following R packages:

    -   `data.table` - High-performance data manipulation, aggregation, and rolling window calculations (`frollmean` and `frollsum`)
    -   `zoo` and `lubridate` - Loaded by the script; month and year are read directly from `period_id`

??? "1. `roll_fill()`"

    Computes one rolling average over the facility's series for one indicator.

    **Parameters**: the data table, the column of valid values, the output column, and the alignment (`"center"`, `"left"` for forward, `"right"` for backward).

    **Logic**: takes the mean of the valid values in a window of `WINDOW_MONTHS` (7) rows, and keeps the result only where at least `MIN_VALID_MONTHS` (3) of the 7 values are valid. Rows are consecutive months, because the completeness output has one row per month of the facility's active period.

??? "2. `smly_lookup()`"

    Finds the same-month-last-year value for the rows still to be filled: the raw count of the same calendar month one year earlier, used only if that count is not missing, not flagged as an outlier, and exactly one such record exists.

??? "3. `adjust_outliers_step()`"

    Replaces values with `outlier_flag == 1`, using in order: centered rolling average, forward rolling average, backward rolling average, same month last year, facility mean. Valid values are non-missing counts that are not flagged as outliers.

??? "4. `adjust_completeness_step()`"

    Fills facility-months where the working count is missing, using the same order: centered, forward and backward rolling averages, same month last year, facility mean.

??? "5. `apply_adjustments_scenarios()`"

    Runs the four scenarios on one table and returns it with four `count_final_*` columns.

    **Parameters**:

    - `raw_data` (data.table): Original HMIS data
    - `completeness_data` (data.table): Completeness output of the Data quality assessment module
    - `outlier_data` (data.table): Outlier flags

    **Processing logic**:

    - The rows come from the completeness output: one row per facility, indicator and month of the facility's active period. Outlier flags and raw counts are attached to these rows
    - `none` keeps the raw count; `outliers` runs `adjust_outliers_step()`; `both` then runs `adjust_completeness_step()` on the outlier-adjusted values; `completeness` runs `adjust_completeness_step()` on the raw counts
    - Keeps the raw `count` in every scenario for indicators matching the `death|still_?birth` pattern and for low-volume indicators

### Statistical methods and algorithms

??? "Outlier adjustment methodology"

    Outlier adjustment is applied to any facility-month value flagged in the Data quality assessment module (`outlier_flag == 1`). The goal is to replace these outlier values using valid historical data from the same facility and indicator.

    **Statistical approach**:

    Rolling averages are used to estimate expected values. A rolling average (also called moving average) is the mean of a set of time periods surrounding the target period. This technique smooths short-term fluctuations and highlights longer-term trends.

    **Valid values definition**:

    Only values meeting ALL of the following criteria are used in calculations:

    - `!is.na(count)` (non-missing)
    - `outlier_flag == 0` (not flagged as outlier)

    **Implementation**:

    The module uses `frollmean()` and `frollsum()` from the `data.table` package. A window of 7 months is used only when at least 3 of its months have valid values:

    ```r
    WINDOW_MONTHS    <- 7
    MIN_VALID_MONTHS <- 3

    roll_fill <- function(dt, valid_col, out_col, align) {
      dt[, (out_col) := frollmean(get(valid_col), WINDOW_MONTHS, na.rm = TRUE, align = align),
         by = .(facility_id, indicator_common_id)]
      dt[, n_valid := frollsum(as.integer(!is.na(get(valid_col))), WINDOW_MONTHS, align = align),
         by = .(facility_id, indicator_common_id)]
      dt[is.na(n_valid) | n_valid < MIN_VALID_MONTHS, (out_col) := NA_real_]
      dt[, n_valid := NULL]
    }
    ```

??? "Adjustment hierarchy for outliers"

    The adjustment process follows this **hierarchical order** (stopping at the first available method):

    1.  **Centered 7-month average**

        -   Uses the outlier month with the three months before and the three months after it; the outlier itself is not a valid value
        -   Provides a balanced average based on nearby trends
        -   Applied when at least 3 of the 7 months have valid values
        -   Method tag in the log: `roll6`

    2.  **Forward-looking 7-month average**

        -   Used if the centered average can't be calculated (e.g. early in the time series)
        -   Uses the month and the six months after it
        -   Method tag: `forward`

    3.  **Backward-looking 7-month average**

        -   Used if neither the centered nor the forward average is available
        -   Uses the month and the six months before it
        -   Method tag: `backward`

    4.  **Same month from previous year**

        -   If no rolling average is available, the value from the **same calendar month in the previous year** is used (e.g., Jan 2023 for Jan 2024)
        -   Only applied if that previous value is valid (not flagged as an outlier and not missing) and only when exactly one matching prior-year record is found
        -   Particularly useful for seasonal indicators (e.g., malaria, respiratory infections)
        -   Method tag: `same_month_last_year` (function `smly_lookup()`)

    5.  **Mean of all historical values (fallback)**

        -   If all previous methods fail, the mean of all valid historical values for that facility-indicator is used
        -   Provides a facility-specific baseline when no temporal pattern is available
        -   Method tag: `fallback`

    **Edge case**:

    If even the facility-level fallback mean cannot be computed (e.g., the facility has no valid non-outlier observations at all for that indicator), the outlier value remains as `NA` in the adjusted scenario columns.

??? "Completeness adjustment methodology"

    Completeness adjustment is applied to any facility-month where the working count is missing (`is.na(count_working)`). In the `completeness` scenario this is driven by the original `count` being `NA` (i.e., the facility did not report that month). In the `both` scenario, the working count may also be `NA` because the outlier step did not produce a replacement.

    **Which months can be filled**: the rows come from the completeness output of the Data quality assessment module. It has one row per month of each facility's active period for each indicator it reported, including months not reported (`completeness_flag = 0`). Two kinds of months are not in that output and are therefore **never filled**:

    - months when the facility was inactive (six or more consecutive missing months before its first report or after its last report)
    - indicators the facility never reported

    **Statistical approach**:

    The same rolling average methodology is applied, but the definition of "valid values" differs slightly:

    **Valid values for completeness adjustment**:

    - `!is.na(count_working)` (non-missing, possibly already adjusted for outliers)
    - `outlier_flag == 0` (not flagged as outlier in original data)

    **Key differences from outlier adjustment**:

    - The working count may already be adjusted for outliers (in the `both` scenario)
    - Months whose original value was flagged as an outlier are not used as valid values, even after adjustment

    **Implementation**:

    ```r
    dt[, valid_count := fifelse(!is.na(count_working) & outlier_flag == 0L, count_working, NA_real_)]
    roll_fill(dt, "valid_count", "roll6", "center")
    roll_fill(dt, "valid_count", "fwd6",  "left")
    roll_fill(dt, "valid_count", "bwd6",  "right")
    ```

??? "Adjustment hierarchy for completeness"

    The replacement follows this **hierarchical order**:

    1.  **Centered 7-month average**

        -   Uses the missing month with the three months before and the three months after it
        -   Applied when at least 3 of the 7 months have valid values
        -   Method tag: `roll6`

    2.  **Forward-looking 7-month average**

        -   Used if the centered average cannot be calculated (e.g., at start of time series)
        -   Method tag: `forward`

    3.  **Backward-looking 7-month average**

        -   Used if no centered or forward-looking values are available (e.g., at end of time series)
        -   Method tag: `backward`

    4.  **Same month from previous year**

        -   The raw count of the same calendar month one year earlier, if it is not missing, not an outlier, and exactly one such record exists
        -   Method tag: `same_month_last_year`

    5.  **Mean of all historical values (fallback)**

        -   If no other method works, uses the mean of all valid values for that facility-indicator
        -   Provides a facility-specific baseline
        -   Method tag: `fallback`

    **Edge case**:

    If the facility has no valid values at all for that indicator, the fallback mean itself is `NA` and the value remains missing in the adjusted scenario columns.

??? "Scenario processing logic"

    The module computes all four adjustment scenarios on one table in `apply_adjustments_scenarios()`:

    **Scenario 1: None** (`count_final_none`)

    - Original raw data with no modifications
    - Serves as baseline for comparison

    **Scenario 2: Outliers** (`count_final_outliers`)

    - Only outlier values are replaced (`adjust_outliers_step()`)
    - Missing values remain missing
    - Use case: When completeness is high but outliers are a concern

    **Scenario 3: Completeness** (`count_final_completeness`)

    - Only missing values are filled (`adjust_completeness_step()` on the raw counts)
    - Outliers are retained in the data
    - Use case: When data quality is good but reporting is sporadic

    **Scenario 4: Both** (`count_final_both`)

    - **Sequential processing**: outliers adjusted first, then completeness
    - Most comprehensive adjustment
    - Use case: When both data quality issues are prevalent

    **Processing order for "Both" scenario**:

    1. Outlier adjustment creates `count_working` with outliers replaced
    2. Completeness adjustment then operates on `count_working`, using the already-adjusted values
    3. This ensures completeness imputation uses cleaned (non-outlier) values when available

    **Important**:

    Excluded indicators keep their original raw `count` in every scenario. This applies to both mortality and stillbirth indicators (matched via the `EXCLUDED_PATTERN` regex) and low-volume indicators:

    ```r
    data_adj[, excluded := grepl(EXCLUDED_PATTERN, indicator_common_id, ignore.case = TRUE) |
                           indicator_common_id %in% LOW_VOLUME_INDICATORS]
    data_adj[, count_final_outliers := fifelse(excluded, as.numeric(count), count_working)]
    ```

    As a result, the four `count_final_*` columns for these indicators are all equal to the raw value.

??? "Aggregation methods"

    All geographic aggregations use **simple sums**:

    ```r
    sum(count_final_both, na.rm = TRUE)
    ```

    **Rationale**:

    - Service volumes are additive (e.g., total deliveries = sum of facility deliveries)
    - Missing values (`NA`) are treated as zero in aggregation
    - Consistent with standard HMIS reporting practices

    **Caution**:

    If many facilities have `NA` values after adjustment, subnational/national totals may be underestimated. The `count_final_none` scenario provides a reference point for assessing impact.

??? "Handling missing data in calculations"

    The module applies `na.rm = TRUE` in all rolling calculations:

    ```r
    frollmean(valid_count, 7, na.rm = TRUE, align = "center")
    ```

    **Implication**:

    Rolling averages are calculated from available valid values only. A window is used only if at least 3 of its 7 months have valid values; otherwise the next method in the hierarchy is tried. A window that would run past the start or end of the facility's series is not available.

### Code examples

??? "Example 1: Outlier adjustment"

    **Scenario**:

    A facility reports an unusually high first antenatal care visit (ANC1) count in April 2023.

    **Data**:

    ```text
    period_id | count | outlier_flag | Surrounding valid values
    ----------|-------|--------------|-------------------------
    202301    | 145   | 0            | valid
    202302    | 152   | 0            | valid
    202303    | 148   | 0            | valid
    202304    | 890   | 1            | OUTLIER
    202305    | 155   | 0            | valid
    202306    | 147   | 0            | valid
    202307    | 150   | 0            | valid
    ```

    **Adjustment calculation** (centered 7-month average, 202301 to 202307):

    - Valid values: [145, 152, 148, 155, 147, 150] (excludes outlier 890)
    - Average: (145 + 152 + 148 + 155 + 147 + 150) / 6 = 149.5
    - **Adjusted value**: 149.5

    **Method used**:

    `roll6`

??? "Example 2: Completeness adjustment"

    **Scenario**:

    A facility fails to report malaria tests in April 2023.

    **Data**:

    ```text
    period_id | count | completeness_flag | Surrounding valid values
    ----------|-------|-------------------|-------------------------
    202301    | 45    | 1                 | valid
    202302    | 47    | 1                 | valid
    202303    | 48    | 1                 | valid
    202304    | NA    | 0                 | INCOMPLETE
    202305    | 52    | 1                 | valid
    202306    | 50    | 1                 | valid
    202307    | 49    | 1                 | valid
    ```

    **Adjustment calculation** (centered 7-month average, 202301 to 202307):

    - Valid values: [45, 47, 48, 52, 50, 49]
    - Average: 291 / 6 = 48.5
    - **Imputed value**: 48.5

    **Method used**:

    `roll6`

??? "Example 3: Seasonal indicator with same-month-last-year"

    **Scenario**:

    Malaria cases show strong seasonality, and a June 2023 outlier needs adjustment.

    **Data**:

    ```text
    period_id | count | outlier_flag | Notes
    ----------|-------|--------------|-------
    202206    | 234   | 0            | June 2022 (valid)
    202207-202305 | NA | 0           | not reported
    202306    | 1850  | 1            | June 2023 (OUTLIER)
    ```

    **Adjustment logic**:

    1. Centered, forward, and backward rolling averages unavailable (fewer than 3 valid months in every window)
    2. Same-month-last-year method activated
    3. June 2022 value = 234 (valid)
    4. **Adjusted value**: 234

    **Method used**:

    `same_month_last_year`

??? "Example 4: Scenario comparison"

    **Facility**:

    FAC001

    **Indicator**:

    Institutional deliveries

    **Period**:

    Q1 2023

    **Original data**:

    ```text
    Month    | Count | Outlier? | Complete?
    ---------|-------|----------|----------
    Jan 2023 | 78    | No       | Yes
    Feb 2023 | 450   | Yes      | Yes       # Outlier
    Mar 2023 | NA    | -        | No        # Incomplete
    ```

    **Scenario results**:

    | Month    | None | Outliers | Completeness | Both |
    |----------|------|----------|--------------|------|
    | Jan 2023 | 78   | 78       | 78           | 78   |
    | Feb 2023 | 450  | 82 (a)   | 450          | 82 (a) |
    | Mar 2023 | NA   | NA       | 80 (b)       | 80 (b) |

    (a) Adjusted using a rolling average (the surrounding months, not shown, provide the valid values)

    (b) Imputed using a rolling average

    **Interpretation**:

    - **None**: Raw data with obvious issues
    - **Outliers**: February corrected, but March remains missing
    - **Completeness**: March filled in, but February outlier retained
    - **Both**: Most complete and clean dataset

??? "Example 5: Geographic aggregation"

    **Subnational aggregation code**:

    ```r
    adjusted_data_admin_area_final <- adjusted_data_export[
      ,
      .(
        count_final_none         = sum(count_final_none,         na.rm = TRUE),
        count_final_outliers     = sum(count_final_outliers,     na.rm = TRUE),
        count_final_completeness = sum(count_final_completeness, na.rm = TRUE),
        count_final_both         = sum(count_final_both,         na.rm = TRUE)
      ),
      by = c(geo_admin_area_sub, "indicator_common_id", "period_id")
    ]
    ```

    **National aggregation code**:

    ```r
    adjusted_data_national_final <- adjusted_data_export[
      ,
      .(
        count_final_none         = sum(count_final_none,         na.rm = TRUE),
        count_final_outliers     = sum(count_final_outliers,     na.rm = TRUE),
        count_final_completeness = sum(count_final_completeness, na.rm = TRUE),
        count_final_both         = sum(count_final_both,         na.rm = TRUE)
      ),
      by = .(admin_area_1, indicator_common_id, period_id)
    ]
    ```

### Troubleshooting

??? "Common issues"

    **Issue 1: All values remain unadjusted**

    **Possible causes**:

    - Indicator name matches the `death|still_?birth` exclusion pattern
    - Indicator flagged as low-volume (no observation ever reached `count >= 100`)
    - No outlier flags (`outlier_flag == 1`) and no missing values in the input data

    **Solution**:

    Check `M2_low_volume_exclusions.csv` and verify that the Data quality assessment outputs contain flags

    **Issue 2: Adjusted values seem unreasonable**

    **Possible causes**:

    - Insufficient valid historical data for rolling averages
    - Genuine program changes being smoothed out
    - Seasonal patterns not captured by the 7-month window

    **Solution**:

    - Review facility-specific time series plots
    - Consider using "outliers only" scenario if completeness is good
    - Validate against program implementation records

    **Issue 3: Many NA values after adjustment**

    **Possible causes**:

    - Facility has very sparse data
    - No valid values available for any adjustment method
    - Months when the facility was inactive are not in the adjusted data at all, so they are never filled

    **Solution**:

    - Expected for facilities with limited reporting history
    - Consider facility-level data quality filtering
    - National/subnational aggregates will sum available values

    **Issue 4: Subnational/national totals don't match expectations**

    **Possible causes**:

    - NA values treated as zero in aggregation
    - Different scenarios produce different totals
    - Low reporting completeness overall

    **Solution**:

    - Compare `count_final_none` vs `count_final_both` to assess adjustment impact
    - Review the completeness statistics of the Data quality assessment module
    - Consider data quality threshold for inclusion

??? "Quality assurance checks"

    The module includes several quality checks:

    1. **Low volume exclusions**: Automatically identifies and excludes indicators that never reach `count >= 100`
    2. **Adjustment tracking**: Counts and reports the number of values adjusted by each method (`roll6`, `forward`, `backward`, `same_month_last_year`, `fallback`)
    3. **Excluded indicators**: Ensures mortality and stillbirth indicators (matched via `death|still_?birth` regex) are never adjusted
    4. **Console logging**: Provides detailed progress and summary statistics

    **Example console output**:

    ```text
    Applying adjustments across scenarios...
     -> Adjusting outliers...
         Roll6 adjusted: 1,245
         Forward-filled: 89
         Backward-filled: 67
         Same-month LY: 34
         Fallback mean: 12
     -> Adjusting for completeness...
         Roll6 filled: 2,103
         Forward-filled: 234
         Backward-filled: 178
         Same-month LY: 21
         Fallback mean: 45
    ```


### Usage notes

??? "Choosing the right scenario"

    | Situation | Recommended scenario | Rationale |
    |-----------|---------------------|-----------|
    | High data quality, minimal issues | `none` | No adjustment needed |
    | Sporadic outliers, good completeness | `outliers` | Address quality without imputation |
    | Good quality, poor reporting frequency | `completeness` | Fill gaps while preserving actual values |
    | Poor quality and completeness | `both` | Comprehensive cleaning |
    | Uncertainty about data quality | Compare all scenarios | Sensitivity analysis |

??? "Validation steps"

    After running this module, consider:

    1. **Compare scenarios**: Examine differences between `count_final_none` and `count_final_both`
    2. **Review exclusions**: Check `M2_low_volume_exclusions.csv` for unexpected indicators
    3. **Aggregate analysis**: Ensure subnational and national totals are reasonable
    4. **Temporal plots**: Visualize trends before/after adjustment to identify over-smoothing
    5. **Facility-level spot checks**: Review adjustments for a sample of facilities

??? "Limitations"

    1. **Rolling windows assume stability**: Adjustments work best when service delivery is relatively stable. Genuine program changes (e.g., new campaigns) may be incorrectly smoothed.

    2. **No adjustment uncertainty**: The module provides point estimates without confidence intervals. Adjusted values should be treated as estimates.

    3. **Facility-specific adjustments**: No cross-facility borrowing of information. Facilities with very sparse data may have unstable adjustments.

    4. **Seasonal patterns**: While same-month-last-year helps, strong within-year seasonality may not be fully captured by 7-month windows.

    5. **NA treatment in aggregation**: Missing values are treated as zero when summing to higher geographic levels, which may underestimate totals if missingness is high.

---

**Contact**: <fastr@worldbank.org>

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

<!-- SLIDE:m5_1 -->
## From detection to correction

The Data quality assessment module flagged the data-quality problems — extreme values, missing reports, internal inconsistencies. The Data quality adjustments module picks up from there.

Rather than discarding the flagged values, FASTR replaces them with reasonable estimates from each facility's own historical patterns — like replacing an illegible meter reading with the average of the neighboring months — so the service-utilization and coverage analyses downstream work from cleaner data.

To support transparency, FASTR produces **four parallel datasets**:

- **Unadjusted** — original reported values
- **Outliers adjusted** — extreme values replaced
- **Completeness adjusted** — missing values imputed
- **Both adjusted** — all corrections applied

The next slides walk through each adjustment and its output.
<!-- /SLIDE -->

<!-- SLIDE:m5_3 -->
## Why adjust for outliers?

A single extreme value — say a 10× reporting spike caused by a data-entry error — can distort the underlying service trend for an entire facility. The chart shows the same data before and after outlier adjustment: the spike is removed, the underlying pattern is preserved.

![Outlier impact h:340](../resources/diagrams/outlier_impact.svg)

<!--
PRESENTER NOTES:
- Left panel: raw data with the spike caused by the data-entry error.
- Right panel: same series after outlier adjustment using rolling averages.
- Key point: the trend is preserved, only the artifact is removed.
- This is the case for why downstream service-utilization and coverage estimates become more reliable.
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_3a -->
## How outlier adjustment works

For each flagged value, FASTR computes a **rolling average** from the surrounding months — a seven-month window that captures the facility's typical reporting level without being distorted by the outlier itself. The outlier is then replaced by that average.

When a centered seven-month window isn't possible (e.g., the outlier sits near the start or end of the time series), FASTR falls back through a hierarchy of alternatives:

| Priority | Method | When applied |
|---|---|---|
| 1 | Centered 7-month average | 3 months before + the month + 3 months after, with at least 3 valid months |
| 2 | Forward 7-month average | Insufficient preceding data (outlier near start of series) |
| 3 | Backward 7-month average | Insufficient following data (outlier near end of series) |
| 4 | Same month, previous year | When rolling averages aren't possible; useful for strongly seasonal indicators |
| 5 | Facility historical mean | Final fallback when no recent comparable data exists |

The replacement is always anchored in the facility's own reporting history — never imported from another facility or a national average.
<!-- /SLIDE -->

<!-- SLIDE:m5_3b -->
<!-- _class: output -->
## Outlier adjustment output

<div class="output-layout">
<div class="output-viz">

![Outlier adjustment](../../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing how much service volume changed after replacing outliers with rolling averages.

**Formula:** % change = |original − adjusted| / original × 100

**Interpretation:** Values show the size of the change, never its direction. Replacing outliers usually lowers volume, since most flagged values are high. Large adjustments warrant investigation into their source.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m5_2 -->
## How completeness adjustment works

A facility that misses a month of reporting looks, in the raw data, like a sudden drop to zero — a fall in services that didn't actually happen. FASTR fills these gaps with estimates drawn from a seven-month rolling-average framework anchored to the facility's own reporting history.

| Priority | Method | When applied |
|---|---|---|
| 1 | Centered 7-month average | Sufficient data exists before and after the gap |
| 2 | Forward 7-month average | Gap sits at the start of the time series |
| 3 | Backward 7-month average | Gap sits at the end of the time series |
| 4 | Same month, previous year | When rolling averages aren't possible |
| 5 | Facility historical mean | Final fallback |

Only months within the facility's active reporting period are filled; months when the facility was inactive are not.

The result: temporary reporting gaps no longer translate into artificial declines in measured service volume.
<!-- /SLIDE -->

<!-- SLIDE:m5_2a -->
<!-- _class: output -->
## Completeness adjustment output

<div class="output-layout">
<div class="output-viz">

![Completeness adjustment](../../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing how much service volume changed after imputing missing data with rolling averages.

**Formula:** % change = |original − adjusted| / original × 100

**Interpretation:** Values show the size of the change, never its direction; filling missing months adds volume. Large adjustments indicate areas needing completeness improvement at source.

</div>
</div>
<!-- /SLIDE -->


<!-- ═══════════════════════════════════════════════════════════════════════════
     CONDENSED SLIDES: Methods + Interpretation Combined
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m5_s1 -->
## How the adjustment works

Outliers and missing values are replaced using **7-month rolling averages** from each facility's own historical data. The same hierarchical approach applies to both adjustments:

| Priority | Method | When applied |
|---|---|---|
| 1 | Centered 7-month average | Sufficient data before and after the value |
| 2 | Forward 7-month average | Value sits at the start of the series |
| 3 | Backward 7-month average | Value sits at the end of the series |
| 4 | Same month, previous year | When rolling averages aren't possible |
| 5 | Facility historical mean | Final fallback |

The replacement is based on the facility's own pattern, so each adjustment stays anchored to what that facility usually reports.
<!-- /SLIDE -->

<!-- SLIDE:m5_s1a -->
## Why adjust for outliers?

![Why adjust for outliers — before and after](../resources/diagrams/outlier_impact.svg)

<!--
PRESENTER NOTES:
- Visual example showing the impact of outlier adjustment
- Left panel shows raw data with a spike caused by a data entry error
- Right panel shows the same data after outlier adjustment using rolling averages
- Key point: the underlying trend is preserved while the artificial spike is removed
- This makes downstream service utilization and coverage estimates more reliable
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_s2 -->
## Outlier adjustment output

<div style="display: flex; gap: 1em; align-items: flex-start;">
<div style="flex: 1.2;">

![Outlier adjustment](../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**What you see:** Heatmap showing how much service volume changed after replacing outliers with rolling averages.

**Formula:** % change = |original - adjusted| / original × 100

**Interpretation:** Values show the size of the change, never its direction. Replacing outliers usually lowers volume, since most flagged values are high. Large adjustments warrant investigation into their source.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m5_1a -->
## Indicators excluded from adjustment

Certain indicators are excluded from the adjustment process:

- **Mortality and stillbirth indicators** (maternal deaths, neonatal deaths, under-5 deaths, stillbirths): These represent discrete events where smoothing or imputation is not appropriate
- **Low-volume indicators**: Indicators that never exceed 100 reported events in any month are excluded from adjustment

<!--
PRESENTER NOTES:
- This module addresses the issues identified in DQA
- Key concept: we replace problematic values with estimates based on facility's own history
- Four parallel datasets allow sensitivity analysis - how much do results change?
- Mortality excluded because smoothing discrete rare events is inappropriate
- Low-volume excluded because adjustment adds noise to already sparse data
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_s0 -->
## From detection to correction

The Data quality assessment module flagged the data-quality problems — extreme values, missing reports, internal inconsistencies. The Data quality adjustments module picks up from there.

Rather than discarding the flagged values, FASTR replaces them with reasonable estimates from each facility's own historical patterns — like replacing an illegible meter reading with the average of the neighboring months — so the service-utilization and coverage analyses downstream work from cleaner data.

To support transparency, FASTR produces **four parallel datasets**:

- **Unadjusted** — original reported values
- **Outliers adjusted** — extreme values replaced
- **Completeness adjusted** — missing values imputed
- **Both adjusted** — all corrections applied

The next slides walk through each adjustment and its output.
<!-- /SLIDE -->

<!-- SLIDE:m5_s0a -->
## Indicators excluded from adjustment

Two categories of indicators are excluded from the adjustment process:

- **Mortality and stillbirth indicators** (maternal deaths, neonatal deaths, under-5 deaths, stillbirths) — discrete events where smoothing or imputation is not appropriate.
- **Low-volume indicators** — indicators that never exceed 100 reported events in any month. Adjustment would add noise to already-sparse data.
<!-- /SLIDE -->

<!-- SLIDE:m5_s2b -->
<!-- _class: output -->
## Completeness adjustment output

<div class="output-layout">
<div class="output-viz">

![Completeness adjustment](../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing how much service volume changed after imputing missing data with rolling averages.

**Formula:** % change = |original - adjusted| / original × 100

**Interpretation:** Values show the size of the change, never its direction; filling missing months adds volume. Large adjustments indicate areas needing completeness improvement.

</div>
</div>

<!--
PRESENTER NOTES:
- Two outputs shown: outlier adjustment and completeness adjustment
- Both heatmaps show the size of the change as a percentage of reported volume; values are never negative
- Outlier heatmap: mostly inflated counts brought down; completeness heatmap: gaps filled, adding volume
- Large adjustments (dark colors) indicate areas/indicators with data quality issues
- Use these to identify where to focus data quality improvement efforts
- Compare regions: which have more outlier issues vs completeness issues?
-->
<!-- /SLIDE -->
