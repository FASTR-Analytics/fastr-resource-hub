# Data extraction

> **Note:** This chapter draws on existing FASTR presentation materials and may be revised.

## Overview

This chapter explains why FASTR extracts routine service delivery data from DHIS2, what the extracted data must look like, and how to extract them for the FASTR analysis.

### Why extract data from DHIS2?

**Data quality adjustment**

The FASTR approach adjusts routine DHIS2 data for data quality problems in a systematic way. This lets countries use the data with more confidence and produce reliable estimates that are useful for policy. The method includes standard steps to:

- Find outliers and adjust for them
- Adjust for incomplete reporting
- Apply the same data quality measures to every indicator and every facility

These steps need data processing and statistical operations that DHIS2's own analytics tools cannot do.

**More advanced analysis**

FASTR uses statistical methods that account for seasonality (the normal rise and fall of services at certain times of year) and for gaps in reporting. These go beyond the descriptive trend analysis available in DHIS2. DHIS2 can chart raw service delivery trends. FASTR adds:

- Detection of statistically significant increases or decreases in service volumes
- Adjustment for data quality problems
- Explicit accounting for expected seasonal variation
- Comparison of service delivery across key periods, such as before and after a policy reform, a shock or a disruption

Whether to use DHIS2 analytics alone or the FASTR approach depends on the purpose of the analysis. FASTR is designed for analyses that need more statistical rigor, results that can be compared over time, and consistency across geographic levels.

> **Extract counts, not percentages**
>
> The FASTR pipeline needs **raw service counts**: the actual number of events each facility reported each month (for example, *"152 children received Penta1 at this facility in March 2024"*). It does **not** accept percentages, proportions, rates or coverage figures that were calculated beforehand.
>
> **Why this matters:**
>
> - **Outlier detection works on size.** A facility that reports 850 ANC1 visits when it usually reports 100 to 200 is clearly an outlier. If the same facility reports *"92% coverage"*, we learn nothing: a percentage cannot go above 100, it hides the number of visits behind it, and it removes the signal used to flag reporting errors.
> - **Counts can be added across facilities; percentages cannot.** To get a regional or national total, the platform adds up the facility counts. Averaging percentages across facilities of different sizes gives the wrong answer, because a 100-bed hospital and a 5-bed health post would count equally.
> - **The platform builds the denominator itself.** The Coverage denominators module estimates the target population (pregnant women, infants and so on) from HMIS data, surveys and UN projections. The Coverage estimates module then calculates coverage as `count ÷ denominator`. If a coverage percentage is entered directly, there is no count to divide and nothing to compare.
> - **Adjustment imputes counts.** The data quality assessment and data quality adjustments modules detect outliers with statistical thresholds applied to raw values, and fill missing months with the average of the surrounding months. Neither method makes statistical sense on percentages.
>
> **What to extract:** the numerator only, meaning the number of services delivered, doses given, visits recorded, deaths registered and so on. The platform handles aggregation, adjustment and the calculation of coverage.
>
> **Common mistakes to avoid:**
>
> - DHIS2 *"data elements"* that store a coverage percentage directly (for example `ANC1 coverage rate`): extract the count behind it instead (for example `ANC1 visits — first contact`)
> - Indicators already totaled by month or quarter at district level: extract one row per facility per month instead
> - Calculated indicators such as *"% of fully immunized children"*: enter the components separately instead (BCG, Penta1, Measles1 and so on)

### What format and level of detail are needed?

Extract the data for each **indicator of interest**, at **facility level**, **month by month**, for the whole **period of analysis**.

- Store the data in **long format**, with one row per observation (one indicator, one facility, one month)
- Save the data in **.csv format**
- The data can be in a single file or split across several files; the files can be combined when they are uploaded to the analysis platform

**Why monthly, facility-level data?**

The most detailed data give the most precise view of reporting patterns and data quality problems. Monthly, facility-level data make it possible to adjust reliably for incomplete reporting, to find problems specific to one facility, and to estimate trends over time while taking seasonal variation into account. This level of detail is needed to apply the full FASTR method.

### Key variables

The extracted dataset should include at least these variables:

| Element | Description |
|--------|-------------|
| Org units | Organizational unit identifier |
| Period | Time period of the observation |
| Indicator name | Name of the indicator |
| Total / count | Aggregated indicator value |

**Organization unit terms**

An organization unit (org unit) is any place in the DHIS2 hierarchy, from the country down to a facility.

| Term | Description |
|------|-------------|
| `orgunitlevel1` | Highest administrative level (e.g., country) |
| `orgunitlevel2` | Intermediate administrative level (e.g., state or province) |
| `orgunitlevel3` | District or equivalent |
| `orgunitlevel4` | Sub-district or health facility |
| `orgunitlevel5` | Unit or department within a facility |
| `organisationunitid` | Unique DHIS2 identifier for the organizational unit |
| `organisationunitname` | Name of the organizational unit |
| `organisationunitcode` | Standardized organizational unit code |
| `organisationunitdescription` | Description of the organizational unit |

**Period terms**

| Term | Description |
|------|-------------|
| `periodid` | Unique identifier for the reporting period |
| `periodname` | Human-readable period label (e.g., January 2024, Q1 2024) |
| `periodcode` | Standardized period code (e.g., 202401) |
| `perioddescription` | Description including period start and end dates |

**Data element terms**

| Term | Description |
|------|-------------|
| `dataid` | Unique identifier for the data element |
| `dataname` | Name of the data element |
| `datacode` | Standardized data element code |
| `datadescription` | Description of the data element |

**Other terms**

| Term | Description |
|------|-------------|
| `total` | Aggregated value for the data element by organizational unit and period |
| `date_downloaded` | Date of data extraction, for audit and version control |

### How much data?

**First FASTR analysis**

For a first analysis, extract about **five years of past data**. Decide the exact period based on:

- How available and complete the data are
- Whether indicator definitions stayed the same over time
- How the national routine data system works

A time series covering several years gives more reliable estimates of trends and of seasonal patterns.

**Routine updates to the FASTR analysis**

For routine updates (for example, every quarter):

- Start from the existing FASTR database and extract the most recent months not yet included (usually a **three-month period**)
- Extract the **three months before that** again, to capture late reports and corrections to recent data
- If you suspect large corrections to older data, extract a longer past period again

### Tools for data extraction

*Full documentation to be developed.*

This section will cover:
- DHIS2 data export options
- Extraction through the DHIS2 API (application programming interface)
- Data transformation requirements
- Quality checks on extracted data

## Importing data into the FASTR platform

Extracting with the Data Downloader app produces files. On a country instance of the FASTR platform, the platform pulls the same data directly from DHIS2, with no file in between. Three things must be set up, in this order: a stored DHIS2 connection, a list of indicators, and an import.

### The DHIS2 connection

An administrator stores one DHIS2 connection per instance, on the **Data** page, in the **DHIS2 connection** card. The connection holds the DHIS2 URL and the login details of a DHIS2 user who can read data and metadata. It is saved encrypted and used for every search and every import, so nobody has to type the login details again.

### The indicator list

All indicators of the instance are kept in one table (**Data → HMIS → Indicators**). Each row has an **Indicator ID** (lowercase letters, digits and underscores, for example `anc1`), a **label** shown on charts, and a **type**:

| Type | What it is | How it gets data |
|------|------------|------------------|
| **DHIS2 element** | One DHIS2 data element or indicator, optionally one category option combination | Fetched by a DHIS2 import |
| **Uploaded** | Values supplied in a CSV file | Uploaded on the Imports page |
| **Sum** | The sum of other indicators | Computed from its members |
| **Calculated** | A formula over other indicators and population figures | Computed by the Service utilization module when a results package is generated |

Rows marked **Special** are the indicators that the analysis modules read by their ID (`anc1`, `delivery`, `bcg`, `penta1` and the others). Fill these rows with the right DHIS2 code; do not create them again.

To add DHIS2 elements, click **Add from DHIS2** and search DHIS2 by name or ID. Click **Add** next to each element, then **Next: name indicators**. Give each element an ID and a label, then click **Save**. To add a subgroup, such as an age band, use the element's category option combination line, not its main line.

### The import

The **Data → HMIS → Data → Imports** page has three tabs, **Current**, **Future** and **History**, and a **New DHIS2 import** button. The import wizard has four steps:

1. **Indicators:** tick the indicators to fetch. A DHIS2 import cannot fetch Calculated, Sum or Uploaded indicators, so these are left out; the wizard says so.
2. **Time:** **Now**, **Once, at a set time**, or **Recurring** (daily, weekly, monthly or every three months, with a start time and time zone). A recurring import keeps an instance up to date without anyone having to remember to run it.
3. **Config:** the period range, given as a starting year and month and a number of months.
4. **Review & launch:** the connection, the indicators, the period and the number of (DHIS2 element, month) pairs to fetch. Before launch, this step also checks the selection with DHIS2. It warns about ids that point to a DHIS2 formula rather than a data element, and about ids that DHIS2 no longer recognizes. Click **Start import**.

The import runs on the server. The **Current** tab shows its progress, and **History** records the result. The import keeps every pair that succeeded, even if some failed. The **Ledger** tab of the HMIS Data page lists, for each indicator, the months with data, the last import and any failed months, and lets you retry only those months.

An import changes the data of the instance. It does not change what visualizations, slide decks and reports show, because these products read from a results package. After an import, an administrator generates a new package (**Results → Generate new results package**), opens it when it is **Ready**, pins it, and moves each product to it. Import, generate, pin: this is the monthly routine of an instance.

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

<!-- SLIDE:m2_0 -->
## Show of hands...

![w:120](../resources/icons/raise-hand.svg)

Do you regularly extract data from DHIS2?

If so, what are the primary reasons?
<!-- /SLIDE -->

<!-- SLIDE:m2_1 -->
## Why extract data from DHIS2 instead of analyzing it there?

**Data quality adjustment**

The FASTR approach focuses on data quality adjustments to expand the analyses countries can do with DHIS2 data and to generate more robust estimates.

**Analysis complexity**

FASTR uses statistical methods not available in DHIS2, such as models of expected volumes. While DHIS2 can plot trends over time using raw data, FASTR can go further by identifying significant increases or decreases in service volume, adjusting for data quality issues, accounting for expected seasonal variations, and comparing key periods, such as before and after a reform.

Choose DHIS2 or the FASTR approach based on the purpose of your analysis.
<!-- /SLIDE -->

<!-- SLIDE:m2_1a -->
## Extract counts, not percentages

<div class="columns">
<div>

| Do extract | Do **not** extract |
|------------|--------------------|
| ANC1 visits per facility per month | ANC1 coverage rate (%) |
| Penta1 doses administered | Vaccination coverage proportion |
| Facility deliveries | Pre-calculated coverage indicators |

</div>
<div>

**Why counts?**

- Outliers cannot be detected on a percentage: it caps at 100 and hides the volume.
- Percentages cannot be summed across facilities of different sizes into a regional total.
- The platform builds coverage from counts and population denominators (**Coverage denominators** and **Coverage estimates** modules).
- Outlier and completeness adjustments (**Data quality assessment** and **Data quality adjustments** modules) need raw counts.

</div>
</div>

<!--
PRESENTER NOTES:
- FASTR analyzes raw service counts, not percentages, proportions, or pre-calculated coverage figures.
- This is the most important rule for data extraction.
- Common mistake: pulling DHIS2 "data elements" that already store coverage %.
- Always extract the numerator (count of services); the platform handles the rest.
- If the DHIS2 indicator says "rate", "%", or "proportion", it is the wrong field.
- Concrete example to anchor the rule: ANC1 visits (count) vs ANC1 coverage rate (%).
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_1b -->
<!-- _class: columns-image-right -->

## Data format and granularity

![h:200 Data format wide](resources/screenshots/data_format_wide.png)

- Data should be downloaded for each **indicator of interest**, at **facility level**, and **monthly** for the **period of interest**
- Data should be saved in long format meaning each row represents a single observation or measurement (see example)
- Data should be saved in .csv format and can be saved in either a single .csv file or multiple .csv files which will be combined when uploading to the analysis platform

<!--
PRESENTER NOTES:
- We want to use the most granular data we have access to in order to make more fine-tuned assessments for data quality and adjustments
- We also want to be able to look at trends over time, accounting for things like seasonality
- Using monthly facility-level data allows us to conduct the most robust analysis
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_1d -->
## How much data?

