# Data quality assessment (DQA)

## Background and purpose

### Objective of the module

The Data Quality Assessment (DQA) module evaluates the reliability of routine Health Management Information System (HMIS) data reported by health facilities. It functions as an initial quality control step within the FASTR pipeline, reviewing monthly facility reports to identify data quality issues prior to their use in downstream analysis.

The module assesses data quality across three complementary dimensions: outliers, which identify reported values far from a facility's usual volume (mostly unusually high values) that may reflect reporting or data entry errors; completeness, which measures the regularity and continuity of facility reporting over time; and consistency, which evaluates whether related indicators exhibit expected relationships. These dimensions are combined into an overall DQA score, providing a standardized summary measure of data reliability.

Routine HMIS data are a primary source for monitoring health service delivery at both facility and population levels, capturing events such as immunizations delivered and births attended by skilled health personnel. As with all routinely collected data, HMIS data are subject to quality limitations. The FASTR DQA module applies a systematic review of monthly data at the facility and indicator levels to identify and characterize these limitations. Results are summarized as annual estimates, which may reflect partial-year data depending on data availability at the time of analysis (for example, analyses conducted mid-year may include data only for the months available).

### Analytical rationale

Data quality directly affects the reliability of health indicators and coverage estimates. Before service utilization rates or population coverage are calculated, it is necessary to assess whether the underlying facility data are sufficiently reliable. This module identifies data patterns that may distort analytical results, allowing users to make informed decisions about data treatment in subsequent steps of the pipeline.

### FASTR approach to data quality

FASTR takes a multi-pronged approach, based on the belief that data quality should not be a barrier to data use. The approach emphasizes conducting granular, facility-level data quality assessments; focusing on high-volume indicators that produce more stable estimates; emphasizing variation over time and space rather than point estimates; and interpreting results collaboratively with in-country decision-makers. Using data and providing feedback is viewed as the first step toward improving data quality.

### Key points

| Component | Details |
|-----------|---------|
| **Inputs** | Raw HMIS data (`hmis_ISO3.csv`) containing facility service volumes by month and indicator<br>Geographic/administrative area identifiers<br>Standardized indicator names |
| **Outputs** | `M1_output_outliers.csv` — facility-month-indicator outlier flags<br>`M1_output_outlier_list.csv` — flagged outliers only (review list)<br>`M1_output_completeness.csv` — facility-month-indicator completeness flags<br>`M1_output_consistency_geo.csv` — sub-national consistency results by ratio pair<br>`M1_output_dqa.csv` — composite DQA scores (mean and pass/fail) |
| **Purpose** | Evaluate HMIS data reliability through outlier detection, completeness assessment, and consistency checking to ensure trustworthy inputs for coverage estimation |

> **Reminder: input must be counts, not percentages**
>
> This module expects **raw service counts** (e.g. number of visits, doses, deliveries reported by each facility each month). Percentages, rates, or pre-calculated coverage figures cannot be analyzed here — outlier detection compares values against a facility's own volume distribution (a percentage capped at 100 has no signal), and completeness flags depend on whether a count was reported. See [Data extraction](02_data_extraction.md) for what to pull from your HMIS.

---

## Analytical workflow

### Overview of analytical steps

The module applies a structured sequence of data quality checks, progressing from individual observations to an overall assessment of data reliability:

**Step 1: Data preparation**  
Monthly facility reports are loaded and organized for analysis. Dates are standardized, and the geographic units and health indicators available in the dataset are identified.

**Step 2: Outlier detection**  
For each facility and indicator (for example, pentavalent vaccine doses or antenatal care visits), the module identifies values far from the facility's usual level, mostly unusually high ones, that may reflect reporting or data entry errors. Two complementary approaches are used: statistical outlier detection based on deviations from a facility’s historical reporting pattern, and proportional checks that flag months accounting for an implausibly large share of the facility’s trailing 12-month service volume for that indicator.

**Step 3: Completeness assessment**  
The module evaluates the consistency of facility reporting over time by constructing a complete reporting timeline for each facility–indicator combination and identifying missing months. Facilities with extended periods of non-reporting (six months or more) are classified as inactive rather than incomplete.

**Step 4: Consistency assessment**  
Related indicators are expected to follow predictable relationships. For example, the number of first antenatal care visits should exceed the number of fourth visits. The module assesses these relationships using indicator ratios calculated at the district level, reducing bias from patient movement across facilities, and flags deviations from expected patterns.

**Step 5: Indicator availability checks**  
Before consistency assessments are applied, the module verifies that the required indicator pairs are present in the data. Where indicators are missing, the analysis adapts to the available information without generating errors.

**Step 6: DQA score calculation**  
For a defined set of core indicators (typically first-dose pentavalent vaccination, first antenatal care visit, and outpatient department visits), results from the outlier, completeness, and consistency checks are combined into an overall DQA score. A facility–month receives the highest score only if all core indicators meet minimum standards across all three dimensions. The BCG/delivery consistency pair is reported in the consistency results but is never counted in the DQA score.

**Step 7: Outputs**  
The module generates a set of structured outputs, including outlier flags, completeness indicators, consistency results, and final DQA scores. These outputs are used in subsequent FASTR modules and provide a transparent basis for data quality review and improvement.

### Workflow diagram

<iframe src="../resources/diagrams/mod1_workflow.html" width="100%" height="800" style="border: 1px solid #ccc; border-radius: 4px;" title="Data quality assessment interactive workflow"></iframe>

### Key decision points

**When is a value considered an outlier?**

Outliers are identified by assessing within-facility variation in monthly reporting for each indicator. A value is flagged as an outlier if it meets **either** of the following criteria:

1. The value is more than 10 times the median absolute deviation (MAD) away from the facility's median value for the indicator, calculated over the whole series; **or**  
2. The value accounts for more than 80 percent of the facility's total reported volume for that indicator over the trailing 12 months (the month itself and the 11 months before it).

In both cases, the value is flagged only if the reported count is above 100.

The MAD is calculated using only values at or above the median, so it reflects the spread of the facility's normal and high months. The distance from the median is measured in both directions, so a value far below the median can also be flagged when it is still above 100. In practice, most flagged values are unusually high.

**Why is consistency assessed at the district level rather than the facility level?**

Patients frequently seek care from different facilities within the same district depending on the service. For example, a woman may receive her first antenatal care visit at a primary health center but deliver at a district hospital. Assessing consistency at the district level accounts for this patient movement and provides a more accurate representation of service utilization patterns.

**What happens when required indicators are missing?**

The module adapts to the data that are available. If required indicator pairs for consistency assessment are missing, consistency checks are not applied, and the DQA score is calculated using only outlier and completeness dimensions. The same happens for any facility-month where no chosen pair can be scored, for example when BCG/delivery is the only pair chosen, since that pair never counts in the score. Analysis proceeds using the quality dimensions that can be assessed.

**How are inactive facilities handled?**

Facilities that do not report for six or more consecutive months at the beginning or end of their reporting period are classified as inactive for those months rather than incomplete. This prevents penalizing facilities that have not yet begun reporting or that have permanently ceased operations.

### Data processing and outputs

**Transformation overview**

The module transforms raw facility reports into quality-flagged datasets through the following steps:

1. **Input format**: Monthly observations with facility identifier, reporting period, indicator, and reported count  
2. **Enrichment**: Calculation of supporting statistics, including median values, MAD-based residuals, and proportional volume contributions  
3. **Completion**: Explicit generation of records for missing months, converting implicit reporting gaps into observable data points  
4. **Aggregation**: Aggregation of facility-level data to the district level for consistency assessment  
5. **Flagging**: Assignment of binary quality flags for outliers, completeness, and consistency  
6. **Scoring**: Combination of quality flags into continuous scores (0–1) and corresponding pass/fail indicators  
7. **Output format**: Production of multiple output files tailored to different analytical uses, including rapid outlier review, full data quality analysis, and inputs for downstream FASTR modules  

The module processes data in long format, with one record per facility–indicator–period combination, and outputs standardized data quality measures that are used by subsequent modules to inform data adjustment, weighting, or exclusion decisions.

### Analysis outputs and visualization

The FASTR analysis generates six main visual outputs (each is also produced as a corresponding sub-national map, except for completeness over time):

**1. Outliers heatmap**

Heatmap table with zones as rows and health indicators as columns, color-coded by outlier percentage.

![Percentage of facility-months that are outliers.](resources/default_outputs/Default_1._Proportion_of_outliers.png)


**2. Indicator completeness**

Heatmap table with zones as rows and health indicators as columns, color-coded by completeness percentage.

![Percentage of facility-months with complete data.](resources/default_outputs/Default_2._Proportion_of_completed_records.png)


**3. Indicator completeness over time**

Horizontal timeline charts showing completeness trends for each indicator over the analysis period.

![Percentage of facility-months with complete data over time.](resources/default_outputs/Default_3._Proportion_of_completed_records_over_time.png)

**4. Internal consistency**

Heatmap table with zones as rows and consistency benchmark categories as columns, color-coded by performance.

![Percentage of sub-national areas meeting consistency benchmarks.](resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)


**5. Overall DQA score**

Heatmap table with zones as rows and time periods as columns, color-coded by DQA score percentage.

