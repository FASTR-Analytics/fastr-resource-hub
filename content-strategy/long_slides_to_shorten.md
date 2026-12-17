# Long slides that small edits would fix

2026-12-17. This list covers workshop slides that the PowerPoint export shrinks (to 16 or 14 pt) or splits, or that run past the footer in the preview, where cutting a few words is enough to bring them back to 18 pt on one slide. The slides come from the export warnings of three test decks (2026-kenya-2, 2026-niger, 2026-mauritanie-2) and from the preview overflow check. Every proposed edit was tried on a copy of the slide and run through the same export code; "After the edits" gives that result. No slide or source file has been changed.

How to use it: edit the methodology source (EN and FR), then re-run `tools/00_extract_slides.py`. Modules m9a to m9f have no methodology source, so edit their `core_content/` and `core_content_fr/` files directly. A changed slide title also changes the heading on fastr-analytics.org at the next methodology sync. Facts, numbers, indicator names and platform labels are unchanged.

Two things free the most space. A title of about 40 characters or more wraps to two lines and takes one body row, so a shorter title gains a full row. A lead sentence that repeats the title, the table or the bullets below it can usually go.

## Slides used in the test decks

### 1. Ghana: Monthly quality assessment and feedback

FR: Ghana : Évaluation mensuelle de la qualité et retour aux régions

- Slide files: `core_content/m1_identify_questions_indicators/m1_1a4_ghana_quality_feedback.md` and `core_content_fr/m1_identify_questions_indicators/m1_1a4_ghana_quality_feedback.md`
- Source to edit: `methodology/01_identify_questions_indicators.md` line 240 (EN) and `methodology/fr/01_identify_questions_indicators.md` line 244 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 14 pt; preview 17 px over the footer before the compact step. FR export: split over 2 slides
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: the intro line repeats the title. The FR title is also long (two lines); a shorter one such as « Ghana : deux cas d'utilisation » would give one more row.

EN edits:

```text
before: Two use cases from Ghana show how FASTR outputs feed real decisions.
after:  (delete)

before: - Question: How can FASTR deliver automated monthly data quality assessments and actionable feedback to each region?
after:  - Question: How can FASTR give each region an automated monthly data quality check with actionable feedback?

before: - Output: Monthly regional data quality scorecards with specific improvement recommendations
after:  - Output: Monthly regional data quality scorecards with improvement recommendations

before: - Question: Has the rollout of Free Primary Healthcare increased facility utilization across regions?
after:  - Question: Has Free Primary Healthcare increased facility utilization across regions?
```

FR edits:

```text
before: Deux cas d'utilisation du Ghana montrent comment les résultats de FASTR nourrissent de vraies décisions.
after:  (delete)

before: - Question : Comment FASTR peut-il fournir des évaluations mensuelles automatisées de la qualité des données et un retour exploitable à chaque région ?
before: - Audience : Directions régionales de la santé, responsables régionaux de l'information sanitaire, équipes de suivi
before: - Résultat : Tableaux de bord régionaux mensuels de qualité des données, assortis de recommandations d'amélioration précises
after:  - Question : Comment FASTR peut-il donner à chaque région une évaluation mensuelle automatisée de la qualité des données, avec un retour exploitable ?
after:  - Audience : Directions régionales de la santé, responsables de l'information sanitaire, équipes de suivi
after:  - Résultat : Tableaux de bord régionaux mensuels de qualité des données, avec des recommandations d'amélioration

before: - Question : Le déploiement de la gratuité des soins de santé primaires a-t-il augmenté l'utilisation des établissements dans les régions ?
after:  - Question : La gratuité des soins de santé primaires a-t-elle augmenté l'utilisation des établissements dans les régions ?
```

### 2. Why focus on high-completeness indicators?

FR: Pourquoi se concentrer sur des indicateurs à complétude élevée ?

- Slide files: `core_content/m1_identify_questions_indicators/m1_3a_high_completeness_indicators.md` and `core_content_fr/m1_identify_questions_indicators/m1_3a_high_completeness_indicators.md`
- Source to edit: `methodology/01_identify_questions_indicators.md` line 385 (EN) and `methodology/fr/01_identify_questions_indicators.md` line 389 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: set at 16 pt
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: the EN line "More complete data reduces bias and provide..." should read "provides" (grammar, not length). The FR title change takes the title from two lines to one.

EN edits:

```text
before: Indicators with high reporting completeness are preferred because they:
after:  High-completeness indicators are preferred because they:

before: Incomplete data can falsely suggest changes in service utilization when changes are driven by reporting gaps rather than real trends.
after:  Incomplete data can suggest changes in service use that are really reporting gaps, not real trends.

before: While statistical methods such as imputation can be used to address incomplete data, these methods require assumptions about missing values.
after:  Imputation can fill in incomplete data, but it requires assumptions about the missing values.
```

FR edits:

```text
before: ## Pourquoi se concentrer sur des indicateurs à complétude élevée ?
after:  ## Pourquoi privilégier la complétude ?

before: Les indicateurs à haut degré de complétude sont préférés parce qu'ils :
after:  Les indicateurs à complétude élevée sont préférés parce qu'ils :

before: Des données plus complètes réduisent les biais et donnent une image plus représentative de la prestation de services.
after:  Des données plus complètes réduisent les biais et donnent une image plus fidèle de la prestation de services.

before: Un niveau élevé de complétude permet des comparaisons significatives dans le temps et dans l'espace.
after:  Une complétude élevée permet de comparer dans le temps et entre zones.

before: Des données incomplètes peuvent faussement suggérer des changements dans l'utilisation des services lorsque ces changements sont dus à des lacunes dans les rapports plutôt qu'à des tendances réelles.
after:  Des données incomplètes peuvent faire croire à des changements d'utilisation qui sont en fait des lacunes de rapportage.

before: Bien que des méthodes statistiques telles que l'imputation puissent être utilisées pour traiter les données incomplètes, ces méthodes requièrent des hypothèses sur les valeurs manquantes.
after:  L'imputation peut combler les données incomplètes, mais elle repose sur des hypothèses sur les valeurs manquantes.
```

### 3. Why would you extract data from DHIS2? Why not just do analysis in DHIS2 itself?

FR: Pourquoi extraire des données du DHIS2 ? Pourquoi ne pas simplement faire l'analyse dans DHIS2 ?

- Slide files: `core_content/m2_data_extraction/m2_1_why_extract_data.md` and `core_content_fr/m2_data_extraction/m2_1_why_extract_data.md`
- Source to edit: `methodology/02_data_extraction.md` line 206 (EN) and `methodology/fr/02_data_extraction.md` line 210 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: set at 14 pt; title runs to three lines; preview 39 px over the footer before the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: the shorter title takes the title from two lines to one (three lines in FR), which frees a full row.

EN edits:

```text
before: ## Why would you extract data from DHIS2? Why not just do analysis in DHIS2 itself?
after:  ## Why extract data from DHIS2 instead of analyzing it there?

before: The FASTR approach uses more advanced statistical methods, such as statistical models of expected volumes, which are not available in DHIS2. While DHIS2 can plot trends over time using raw data, FASTR can go further by identifying significant increases or decreases in service volume, adjusting for data quality issues, accounting for expected seasonal variations, and comparing key periods, such as before and after a reform.
after:  FASTR uses statistical methods not available in DHIS2, such as models of expected volumes. While DHIS2 can plot trends over time using raw data, FASTR can go further by identifying significant increases or decreases in service volume, adjusting for data quality issues, accounting for expected seasonal variations, and comparing key periods, such as before and after a reform.

before: The choice between DHIS2 and the FASTR approach should be guided by the specific purpose of your analysis. Select the tool that best aligns with your analytical needs!
after:  Choose DHIS2 or the FASTR approach based on the purpose of your analysis.
```