**Initial FASTR analysis**

- Download about five years of historical data, enough for a thorough assessment of trends over time
- The exact period depends on data availability, consistent indicator definitions over time, and the country's routine data system

**Routine update to FASTR analysis**

- Start from the existing database and download the recent months not yet included (usually three months for a quarterly analysis)
- Also include the three preceding months, as recent data often changes with late reporting or data quality adjustments
- If you have reason to believe there have been substantial changes to the historical data, you can always choose to redownload a longer time period
<!-- /SLIDE -->

<!-- SLIDE:m2_2 -->
## Data extraction

<div class="columns">
<div>

We offer two tools for bulk DHIS2 data extraction: a user-friendly Data Downloader and a direct import feature within the FASTR analytics platform.

The Data Downloader provides a streamlined interface to download DHIS2 data. This tool is particularly useful to explore DHIS2 metadata and download indicators requiring disaggregated dimensions.

The Data Downloader is available at: https://github.com/worldbank/DHIS2-Downloader/releases/

</div>
<div>

![Data Downloader h:380](../resources/screenshots/data_downloader.png)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2a -->
## Data extraction

The **FASTR analytics platform** can import data directly from DHIS2. This is often the easiest approach once the indicators have been chosen.

![h:185 Direct import feature](resources/screenshots/platform/direct_import_1.png)

![h:185 Direct import interface](resources/screenshots/platform/direct_import_2.png)

<!-- /SLIDE -->

<!-- SLIDE:m2_2b -->
## DHIS2 Data Downloader

The Data Downloader is a desktop application for extracting data from DHIS2.

**Key features:**
- Connect to any DHIS2 instance
- Browse and select data elements and indicators
- Download facility-level data in CSV format
- Maintain download history

**Download from GitHub:** https://github.com/worldbank/DHIS2-Downloader/releases/

![demo h:35](../resources/icons/demo.svg) *Facilitator will demonstrate the Data Downloader*
<!-- /SLIDE -->

<!-- SLIDE:m2_2c -->
## Data Downloader: Login

![Data Downloader login screen h:450](../resources/screenshots/data_downloader/01_login.png)

<!--
PRESENTER NOTES:
- Practice downloading data + facility backbone
- Need to review levels at which facilities are reported to know if we can use direct import feature
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_2d -->
## Data Downloader: Overview

<div class="columns">
<div>

![Data Downloader overview h:380](../resources/screenshots/data_downloader/02_overview.png)

</div>
<div>

**Main interface**

- Browse available data elements and indicators
- Select time periods and organization units
- Configure download options
- Start data extraction

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2e -->
## Data Downloader: Download history

<div class="columns">
<div>

![Data Downloader history h:380](../resources/screenshots/data_downloader/03_history.png)

</div>
<div>

**Track your downloads**

- View all previous download sessions
- Re-download data with same parameters
- Access download logs and status
- Manage downloaded files

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2f -->
## Data Downloader: Data dictionary

<div class="columns">
<div>

![Data Downloader dictionary h:380](../resources/screenshots/data_downloader/04_dictionary.png)

</div>
<div>

**Explore available data**

- Browse all data elements from your DHIS2
- Search by name or code
- View metadata and definitions
- Identify indicators for your analysis

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2g -->
## Data Downloader: Facility list

<div class="columns">
<div>

![Data Downloader facility list h:380](../resources/screenshots/data_downloader/05_facility_list.png)

</div>
<div>

**Facility management**

- View complete facility list
- Filter by administrative level
- Search by facility name
- Export facility data

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2h -->
## Data Downloader: Facility map

<div class="columns">
<div>

![Data Downloader facility map h:380](../resources/screenshots/data_downloader/06_facility_map.png)

</div>
<div>

**Geographic visualization**

- Download GeoJSON boundary files
- Toggle administrative boundaries by level (Level 1 = country, Level 2 = regions, etc.)
- Higher levels display facility points
- Useful for verifying geographic structure

</div>
</div>
<!-- /SLIDE -->

---

**Contact**: <fastr@worldbank.org>