![Percentage of facility-months with adequate data quality over time.](resources/default_outputs/Default_5._Overall_DQA_score.png)

**6. Mean DQA score**

Heatmap table with zones as rows and time periods as columns, color-coded by average DQA score.

![Average data quality score across facility-months.](resources/default_outputs/Default_6._Mean_DQA_score.png)


**Interpretation guide**

For the heatmaps (outputs 1, 2, 4, 5, 6):

- **Rows**: Geographic areas (zones/regions)
- **Columns**: Health indicators or time periods

For the outliers heatmap (output 1):

- **Values**: Percentage of facility-months flagged as outliers
- Lower percentages indicate fewer extreme values

For the indicator completeness heatmap (output 2):

- **Values**: Percentage of facility-months with complete reporting
- Higher percentages indicate more complete reporting

For the indicator completeness over time chart (output 3):

- **Horizontal timeline chart** showing completeness trends by indicator
- **X-axis**: Time period
- **Y-axis**: Completeness percentage
- Shows whether reporting is improving, declining, or stable

For the internal consistency heatmap (output 4):

- **Values**: Percentage of areas meeting consistency benchmarks
- Shows whether related indicators follow expected relationships (e.g., ANC1 ≥ ANC4)

For the DQA score heatmaps (outputs 5–6):

- **Output 5**: Percentage of facility-months passing all quality checks
- **Output 6**: Average DQA score across facility-months
- Higher scores indicate better overall data quality

---

## Detailed reference

This section provides technical details for implementers, developers, and analysts who need to understand the underlying methodology.

In the platform, the settings below are set by an administrator in **Module defaults** (under **Results**) and apply to every results package generated afterward. A package that already exists keeps the settings it ran with.

### Configuration parameters

The module uses several configurable parameters that control analysis behavior:

???+ "Geographic settings"

    ```r
    # Country identifier
    COUNTRY_ISO3 <- "GIN"  # ISO3 country code

    # Geographic level for consistency analysis
    GEOLEVEL <- "admin_area_3"  # Admin level (1=national, 2=region, 3=district, etc.)
    ```

    The `GEOLEVEL` parameter determines the aggregation level for consistency analysis. Lower administrative levels (3-4) capture local patterns but may have sparse data. Higher levels (2) provide more stable estimates but may mask local inconsistencies.

??? "Outlier detection parameters"

    ```r
    # Proportion threshold for outlier detection
    OUTLIER_PROPORTION_THRESHOLD <- 0.8  # Flag if single month > 80% of the trailing 12-month total

    # Minimum count to consider for outlier flagging
    MINIMUM_COUNT_THRESHOLD <- 100  # Only flag outliers with count > 100

    # Number of Median Absolute Deviations for statistical outlier detection
    MADS <- 10  # Flag if value > 10 MADs from median
    ```

    **Tuning guidance:**
    - **More sensitive detection**: Lower `OUTLIER_PROPORTION_THRESHOLD` to 0.6-0.7, reduce `MADS` to 8
    - **Less sensitive detection**: Increase `OUTLIER_PROPORTION_THRESHOLD` to 0.9, increase `MADS` to 12-15
    - **Small facilities**: Lower `MINIMUM_COUNT_THRESHOLD` to 50
    - **Large facilities only**: Increase `MINIMUM_COUNT_THRESHOLD` to 200+

??? "DQA indicator selection"

    ```r
    # Core indicators used for DQA scoring (default)
    DQA_INDICATORS <- c("anc1", "penta1", "opd")

    # Consistency pairs to evaluate (default)
    CONSISTENCY_PAIRS_USED <- c("penta", "anc", "delivery")
    ```

    **`DQA_INDICATORS` accepted values** (platform setting **Indicators subjected to DQA**): any combination of `anc1`, `penta1` and `opd` (all three, any two, or one).

    **`CONSISTENCY_PAIRS_USED` accepted values** (platform setting **Consistency pairs used**): the platform offers nine combinations only:

    - `penta, anc, delivery, malaria`
    - `penta, anc, delivery` (default)
    - `penta, anc`
    - `penta, delivery`
    - `anc, delivery`
    - `anc`
    - `delivery`
    - `penta`
    - `malaria`

    The malaria pair can therefore be used only with all three other pairs or on its own.

??? "Consistency benchmark ranges"

    ```r
    all_consistency_ranges <- list(
      pair_penta    = c(lower = 0.95, upper = Inf),  # Penta1 >= 0.95 * Penta3
      pair_anc      = c(lower = 0.95, upper = Inf),  # ANC1 >= 0.95 * ANC4
      pair_delivery = c(lower = 0.7, upper = 1.3),   # 0.7 <= BCG/Delivery <= 1.3
      pair_malaria  = c(lower = 0.9, upper = 1.1)    # 0.9 <= confirmed cases / cases treated with ACT <= 1.1
    )
    ```

    The ranges reflect programmatic expectations. For example, ANC1 should always be at least 95% of ANC4 (more women start care than complete four visits). The 5% tolerance accounts for data entry variations. BCG, as a birth dose vaccine, should approximately equal facility deliveries, with 30% tolerance for variation. The delivery side of this pair uses `delivery`, or `sba` when `delivery` is not in the data. Confirmed malaria cases (`rdt_positive` plus `micro_positive`) should approximately equal cases treated with ACT (`confirmed_malaria_treated_with_act`), within 10%.

    The ranges are fixed in the module code; they are not settings in **Module defaults**. The BCG/delivery pair appears in the consistency outputs but is always left out of the DQA score.

### Input/output specifications

#### Input file structure

**Required file**: `hmis_[COUNTRY_ISO3].csv`

**Required columns:**
- `facility_id` (character/integer): Unique identifier for each health facility
- `period_id` (integer): Time period in YYYYMM format (e.g., 202401 for January 2024)
- `indicator_common_id` (character): Standardized indicator names (e.g., "penta1", "anc1", "opd")
- `count` (numeric): Service volume or count for the indicator
- `admin_area_1` through `admin_area_8` (character): Geographic/administrative area columns

**Format example:**

```csv
facility_id,period_id,indicator_common_id,count,admin_area_1,admin_area_2,admin_area_3
FAC001,202401,penta1,45,Country_A,Province_A,District_A
FAC001,202401,anc1,67,Country_A,Province_A,District_A
FAC001,202402,penta1,52,Country_A,Province_A,District_A
```

**Data requirements:**
- At least 12 months of data recommended for robust outlier detection (the proportional check uses a trailing 12-month window)
- Missing values represented as NA or absent rows (both handled)
- Zero counts should be explicit zeros, not missing
- Geographic columns detected automatically (columns 2-8 are optional)

#### Output files

??? "M1_output_outlier_list.csv - flagged outliers only"

    **Purpose**: Quick reference list of only the observations flagged as outliers

    **Columns:**

    - `facility_id`: Facility identifier
    - `admin_area_[2-8]`: Geographic areas (dynamically included based on data)
    - `indicator_common_id`: Health indicator name
    - `period_id`: Time period (YYYYMM)
    - `count`: Reported service volume

    **Use case**: Data managers reviewing specific outliers for investigation or correction

??? "M1_output_outliers.csv - all records with outlier flags"

    **Purpose**: Complete dataset with outlier flags for all facility-indicator-period combinations

    **Columns:**

    - `facility_id`: Facility identifier
    - `admin_area_[2-8]`: Geographic areas (dynamically included based on data)
    - `period_id`: Time period (YYYYMM)
    - `indicator_common_id`: Health indicator name
    - `outlier_flag`: Final combined outlier flag (0 = not outlier, 1 = outlier)

    **Use case**:

    - Input for the Data quality adjustments module
    - Statistical analysis of outlier patterns
    - Generating visualizations of outlier prevalence

??? "M1_output_completeness.csv - completeness status"

    **Purpose**: Completeness flags for all facility-indicator-period combinations, including explicitly created records for missing months

    **Columns:**

    - `facility_id`: Facility identifier
    - `admin_area_[2-8]`: Geographic areas (dynamically included based on data)
    - `indicator_common_id`: Health indicator name
    - `period_id`: Time period (YYYYMM)
    - `completeness_flag`: 0=Incomplete (missing), 1=Complete (reported)

    **Special features**:

    - Contains explicit rows for non-reporting months
    - Inactive periods (6+ months at start/end with completeness_flag=2) excluded from export
    - Full time series for each facility-indicator combination
    - A facility appears for an indicator only if it reported that indicator at least once

    **Use case**:

    - Calculating completeness percentages
    - Identifying reporting gaps
    - Trend analysis of reporting behavior

??? "M1_output_consistency_geo.csv - geographic-level consistency"

    **Purpose**: Consistency flags calculated at the specified geographic level (e.g., district)

    **Columns:**

    - `admin_area_[2-8]`: Geographic identifiers up to specified GEOLEVEL (dynamically included based on data)
    - `period_id`: Time period (YYYYMM)
    - `ratio_type`: Name of consistency pair (e.g., "pair_penta", "pair_anc")
    - `sconsistency`: Binary flag (1=consistent, 0=inconsistent, NA=cannot calculate)

    **Format**: Long format with one row per geographic area-period-ratio type

    **Use case**:

    - Understanding district-level service delivery patterns
    - Identifying geographic areas with consistency issues
    - Creating consistency heatmaps by zone