FR edits:

```text
before: ## Pourquoi extraire des données du DHIS2 ? Pourquoi ne pas simplement faire l'analyse dans DHIS2 ?
after:  ## Pourquoi extraire les données du DHIS2 ?

before: L'approche FASTR se concentre sur les ajustements de la qualité des données afin d'élargir les analyses que les pays peuvent effectuer avec les données DHIS2 et de générer des estimations plus robustes.
after:  FASTR ajuste la qualité des données pour élargir les analyses possibles avec les données DHIS2 et produire des estimations plus robustes.

before: L'approche FASTR utilise des méthodes statistiques plus avancées, telles que des modèles statistiques des volumes attendus, qui ne sont pas disponibles dans DHIS2. Alors que DHIS2 permet de tracer des tendances dans le temps à partir de données brutes, FASTR peut aller plus loin en identifiant les augmentations ou diminutions significatives du volume de services, en ajustant les problèmes de qualité des données, en tenant compte des variations saisonnières attendues et en comparant des périodes clés, par exemple avant et après une réforme.
after:  FASTR utilise des méthodes statistiques absentes de DHIS2, comme des modèles des volumes attendus. Alors que DHIS2 permet de tracer des tendances dans le temps à partir de données brutes, FASTR peut aller plus loin en identifiant les augmentations ou diminutions significatives du volume de services, en ajustant les problèmes de qualité des données, en tenant compte des variations saisonnières attendues et en comparant des périodes clés, par exemple avant et après une réforme.

before: Le choix entre DHIS2 et l'approche FASTR doit être guidé par l'objectif spécifique de votre analyse. Sélectionnez l'outil qui correspond le mieux à vos besoins analytiques !
after:  Choisissez DHIS2 ou l'approche FASTR selon l'objectif de votre analyse.
```

### 4. Extract counts, not percentages

FR: Extraire des volumes, pas des pourcentages

- Slide files: `core_content/m2_data_extraction/m2_1a_extract_counts_not_percentages.md` and `core_content_fr/m2_data_extraction/m2_1a_extract_counts_not_percentages.md`
- Source to edit: `methodology/02_data_extraction.md` line 220 (EN) and `methodology/fr/02_data_extraction.md` line 224 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: set at 14 pt to keep it on 2 slides; columns do not fit; split over 2 slides; preview 264 px over the footer, still 51 px over after the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR set at 14 pt
- Note: the lead line repeats the title and the table. FR still sets at 14 pt after these edits (the two columns are tight); see the last section.

EN edits:

```text
before: FASTR analyses **raw service counts**, not percentages, proportions, or pre-calculated coverage figures.
after:  (delete)

before: - Outliers cannot be detected on a percentage: it caps at 100 and hides the underlying volume.
before: - Percentages cannot be summed across facilities of different sizes to produce a regional total.
before: - The platform builds coverage itself from counts and population denominators (the **Coverage denominators** and **Coverage estimates** modules).
before: - Outlier and completeness adjustments (the **Data quality assessment** and **Data quality adjustments** modules) require raw counts to run.
after:  - A percentage caps at 100 and hides the volume, so outliers cannot be detected.
after:  - Percentages from facilities of different sizes cannot be summed into a regional total.
after:  - The platform builds coverage from counts and population denominators (the **Coverage denominators** and **Coverage estimates** modules).
after:  - Outlier and completeness adjustments (the **Data quality assessment** and **Data quality adjustments** modules) need raw counts.
```

FR edits:

```text
before: ## Extraire des volumes, pas des pourcentages
after:  ## Des volumes, pas des pourcentages

before: - Une valeur aberrante ne se détecte pas sur un pourcentage : il est plafonné à 100 et masque le volume sous-jacent.
before: - Des pourcentages ne s'additionnent pas entre établissements de tailles différentes pour obtenir un total régional.
before: - La plateforme construit elle-même la couverture à partir des volumes et des dénominateurs de population (les modules **Dénominateurs de couverture** et **Estimations de couverture**).
before: - Les ajustements pour valeurs aberrantes et complétude (les modules **Évaluation** et **Ajustements de la qualité des données**) ont besoin de volumes bruts pour fonctionner.
after:  - Un pourcentage plafonne à 100 et masque le volume : on n'y détecte pas les valeurs aberrantes.
after:  - Les pourcentages d'établissements de tailles différentes ne s'additionnent pas en un total régional.
after:  - La plateforme calcule la couverture à partir des volumes et des dénominateurs (les modules **Dénominateurs de couverture** et **Estimations de couverture**).
after:  - Les ajustements pour valeurs aberrantes et complétude (les modules **Évaluation** et **Ajustements de la qualité des données**) ont besoin de volumes bruts.
```

### 5. How much data?

FR: Combien de données ?

- Slide files: `core_content/m2_data_extraction/m2_1d_why_extract_data_continued.md` and `core_content_fr/m2_data_extraction/m2_1d_why_extract_data_continued.md`
- Source to edit: `methodology/02_data_extraction.md` line 276 (EN) and `methodology/fr/02_data_extraction.md` line 280 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt; preview 70 px over the footer before the compact step. FR export: set at 14 pt; preview 162 px over the footer, still 8 px over after the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: the third bullet repeated the first (five years, trends). Also fixes "proceeding" to "preceding".

EN edits:

```text
before: - Generally recommended to download approximately five years of historical data
before: - However, the exact period should be determined based on data availability, consistency in indicator definitions over time, and the specifics of a country's routine data system
before: - Ideally, using at least five years of historical data allows for a thorough assessment of trends over time
after:  - Download about five years of historical data, enough for a thorough assessment of trends over time
after:  - The exact period depends on data availability, consistent indicator definitions over time, and the country's routine data system

before: - Start with the existing database and download new data covering the most recent months not previously included – this is usually a three-month period when the FASTR analysis is being implemented on a quarterly basis
before: - Additionally, include the three proceeding months to the new data time period, as this relatively recent data is often subject to changes due to late reporting or data quality adjustments
after:  - Start from the existing database and download the recent months not yet included (usually three months for a quarterly analysis)
after:  - Also include the three preceding months, as recent data often changes with late reporting or data quality adjustments
```

FR edits:

```text
before: - Il est généralement recommandé de télécharger environ cinq ans de données historiques
before: - Toutefois, la période exacte doit être déterminée en fonction de la disponibilité des données, de la cohérence des définitions des indicateurs dans le temps et des spécificités du système de données de routine d'un pays
before: - Idéalement, l'utilisation d'au moins cinq ans de données historiques permet une évaluation approfondie des tendances dans le temps
after:  - Téléchargez environ cinq ans de données historiques, assez pour bien évaluer les tendances dans le temps
after:  - La période exacte dépend de la disponibilité des données, de la stabilité des définitions des indicateurs et du système de données de routine du pays

before: - Commencez par la base de données existante et téléchargez les nouvelles données couvrant les mois les plus récents non précédemment inclus - il s'agit généralement d'une période de trois mois lorsque l'analyse FASTR est mise en œuvre sur une base trimestrielle
before: - De plus, incluez les trois mois précédant la nouvelle période de données, car ces données relativement récentes sont souvent sujettes à des changements en raison de rapports tardifs ou d'ajustements de la qualité des données
before: - Si vous avez des raisons de croire qu'il y a eu des changements substantiels dans les données historiques, vous pouvez toujours choisir de retélécharger une période plus longue
after:  - Partez de la base existante et téléchargez les mois récents pas encore inclus (en général trois mois pour une analyse trimestrielle)
after:  - Incluez aussi les trois mois précédents, car les données récentes changent souvent avec les rapports tardifs ou les ajustements de qualité
after:  - Si les données historiques ont pu changer de façon importante, retéléchargez une période plus longue
```

