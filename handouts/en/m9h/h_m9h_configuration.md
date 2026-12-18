---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · HFA in the platform"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<div class="setup-breadcrumb"><span class="step done">Files</span> <span class="arrow">→</span> <span class="step current">Configuration</span> <span class="arrow">→</span> <span class="step">Rounds</span> <span class="arrow">→</span> <span class="step">Import</span> <span class="arrow">→</span> <span class="step">Weights</span> <span class="arrow">→</span> <span class="step">Indicators</span> <span class="arrow">→</span> <span class="step">Code</span> <span class="arrow">→</span> <span class="step">AI review</span> <span class="arrow">→</span> <span class="step">Results</span></div>

# Set up the HFA configuration

<p class="meta-line"><strong>Activity</strong> · <strong>HFA in the platform</strong> · <strong>~10 min</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Before you start</p>

- ☐ Your account has the **Configure data** permission
- ☐ You know how many admin area levels your survey file has (for example country, region, district)
- ☐ You know which facility columns the file carries: type, ownership, others

<p class="sb-label">Why it matters</p>

The configuration decides how facilities are grouped in every HFA result. The number of admin area levels can only be changed while the HFA facility list is empty, so set it before the first import.

</aside>
<div class="p1-main">

## What you'll do

Set the number of admin area levels and the facility columns for HFA, then see where the HFA facility list lives.

<h2 class="step-h"><span class="step-n">1</span><span>Open the HFA configuration</span></h2>

Click **Data** in the side navigation. The Data page lists its rows in sections: **HMIS**, **HFA**, **ICEH** and **Instance settings**. Under **HFA**, click **Configuration**.

HFA has its own configuration and its own facility list, separate from HMIS. Setting up HFA does not change anything in HMIS, and the HMIS team does not need to load the HFA facilities.

<div class="screenshot-placeholder">
Screenshot: the Data page with the HFA section (Configuration, Facilities, Time points, Sampling weights, Indicators, Data, GeoJSON maps) and their status (EN) → resources/screenshots/hfa_v2_en/04_data_page_hfa_section.png
</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">2</span><span>Set the admin area levels</span></h2>

Admin area 1 is the country. Under **Max admin area level**, pick the deepest level your survey file has: **2** for region only, **3** for region and district, **4** for one more level. Click **Update admin area level**.

The names of the levels (Region, District) are set once for the whole platform, under **Instance settings** › **Admin area labels**. HMIS and HFA share them.

<h2 class="step-h"><span class="step-n">3</span><span>Choose the facility columns</span></h2>

Under **Facility columns**, tick the columns your survey file carries:

- **Facility Types**: needed if you want results broken down by facility type (hospital, health center, and so on).
- **Facility Ownership**: public, private, faith-based.
- **Custom Field 1** to **Custom Field 5**: any other attribute, such as urban or rural. Type a label beside each so people know what it holds.

Click **Update facility columns**.

You do not have to get this perfect now. If you map a custom column during the data import, the import switches it on for you. Facility types must be switched on here (or mapped in the import) for figures to offer a facility-type breakdown; the next results package then picks it up.

<div class="screenshot-placeholder">
Screenshot: the HFA Configuration page with Max admin area level set to 3 and Facility columns with Facility Types and Facility Ownership ticked (EN) → resources/screenshots/hfa_v2_en/05_hfa_configuration.png
</div>

<!-- TO CONFIRM: is the Facility Names checkbox also offered for HFA, and does the HFA import use it? -->

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<h2 class="step-h"><span class="step-n">4</span><span>Know where the HFA facilities come from</span></h2>

There is no separate facility upload for HFA. Each survey round's data import creates and updates the HFA facilities from the data file itself. You do not need a sample file or a list matched to HMIS.

Under **HFA**, click **Facilities** to see the list once a round is imported: one row per facility, with its admin areas and columns. **Download** saves it as a CSV.

<div class="screenshot-placeholder">
Screenshot: the HFA Facilities page with the facility table and the right panel showing admin area counts and Unused facilities (EN) → resources/screenshots/hfa_v2_en/06_hfa_facilities.png
</div>

<h2 class="step-h"><span class="step-n">5</span><span>Correct or clean up facilities</span></h2>

- **Fix one facility.** Click its row. In **Edit facility**, change its admin areas or columns and click **Save**. A value you set by hand is kept by later imports unless you choose otherwise.
- **Remove facilities with no data.** Under **Unused facilities**, click **Remove**. It counts the facilities that have no data and no sampling weights, then asks you to confirm. Admin areas left with no facility are removed too.

<div class="screenshot-placeholder">
Screenshot: the Edit facility window for one HFA facility, with admin area and facility type fields and Save (EN) → resources/screenshots/hfa_v2_en/07_edit_facility.png
</div>

## Checkpoint

- The HFA **Configuration** row shows your admin area level and facility columns
- You know that the facility list will fill itself at the first import

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

## What could go wrong

- **You need to change the number of admin area levels after an import.** It is locked while HFA facilities exist. Delete the HFA data, then the facilities (**Delete facilities** on the Facilities page), change the level and import again. <!-- TO CONFIRM: must HFA data (and weights) be deleted before Delete facilities works on the HFA Facilities page? -->
- **No facility-type breakdown on the Explore page.** The platform cannot do this yet. Build a figure with a facility-type breakdown instead.

## What's next

**Add a survey round**: create the time point your data belongs to.