??? "M1_output_dqa.csv - final DQA scores"

    **Purpose**: Composite data quality scores by facility and time period

    **Columns:**

    - `facility_id`: Facility identifier
    - `admin_area_[2-8]`: Geographic areas (dynamically included based on data)
    - `period_id`: Time period (YYYYMM)
    - `dqa_mean`: Average of component scores (0-1)
    - `dqa_score`: Binary overall pass/fail (1 = all checks pass; 0 = any check failed)

    **Use case**:

    - Filtering data for subsequent modules (e.g., only use facility-months with dqa_score=1)
    - Tracking data quality trends over time
    - Identifying facilities needing data quality improvement support

### Key functions documentation

??? "load_and_preprocess_data()"

    **Signature**: `load_and_preprocess_data(file_path)`

    **Purpose**: Loads HMIS data and prepares it for analysis, including the composite malaria indicator

    **Parameters:**

    - `file_path` (character): Path to HMIS CSV file

    **Returns**: List containing:

    - `data`: Preprocessed data.table
    - `geo_cols`: Vector of detected geographic column names

    **Process:**
    1. Detects all administrative area columns (admin_area_1 through admin_area_8)
    2. Reads only the columns used from the HMIS CSV file
    3. Keeps `period_id` as an integer in YYYYMM format, which orders correctly in time
    4. Creates a composite malaria indicator when `rdt_positive`, `micro_positive` and `confirmed_malaria_treated_with_act` are all present:
       - Combines `rdt_positive` + `micro_positive` into `rdt_positive_plus_micro`
       - This composite is used for the malaria consistency check

    **Example:**

    ```r
    inputs <- load_and_preprocess_data("hmis_ISO3.csv")
    data <- inputs$data
    geo_cols <- inputs$geo_cols
    ```

??? "validate_consistency_pairs()"

    **Signature**: `validate_consistency_pairs(consistency_params, data)`

    **Purpose**: Validates that required indicator pairs exist in the dataset before running consistency analysis

    **Parameters:**

    - `consistency_params`: List containing consistency_pairs and consistency_ranges
    - `data`: The HMIS dataset

    **Returns**: Updated consistency_params with only valid pairs (empty list if no valid pairs)

    **Process:**
    1. Checks which indicators are available in the dataset
    2. Removes consistency pairs where one or both indicators are missing
    3. Issues a warning listing the removed pairs
    4. Returns empty list if no valid pairs remain

    **Example output:**

    ```
    Warning: The following consistency pairs were removed due to missing indicators: pair_delivery, pair_malaria
    ```