### 6. DHIS2 Data Downloader

FR: DHIS2 Data Downloader

- Slide files: `core_content/m2_data_extraction/m2_2b_data_downloader.md` and `core_content_fr/m2_data_extraction/m2_2b_data_downloader.md`
- Source to edit: `methodology/02_data_extraction.md` line 324 (EN) and `methodology/fr/02_data_extraction.md` line 328 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 14 pt. FR export: split over 2 slides
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: putting the link on the same line as its label is enough.

EN edits:

```text
before: **Download from GitHub:**
before: https://github.com/worldbank/DHIS2-Downloader/releases/
after:  **Download from GitHub:** https://github.com/worldbank/DHIS2-Downloader/releases/
```

FR edits:

```text
before: **Télécharger à partir de GitHub :**
before: https://github.com/worldbank/DHIS2-Downloader/releases/
after:  **Télécharger sur GitHub :** https://github.com/worldbank/DHIS2-Downloader/releases/
```

### 7. Internal consistency

FR: Cohérence interne

- Slide files: `core_content/m4_data_quality_assessment/m4_s4_dqa_internal_consistency.md` and `core_content_fr/m4_data_quality_assessment/m4_s4_dqa_internal_consistency.md`
- Source to edit: `methodology/04_data_quality_assessment.md` line 1756 (EN) and `methodology/fr/04_data_quality_assessment.md` line 1738 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: split over 2 slides; preview 52 px over the footer before the compact step. FR export: split over 2 slides
- After the edits (checked with the export code): EN fits at 18 pt, FR set at 14 pt
- Note: FR goes from two slides to one slide at 14 pt with these edits; it needs one or two more lines cut to reach 18 pt.

EN edits:

```text
before: Internal consistency checks whether related indicators maintain expected logical relationships. FASTR assesses the following pairs of indicators to measure internal consistency:
after:  Internal consistency checks whether related indicators keep their expected relationship. FASTR checks these pairs:

before: We expect the number of pregnant women receiving a first ANC visit will always be higher than the number of pregnant women receiving a fourth ANC visit.
after:  More pregnant women should have a first ANC visit than a fourth. BCG is given at birth, so BCG and facility deliveries should be about equal; the 30% range allows for more variability.

before: BCG is a birth dose vaccine so we expect that BCG and facility delivery will be equal. However, we recognize there may be more variability in this predicted relationship thus we set a range of within 30%.
before: FASTR assesses consistency at the **district level** rather than facility level. This is because patients frequently seek care from different facilities within the same district - a woman may have her ANC1 visit at a health post but travel to the district hospital for ANC4. Assessing at district level accounts for this patient movement.
after:  FASTR assesses consistency at the **district level** rather than facility level. Patients often use different facilities in the same district: a woman may have ANC1 at a health post and ANC4 at the district hospital.
```

FR edits:

```text
before: La cohérence interne vérifie si les indicateurs connexes maintiennent les relations logiques attendues. FASTR évalue les paires d'indicateurs suivantes pour mesurer la cohérence interne :
after:  FASTR vérifie que ces paires d'indicateurs liés gardent la relation attendue :

before: Nous nous attendons à ce que le nombre de femmes enceintes recevant une première visite CPN soit toujours supérieur au nombre de femmes enceintes recevant une quatrième visite CPN.
after:  Plus de femmes enceintes devraient avoir une première visite CPN qu'une quatrième. Le BCG est donné à la naissance : BCG et accouchements en établissement devraient être à peu près égaux ; la fourchette de 30 % tient compte de la variabilité.

before: Le BCG est un vaccin administré à la naissance, nous nous attendons donc à ce que le BCG et les accouchements en établissement soient égaux. Cependant, nous reconnaissons qu'il peut y avoir plus de variabilité dans cette relation prédite, nous définissons donc une fourchette de 30%.
after:  FASTR évalue la cohérence au **niveau du district** plutôt qu'au niveau de l'établissement. Les patients utilisent souvent plusieurs établissements du même district : une femme peut faire sa CPN1 au poste de santé et sa CPN4 à l'hôpital de district.

before: FASTR évalue la cohérence au **niveau du district** plutôt qu'au niveau de l'établissement. C'est parce que les patients cherchent fréquemment des soins dans différents établissements au sein du même district - une femme peut avoir sa visite CPN1 au poste de santé mais se rendre à l'hôpital de district pour CPN4. L'évaluation au niveau du district tient compte de ce mouvement des patients.
after:  (delete)
```

### 8. How the adjustment works

FR: Comment fonctionne l'ajustement

- Slide files: `core_content/m5_data_quality_adjustment/m5_s1_adjustment_how_it_works.md` and `core_content_fr/m5_data_quality_adjustment/m5_s1_adjustment_how_it_works.md`
- Source to edit: `methodology/05_data_quality_adjustment.md` line 992 (EN) and `methodology/fr/05_data_quality_adjustment.md` line 993 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 14 pt. FR export: split over 2 slides
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: the closing sentence repeats "each facility's own history" from the lead. The rolling-average method is still named in every table row.

EN edits:

```text
before: Outliers and missing values are replaced using **7-month rolling averages** from each facility's own historical data. The same hierarchical approach applies to both adjustments:
after:  Outliers and missing values are replaced from each facility's own history, trying each method in this order:

before: The replacement is based on the facility's own pattern, so each adjustment stays anchored to what that facility usually reports.
after:  (delete)
```

FR edits:

```text
before: Les valeurs aberrantes et les valeurs manquantes sont remplacées par des **moyennes mobiles sur 7 mois** tirées de l'historique propre à chaque établissement. La même approche hiérarchique s'applique aux deux ajustements :
after:  Valeurs aberrantes et valeurs manquantes sont remplacées à partir de l'historique de chaque établissement, dans cet ordre :

before: | 1 | Moyenne centrée sur 7 mois | Données suffisantes avant et après la valeur |
before: | 2 | Moyenne sur 7 mois vers l'avant | La valeur se situe en début de série |
before: | 3 | Moyenne sur 7 mois vers l'arrière | La valeur se situe en fin de série |
before: | 4 | Même mois, année précédente | Quand les moyennes mobiles ne sont pas possibles |
before: | 5 | Moyenne historique de l'établissement | Solution de repli finale |
after:  | 1 | Moyenne centrée sur 7 mois | Assez de données avant et après la valeur |
after:  | 2 | Moyenne sur 7 mois vers l'avant | Valeur en début de série |
after:  | 3 | Moyenne sur 7 mois vers l'arrière | Valeur en fin de série |
after:  | 4 | Même mois, année précédente | Moyennes mobiles impossibles |
after:  | 5 | Moyenne historique de l'établissement | Dernier recours |

before: Le remplacement repose sur le profil propre à chaque établissement, donc chaque ajustement reste ancré dans ce que cet établissement déclare habituellement.
after:  (delete)
```

### 9. Denominators by service type (third slide in the file)

FR: Dénominateurs par type de service

- Slide files: `core_content/m6_data_analysis/m6_s3_coverage_methods.md` and `core_content_fr/m6_data_analysis/m6_s3_coverage_methods.md`
- Source to edit: `methodology/06c_coverage_estimates.md` line 776 (EN) and `methodology/fr/06c_coverage_estimates.md` line 778 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: set at 16 pt; preview 15 px over the footer, still 15 px over after the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: this file holds four slides; only the third one ("Denominators by service type") changes. The sentence removed repeats the table.

EN edits:

```text
before: The denominator is not one number — it is a different group for every service. ANC measures against pregnancies, BCG against live births, Penta against surviving infants.
after:  The denominator is not one number: it is a different group for every service.
```

FR edits:

```text
before: Le dénominateur n'est pas un seul nombre — c'est un groupe différent pour chaque service. CPN mesure contre les grossesses, BCG contre les naissances vivantes, Penta contre les nourrissons survivants.
after:  Le dénominateur n'est pas un seul nombre : c'est un groupe différent pour chaque service.
```

### 10. What the FASTR pipeline adds on top of DHIS2

FR: Ce que le pipeline FASTR ajoute par-dessus DHIS2

- Slide files: `core_content/m6_data_analysis/m6_20_fastr_pipeline_adds_on_top_of_dhis2.md` and `core_content_fr/m6_data_analysis/m6_20_fastr_pipeline_adds_on_top_of_dhis2.md`
- Source to edit: `methodology/06c_coverage_estimates.md` line 980 (EN) and `methodology/fr/06c_coverage_estimates.md` line 983 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: set at 16 pt; preview 15 px over the footer before the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: `m6_20` (full) and `m6_s6` (condensed) carry the same text, so make the same edit in both (`m6_s6` is at `methodology/06c_coverage_estimates.md` line 949, FR line 952). In FR, the quarterly point moves into the lead so the last paragraph can go.

EN edits:

```text
before: DHIS2 holds the data; FASTR turns it into the analyses you've just seen. Three additions, matching the three sub-topics of this section:
after:  DHIS2 holds the data; FASTR turns it into the analyses you've just seen. Three additions:

before: - **Coverage with a derived denominator.** Denominators are back-calculated from HMIS entry points and benchmarked against UN World Population Prospects, giving a more defensible coverage figure than relying on catchment populations alone.
after:  - **Coverage with a derived denominator.** Denominators are back-calculated from HMIS entry points and benchmarked against UN World Population Prospects, which is more defensible than catchment populations alone.
```

FR edits:

```text
before: ## Ce que le pipeline FASTR ajoute par-dessus DHIS2
after:  ## Ce que FASTR ajoute à DHIS2

before: DHIS2 contient les données ; FASTR les transforme en analyses comme celles que vous venez de voir. Trois ajouts, qui correspondent aux trois sous-thèmes de cette section :
after:  DHIS2 contient les données ; chaque trimestre, FASTR en tire les analyses que vous venez de voir. Trois ajouts :

before: - **Volumes ajustés pour la qualité.** Valeurs aberrantes et lacunes de reporting sont corrigées avant toute analyse, donc les tendances, variations et perturbations que vous lisez reflètent la prestation de services — pas du bruit dans les données.
before: - **Détection des perturbations.** Les volumes de services sont comparés au rythme attendu de chaque indicateur (tendance à long terme + saisonnalité). Les vraies baisses et excédents sont signalés automatiquement ; le bruit d'un seul mois ne l'est pas.
before: - **Couverture avec un dénominateur dérivé.** Les dénominateurs sont calculés rétrospectivement à partir des points d'entrée SNIS et comparés à UN World Population Prospects, donnant une couverture plus défendable que celle obtenue avec les populations des aires de desserte seules.
after:  - **Volumes ajustés pour la qualité.** Valeurs aberrantes et lacunes de reporting sont corrigées avant toute analyse, donc tendances, variations et perturbations reflètent la prestation de services, pas le bruit des données.
after:  - **Détection des perturbations.** Les volumes de services sont comparés au rythme attendu de chaque indicateur (tendance à long terme + saisonnalité). Les vraies baisses et hausses sont signalées automatiquement, pas le bruit d'un seul mois.
after:  - **Couverture avec un dénominateur dérivé.** Les dénominateurs sont rétro-calculés à partir des points d'entrée SNIS et comparés à UN World Population Prospects : c'est plus défendable que les seules populations des aires de desserte.

before: Le même pipeline tourne chaque trimestre, donc les pays obtiennent des résultats à un rythme régulier plutôt que d'attendre une analyse ponctuelle.
after:  (delete)
```

### 11. Moving from data to key messages

FR: Passer des données aux messages clés

- Slide files: `core_content/m7b_data_visualization/m7b_1_data_visualization_communication.md` and `core_content_fr/m7b_data_visualization/m7b_1_data_visualization_communication.md`
- Source to edit: `methodology/07_results_communication.md` line 337 (EN) and `methodology/fr/07_results_communication.md` line 340 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: set at 14 pt
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt

EN edits:

```text
before: A **key takeaway** is what someone should decide, act on, or remember after they see those results. It is the "so what" condensed into one or two sentences.
after:  A **key takeaway** is what someone should decide, act on, or remember after seeing them: the "so what" in one or two sentences.
```

FR edits:

```text
before: Une analyse FASTR produit des dizaines de **résultats** — scores d'EQD, taux de valeurs aberrantes par district, estimations de couverture par indicateur, signaux de perturbation. Aucun d'entre eux n'est encore un message.
after:  Une analyse FASTR produit des dizaines de **résultats** — scores d'EQD, taux de valeurs aberrantes par district, couverture par indicateur, signaux de perturbation. Aucun n'est encore un message.

before: Un **message clé** est ce que quelqu'un doit décider, faire ou retenir après avoir vu ces résultats. C'est le « et alors ? » condensé en une ou deux phrases.
after:  Un **message clé** est ce qu'on doit décider, faire ou retenir après les avoir vus : le « et alors ? » en une ou deux phrases.
```

### 12. HFA surveys across GFF partner countries

FR: Les enquêtes FOSA dans les pays partenaires du GFF

- Slide files: `core_content/m8_survey_hfa/m8_0a_hfa_implementation_status.md` and `core_content_fr/m8_survey_hfa/m8_0a_hfa_implementation_status.md`
- Source to edit: `methodology/08_survey_hfa.md` line 281 (EN) and `methodology/fr/08_survey_hfa.md` line 176 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: set at 14 pt
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: separate from length: the EN column heading "Institutionalised" should be "Institutionalized".

EN edits:

```text
before: ## HFA surveys across GFF partner countries
after:  ## HFA surveys in GFF partner countries

before: Rapid-cycle phone surveys of health facilities are currently implemented in **20 GFF partner countries**.
after:  Rapid-cycle phone surveys of health facilities run in **20 GFF partner countries**. Each country sets its own survey duration, frequency, and content.

before: > The approach is designed to adapt to each country's context — survey duration, frequency, and content are defined locally.
after:  (delete)
```

FR edits:

```text
before: ## Les enquêtes FOSA dans les pays partenaires du GFF
after:  ## Les enquêtes FOSA dans les pays du GFF

before: Les enquêtes téléphoniques rapides auprès des formations sanitaires sont actuellement mises en œuvre dans **20 pays partenaires du GFF**.
after:  Des enquêtes téléphoniques rapides auprès des formations sanitaires sont menées dans **20 pays partenaires du GFF**. Chaque pays fixe leur durée, leur fréquence et leur contenu.

before: > L'approche est conçue pour s'adapter au contexte de chaque pays — durée, fréquence, et contenu de l'enquête sont définis localement.
after:  (delete)
```

### 13. What DHIS2 alone already lets you measure

FR: Ce que le DHIS2 seul permet déjà de mesurer

- Slide files: `core_content/m8_survey_hfa/m8_3b_dhis2_chain.md` and `core_content_fr/m8_survey_hfa/m8_3b_dhis2_chain.md`
- Source to edit: `methodology/08_survey_hfa.md` line 414 (EN) and `methodology/fr/08_survey_hfa.md` line 415 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: split over 2 slides
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt

EN edits:

```text
before: ## What DHIS2 alone already lets you measure
after:  ## What DHIS2 alone can measure

before: With routine HMIS data alone you can already answer essential questions: *Is institutional delivery coverage trending up or down? Are deliveries increasing significantly over time?* What it cannot answer is *why*.
after:  With routine HMIS data alone you can already answer essential questions: *Is institutional delivery coverage trending up or down? Are deliveries increasing significantly over time?* What it cannot answer is *why*: for that you need a complementary source.

before: > DHIS2 tells you the *what*. To understand the *why*, you need a complementary source.
after:  (delete)
```