??? "outlier_analysis()"

    **Signature**: `outlier_analysis(data, geo_cols, outlier_params)`

    **Purpose**: Identifies statistical outliers in facility service volumes using dual detection methods

    **Parameters:**

    - `data`: HMIS data with facility_id, indicator_common_id, period_id, count
    - `geo_cols`: Vector of geographic column names
    - `outlier_params`: List containing:
      - `outlier_pc_threshold`: Proportion threshold (default 0.8)
      - `count_threshold`: Minimum count threshold (default 100)

    **Returns**: Dataframe with outlier flags and diagnostic metrics for each facility-indicator-period

    **Calculated fields:**

    - `median_volume`: Median count by facility-indicator
    - `mad_volume`: MAD calculated on values >= median
    - `mad_residual`: Standardized residual (|count - median| / MAD)
    - `outlier_mad`: Binary flag (1 if mad_residual > MADS)
    - `pc`: Proportional contribution to the trailing 12-month total (rolling window ending at the row's period)
    - `outlier_pc`: Binary flag (1 if pc > threshold)
    - `outlier_flag`: Final flag (1 if either method flags AND count > minimum threshold)

    **Algorithm steps:**

    **Step 1**: Calculate median volume for each facility-indicator combination

    **Step 2**: Compute MAD using only values equal to or above the median
    - Avoids bias from facilities with many low-volume months
    - Standardizes residuals by dividing the absolute distance |count - median| by MAD
    - Flags outlier_mad = 1 if mad_residual > MADS parameter
    - Because the distance is absolute, values far below the median can also be flagged

    **Step 3**: Calculate proportional contribution
    - For each facility-indicator-period, sum the count over the trailing 12 months ending at that period (rolling window)
    - Calculate pc = count / window_total (pc is NA if the window total is 0)
    - Flags outlier_pc = 1 if pc > OUTLIER_PROPORTION_THRESHOLD
    - This rolling-window denominator replaces a calendar-year denominator, which falsely flagged facilities whose only reporting fell early in a calendar year (their single month was its own denominator)

    **Step 4**: Combine flags
    - Final outlier_flag = 1 if (outlier_mad = 1 OR outlier_pc = 1) AND count > MINIMUM_COUNT_THRESHOLD
    - The threshold (default 100) ensures only substantial volumes are flagged, avoiding false positives at low-volume facilities

??? "process_completeness()"

    **Signature**: `process_completeness(outlier_data_main)`

    **Purpose**: Main orchestration function that generates complete time series and assigns completeness flags for all indicators

    **Parameters:**

    - `outlier_data_main`: Outlier analysis results (contains all facility-indicator-period combinations with counts)

    **Returns**: Long format dataset with completeness flags for all facility-indicator-period combinations

    **Process:**

    1. Identifies first and last reporting period for each indicator globally
    2. Calls `generate_full_series_per_indicator()` for each indicator
    3. Applies completeness tagging logic (complete/incomplete/inactive)
    4. Merges with geographic metadata
    5. Combines results across all indicators
    6. Removes inactive periods (completeness_flag = 2)

    **Output structure:**

    - Explicit rows for both reported and non-reported periods
    - Completeness flag: 0 (incomplete), 1 (complete), 2 (inactive - removed)
    - Full time series from first to last reporting period per indicator

??? "generate_full_series_per_indicator()"

    **Signature**: `generate_full_series_per_indicator(outlier_data, indicator_id, timeframe)`

    **Purpose**: Creates a complete monthly time series for a specific indicator, filling in gaps where facilities did not report

    **Parameters:**

    - `outlier_data`: data.table with outlier results
    - `indicator_id`: Specific indicator to process (e.g., "penta1")
    - `timeframe`: Data table with first_pid and last_pid for each indicator

    **Returns**: Complete time series with explicit rows for both reported and non-reported periods

    **Process:**

    1. Subsets data to specific indicator
    2. Generates monthly sequence from first to last period_id for that indicator
    3. Creates complete facility-period grid (all facilities × all months) using `CJ()` cross join
    4. Merges with actual reported data
    5. Missing counts indicate non-reporting periods
    6. Applies inactive detection algorithm

    **Inactive detection algorithm:**

    ```r
    # A facility is flagged inactive (offline_flag = 2) if:
    # 1. Missing 6+ consecutive months BEFORE first report, OR
    # 2. Missing 6+ consecutive months AFTER last report

    offline_flag := fifelse(
      (missing_group == 1 & missing_count >= 6 & !first_report_idx) |
      (missing_group == max(missing_group) & missing_count >= 6 & !last_report_idx),
      2L, 0L
    )
    ```

    **Example timeline:**

    ```
    Facility A reporting pattern for indicator "penta1":
    Period:  202001 202002 202003 202004 202005 202006 202007 202008 202009 202010 202011 202012
    Count:   NA     NA     NA     NA     NA     NA     50     30     NA     NA     40     35
    Flag:    2      2      2      2      2      2      1      1      0      0      1      1
             [-------------Inactive-------------] [-------Active period with gaps-------]

    Explanation:
    - First 6 months: Inactive (6 consecutive months missing before the first report at 202007)
    - 202007-202008: Complete (reported)
    - 202009-202010: Incomplete (gaps in active period)
    - 202011-202012: Complete (reported)

    If only 4 months were missing before the first report, those months would be
    flagged 0 (incomplete), not inactive.
    ```

??? "geo_consistency_analysis()"

    **Signature**: `geo_consistency_analysis(data, geo_cols, geo_level, consistency_params)`

    **Purpose**: Calculates consistency ratios at the geographic level to account for patients seeking services across multiple facilities within a district/ward

    **Parameters:**

    - `data`: Outlier data (with outliers already flagged)
    - `geo_cols`: Vector of geographic column names
    - `geo_level`: Geographic level for aggregation (e.g., "admin_area_3")
    - `consistency_params`: List with consistency_pairs and consistency_ranges

    **Returns**: Long format dataframe with geographic-level consistency results

    **Process:**

    1. Excludes outliers (sets count to NA where outlier_flag = 1)
    2. Aggregates data to specified geographic level by period (sums across facilities)
    3. Reshapes to wide format (one column per indicator)
    4. Calculates ratio for each indicator pair
    5. Flags consistency based on predefined ranges

    **Output columns:**

    - Geographic identifiers (up to specified level)
    - `period_id`: Time period
    - `ratio_type`: Name of the consistency pair (e.g., "pair_penta")
    - `consistency_ratio`: Calculated ratio value
    - `sconsistency`: Binary flag (1 = consistent, 0 = inconsistent, NA = cannot calculate)

    **Example output:**

    ```
    admin_area_2  admin_area_3  period_id  ratio_type    consistency_ratio  sconsistency
    District_A    Ward_1        202401     pair_penta    1.05               1
    District_A    Ward_1        202401     pair_anc      0.88               0
    District_A    Ward_2        202401     pair_penta    0.97               1
    ```

    **Rationale**: Measuring consistency at the geographic level accounts for patient movement between facilities and provides a more accurate picture of service utilization patterns across a community.

??? "expand_geo_consistency_to_facilities()"

    **Signature**: `expand_geo_consistency_to_facilities(facility_metadata, geo_consistency_results, geo_level)`

    **Purpose**: Assigns geographic-level consistency results to individual facilities

    **Parameters:**

    - `facility_metadata`: Facility list with geographic assignments
    - `geo_consistency_results`: Output from geo_consistency_analysis()
    - `geo_level`: Geographic level used in consistency analysis

    **Returns**: Facility-level dataset with consistency flags

    **Process:**

    - Extracts facility list with their geographic assignments
    - Performs left join to replicate geo-level consistency scores to all facilities in that area
    - Uses many-to-many relationship to handle multiple periods and ratio types

    **Rationale**: Since consistency is measured at the geographic level (accounting for patient movement between facilities), all facilities within the same district/ward receive the same consistency scores.

??? "dqa_with_consistency()"

    **Signature**: `dqa_with_consistency(completeness_data, consistency_data, outlier_data, geo_cols, dqa_rules)`

    **Purpose**: Calculates comprehensive DQA scores including consistency checks when consistency pairs are available

    **Parameters:**

    - `completeness_data`: Output from process_completeness()
    - `consistency_data`: Wide-format facility consistency results
    - `outlier_data`: Output from outlier_analysis()
    - `geo_cols`: Vector of geographic column names
    - `dqa_rules`: List specifying required values for each dimension

    **DQA rules configuration:**

    ```r
    dqa_rules <- list(
      completeness = 1,   # Must be complete (flag = 1)
      outlier_flag = 0,   # Must NOT be an outlier (flag = 0)
      sconsistency = 1    # Must be consistent (flag = 1)
    )
    ```

    **Scoring algorithm:**

    **1. Completeness-outlier score** (per facility-period):
    - Each DQA indicator scores 0-2 points (1 for completeness + 1 for no outlier)
    - Maximum possible = 2 × number of DQA indicators
    - Score = Total Points / Maximum Points

    **2. Consistency score** (per facility-period):
    - The BCG/delivery pair (`pair_delivery`) is removed first: it never counts in the DQA score
    - Only counts pairs where both indicators exist (NA pairs excluded from denominator)
    - Score = Number of passing pairs / Number of available pairs
    - If no pair is available, there is no consistency score: consistency is left out for that facility-period

    **3. Mean DQA score:**
    - Average of completeness-outlier score and consistency score
    - Formula: `(completeness_outlier_score + consistency_score) / 2`
    - When no pair is available, `dqa_mean` equals the completeness-outlier score

    **4. Binary DQA score:**
    - 1 if all checks pass (complete, no outliers, and consistent for every available pair)
    - 0 if any check fails

    **Handling missing indicators:**
    The function intelligently handles cases where some consistency indicators are missing:
    - NA values in consistency pairs are NOT replaced with 0
    - Only available pairs contribute to the denominator
    - This prevents penalizing facilities for indicators they do not provide

    **Example calculation:**

    ```
    Facility X in period 202401:
    - DQA Indicators: penta1, anc1, opd (3 indicators)
    - Completeness: All 3 complete → 3 points
    - Outliers: None → 3 points
    - Total: 6/6 → completeness_outlier_score = 1.0

    Consistency Pairs:
    - pair_penta (penta1/penta3): Pass (1)
    - pair_anc (anc1/anc4): Fail (0)
    - pair_delivery: not counted (always left out of the DQA score)

    Consistency calculation:
    - Available pairs: 2 (penta, anc)
    - Passing pairs: 1 (penta)
    - consistency_score = 1/2 = 0.5

    Final scores:
    - dqa_mean = (1.0 + 0.5) / 2 = 0.75
    - dqa_score = 0 (not all pairs passed)
    ```

??? "dqa_without_consistency()"

    **Signature**: `dqa_without_consistency(completeness_data, outlier_data, geo_cols, dqa_rules)`

    **Purpose**: Calculates DQA scores using only completeness and outlier checks when consistency data is unavailable or no valid consistency pairs exist

    **When used:**

    - No consistency pairs defined in configuration
    - All consistency pairs have missing indicators
    - Dataset does not contain paired indicators

    **Scoring:**

    - Uses only completeness and outlier components
    - `dqa_mean` = `completeness_outlier_score`
    - `dqa_score` = 1 if all completeness and outlier checks pass, 0 otherwise

    **Output structure:**

    ```r
    dqa_results <- data.frame(
      facility_id,
      admin_area_X,              # Dynamic geographic columns
      period_id,
      completeness_outlier_score, # Range: 0-1
      dqa_mean,                   # Range: 0-1 (equals completeness_outlier_score)
      dqa_score                   # Binary: 0 or 1
    )
    ```

### Statistical methods and algorithms

??? "Median absolute deviation (MAD) calculation"

    The MAD is a robust measure of variability that is less sensitive to outliers than standard deviation.

    **Standard MAD algorithm:**
    1. Compute the median of the dataset
    2. Calculate absolute deviations: |value - median| for each data point
    3. Find the median of these absolute deviations
    4. Multiply by 1.4826 (the default in R's `mad()` function), so that the MAD is comparable to a standard deviation for normally distributed data

    **FASTR modification:**
    The module applies `mad()` only to the values at or above the facility's median, so the MAD reflects the spread of the normal and high months and is not pulled down by many low-volume months. The MAD is centered on the median of these values; the residual is then measured from the facility's overall median.

    **Outlier degree calculation:**

    $$
    \text{MAD Residual} = \frac{|\text{volume} - \text{median volume}|}{\text{MAD}}
    $$

    **Outlier classification:**
    - If MAD Residual > 10 (configurable via `MADS` parameter), the value is flagged as a MAD-based outlier (`outlier_mad = 1`)
    - The residual uses the absolute distance, so values far below the median can be flagged as well as values far above it
    - The final `outlier_flag` also requires count > 100

    **Example:**

    ```
    Facility ABC, Indicator: penta1
    Monthly counts: 20, 25, 22, 28, 24, 26, 150, 23, 27, 25, 21, 24

    Step 1: Median of all 12 values = 24.5
    Step 2: Values >= median: 25, 28, 26, 150, 27, 25
    Step 3: Median of these values = 26.5
            Absolute deviations from 26.5: 1.5, 1.5, 0.5, 123.5, 0.5, 1.5
    Step 4: MAD = median(0.5, 0.5, 1.5, 1.5, 1.5, 123.5) x 1.4826 = 1.5 x 1.4826 = 2.22
    Step 5: For count=150: MAD residual = |150 - 24.5| / 2.22 = 56.4
    Step 6: 56.4 > 10 AND 150 > 100, therefore outlier_flag = 1
    ```

??? "Proportional outlier detection"

    This method identifies months where a single observation represents an unusually large proportion of the facility-indicator's reported volume over the preceding 12 months.

    **Algorithm:**
    1. For each facility-indicator-period, sum the count over the trailing 12 months ending at that period (rolling window per facility × indicator)
    2. Calculate the proportion: `pc = monthly_count / window_total` (set to NA if the window total is 0)
    3. Flag as proportional outlier (`outlier_pc = 1`) if `pc > OUTLIER_PROPORTION_THRESHOLD` (default 0.8)
    4. The final `outlier_flag` also requires count > 100

    **Rationale:**
    A facility reporting 80% of its trailing-year volume in a single month likely indicates a data entry error (e.g., cumulative reporting instead of monthly, extra digit entered). The trailing 12-month window replaces an earlier calendar-year denominator: a facility whose only reporting fell early in a calendar year was previously its own denominator (pc ≈ 1.0) and was incorrectly flagged.

    **Example:**

    ```
    Facility XYZ, Indicator: anc1
    Monthly counts (Jun 2023 – May 2024):
      Jun  Jul  Aug  Sep  Oct  Nov  Dec  Jan  Feb  Mar  Apr  May
       15   18   12   16   14   17   13   16   15   14   12  890

    For May 2024 (count=890):
    window_total = 15+18+12+16+14+17+13+16+15+14+12+890 = 1052
    pc = 890 / 1052 = 0.846
    0.846 > 0.8 AND 890 > 100, therefore outlier_flag = 1
    ```

??? "Consistency ratio benchmarks"

    The module applies programmatically defined benchmarks for indicator pairs:

    **ANC consistency:**

    $$
    \text{ANC consistency} =
    \begin{cases}
    1, & \frac{\text{ANC1 Volume}}{\text{ANC4 Volume}} \geq 0.95 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretation**: More women should start ANC (ANC1) than complete four visits (ANC4). The ratio is expected to be ≥ 0.95, allowing up to 5% tolerance for data variations.

    **Penta consistency:**

    $$
    \text{Penta consistency} =
    \begin{cases}
    1, & \frac{\text{Penta1 Volume}}{\text{Penta3 Volume}} \geq 0.95 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretation**: More children should receive Penta1 than complete the three-dose series (Penta3).

    **BCG/delivery consistency:**

    $$
    \text{BCG/delivery consistency} =
    \begin{cases}
    1, & 0.7 \leq \frac{\text{BCG volume}}{\text{Delivery volume}} \leq 1.3 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretation**: BCG is a birth dose vaccine, so BCG vaccinations should approximately equal facility deliveries. The wider range (±30%) accounts for infants born elsewhere receiving BCG at the facility or facility-born infants receiving BCG elsewhere. When `delivery` is not in the data, `sba` (skilled birth attendance) is used instead. This pair is shown in the consistency outputs but is never counted in the DQA score.

    **Malaria consistency** (optional pair):

    $$
    \text{Malaria consistency} =
    \begin{cases}
    1, & 0.9 \leq \frac{\text{RDT positive + microscopy positive}}{\text{Confirmed cases treated with ACT}} \leq 1.1 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interpretation**: Confirmed malaria cases should approximately equal confirmed cases treated with ACT, within 10%. The pair is built only when `rdt_positive`, `micro_positive` and `confirmed_malaria_treated_with_act` are all in the data, and it is used only when **Consistency pairs used** includes `malaria`.

    **Implementation detail:**
    Consistency is assessed at the district/ward level (specified by `GEOLEVEL`) to account for patients visiting multiple facilities within their local area for different services.

??? "Completeness calculation"

    For a given indicator in a given month:

    $$
    \text{Completeness} = \frac{\text{Number of reporting facilities}}{\text{Number of expected facilities}} \times 100
    $$

    **Expected facilities definition:**
    A facility is expected to report for an indicator if it has ever reported for that indicator within the analysis timeframe AND is not flagged as inactive.

    **Inactive facility definition:**
    A facility is flagged as inactive for periods where it did not report for six or more consecutive months before its first report or after its last report.

    **Example:**

    ```
    District has 20 facilities that have ever reported penta1 data in 2024
    In March 2024:
    - 18 facilities submitted penta1 data
    - 2 facilities did not submit (but are not inactive)

    Completeness = 18 / 20 × 100 = 90%
    ```

    **Important note**: A high level of completeness does not necessarily indicate that the HMIS is representative of all service delivery in the country, as some services may not be delivered in facilities or some facilities may not report. For countries where DHIS2 does not store zeros, indicator completeness may be underestimated if there are many low-volume facilities.

??? "DQA composite score calculation"

    The DQA score combines three quality dimensions for a defined set of core indicators.

    **Component scores:**

    **1. Completeness-outlier score:**

    $$
    \text{Completeness-outlier score} = \frac{\sum (\text{completeness pass} + \text{outlier pass})}{2 \times \text{number of DQA indicators}}
    $$

    **2. Consistency score:**

    $$
    \text{Consistency score} = \frac{\text{Number of pairs passing benchmarks}}{\text{Number of available pairs}}
    $$

    The BCG/delivery pair is not counted. When no pair is available for a facility-month, there is no consistency score and the mean DQA score equals the completeness-outlier score.

    **3. Mean DQA score:**

    $$
    \text{DQA mean} = \frac{\text{Completeness-outlier score} + \text{Consistency score}}{2}
    $$

    **4. Binary DQA score:**

    $$
    \text{DQA score} =
    \begin{cases}
    1, & \text{if all checks pass (complete, no outliers, consistent)} \\
    0, & \text{if any check fails}
    \end{cases}
    $$

    **Passing criteria for binary score:**
    - ALL DQA indicators must be complete (completeness_flag = 1)
    - ALL DQA indicators must be free of outliers (outlier_flag = 0)
    - ALL available consistency pairs, other than BCG/delivery, must pass benchmarks (sconsistency = 1)

    **Example calculation:**

    ```
    Facility 123, Period 202403
    DQA Indicators: penta1, anc1, opd

    Completeness: penta1=1, anc1=1, opd=1 → 3 points
    Outliers: penta1=0, anc1=0, opd=0 → 3 points
    Completeness-Outlier Score = 6 / (2×3) = 1.0

    Consistency Pairs:
    - pair_penta: 1 (pass)
    - pair_anc: 1 (pass)
    Consistency Score = 2 / 2 = 1.0

    DQA Mean = (1.0 + 1.0) / 2 = 1.0
    DQA Score = 1 (all checks passed)
    ```

### Using the output files

??? "Example: summarizing the DQA output file in R"

    ```r
    # Load DQA results
    dqa_results <- read.csv("M1_output_dqa.csv")

    # Filter to high-quality facility-months only
    high_quality <- dqa_results %>%
      filter(dqa_score == 1)

    # Calculate percentage of facility-months passing DQA by district
    quality_by_district <- dqa_results %>%
      group_by(admin_area_2, period_id) %>%
      summarize(
        total_facility_months = n(),
        passing_quality = sum(dqa_score == 1),
        pct_passing = 100 * passing_quality / total_facility_months
      )

    # Identify facilities with consistently poor quality (never passing)
    poor_quality_facilities <- dqa_results %>%
      group_by(facility_id) %>%
      summarize(
        months_analyzed = n(),
        months_passed = sum(dqa_score == 1),
        pct_passed = 100 * months_passed / months_analyzed
      ) %>%
      filter(pct_passed == 0)
    ```

### Troubleshooting

??? "Problem: module skips consistency analysis"

    **Symptoms:**

    - The module log shows "No valid consistency pairs found"
    - `M1_output_consistency_geo.csv` has only headers
    - DQA scores are calculated without the consistency component

    **Cause:** for every chosen pair, at least one indicator is missing from the data. Each pair needs both of its indicators:

    - `pair_penta`: `penta1` and `penta3`
    - `pair_anc`: `anc1` and `anc4`
    - `pair_delivery`: `bcg` and `delivery` (or `sba` when `delivery` is not in the data)
    - `pair_malaria`: `rdt_positive`, `micro_positive` and `confirmed_malaria_treated_with_act`

    **Solutions:**

    1. In **Module defaults**, choose a combination of consistency pairs whose indicators are in the data
    2. Check that the indicators are mapped to the expected FASTR indicator names when the data are imported
    3. Accept that DQA will be calculated without the consistency component

??? "Problem: too many values flagged as outliers"

    **Symptoms:**

    - A very high share of `outlier_flag = 1` in `M1_output_outliers.csv`
    - A long `M1_output_outlier_list.csv`

    **Diagnosis:** the thresholds may be too sensitive for your data context.

    **Solutions** (all in **Module defaults**):

    1. Increase **Number of MADs** (default 10), for example to 15
    2. Increase **Proportion threshold for outlier detection** (default 0.8), for example to 0.9
    3. Increase **Minimum count threshold for consideration** (default 100), for example to 200, to focus on larger volumes
    4. Review the data: check whether there are genuine quality issues requiring data cleaning rather than parameter adjustment

??? "Problem: no DQA results generated"

    **Symptoms:**

    - `M1_output_dqa.csv` is empty or has only headers
    - The module log shows "Skipping DQA analysis - none of the required indicators found"

    **Cause:** none of the indicators chosen in **Indicators subjected to DQA** exist in the data. The module uses whichever chosen indicators are present, so this happens only when none of them are.

    **Solution:** in **Module defaults**, choose a combination that includes indicators present in the data.

??? "Problem: consistency ratios seem incorrect"

    **Symptoms:**

    - Most areas fail the consistency checks

    **Diagnosis:** the geographic level used for consistency may not suit the data, for example when areas contain only one or two facilities.

    **Solutions:**

    1. If areas have very few facilities, choose a higher level (for example `admin_area_2`) in **Admin level used to join facilities to corresponding geo-consistency** in **Module defaults**
    2. If ratios are generally below 0.95 for the ANC or Penta pairs, this may indicate genuine programmatic issues (high dropout) rather than data quality problems
    3. The benchmark ranges are fixed in the module code and cannot be changed in **Module defaults**

??? "Problem: completeness percentages seem low"

    **Symptoms:**

    - A high proportion of `completeness_flag = 0` in `M1_output_completeness.csv`

    **Diagnosis:** this could be legitimate (poor reporting) or a consequence of how your DHIS2 stores zero values.

    **Considerations:**

    1. If your DHIS2 does not store zeros, low-volume facilities may appear incomplete when they legitimately had no services to report
    2. Completeness percentages should be interpreted in context - 70% completeness may be acceptable depending on the health system

### Usage notes

??? "Interpretation guidelines"

    **Outlier flags:**
    - outlier_flag = 1 suggests potential data quality issues, but require investigation
    - Not all flagged outliers are errors (genuine service campaigns can trigger flags)

    **Completeness:**
    - Completeness % varies by health system context
    - 80-90%+ is generally good, but depends on country
    - Trend over time more informative than absolute percentage
    - Low completeness for specific indicators may reflect genuine service gaps

    **Consistency:**
    - sconsistency = 0 may indicate data quality issues OR programmatic performance issues (e.g., high dropout)
    - Requires programmatic knowledge to interpret
    - Geographic patterns can help distinguish systematic issues from random errors

    **DQA scores:**
    - dqa_score = 1 indicates data passed all checks, suitable for unadjusted use
    - dqa_score = 0 requires further investigation
    - dqa_mean provides nuanced view (0.75 = mostly good, 0.25 = mostly poor)

??? "Choosing which outputs to review"

    **For initial assessment**:

    - Start with DQA summary heatmaps to identify areas/indicators with issues
    - Focus on high-volume indicators (ANC1, Penta1, Delivery) which are more reliable
    - Review completeness trends over time before point estimates

    **For deeper investigation**:

    - Use outlier detail files to see specific flagged values
    - Cross-reference consistency issues with programmatic knowledge
    - Compare patterns across adjacent geographic areas

    **Priority order**:

    1. Completeness - affects whether data represents the full picture
    2. Outliers - directly distort aggregate statistics
    3. Consistency - may indicate systemic issues or data entry problems

??? "Limitations"

    **Statistical limitations**:

    - MAD-based outlier detection assumes roughly symmetric distributions
    - Consistency benchmark ranges are fixed in the module and may not suit every context
    - Completeness assessment requires accurate facility master list

    **Interpretation caveats**:

    - Not all flagged issues are errors (campaigns, outbreaks cause genuine spikes)
    - Consistency failures may reflect programmatic issues, not data quality
    - Geographic aggregations can mask facility-level variation

    **Data requirements**:

    - At least 12 months of data recommended for stable outlier detection
    - Facility identifiers must be consistent across periods
    - Missing geographic identifiers limit subnational analysis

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

<!-- SLIDE:m4_0 -->
## FASTR analytical pipeline

![Analytical pipeline w:1000](../resources/diagrams/analytical_pipeline.svg)

FASTR runs through six modules: **Data quality assessment**, **Data quality adjustments**, **Service utilization**, **Disruption detection**, **Coverage denominators** and **Coverage estimates**. They assess data quality, adjust for the issues found, analyze service volumes, detect disruptions, build target-population denominators, then estimate coverage.

We'll look at how each step works in turn.
<!-- /SLIDE -->

<!-- SLIDE:m4_1 -->
## FASTR approach to data quality

FASTR takes a multi-pronged approach, based on the belief that **data quality should not be a barrier to data use**. Using data and providing feedback is itself the first step toward improving data quality.

- We assess and adjust data quality at the facility level, drawing on HMIS records via API access.
- We focus on high-volume indicators, because the most-used services produce more stable estimates.
- We emphasize variation across time and space rather than precise point estimates.
- We interpret results collaboratively with in-country decision-makers, so findings translate into action.
<!-- /SLIDE -->

<!-- SLIDE:m4_1b -->
## Rationale for data quality assessment

**Challenge:** Routine health facility data may contain quality limitations:
- Reported values may fall outside plausible ranges
- Reporting gaps affect data completeness
- Inconsistencies exist between related indicators

&nbsp;

**Implications:** Data quality limitations affect decision-making
- Inaccurate assessments of service delivery trends
- Misidentification of areas requiring intervention
- Suboptimal resource allocation
<!-- /SLIDE -->

<!-- SLIDE:m4_1a -->
<!-- _class: dense-table -->

## Measures of data quality — detailed

| Data quality domain | What does it measure? | How is it assessed? |
|---|---|---|
| **Completeness** | Are all expected data present? | • Reporting completeness — were the monthly forms submitted by all expected facilities?<br>• Indicator completeness — are the specific data elements present, not just the form? |
| **Timeliness** | Are data submitted on time? | • Whether units submitted their reports before a set deadline. |
| **Consistency** | Are reported values plausible? | • Outliers — values extreme relative to others in the series<br>• Consistency over time — trends in the same indicator across periods<br>• Consistency between related indicators (e.g. ANC1 ≥ ANC4)<br>• Agreement with other data sources<br>• Consistency of underlying population data |
| **Accuracy** | Do data reflect actual service delivery? | • Review of facility source documents and comparison against HMIS values (data verification factor). |
<!-- /SLIDE -->

<!-- SLIDE:m4_1e -->
## How does the FASTR data quality analysis differ from the DQA analysis done in DHIS2?

<div style="font-size: 0.8em;">

**Purpose of data quality assessment**

- **DHIS2:** focuses on data quality assessment to routinely strengthen data quality over time
- **FASTR:** focuses on assessing data quality to inform an analysis which answers a pressing policy question

**Data quality adjustment**

- **DHIS2:** focus is on identifying data quality issues and working with facilities to improve reporting practices
- **FASTR:** focus on applying analytical adjustment techniques to account for data quality issues in the analysis; goal is to generate the most robust estimates despite data quality challenges

**Selection of indicators, measures, and thresholds** – FASTR focuses on DQA elements most relevant for analysis

- The purpose of the data quality assessment guides the selection of indicators, measures, and thresholds
- DHIS2 allows configuration of a DQA dashboard for any selection of indicators in DHIS2; FASTR selects indicators that will be used in a specific analysis
- DHIS2 DQA includes timeliness as a measure of data quality. FASTR does not include timeliness. Timeliness is an important consideration for strengthening routine reporting but it is less important to do an analysis with the data we have available today
- DHIS2 DQA includes reporting completeness (e.g. was a report submitted) and indicator completeness (e.g. was a value recorded for an individual data element) while FASTR focuses only on indicator completeness

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_1f -->
## How does the FASTR data quality analysis differ from the DQA analysis done in DHIS2?

<div style="font-size: 0.8em;">

**Selection of indicators, measures, and thresholds continued**

The purpose of the data quality assessment guides the selection of indicators, measures, and thresholds.

- DHIS2 DQA assesses four measures of internal consistency: presence of outliers, consistency over time, consistency between related indicators, and consistency between reported data and original records (this metric requires a site assessment / data collection). FASTR focuses on two of these measures: presence of outliers and consistency between related indicators because these are important for analysis and can be done routinely and remotely without visits to health facilities.

- FASTR and DHIS2 DQA use different outlier detection methods (MADs vs standard deviations); FASTR focuses on identifying VERY large outliers that have undue influence in the analysis and for which adjustments will be made; DHIS2 DQA focuses on identifying outliers that should be followed up at the facility level, with no significant negative impact even if a few correct values are flagged as potential outliers, since these will be investigated further.

- DHIS2 DQA may assess agreement with external data sources such as periodic population-based surveys and consistency of population data which serves as the denominator for coverage analysis. FASTR does not include this in the data quality assessment but instead incorporates this in our coverage analysis.

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_2 -->
## Indicator completeness

<div style="font-size: 0.8em;">

**What it measures:** The extent to which facilities report data on selected core indicators

**Why it matters:**
- Higher completeness improves data reliability
- Stability over time strengthens trend analysis

**Key distinction:** Indicator completeness ≠ reporting completeness. This metric examines specific data elements, not just whether the monthly form was submitted.

**For the FASTR analysis, completeness is defined as:** The percentage of reporting facilities each month out of the total number of facilities expected to report.
- A facility is deemed to be "reporting" if there is a non-missing value recorded for the indicator and month
- A facility is expected to report if it has reported any volume for that indicator at least once in the period analyzed
- Facilities that do not report for six or more consecutive months at the beginning or end of their reporting period are classified as **inactive** rather than incomplete. This prevents penalizing facilities that have not yet begun reporting or have permanently ceased operations

</div>

<!--
PRESENTER NOTES:
- Indicator completeness measures the extent to which facilities that are supposed to report data on the selected core indicators are in fact doing so
- Higher completeness improves reliability of the data, especially when completeness is stable over time
- This is different from overall reporting completeness in that it looks at completeness of specific data elements and not only at the receipt of the monthly reporting form
- For the FASTR analysis, completeness is defined as: The percentage of reporting facilities each month out of the total number of facilities expected to report
- A facility is deemed to be "reporting" if there is a non-missing value recorded for the indicator and month
- A facility is expected to report if it has reported any volume for that indicator at least once in the period analyzed, and is not inactive
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_2a -->
## Notes on completeness

- A high level of completeness does not necessarily indicate that the HMIS is representative of all service delivery in the country as some services may not be delivered in facilities, or some facilities may not report

- For countries where the DHIS2 system does not store 0's, indicator completeness may be underestimated if there are many low-volume facilities for a given indicator
<!-- /SLIDE -->

<!-- SLIDE:m4_2b -->
<!-- _class: output -->
## Indicator completeness output

<div class="output-layout">
<div class="output-viz">

![Completeness output](../../resources/default_outputs/Default_2._Proportion_of_completed_records.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing completeness by indicator and region over time.

**Formula:** Completeness % = (facilities reporting / facilities expected) × 100

**Interpretation:** Look for systematic gaps by region or indicator, declining trends, or seasonal patterns. Low completeness suggests reporting barriers needing attention.

</div>
</div>

<!--
PRESENTER NOTES:
- Walk through the heatmap: rows are indicators, columns are time periods
- Color intensity shows completeness level — darker = more complete
- Point out any patterns: seasonal dips? Specific indicators with issues?
- Emphasize: we're looking at indicator completeness, not form submission
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_3 -->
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
<!-- /SLIDE -->

<!-- SLIDE:m4_3c -->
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
<!-- /SLIDE -->

<!-- SLIDE:m4_3a -->
## Investigating a flagged outlier

When FASTR flags a value as an outlier, ask these five questions before deciding what to do:

| # | Question | What to look for |
|---|----------|------------------|
| 1 | **Data entry error?** | Typo, extra zero, value in wrong field |
| 2 | **Reporting issue?** | Missing reports from other facilities changing the total |
| 3 | **Real event?** | Campaign, outbreak, new facility opened |
| 4 | **Definition change?** | Indicator was redefined or aggregation changed |
| 5 | **Should we exclude it?** | Does it distort the overall picture? |
<!-- /SLIDE -->

<!-- SLIDE:m4_3d -->
<!-- _class: output -->
## Outlier detection output

<div class="output-layout">
<div class="output-viz">

![Outliers output](../../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing the proportion of values flagged as outliers by indicator and region.

**Formula:** Outlier % = (values flagged / total values) × 100

**Interpretation:** High rates may indicate data entry errors or legitimate events like campaigns. Review facility registers to distinguish between the two.

</div>
</div>

<!--
PRESENTER NOTES:
- Outliers are values that are extreme relative to a facility's usual reporting volume; most are suspiciously high, but a low value above 100 can also be flagged.
- High outlier rates can reflect data entry errors OR real programmatic events (campaigns, surges). Investigation distinguishes the two — see m4_3a "Investigating a flagged outlier".
- The formula and method follow m4_3c "Outlier detection methodology".
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_4 -->
<style scoped>
table { font-size: 0.7em; }
td, th { padding: 4px 8px !important; }
</style>

## Consistency between related indicators

Program indicators with a predictable relationship are examined to determine whether the expected relationship exists between them. In other words, this process examines whether the observed relationship between the indicators, as shown in the reported data, is that which is expected.

<div class="columns">
<div>

| Indicator pair | Expected relationship |
|----------------|----------------------|
| ANC1 / ANC4 | Ratio should be ≥ 0.95 |
| Penta1 / Penta3 | Ratio should be ≥ 0.95 |
| BCG / Facility delivery | Within 30% (≥0.7 and ≤1.3) |
| Confirmed malaria / Treated with ACT (optional) | Within 10% (≥0.9 and ≤1.1) |

We expect the number of pregnant women receiving a first ANC visit will always be higher than the number of pregnant women receiving a fourth ANC visit.

BCG is a birth dose vaccine so we expect that these indicators will be equal. However, we recognize there may be more variability in this predicted relationship thus we set a range of within 30%.

</div>
<div>

![Consistency illustration h:280](../resources/diagrams/consistency_illustration.svg)

</div>
</div>

<!--
PRESENTER NOTES:
- Consistency checks logical relationships: ANC1 should always ≥ ANC4 (can't have 4th visit without 1st)
- We assess at DISTRICT level because patients move between facilities within a district
- Example: woman has ANC1 at health post, ANC4 at district hospital - still consistent at district level
- BCG vs deliveries allows 30% tolerance because not all births happen in facilities
- The BCG/delivery pair is shown in the consistency outputs but is not counted in the DQA score
- The malaria pair is used only when it is chosen in the settings and the malaria indicators are in the data
- Ask: In your context, do patients commonly seek different services at different facilities?
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_4b -->
<!-- _class: two-panel -->

## Why assess consistency at district level?

<div class="panel-layout">
<div>

Patients often access different services at different facilities within a district:

- A woman may attend **ANC1** at a nearby health post, but travel to a health center for **ANC4**
- A child may receive **Penta1** at a local clinic, but complete **Penta3** at a district hospital

Checking consistency at the facility level would miss these patterns. Aggregating to district level captures the complete picture of service utilization within a geographic area.

</div>
<div>

![District consistency](../resources/diagrams/district_consistency.svg)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_4c -->
<!-- _class: output -->
## Internal consistency output

<div class="output-layout">
<div class="output-viz">

![Consistency output](../../resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing the percentage of districts where indicator pairs meet expected relationships (e.g., ANC1 ≥ ANC4).

**Formula:** Consistency % = (districts meeting criteria / total districts) × 100

**Interpretation:** Low consistency may indicate data-flow problems, double-counting, or systematic under-reporting at the district level.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_5 -->
## Data quality summary score

A composite measure of data quality provides an overall view of how well a dataset meets quality standards.

By integrating multiple dimensions of data quality into a single score, it simplifies the interpretation of detailed information from several measures. This allows health systems to quickly assess the reliability of data, making it easier to identify trends and issues at a glance.

**Definition of adequate data quality:**

- No missing indicator data for OPD, Penta1, and ANC1, where available
- No outliers for OPD, Penta1, and ANC1, where available
- Consistent reporting between Penta1/Penta3 and ANC1/ANC4 (the BCG/delivery pair is not counted)
<!-- /SLIDE -->

<!-- SLIDE:m4_5e -->
## Quick interpretation guide

| Score range | What it means | What to do |
|-------------|---------------|------------|
| **Above 80%** | Reliable — use confidently for analysis | Proceed with analysis |
| **60-80%** | Usable with caution — some quality gaps | Note limitations, investigate weak dimensions |
| **Below 60%** | Investigate before using | Identify which dimension (completeness, outliers, consistency) is pulling the score down |
<!-- /SLIDE -->

<!-- SLIDE:m4_5c -->
<!-- _class: output -->
## Overall data quality score output

<div class="output-layout">
<div class="output-viz">

![DQA score output](../../resources/default_outputs/Default_5._Overall_DQA_score.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing the percentage of facility-months that pass **all** quality checks, by region and period.

**Score:** Binary — each facility-month is either adequate (passes every check) or not. The percentage reflects the share that pass.

**Interpretation:** A strict measure. Low scores indicate many facility-months fail at least one check. Use this to identify regions and indicators needing data-quality improvement.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_5d -->
<!-- _class: output -->
## Mean DQA score output

<div class="output-layout">
<div class="output-viz">

![Mean DQA score](../../resources/default_outputs/Default_6._Mean_DQA_score.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing the average DQA score across facility-months, by region and period.

**Score:** Average of the completeness-outlier score and the consistency score. Ranges from 0% to 100%.

**Interpretation:** A more nuanced measure than the overall score. Captures partial progress — a region can score 75% even if not every check passes. Use this to track improvement over time.

</div>
</div>

<!--
PRESENTER NOTES:
- The mean DQA score captures partial credit — useful for tracking improvement quarter to quarter.
- This wraps up the DQA module. Next we look at how FASTR adjusts for the issues this module surfaces.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_6 -->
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
<!-- /SLIDE -->

<!-- ═══════════════════════════════════════════════════════════════════════════
     CONDENSED SLIDES: Methods + Interpretation Combined
     For workshops requiring shorter, high-level overview
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m4_s0 -->
## FASTR analytical pipeline

![Analytical pipeline w:1000](../resources/diagrams/analytical_pipeline.svg)

FASTR runs through six modules: **Data quality assessment**, **Data quality adjustments**, **Service utilization**, **Disruption detection**, **Coverage denominators** and **Coverage estimates**. They assess data quality, adjust for the issues found, analyze service volumes, detect disruptions, build target-population denominators, then estimate coverage.

We'll look at how each step works in turn.
<!-- /SLIDE -->

<!-- SLIDE:m4_s1b -->
## FASTR approach to data quality

FASTR takes a multi-pronged approach, based on the belief that **data quality should not be a barrier to data use**.

- Conduct granular, facility-level data quality assessments
- Focus on high-volume indicators that produce more stable estimates
- Emphasize variation over time and space rather than point estimates
- Interpret results collaboratively with in-country decision-makers

**Using data and providing feedback is viewed as the first step toward improving data quality.**
<!-- /SLIDE -->

<!-- SLIDE:m4_s2 -->
## Rationale for data quality assessment

Before analyzing, FASTR checks whether the data is reliable — like an accountant who checks the figures before preparing a report.

**Challenge:** Routine health facility data may contain quality limitations:
- Reported values outside plausible ranges
- Reporting gaps affecting completeness
- Inconsistencies between related indicators

**Implications:** These limitations can distort decision-making:
- Inaccurate assessment of service delivery trends
- Misidentification of areas needing intervention
- Suboptimal resource allocation
<!-- /SLIDE -->

<!-- SLIDE:m4_s2b -->
## Objectives of data quality assessment

**Objective 1: Enable analytical adjustment**
Systematic assessment supports targeted adjustments, enhancing the utility of HMIS data for evidence-based decision-making.

**Objective 2: Monitor data quality trends**
- Inform indicator selection based on quality profiles
- Guide targeted interventions and supportive supervision
- Evaluate effectiveness of improvement initiatives over time
<!-- /SLIDE -->

<!-- SLIDE:m4_s3 -->
## Indicator completeness

Indicator completeness measures whether facilities that should be reporting data on specific indicators are actually doing so. This is different from overall reporting completeness - we're looking at specific data elements, not just whether the monthly form was submitted.

**Definition:** Percentage of facilities reporting each month out of facilities expected to report.
- A facility is "reporting" if there is a non-missing value for the indicator that month
- A facility is "expected to report" if it has reported any volume for that indicator at least once in the period analyzed

Higher and stable completeness improves data reliability.

<div style="background: #E8F4F3; border-left: 4px solid #1A8A8A; padding: 0.5em 1em; font-size: 0.75em; margin-top: 0.5em;">

**Notes on completeness:**

- A high level of completeness does not necessarily indicate that the HMIS is representative of all service delivery in the country as some services may not be delivered in facilities, or some facilities may not report.
- For countries where the DHIS2 system does not store 0's, indicator completeness may be underestimated if there are many low-volume facilities for a given indicator.

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s3a -->
<!-- _class: output -->
## Indicator completeness output

<div class="output-layout">
<div class="output-viz">

![Completeness output](../resources/default_outputs/Default_2._Proportion_of_completed_records.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing completeness by indicator and region over time.

**Formula:** Completeness % = (facilities reporting / facilities expected) × 100

**Interpretation:** Look for systematic gaps by region or indicator, declining trends, or seasonal patterns. Low completeness suggests reporting barriers needing attention.

</div>
</div>

<!--
PRESENTER NOTES:
- Walk through the heatmap: rows are indicators, columns are time periods
- Color intensity shows completeness level - darker = more complete
- Point out any patterns: seasonal dips? Specific indicators with issues?
- Emphasize: we're looking at indicator completeness, not form submission
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s3b -->
## Outlier detection

Outliers are values far from a facility's usual reporting volume, most often suspiciously **high** values. They may result from data entry errors or genuine programmatic changes (e.g., campaigns).

**Note:** the check measures the distance from the median in both directions, so an unusually low value can also be flagged, but only if the count is still above 100. Most low months fall under that floor and are not flagged.

**How outliers are identified:** For each facility and indicator, we assess within-facility variation in monthly reporting. A value is flagged if it deviates significantly from the facility's typical pattern (using statistical thresholds based on median absolute deviation).

<!--
PRESENTER NOTES:
- The presence of outliers examines whether a data point in a series of values is extreme (either abnormally high or low) in relation to others in the series
- Outliers can be the result of changes in programmatic activities (such as an intensified campaign) or can be data quality problems
- For the FASTR analysis, outliers are values far from the usual volume of services reported by the facility. Most flagged values are unusually high; an unusually low value can also be flagged, but only if the count is still above 100
- Outliers are identified by assessing the within-facility variation in monthly reporting for each indicator
- An outlier is defined as: a value more than 10 times the median absolute deviation (MAD) away from the facility's median value for the indicator, OR a value that makes up more than 80% of the facility's volume for that indicator over the trailing 12 months
- AND for which: the volume is not missing and the volume is greater than 100
- For the FASTR analysis, the time period considered for identifying outliers using the MAD approach spans the entire dataset. This means that if the dataset includes five years of data, the median value for each indicator will be calculated across the entire five-year period
- For the FASTR analysis, the proportional approach uses a trailing 12-month window: each month's count is compared with the total of that month and the 11 months before it. At the start of the data, where fewer months exist, the total covers only the months available
- The MAD rule measures the distance from the median in both directions, so a month far below the facility's usual level can be flagged too. The count floor of 100 keeps most low months out: a low month is flagged only at facilities whose usual volume is high
- Missing data from a DHIS2 system can be due to non-reporting or reporting of zero services delivered (zeros are often not stored in DHIS2). We cannot distinguish between missing due to non-reporting and missing due to reporting zero services. As such, missing values are excluded from the analysis
- We restrict outlier detection to service volumes greater than 100 as this helps in focusing on meaningful, stable, and operationally significant data. It reduces noise due to small volume volatility and focuses on more impactful outliers (e.g. large volumes are likely to have more significant implications of the analysis)
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s3bb -->
<!-- _class: output -->
## Outlier detection output

<div class="output-layout">
<div class="output-viz">

![Outliers output](../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing proportion of values flagged as outliers by indicator and region.

**Formula:** Outlier % = (values flagged / total values) × 100

**Interpretation:** High rates may indicate data entry errors or legitimate events like campaigns. Review facility registers to distinguish between the two.

</div>
</div>

<!--
PRESENTER NOTES:
- The presence of outliers examines whether a data point in a series of values is extreme (either abnormally high or low) in relation to others in the series
- Outliers can be the result of changes in programmatic activities (such as an intensified campaign) or can be data quality problems
- For the FASTR analysis, outliers are values far from the usual volume of services reported by the facility. Most flagged values are unusually high; an unusually low value can also be flagged, but only if the count is still above 100
- Outliers are identified by assessing the within-facility variation in monthly reporting for each indicator
- An outlier is defined as: a value more than 10 times the median absolute deviation (MAD) away from the facility's median value for the indicator, OR a value that makes up more than 80% of the facility's volume for that indicator over the trailing 12 months
- AND for which: the volume is not missing and the volume is greater than 100
- For the FASTR analysis, the time period considered for identifying outliers using the MAD approach spans the entire dataset. This means that if the dataset includes five years of data, the median value for each indicator will be calculated across the entire five-year period
- For the FASTR analysis, the proportional approach uses a trailing 12-month window: each month's count is compared with the total of that month and the 11 months before it. At the start of the data, where fewer months exist, the total covers only the months available
- The MAD rule measures the distance from the median in both directions, so a month far below the facility's usual level can be flagged too. The count floor of 100 keeps most low months out: a low month is flagged only at facilities whose usual volume is high
- Missing data from a DHIS2 system can be due to non-reporting or reporting of zero services delivered (zeros are often not stored in DHIS2). We cannot distinguish between missing due to non-reporting and missing due to reporting zero services. As such, missing values are excluded from the analysis
- We restrict outlier detection to service volumes greater than 100 as this helps in focusing on meaningful, stable, and operationally significant data. It reduces noise due to small volume volatility and focuses on more impactful outliers (e.g. large volumes are likely to have more significant implications of the analysis)
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s4 -->
## Internal consistency

<div style="font-size: 0.9em;">

Internal consistency checks whether related indicators maintain expected logical relationships. FASTR assesses the following pairs of indicators to measure internal consistency:

| Indicator pair | Expected relationship |
|----------------|----------------------|
| ANC1/ANC4 | Ratio should be at least 0.95 |
| Penta1/Penta3 | Ratio should be at least 0.95 |
| BCG/Facility delivery | Ratio should be within 30% (i.e. >=0.7 and <=1.3) |

We expect the number of pregnant women receiving a first ANC visit will always be higher than the number of pregnant women receiving a fourth ANC visit.

BCG is a birth dose vaccine so we expect that BCG and facility delivery will be equal. However, we recognize there may be more variability in this predicted relationship thus we set a range of within 30%.

FASTR assesses consistency at the **district level** rather than facility level. This is because patients frequently seek care from different facilities within the same district - a woman may have her ANC1 visit at a health post but travel to the district hospital for ANC4. Assessing at district level accounts for this patient movement.

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s4b -->
<!-- _class: output -->
## Internal consistency output

<div class="output-layout">
<div class="output-viz">

![Consistency output](../resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing the % of districts where indicator pairs meet expected relationships (e.g., ANC1 ≥ ANC4).

**Formula:** Consistency % = (districts meeting criteria / total districts) × 100

**Interpretation:** Low consistency may indicate data flow problems, double-counting, or systematic under-reporting at the district level.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s5 -->
## Data quality summary score

A composite measure of data quality provides an overall view of how well a dataset meets quality standards.

By integrating multiple dimensions of data quality into a single score, it simplifies the interpretation of detailed information from several measures. This allows health systems to quickly assess the reliability of data, making it easier to identify trends and issues at a glance.

**Definition of adequate data quality:**

- No missing indicator data for OPD, Penta1, and ANC1, where available
- No outliers for OPD, Penta1, and ANC1, where available
- Consistent reporting between Penta1/Penta3 and ANC1/ANC4 (the BCG/delivery pair is not counted)

<!--
PRESENTER NOTES:
- DQA score combines all dimensions into one summary score
- 100% = complete + no outliers + consistent - the goal for quality data
- Use the heatmap to identify priority areas for data quality improvement
- This completes the DQA module - next we'll look at how to adjust for these issues
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s5b -->
<!-- _class: output -->
## Overall data quality score output

<div class="output-layout">
<div class="output-viz">

![DQA score output](../resources/default_outputs/Default_5._Overall_DQA_score.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing the percentage of facility-months that pass **all** quality checks, by region and period.

**Score:** Binary — each facility-month is either adequate (passes all checks) or not. The percentage reflects the share that pass.

**Interpretation:** A strict measure. Low scores indicate many facility-months fail at least one check. Use this to identify regions and indicators needing data quality improvement.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s5c -->
<!-- _class: output -->
## Mean DQA score output

<div class="output-layout">
<div class="output-viz">

![Mean DQA score](../resources/default_outputs/Default_6._Mean_DQA_score.png)

</div>
<div class="output-text">

**What you see:** Heatmap showing the average DQA score across facility-months, by region and period.

**Score:** Average of the completeness-outlier score and the consistency score. Ranges from 0% to 100%.

**Interpretation:** A more nuanced measure than the overall score. Captures partial progress — a region can score 75% even if not all checks pass. Use this to track improvement over time.

</div>
</div>

<!--
PRESENTER NOTES:
- DQA score combines all dimensions into one summary score
- 100% = complete + no outliers + consistent - the goal for quality data
- Use the heatmap to identify priority areas for data quality improvement
- This completes the DQA module - next we'll look at how to adjust for these issues
-->
<!-- /SLIDE -->