FR edits:

```text
before: ## Ce que le DHIS2 seul permet déjà de mesurer
after:  ## Ce que le DHIS2 seul permet de mesurer

before: Avec les seules données SNIS de routine, vous pouvez déjà répondre à des questions essentielles : *La couverture des accouchements institutionnels évolue-t-elle en hausse ou en baisse ? Y a-t-il des hausses significatives au fil du temps ?* Ce qu'il ne peut pas dire, c'est *pourquoi*.
after:  Le SNIS de routine répond déjà à deux questions essentielles : *La couverture des accouchements institutionnels évolue-t-elle en hausse ou en baisse ? Y a-t-il des hausses significatives au fil du temps ?* Pour le *pourquoi*, il faut une source complémentaire.

before: > Le DHIS2 dit le *quoi*. Pour comprendre le *pourquoi*, il faut une source complémentaire.
after:  (delete)
```

### 14. The complete results chain with HFA

FR: La chaîne complète des résultats avec les enquêtes FOSA

- Slide files: `core_content/m8_survey_hfa/m8_3c_complete_results_chain.md` and `core_content_fr/m8_survey_hfa/m8_3c_complete_results_chain.md`
- Source to edit: `methodology/08_survey_hfa.md` line 430 (EN) and `methodology/fr/08_survey_hfa.md` line 431 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt. FR export: split over 2 slides
- After the edits (checked with the export code): EN fits at 18 pt, FR split over 2 slides
- Note: also removes "closes the loop". FR still splits over two slides (five-column table); see the last section.

EN edits:

```text
before: Adding HFA data closes the loop — you can now answer *why* a service delivery number moved.
after:  With HFA data you can answer *why* a service delivery number moved.
```

FR edits:

```text
before: L'ajout des données d'enquêtes FOSA boucle la chaîne — on peut désormais répondre au *pourquoi* d'un mouvement dans la prestation de services.
after:  Avec les enquêtes FOSA, on peut expliquer *pourquoi* un chiffre de prestation a bougé.

before: | **Source** | *Enquête téléphonique rapide (trimestrielle)* | *DHIS2 (trimestriel)* | *DHIS2 + enquêtes ménages (EDS)* | *SRDMP · DHIS2 · EDS* |
after:  | **Source** | *Enquête téléphonique (trimestrielle)* | *DHIS2 (trimestriel)* | *DHIS2 + enquêtes ménages (EDS)* | *SRDMP · DHIS2 · EDS* |
```

### 15. How FASTR and resource mapping (RMET) work together

FR: Comment FASTR et la cartographie des ressources (RMET) se complètent

- Slide files: `core_content/m1_identify_questions_indicators/m1_1b2_rmet_triangulation.md` and `core_content_fr/m1_identify_questions_indicators/m1_1b2_rmet_triangulation.md`
- Source to edit: `methodology/01_identify_questions_indicators.md` line 273 (EN) and `methodology/fr/01_identify_questions_indicators.md` line 277 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: fits at 18 pt. FR export: set at 16 pt
- After the edits (checked with the export code): FR fits at 18 pt

FR edits:

```text
before: La cartographie des ressources et le suivi des dépenses (**RMET**) s'intéressent à **l'argent** — l'enveloppe de ressources disponibles par rapport aux besoins, le financement des programmes, l'alignement des investissements sur les priorités et leur allocation équitable, et l'efficacité de l'exécution des budgets engagés. En général chaque année.
after:  La cartographie des ressources et le suivi des dépenses (**RMET**) s'intéressent à **l'argent** — les ressources disponibles par rapport aux besoins, le financement des programmes, l'alignement des investissements sur les priorités et leur allocation équitable, et l'efficacité de l'exécution des budgets engagés. En général chaque année.
```

### 16. After launch: Current, History, Ledger

FR: Après le lancement : En cours, Historique, Registre

- Slide files: `core_content/m9a_instance_setup/m9a_1h_download_data.md` and `core_content_fr/m9a_instance_setup/m9a_1h_download_data.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: set at 16 pt. FR export: set at 14 pt; preview 62 px over the footer before the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR set at 16 pt
- Note: FR goes from 14 pt to 16 pt; the screenshot column limits the text width, so FR needs one more line cut. Separately, check "so projects can use the new data" against platform 2.x, which no longer has projects.

EN edits:

```text
before: **Then:** an administrator generates a results package so projects can use the new data. Imports change the instance; projects read packages.
after:  **Then:** an administrator generates a results package so projects can use the new data.
```

FR edits:

```text
before: - Onglet **Registre** (page Données SNIS) : par indicateur, les mois avec données, la dernière importation et les mois en échec, avec une relance pour ceux-là seulement
after:  - Onglet **Registre** (page Données SNIS) : par indicateur, les mois avec données, la dernière importation et les mois en échec, à relancer seuls

before: Une importation garde tout ce qui a réussi ; rien n'est annulé. Quelques échecs signifient en général qu'il n'y a pas de données dans DHIS2 pour ce mois. Beaucoup d'échecs pointent vers le mappage des indicateurs.
after:  Une importation garde tout ce qui a réussi ; rien n'est annulé. Quelques échecs : en général, pas de données DHIS2 pour ce mois. Beaucoup d'échecs : vérifiez le mappage des indicateurs.

before: **Ensuite :** un administrateur génère un paquet de résultats pour que les projets utilisent les nouvelles données. Les importations changent l'instance ; les projets lisent des paquets.
after:  **Ensuite :** un administrateur génère un paquet de résultats pour que les projets utilisent les nouvelles données.
```

### 17. Activity: Create your first visualization

FR: Activité : Créez votre première visualisation

- Slide files: `core_content/m9c_visualizations_interpretation/m9c_1_creating_visualizations_manually.md` and `core_content_fr/m9c_visualizations_interpretation/m9c_1_creating_visualizations_manually.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 14 pt
- After the edits (checked with the export code): FR fits at 18 pt
- Note: EN already fits. If facilitators should still mention that there is no Save button, add it to the presenter notes.

FR edits:

```text
before: Comment filtre et désagrégation changent ce que dit un graphique, et quand utiliser un préréglage plutôt que Personnalisé.
after:  Ce que filtre et désagrégation changent dans un graphique, et quand préférer un préréglage à Personnalisé.

before: - Chacun arrive dans votre propre dossier (il n'y a pas d'enregistrement : les modifications sont stockées en direct)
after:  - Chacun arrive dans votre propre dossier
```

### 18. Activity: Let the AI draft an interpretation

FR: Activité : Laisser l'IA rédiger une interprétation

- Slide files: `core_content/m9c_visualizations_interpretation/m9c_4_interpreting_with_ai.md` and `core_content_fr/m9c_visualizations_interpretation/m9c_4_interpreting_with_ai.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 16 pt
- After the edits (checked with the export code): FR fits at 18 pt

FR edits:

```text
before: ## Activité : Laisser l'IA rédiger une interprétation
after:  ## Activité : Interpréter avec l'IA

before: L'IA peut décrire un graphique mais ne connaît pas votre contexte. Chaque affirmation doit être vérifiée avant que vous y mettiez votre nom.
after:  L'IA décrit un graphique mais ne connaît pas votre contexte : vérifiez chaque affirmation avant d'y mettre votre nom.

before: - Lire le texte de l'IA et vérifier chaque affirmation contre le graphique
after:  - Vérifier chaque affirmation de l'IA sur le graphique
```

### 19. Activity: Edit and finalize your slides

FR: Activité : Éditer et finaliser vos diapositives

- Slide files: `core_content/m9d_slide_decks/m9d_2_editing_formatting_slides.md` and `core_content_fr/m9d_slide_decks/m9d_2_editing_formatting_slides.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 16 pt
- After the edits (checked with the export code): FR fits at 18 pt

FR edits:

```text
before: ## Activité : Éditer et finaliser vos diapositives
after:  ## Activité : Finaliser vos diapositives

before: Les diapos générées par l'IA demandent presque toujours du nettoyage. Le texte et les graphiques ont souvent besoin d'être redimensionnés et repositionnés avant que la diapo soit présentable.
after:  Les diapos générées par l'IA demandent presque toujours du nettoyage : texte et graphiques sont souvent à redimensionner et repositionner.

before: - Ajuster les espaces jusqu'à ce que la diapo se lise proprement
after:  - Ajuster les espaces pour que la diapo se lise bien
```

### 20. Time to build your final output

FR: Place à la création de votre produit final

- Slide files: `core_content/m9e_disruption_report/m9e_1_manual_to_ai_reporting.md` and `core_content_fr/m9e_disruption_report/m9e_1_manual_to_ai_reporting.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 16 pt; preview 55 px over the footer before the compact step
- After the edits (checked with the export code): FR fits at 18 pt

FR edits:

```text
before: Une personne pilote la création du rapport. Choisissez un membre de l'équipe pour exécuter les prompts. Tous les autres guident et contribuent.
after:  Une personne pilote : choisissez un membre de l'équipe pour lancer les prompts. Les autres guident et contribuent.

before: Ensuite, toute l'équipe édite. Une fois le rapport généré, tout le monde participe à la revue, l'affinage et la mise en forme.
after:  Ensuite, toute l'équipe relit, affine et met en forme le rapport généré.

before: Nous ferons un point sur le style avant de finaliser. Nous montrerons comment mettre en forme le texte et changer les couleurs du thème de vos présentations.
after:  Avant de finaliser, nous montrerons comment mettre en forme le texte et changer les couleurs du thème.
```

### 21. Understanding the prompt: what does it do?

FR: Comprendre le prompt : que fait-il ?

- Slide files: `core_content/m9e_disruption_report/m9e_2b_creating_disruption_report_ai.md` and `core_content_fr/m9e_disruption_report/m9e_2b_creating_disruption_report_ai.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: set at 16 pt; preview 33 px over the footer before the compact step. FR export: set at 16 pt; preview 95 px over the footer before the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt

EN edits:

```text
before: The prompt is a set of detailed instructions that tells the AI Assistant how to build a disruption report, step by step. Here is what it asks the AI to do:
after:  The prompt tells the AI Assistant how to build a disruption report, step by step. It asks the AI to:

before: **What the prompt handles behind the scenes:** Defines the report structure, slide layout, and visual formatting. Includes standardized content (methodology, interpretation guidance) that remains consistent across countries. Establishes quality standards for analytical language and data accuracy. Country-specific elements — indicators, time periods, and findings — are populated from the platform.
after:  **What the prompt handles behind the scenes:** The report structure, slide layout and formatting; standard content (methodology, interpretation guidance) that is the same across countries; and quality rules for wording and data accuracy. Country-specific elements — indicators, time periods, and findings — are populated from the platform.
```

FR edits:

```text
before: Le prompt est un ensemble d'instructions détaillées qui indiquent à l'assistant IA comment construire un rapport sur les perturbations, étape par étape. Voici ce qu'il demande à l'IA de faire :
after:  Le prompt indique à l'assistant IA comment construire un rapport sur les perturbations, étape par étape. Il lui demande de :

before: **Ce que le prompt gère en coulisses :** Définit la structure du rapport, la mise en page des diapositives et le format visuel. Inclut un contenu standardisé (méthodologie, guide d'interprétation) qui reste cohérent entre les pays. Établit des normes de qualité pour le langage analytique et l'exactitude des données. Les éléments spécifiques au pays — indicateurs, périodes et conclusions — sont renseignés à partir de la plateforme.
after:  **Ce que le prompt gère en coulisses :** La structure du rapport, la mise en page et le format ; un contenu standard (méthodologie, guide d'interprétation) identique entre pays ; des règles de qualité pour la rédaction et l'exactitude des données. Les éléments spécifiques au pays — indicateurs, périodes et conclusions — sont renseignés à partir de la plateforme.
```

### 22. The AI will propose indicator groupings

FR: L'IA va proposer des regroupements d'indicateurs

- Slide files: `core_content/m9e_disruption_report/m9e_3_ai_proposes_groupings.md` and `core_content_fr/m9e_disruption_report/m9e_3_ai_proposes_groupings.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: set at 16 pt. FR export: set at 14 pt
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt

EN edits:

```text
before: The AI reads your country's data and discovers which health indicators are available. It then groups them into categories and asks you to review.
after:  (delete)
```

FR edits:

```text
before: L'IA lit les données de votre pays et découvre quels indicateurs de santé sont disponibles. Elle les regroupe ensuite en catégories et vous demande de vérifier.
after:  (delete)
```

### 23. Confirm and the AI builds your slides

FR: Confirmez et l'IA construit vos diapositives

- Slide files: `core_content/m9e_disruption_report/m9e_4_confirm_ai_builds.md` and `core_content_fr/m9e_disruption_report/m9e_4_confirm_ai_builds.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 14 pt; preview 39 px over the footer before the compact step
- After the edits (checked with the export code): FR fits at 18 pt
- Note: EN already fits.

FR edits:

```text
before: ## Confirmez et l'IA construit vos diapositives
after:  ## Confirmez, l'IA construit les diapos

before: Une fois que votre équipe est d'accord sur les regroupements d'indicateurs, tapez votre confirmation dans le chat. L'IA va alors générer le rapport complet — une diapositive à la fois — directement dans votre présentation.
after:  Une fois que votre équipe est d'accord sur les regroupements d'indicateurs, tapez votre confirmation dans le chat. L'IA génère alors le rapport complet, une diapositive à la fois, dans votre présentation.

before: *Conseil : L'IA prendra 5 à 10 minutes pour générer toutes les diapositives. Si votre connexion internet est faible, cela peut prendre plus de temps. Veuillez la laisser terminer la génération complète avant de cliquer sur une diapositive — cela interromprait le processus. Il est préférable d'attendre que toutes les diapositives soient créées, puis de les réviser et modifier.*
after:  *Conseil : L'IA prendra 5 à 10 minutes pour générer toutes les diapositives. Si votre connexion internet est faible, cela peut prendre plus de temps. Ne cliquez sur aucune diapositive avant la fin : cela interromprait la génération.*
```

### 24. Review checklist: Verifying the AI output

FR: Liste de vérification : Vérifier le résultat de l'IA

- Slide files: `core_content/m9e_disruption_report/m9e_5_review_checklist.md` and `core_content_fr/m9e_disruption_report/m9e_5_review_checklist.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 16 pt
- After the edits (checked with the export code): FR fits at 18 pt

FR edits:

```text
before: ## Liste de vérification : Vérifier le résultat de l'IA
before: Après que l'IA a généré votre rapport, passez en revue chaque section en équipe.
after:  ## Vérifier le résultat de l'IA
```

### 25. Activity: Refine your disruption report

FR: Activité : Affiner votre rapport de perturbations

- Slide files: `core_content/m9e_disruption_report/m9e_6_refine_disruption_report.md` and `core_content_fr/m9e_disruption_report/m9e_6_refine_disruption_report.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: set at 16 pt. FR export: set at 14 pt; preview 78 px over the footer before the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: the last line repeated the lead, and the bracket repeated "actual vs. expected". Also removes an empty line under the title.

EN edits:

```text
before: Once you have the core disruptions report, you can ask the AI to add more sections.
after:  Once the core report is ready, you can ask the AI to add one or both of these sections.

before: **For regional analysis:** Select prompt **"Standardized Report Generation - Prompt 2: Regional Disruptions Analysis"** from the prompt library. This generates one slide per region showing actual vs. expected service volumes (what was predicted based on past trends vs. what actually happened).
after:  **For regional analysis:** Select prompt **"Standardized Report Generation - Prompt 2: Regional Disruptions Analysis"** from the prompt library. This generates one slide per region showing actual vs. expected service volumes.

before: You can request one or both. The AI will append these sections to your report.
after:  (delete)
```

FR edits:

```text
before: Une fois le rapport de perturbations de base prêt, vous pouvez demander à l'IA d'ajouter des sections supplémentaires.
after:  Une fois le rapport de base prêt, vous pouvez demander à l'IA d'ajouter l'une ou les deux sections suivantes.

before: **Pour l'analyse régionale :** Sélectionnez le prompt **"Standardized Report Generation - Prompt 2: Regional Disruptions Analysis"** dans la bibliothèque de prompts. Cela génère une diapositive par région montrant les volumes de services réels vs attendus (ce qui était prédit selon les tendances passées vs ce qui s'est réellement passé).
after:  **Pour l'analyse régionale :** Sélectionnez le prompt **"Standardized Report Generation - Prompt 2: Regional Disruptions Analysis"** dans la bibliothèque de prompts. Cela génère une diapositive par région montrant les volumes de services réels vs attendus.

before: Vous pouvez demander l'un ou les deux. L'IA ajoutera ces sections à votre rapport.
after:  (delete)
```

### 26. When the AI makes things up

FR: Quand l'IA invente

- Slide files: `core_content/m9f_prompting_techniques/m9f_1a_hallucination.md` and `core_content_fr/m9f_prompting_techniques/m9f_1a_hallucination.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 16 pt
- After the edits (checked with the export code): FR fits at 18 pt

FR edits:

```text
before: Bonne nouvelle : c'est facile de repérer les moments où ça compte, et facile à vérifier.
after:  (delete)
```

### 27. Two ways to ask for help

FR: Deux façons de demander de l'aide

- Slide files: `core_content/m9f_prompting_techniques/m9f_1b_editing_vs_generating.md` and `core_content_fr/m9f_prompting_techniques/m9f_1b_editing_vs_generating.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: set at 16 pt. FR export: set at 14 pt
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt

EN edits:

```text
before: The AI is great at two different jobs. One is more reliable than the other — and knowing which you're asking for makes a big difference.
after:  The AI is good at two different jobs, and one is more reliable than the other.

before: > **Same idea, different starting points.** If the AI starts from your draft, less to check. If it starts from a blank page, more to check.
after:  (delete)
```

FR edits:

```text
before: L'IA est très bonne dans deux registres différents. L'un est plus fiable que l'autre — et savoir lequel vous demandez fait une grande différence.
after:  L'IA est bonne dans deux registres différents, et l'un est plus fiable que l'autre.

before: **Les faits viennent de vous** — donc la réponse reste ancrée dans ce que vous savez déjà.
after:  **Les faits viennent de vous** : la réponse reste ancrée dans ce que vous savez.

before: **L'IA remplit les détails** — donc une relecture attentive à la fin fait partie du travail.
after:  **L'IA remplit les détails** : une relecture attentive fait partie du travail.

before: > **Même idée, points de départ différents.** Si l'IA part de votre brouillon, moins à vérifier. Si elle part d'une page blanche, plus à vérifier.
after:  (delete)
```

### 28. Hand the AI the right materials

FR: Donnez à l'IA les bons documents

- Slide files: `core_content/m9f_prompting_techniques/m9f_2a_source_grounding.md` and `core_content_fr/m9f_prompting_techniques/m9f_2a_source_grounding.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: set at 16 pt. FR export: set at 16 pt; preview 23 px over the footer before the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt

EN edits:

```text
before: If you asked a colleague to write a report section, you'd hand them the documents you want them to use. The AI works the same way.
after:  (delete)
```

FR edits:

```text
before: Si vous demandiez à un·e collègue de rédiger une section de rapport, vous lui donneriez les documents à utiliser. L'IA, c'est pareil.
after:  (delete)
```

### 29. The FASTR prompt library — start from a real prompt, not a blank page

FR: La bibliothèque de prompts FASTR — partez d'un vrai prompt, pas d'une page blanche

- Slide files: `core_content/m9f_prompting_techniques/m9f_4_introducing_prompt_library.md` and `core_content_fr/m9f_prompting_techniques/m9f_4_introducing_prompt_library.md`
- Source to edit: the slide files above (this module is managed by hand in `core_content/`, no methodology source)
- Now: EN export: fits at 18 pt. FR export: set at 16 pt
- After the edits (checked with the export code): FR fits at 18 pt
- Note: EN already fits. Separately, check the "three-dot menu in the AI Assistant panel" path against platform 2.x.

FR edits:

```text
before: Vous avez rédigé des prompts, itéré, affiné. C'est ça, la compétence — et elle reste utile pour la question unique que vous seul·e pouvez poser.
after:  (delete)

before: Chacun suit les règles que vous venez d'apprendre — demande claire, ancrée dans les données de votre pays, format précis — donc vous pouvez copier un prompt, ajuster l'indicateur ou la région pour votre contexte, et sauter complètement l'étape de la page blanche.
after:  Chacun suit les règles que vous venez d'apprendre — demande claire, ancrée dans les données de votre pays, format précis — donc vous pouvez copier un prompt et ajuster l'indicateur ou la région pour votre contexte.
```

## Slides that only overflow in the preview

### 30. Indicator completeness

FR: Complétude de l'indicateur

- Slide files: `core_content/m4_data_quality_assessment/m4_2_indicator_completeness.md` and `core_content_fr/m4_data_quality_assessment/m4_2_indicator_completeness.md`
- Source to edit: `methodology/04_data_quality_assessment.md` line 1245 (EN) and `methodology/fr/04_data_quality_assessment.md` line 1244 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt; preview 116 px over the footer, still 2 px over after the compact step. FR export: split over 2 slides; preview 285 px over the footer, still 285 px over after the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: the FR slide still shows a Notes block that EN keeps out of the slide; the FR edit moves it into a comment, as in EN.

EN edits:

```text
before: **Why it matters:**
before: - Higher completeness improves data reliability
before: - Stability over time strengthens trend analysis
after:  **Why it matters:** Higher completeness makes data more reliable; stability over time strengthens trend analysis.

before: **For the FASTR analysis, completeness is defined as:** The percentage of reporting facilities each month out of the total number of facilities expected to report.
before: - A facility is deemed to be "reporting" if there is a non-missing value recorded for the indicator and month
after:  **How FASTR defines it:** The percentage of facilities reporting each month out of those expected to report.
after:  - A facility is "reporting" if it has a non-missing value for the indicator and month

before: - Facilities that do not report for six or more consecutive months at the beginning or end of their reporting period are classified as **inactive** rather than incomplete. This prevents penalizing facilities that have not yet begun reporting or have permanently ceased operations
after:  - Facilities that do not report for six or more consecutive months at the beginning or end of their reporting period are classified as **inactive**, not incomplete, so facilities that have not started reporting or have closed are not penalized
```

FR edits:

```text
before: **Pourquoi c'est important :**
before: - Une plus grande complétude améliore la fiabilité des données
before: - La stabilité dans le temps renforce l'analyse des tendances
after:  **Pourquoi c'est important :** Une complétude plus élevée rend les données plus fiables ; sa stabilité dans le temps renforce l'analyse des tendances.

before: **Distinction clé :** Complétude de l'indicateur ≠ Complétude du rapportage. Cette mesure examine des éléments de données spécifiques, et pas seulement la question de savoir si le formulaire mensuel a été soumis.
after:  **Distinction clé :** Complétude de l'indicateur ≠ Complétude du rapportage. Elle porte sur des éléments de données précis, pas seulement sur l'envoi du formulaire mensuel.

before: **Pour l'analyse FASTR, la complétude est définie comme :** Le pourcentage d'établissements déclarants chaque mois par rapport au nombre total d'établissements censés déclarer.
after:  **Définition FASTR :** Le pourcentage d'établissements déclarants chaque mois parmi ceux censés déclarer.

before: - Les établissements qui ne déclarent pas pendant six mois consécutifs ou plus au début ou à la fin de leur période de déclaration sont classés comme **inactifs** plutôt qu'incomplets. Cela permet de ne pas pénaliser les établissements qui n'ont pas encore commencé à déclarer ou qui ont définitivement cessé leurs activités
after:  - Les établissements qui ne déclarent pas pendant six mois consécutifs ou plus au début ou à la fin de leur période de déclaration sont classés **inactifs**, pas incomplets, pour ne pas pénaliser ceux qui n'ont pas encore commencé à déclarer ou qui ont fermé
```

Also wrap the **Notes :** block (its label and two bullets) in `<!--` and `-->`, so it becomes a presenter note as in EN.

### 31. Six questions to turn results into actions

FR: Six questions pour transformer les résultats en actions

- Slide files: `core_content/m7e_linking_to_actions/m7e_1b_linking_results_to_actions_continued.md` and `core_content_fr/m7e_linking_to_actions/m7e_1b_linking_results_to_actions_continued.md`
- Source to edit: `methodology/07_results_communication.md` line 498 (EN) and `methodology/fr/07_results_communication.md` line 501 (FR), then re-run `tools/00_extract_slides.py`
- Now: EN export: set at 16 pt; preview 85 px over the footer before the compact step. FR export: set at 14 pt; preview 263 px over the footer, still 83 px over after the compact step
- After the edits (checked with the export code): EN fits at 18 pt, FR fits at 18 pt
- Note: separate from length: the EN examples use British spellings (anaemia, haemoglobin, haemoglobinometers).

EN edits:

```text
before: Move from "here's what the data shows" to "here's what we'll do about it".
after:  (delete)

before:    *e.g., low availability of haemoglobinometers and ANC registers at lower-level facilities; trust-building with pregnant women in the community.*
after:     *e.g., few haemoglobinometers and ANC registers at lower-level facilities; low trust among pregnant women in the community.*
```

FR edits:

```text
before: ## Six questions pour transformer les résultats en actions
before: Passez de « voici ce que montrent les données » à « voici ce que nous allons en faire ».
after:  ## Six questions pour passer à l'action

before: 2. **Comment comprenez-vous les facteurs contextuels à l'origine de ces résultats ?**
after:  2. **Quels facteurs contextuels expliquent ces résultats ?**

before:    *Par exemple : intensifier l'éducation communautaire sur l'importance des contrôles d'hémoglobine pendant la grossesse ; organiser des formations sur le calendrier des contrôles.*
after:     *Par exemple : intensifier l'éducation communautaire sur les contrôles d'hémoglobine ; former au calendrier des contrôles.*

before:    *Par exemple : faible disponibilité des hémoglobinomètres et des registres CPN aux niveaux inférieurs ; construire la confiance avec les femmes enceintes de la communauté.*
after:     *Par exemple : peu d'hémoglobinomètres et de registres CPN aux niveaux inférieurs ; faible confiance des femmes enceintes de la communauté.*

before: 5. **Que pouvez-vous régler vous-même, ou via votre service, sans approbations externes ?**
before:    *Par exemple : effectuer des visites de supervision dans les établissements de niveau inférieur pour vérifier les mesures d'hémoglobine.*
after:  5. **Que pouvez-vous régler vous-même, ou via votre service, sans approbation externe ?**
after:     *Par exemple : visites de supervision dans les établissements de niveau inférieur pour vérifier les mesures d'hémoglobine.*
```

## Need more than small edits

These are long for structural reasons (two or three columns, wide tables, big pictures) or need more than a couple of lines cut.

- Denominator selection methodology (`m6_13`, EN and FR): word cuts, a merged last paragraph and a shorter FR title only reach 16 pt. Move the two numbered steps' detail to presenter notes, or split chains and choice into two slides.
- Why integrate HMIS and HFA surveys? (`m8_3`): two-panel layout. Cutting the lead and the last sentence of the example only gets EN to 16 pt and FR to 14 pt. The panels need fewer bullets.
- Give the AI's answer a quick read (`m9f_7`, EN and FR): two columns plus a final checklist. Removing the closing quote is not enough. Move "One last pass before you share" to the presenter notes or its own slide.
- Extract counts, not percentages, FR only (`m2_1a`): with the edits in item 4 it goes from two slides to one slide at 14 pt. The table column is the limit.
- Internal consistency, FR only (`m4_s4`): with the edits in item 7 it goes from two slides to one slide at 14 pt.
- The complete results chain with HFA, FR only (`m8_3c`): the five-column table still splits; the FR cell text needs shortening, or a four-column layout.
- After launch: Current, History, Ledger, FR only (`m9a_1h`): goes from 14 to 16 pt with the edits in item 16; the screenshot column limits the text width.
- Survey structure, 10 modules (`m8_1c`): two columns of module lists do not fit side by side.
- Health facility survey design (`m8_1a`) and Adaptive survey content with RMNCAH-N focus (`m8_1b`): split over two slides in the Kenya deck.
- Consistency between related indicators (`m4_4`): columns split over three slides.
- How does the FASTR data quality analysis differ from the DQA... (`m4_1e`, `m4_1f`): three-line title plus a comparison table; in FR `m4_1f` one paragraph is too long for any slide.
- How outlier adjustment works (`m5_3a`) and outlier adjustment output (`m5_s2`): split, and a large picture.
- Configuration parameters (`m4_6`, `m6_19`, `m6_2i`): parameter tables split over two slides. Keep these slides; they are needed for admin-track workshops.
- Nigeria quarterly monitoring (`m1_1a`), Guinea investment tracking (`m1_1a2`), Ethiopia program monitoring (`m1_1a3`): long because of the screenshot.
- Countries have selected indicators... (`m1_2a`): the title runs to three lines and the slide carries a large picture. A shorter title is a small fix on its own.
- Demographic cascade and illustrations (`m6_9`, `m6_10`, `m6_s3h`): diagram size.
- Adding indicators: one table, four types (`m9a_1a`), Calculated indicators (`m9a_1f`), Step 3: import the data (`m9a_1g`): side-by-side columns split over two or three slides, worse in FR.
- A scorecard in four moves (`m9a_4a`), Format your slide text: quick reference (`m9d_3`), What a FASTR disruption report looks like (`m9e_0`), Writing analytical slide titles (`m9e_5a`), What's inside the FASTR prompt library (`m9f_4b`), A few prompts from the FASTR library (`m9f_6`): reference or example content that splits over two slides.
- Three spheres of influence (`m7e_1a`): FR columns split over three slides.
- Webinar slides (`mw_1`, `mw_5`, `mw_8`, `mw_17`, `mw_19`, `m0_4`, `m0_6`): preview overflow only; not checked in the export.
- Agenda slides: they are built from the workshop schedule, not from slide text, so they are outside this list.

Not yet looked at, but set at 16 pt in the export, so likely small fixes too: FR `m4_s3`, `m4_5`, `m6_0`, `m6_21`, `m6_s7`, `m6_s3g`, `m7a_1c`, `m7c_1`.
