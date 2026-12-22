<!-- AUTO-TRANSLATED from 04_data_quality_assessment.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Évaluation de la qualité des données (AQD)

## Contexte et objectif

### Objectif du module

Le module Évaluation de la qualité des données (AQD) évalue la fiabilité des données de routine du système d'information sanitaire (SNIS) déclarées par les formations sanitaires. Il constitue une étape initiale de contrôle de la qualité dans le pipeline FASTR : il examine les rapports mensuels des formations sanitaires afin d'identifier les problèmes de qualité des données avant leur utilisation dans les analyses en aval.

Le module évalue la qualité des données selon trois dimensions complémentaires : les valeurs aberrantes, qui repèrent les valeurs déclarées très éloignées du volume habituel d'une formation sanitaire (le plus souvent des valeurs anormalement élevées) et qui peuvent refléter des erreurs de déclaration ou de saisie ; la complétude, qui mesure la régularité et la continuité des déclarations des formations sanitaires dans le temps ; et la cohérence, qui vérifie si des indicateurs liés présentent les relations attendues. Ces dimensions sont combinées en un score AQD global, qui fournit une mesure synthétique standardisée de la fiabilité des données.

Les données de routine du SNIS sont une source essentielle pour le suivi de la prestation des services de santé, tant au niveau des formations sanitaires que de la population, car elles enregistrent des événements tels que les vaccinations administrées et les accouchements assistés par du personnel de santé qualifié. Comme toutes les données collectées en routine, les données du SNIS présentent des limites de qualité. Le module AQD de FASTR applique un examen systématique des données mensuelles au niveau des formations sanitaires et des indicateurs afin d'identifier et de caractériser ces limites. Les résultats sont résumés sous forme d'estimations annuelles, qui peuvent porter sur une année partielle selon les données disponibles au moment de l'analyse (par exemple, une analyse réalisée en milieu d'année peut n'inclure que les mois disponibles).

### Raison d'être de l'analyse

La qualité des données influe directement sur la fiabilité des indicateurs de santé et des estimations de couverture. Avant de calculer les taux d'utilisation des services ou la couverture de la population, il faut déterminer si les données sous-jacentes des formations sanitaires sont suffisamment fiables. Ce module repère les schémas de données susceptibles de fausser les résultats analytiques, ce qui permet aux utilisateurs de prendre des décisions éclairées sur le traitement des données aux étapes suivantes du pipeline.

### Approche FASTR de la qualité des données

FASTR adopte une approche à plusieurs volets, fondée sur la conviction que la qualité des données ne doit pas être un obstacle à leur utilisation. L'approche privilégie des évaluations de la qualité des données détaillées, au niveau de la formation sanitaire ; se concentre sur les indicateurs à volume élevé, qui produisent des estimations plus stables ; met l'accent sur les variations dans le temps et dans l'espace plutôt que sur des estimations ponctuelles ; et interprète les résultats en collaboration avec les décideurs du pays. Utiliser les données et faire un retour d'information est considéré comme la première étape vers l'amélioration de la qualité des données.

### Points clés

| Composante | Détails |
|-----------|---------|
| **Entrées** | Données brutes du SNIS (`hmis_ISO3.csv`) contenant les volumes de services des formations sanitaires par mois et par indicateur<br>Identifiants des zones géographiques/administratives<br>Noms d'indicateurs normalisés |
| **Sorties** | `M1_output_outliers.csv` — indicateurs de valeurs aberrantes par formation sanitaire-mois-indicateur<br>`M1_output_outlier_list.csv` — valeurs aberrantes signalées uniquement (liste de revue)<br>`M1_output_completeness.csv` — indicateurs de complétude par formation sanitaire-mois-indicateur<br>`M1_output_consistency_geo.csv` — résultats de cohérence infranationaux par paire de ratios<br>`M1_output_dqa.csv` — scores AQD composites (moyenne et réussite/échec) |
| **Objectif** | Évaluer la fiabilité des données du SNIS par la détection des valeurs aberrantes, l'évaluation de la complétude et la vérification de la cohérence, afin de disposer de données d'entrée fiables pour l'estimation de la couverture |

> **Rappel : les données d'entrée doivent être des volumes, pas des pourcentages**
>
> Ce module attend des **volumes bruts de services** (par exemple le nombre de visites, de doses ou d'accouchements déclarés par chaque formation sanitaire chaque mois). Les pourcentages, taux ou chiffres de couverture déjà calculés ne peuvent pas être analysés ici : la détection des valeurs aberrantes compare les valeurs à la distribution des volumes propre à chaque formation sanitaire (un pourcentage plafonné à 100 ne contient aucun signal), et les indicateurs de complétude dépendent de la déclaration ou non d'un volume. Voir [Extraction des données](02_data_extraction.md) pour savoir quoi extraire de votre SNIS.

---

## Flux de travail analytique

### Aperçu des étapes analytiques

Le module applique une séquence structurée de contrôles de la qualité des données, des observations individuelles jusqu'à une évaluation globale de la fiabilité des données :

**Étape 1 : préparation des données**  
Les rapports mensuels des formations sanitaires sont chargés et organisés pour l'analyse. Les dates sont normalisées, et les unités géographiques et les indicateurs de santé disponibles dans le jeu de données sont identifiés.

**Étape 2 : détection des valeurs aberrantes**  
Pour chaque formation sanitaire et chaque indicateur (par exemple les doses de vaccin pentavalent ou les visites de soins prénatals), le module repère les valeurs très éloignées du niveau habituel de la formation sanitaire, le plus souvent des valeurs anormalement élevées, qui peuvent refléter des erreurs de déclaration ou de saisie. Deux approches complémentaires sont utilisées : une détection statistique fondée sur l'écart par rapport à l'historique de déclaration de la formation sanitaire, et une vérification proportionnelle qui signale les mois représentant une part invraisemblablement élevée du volume de services de la formation sanitaire pour cet indicateur sur les 12 mois glissants.

**Étape 3 : évaluation de la complétude**  
Le module évalue la régularité des déclarations des formations sanitaires dans le temps en construisant une chronologie complète des déclarations pour chaque combinaison formation sanitaire–indicateur et en identifiant les mois manquants. Les formations sanitaires qui ne déclarent pas pendant une longue période (six mois ou plus) sont classées comme inactives plutôt qu'incomplètes.

**Étape 4 : évaluation de la cohérence**  
Des indicateurs liés doivent suivre des relations prévisibles. Par exemple, le nombre de premières visites de soins prénatals doit être supérieur au nombre de quatrièmes visites. Le module évalue ces relations à l'aide de ratios d'indicateurs calculés au niveau du district, ce qui réduit le biais lié au déplacement des patients entre formations sanitaires, et signale les écarts par rapport aux relations attendues.

**Étape 5 : vérification de la disponibilité des indicateurs**  
Avant d'appliquer les contrôles de cohérence, le module vérifie que les paires d'indicateurs requises sont présentes dans les données. Lorsque des indicateurs manquent, l'analyse s'adapte aux informations disponibles sans générer d'erreur.

**Étape 6 : calcul du score AQD**  
Pour un ensemble défini d'indicateurs de base (généralement la première dose de vaccin pentavalent, la première visite de soins prénatals et les consultations externes), les résultats des contrôles des valeurs aberrantes, de la complétude et de la cohérence sont combinés en un score AQD global. Pour une formation sanitaire et un mois donnés, le score le plus élevé n'est obtenu que si tous les indicateurs de base satisfont aux normes minimales dans les trois dimensions. La paire de cohérence BCG/accouchements figure dans les résultats de cohérence mais n'est jamais comptée dans le score AQD.

**Étape 7 : sorties**  
Le module produit un ensemble de sorties structurées : indicateurs de valeurs aberrantes, indicateurs de complétude, résultats de cohérence et scores AQD finaux. Ces sorties sont utilisées par les modules FASTR suivants et offrent une base transparente pour l'examen et l'amélioration de la qualité des données.

### Diagramme de flux de travail

<iframe src="../../resources/diagrams/mod1_workflow_FR.html" width="100%" height="800" style="border: 1px solid #ccc; border-radius: 4px;" title="Évaluation de la qualité des données : flux de travail interactif"></iframe>

### Points de décision clés

**Quand une valeur est-elle considérée comme aberrante ?**

Les valeurs aberrantes sont identifiées en examinant la variation des déclarations mensuelles au sein de chaque formation sanitaire, pour chaque indicateur. Une valeur est signalée comme aberrante si elle remplit **l'un ou l'autre** des critères suivants :

1. La valeur s'écarte de plus de 10 fois l'écart absolu médian (MAD) de la valeur médiane de la formation sanitaire pour l'indicateur, calculée sur toute la série ; **ou**  
2. La valeur représente plus de 80 % du volume total déclaré par la formation sanitaire pour cet indicateur sur les 12 mois glissants (le mois lui-même et les 11 mois précédents).

Dans les deux cas, la valeur n'est signalée que si le nombre déclaré est supérieur à 100.

Le MAD est calculé uniquement à partir des valeurs égales ou supérieures à la médiane, de sorte qu'il reflète la dispersion des mois normaux et élevés de la formation sanitaire. L'écart à la médiane est mesuré dans les deux sens : une valeur très inférieure à la médiane peut donc aussi être signalée si elle reste supérieure à 100. En pratique, la plupart des valeurs signalées sont anormalement élevées.

**Pourquoi la cohérence est-elle évaluée au niveau du district plutôt qu'au niveau de la formation sanitaire ?**

Les patients se rendent souvent dans différentes formations sanitaires d'un même district selon le service. Par exemple, une femme peut effectuer sa première visite de soins prénatals dans un centre de santé primaire mais accoucher dans un hôpital de district. L'évaluation de la cohérence au niveau du district tient compte de ces déplacements et donne une image plus juste de l'utilisation des services.

**Que se passe-t-il lorsque des indicateurs requis sont manquants ?**

Le module s'adapte aux données disponibles. Si les paires d'indicateurs nécessaires à l'évaluation de la cohérence sont manquantes, les contrôles de cohérence ne sont pas appliqués et le score AQD est calculé uniquement à partir des dimensions valeurs aberrantes et complétude. Il en va de même pour tout mois d'une formation sanitaire pour lequel aucune paire choisie ne peut être évaluée, par exemple lorsque BCG/accouchements est la seule paire choisie, puisque cette paire n'est jamais comptée dans le score. L'analyse se poursuit avec les dimensions de qualité qui peuvent être évaluées.

**Comment les formations sanitaires inactives sont-elles traitées ?**

Les formations sanitaires qui ne déclarent pas pendant six mois consécutifs ou plus au début ou à la fin de leur période de déclaration sont classées comme inactives pour ces mois plutôt qu'incomplètes. Cela évite de pénaliser les formations sanitaires qui n'ont pas encore commencé à déclarer ou qui ont définitivement cessé leurs activités.

### Traitement des données et sorties

**Aperçu de la transformation**

Le module transforme les rapports bruts des formations sanitaires en jeux de données assortis d'indicateurs de qualité, selon les étapes suivantes :

1. **Format d'entrée** : observations mensuelles avec l'identifiant de la formation sanitaire, la période de déclaration, l'indicateur et le nombre déclaré  
2. **Enrichissement** : calcul de statistiques complémentaires, notamment les valeurs médianes, les résidus fondés sur le MAD et les contributions proportionnelles au volume  
3. **Complétion** : création explicite d'enregistrements pour les mois manquants, afin de rendre observables les lacunes de déclaration implicites  
4. **Agrégation** : agrégation des données des formations sanitaires au niveau du district pour l'évaluation de la cohérence  
5. **Signalement** : attribution d'indicateurs de qualité binaires pour les valeurs aberrantes, la complétude et la cohérence  
6. **Notation** : combinaison des indicateurs de qualité en scores continus (0–1) et en indicateurs de réussite/échec correspondants  
7. **Format de sortie** : production de plusieurs fichiers de sortie adaptés à différents usages analytiques, notamment l'examen rapide des valeurs aberrantes, l'analyse complète de la qualité des données et les données d'entrée des modules FASTR en aval  

Le module traite les données en format long, avec un enregistrement par combinaison formation sanitaire–indicateur–période, et produit des mesures standardisées de la qualité des données que les modules suivants utilisent pour éclairer les décisions d'ajustement, de pondération ou d'exclusion des données.

### Résultats de l'analyse et visualisation

L'analyse FASTR produit six principales sorties visuelles (chacune est aussi produite sous forme de carte infranationale correspondante, sauf la complétude dans le temps) :

**1. Carte thermique des valeurs aberrantes**

Tableau en carte thermique avec les zones en lignes et les indicateurs de santé en colonnes, coloré selon le pourcentage de valeurs aberrantes.

![Pourcentage de formations sanitaires-mois aberrantes.](resources/default_outputs/Default_1._Proportion_of_outliers.png)


**2. Complétude des indicateurs**

Tableau en carte thermique avec les zones en lignes et les indicateurs de santé en colonnes, coloré selon le pourcentage de complétude.

![Pourcentage de formations sanitaires-mois avec des données complètes.](resources/default_outputs/Default_2._Proportion_of_completed_records.png)


**3. Complétude des indicateurs dans le temps**

Graphiques chronologiques horizontaux montrant l'évolution de la complétude de chaque indicateur sur la période d'analyse.

![Pourcentage de formations sanitaires-mois avec des données complètes dans le temps.](resources/default_outputs/Default_3._Proportion_of_completed_records_over_time.png)

**4. Cohérence interne**

Tableau en carte thermique avec les zones en lignes et les catégories de critères de cohérence en colonnes, coloré selon la performance.

![Pourcentage de zones infranationales satisfaisant aux critères de cohérence.](resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)


**5. Score AQD global**

Tableau en carte thermique avec les zones en lignes et les périodes en colonnes, coloré selon le pourcentage du score AQD.

![Pourcentage de formations sanitaires-mois avec une qualité des données suffisante dans le temps.](resources/default_outputs/Default_5._Overall_DQA_score.png)

**6. Score AQD moyen**

Tableau en carte thermique avec les zones en lignes et les périodes en colonnes, coloré selon le score AQD moyen.

![Score moyen de qualité des données sur l'ensemble des formations sanitaires-mois.](resources/default_outputs/Default_6._Mean_DQA_score.png)


**Guide d'interprétation**

Pour les cartes thermiques (sorties 1, 2, 4, 5, 6) :

- **Lignes** : zones géographiques (zones/régions)
- **Colonnes** : indicateurs de santé ou périodes

Pour la carte thermique des valeurs aberrantes (sortie 1) :

- **Valeurs** : pourcentage de formations sanitaires-mois signalées comme aberrantes
- Des pourcentages plus faibles indiquent moins de valeurs extrêmes

Pour la carte thermique de la complétude des indicateurs (sortie 2) :

- **Valeurs** : pourcentage de formations sanitaires-mois avec une déclaration complète
- Des pourcentages plus élevés indiquent des déclarations plus complètes

Pour le graphique de la complétude des indicateurs dans le temps (sortie 3) :

- **Graphique chronologique horizontal** montrant l'évolution de la complétude par indicateur
- **Axe X** : période
- **Axe Y** : pourcentage de complétude
- Indique si les déclarations s'améliorent, se dégradent ou restent stables

Pour la carte thermique de la cohérence interne (sortie 4) :

- **Valeurs** : pourcentage de zones satisfaisant aux critères de cohérence
- Indique si les indicateurs liés suivent les relations attendues (par exemple CPN1 ≥ CPN4)

Pour les cartes thermiques des scores AQD (sorties 5–6) :

- **Sortie 5** : pourcentage de formations sanitaires-mois ayant passé tous les contrôles de qualité
- **Sortie 6** : score AQD moyen sur l'ensemble des formations sanitaires-mois
- Des scores plus élevés indiquent une meilleure qualité globale des données

---

## Référence détaillée

Cette section fournit des détails techniques aux personnes chargées de la mise en œuvre, aux développeurs et aux analystes qui ont besoin de comprendre la méthodologie sous-jacente.

Sur la plateforme, les paramètres ci-dessous sont définis par un administrateur dans **Paramètres par défaut des modules** (sous **Résultats**) et s'appliquent à tous les paquets de résultats générés ensuite. Un paquet déjà existant conserve les paramètres avec lesquels il a été produit.

### Paramètres de configuration

Le module utilise plusieurs paramètres configurables qui contrôlent le déroulement de l'analyse :

???+ "Paramètres géographiques"

    ```r
    # Country identifier
    COUNTRY_ISO3 <- "GIN"  # ISO3 country code

    # Geographic level for consistency analysis
    GEOLEVEL <- "admin_area_3"  # Admin level (1=national, 2=region, 3=district, etc.)
    ```

    Le paramètre `GEOLEVEL` détermine le niveau d'agrégation de l'analyse de cohérence. Les niveaux administratifs inférieurs (3-4) saisissent les tendances locales mais peuvent avoir des données éparses. Les niveaux supérieurs (2) fournissent des estimations plus stables mais peuvent masquer des incohérences locales.

??? "Paramètres de détection des valeurs aberrantes"

    ```r
    # Proportion threshold for outlier detection
    OUTLIER_PROPORTION_THRESHOLD <- 0.8  # Flag if single month > 80% of the trailing 12-month total

    # Minimum count to consider for outlier flagging
    MINIMUM_COUNT_THRESHOLD <- 100  # Only flag outliers with count > 100

    # Number of Median Absolute Deviations for statistical outlier detection
    MADS <- 10  # Flag if value > 10 MADs from median
    ```

    **Conseils de réglage :**
    - **Détection plus sensible** : abaisser `OUTLIER_PROPORTION_THRESHOLD` à 0,6-0,7, réduire `MADS` à 8
    - **Détection moins sensible** : augmenter `OUTLIER_PROPORTION_THRESHOLD` à 0,9, augmenter `MADS` à 12-15
    - **Petites formations sanitaires** : abaisser `MINIMUM_COUNT_THRESHOLD` à 50
    - **Grandes formations sanitaires uniquement** : augmenter `MINIMUM_COUNT_THRESHOLD` à 200 ou plus

??? "Sélection des indicateurs AQD"

    ```r
    # Core indicators used for DQA scoring (default)
    DQA_INDICATORS <- c("anc1", "penta1", "opd")

    # Consistency pairs to evaluate (default)
    CONSISTENCY_PAIRS_USED <- c("penta", "anc", "delivery")
    ```

    **Valeurs acceptées pour `DQA_INDICATORS`** (paramètre de la plateforme **Indicateurs soumis à l'AQD**) : toute combinaison de `anc1`, `penta1` et `opd` (les trois, deux d'entre eux ou un seul).

    **Valeurs acceptées pour `CONSISTENCY_PAIRS_USED`** (paramètre de la plateforme **Paires de cohérence utilisées**) : la plateforme ne propose que neuf combinaisons :

    - `penta, anc, delivery, malaria`
    - `penta, anc, delivery` (par défaut)
    - `penta, anc`
    - `penta, delivery`
    - `anc, delivery`
    - `anc`
    - `delivery`
    - `penta`
    - `malaria`

    La paire paludisme ne peut donc être utilisée qu'avec les trois autres paires ou seule.

??? "Plages de référence de cohérence"

    ```r
    all_consistency_ranges <- list(
      pair_penta    = c(lower = 0.95, upper = Inf),  # Penta1 >= 0.95 * Penta3
      pair_anc      = c(lower = 0.95, upper = Inf),  # ANC1 >= 0.95 * ANC4
      pair_delivery = c(lower = 0.7, upper = 1.3),   # 0.7 <= BCG/Delivery <= 1.3
      pair_malaria  = c(lower = 0.9, upper = 1.1)    # 0.9 <= confirmed cases / cases treated with ACT <= 1.1
    )
    ```

    Les plages reflètent les attentes programmatiques. Par exemple, CPN1 doit toujours être au moins égal à 95 % de CPN4 (plus de femmes commencent les soins prénatals qu'il n'en achèvent quatre visites). La tolérance de 5 % tient compte des variations de saisie. Le BCG, vaccin administré à la naissance, doit être à peu près égal au nombre d'accouchements en établissement, avec une tolérance de 30 %. Le côté accouchements de cette paire utilise `delivery`, ou `sba` lorsque `delivery` n'est pas dans les données. Les cas de paludisme confirmés (`rdt_positive` plus `micro_positive`) doivent être à peu près égaux aux cas traités par CTA (`confirmed_malaria_treated_with_act`), à 10 % près.

    Les plages sont fixées dans le code du module ; ce ne sont pas des paramètres de **Paramètres par défaut des modules**. La paire BCG/accouchements figure dans les sorties de cohérence mais est toujours exclue du score AQD.

### Spécifications des entrées/sorties

#### Structure du fichier d'entrée

**Fichier requis** : `hmis_[COUNTRY_ISO3].csv`

**Colonnes requises :**
- `facility_id` (caractère/entier) : identifiant unique de chaque formation sanitaire
- `period_id` (entier) : période au format AAAAMM (par exemple 202401 pour janvier 2024)
- `indicator_common_id` (caractère) : noms d'indicateurs normalisés (par exemple "penta1", "anc1", "opd")
- `count` (numérique) : volume de services ou nombre pour l'indicateur
- `admin_area_1` à `admin_area_8` (caractère) : colonnes des zones géographiques/administratives

**Exemple de format :**

```csv
facility_id,period_id,indicator_common_id,count,admin_area_1,admin_area_2,admin_area_3
FAC001,202401,penta1,45,Country_A,Province_A,District_A
FAC001,202401,anc1,67,Country_A,Province_A,District_A
FAC001,202402,penta1,52,Country_A,Province_A,District_A
```

**Exigences relatives aux données :**
- Au moins 12 mois de données recommandés pour une détection robuste des valeurs aberrantes (la vérification proportionnelle utilise une fenêtre glissante de 12 mois)
- Valeurs manquantes représentées par NA ou par l'absence de lignes (les deux cas sont gérés)
- Les zéros doivent être des zéros explicites, et non des valeurs manquantes
- Colonnes géographiques détectées automatiquement (les colonnes 2 à 8 sont facultatives)

#### Fichiers de sortie

??? "M1_output_outlier_list.csv - valeurs aberrantes signalées uniquement"

    **Objectif** : liste de référence rapide des seules observations signalées comme aberrantes

    **Colonnes :**

    - `facility_id` : identifiant de la formation sanitaire
    - `admin_area_[2-8]` : zones géographiques (incluses dynamiquement selon les données)
    - `indicator_common_id` : nom de l'indicateur de santé
    - `period_id` : période (AAAAMM)
    - `count` : volume de services déclaré

    **Cas d'utilisation** : gestionnaires de données examinant des valeurs aberrantes précises pour enquête ou correction

??? "M1_output_outliers.csv - tous les enregistrements avec indicateurs de valeurs aberrantes"

    **Objectif** : jeu de données complet avec les indicateurs de valeurs aberrantes pour toutes les combinaisons formation sanitaire-indicateur-période

    **Colonnes :**

    - `facility_id` : identifiant de la formation sanitaire
    - `admin_area_[2-8]` : zones géographiques (incluses dynamiquement selon les données)
    - `period_id` : période (AAAAMM)
    - `indicator_common_id` : nom de l'indicateur de santé
    - `outlier_flag` : indicateur final combiné de valeur aberrante (0 = non aberrante, 1 = aberrante)

    **Cas d'utilisation** :

    - Donnée d'entrée du module Ajustements de la qualité des données
    - Analyse statistique des schémas de valeurs aberrantes
    - Production de visualisations de la fréquence des valeurs aberrantes

??? "M1_output_completeness.csv - statut de complétude"

    **Objectif** : indicateurs de complétude pour toutes les combinaisons formation sanitaire-indicateur-période, y compris les enregistrements créés explicitement pour les mois manquants

    **Colonnes :**

    - `facility_id` : identifiant de la formation sanitaire
    - `admin_area_[2-8]` : zones géographiques (incluses dynamiquement selon les données)
    - `indicator_common_id` : nom de l'indicateur de santé
    - `period_id` : période (AAAAMM)
    - `completeness_flag` : 0 = incomplet (manquant), 1 = complet (déclaré)

    **Caractéristiques particulières** :

    - Contient des lignes explicites pour les mois sans déclaration
    - Périodes inactives (6 mois ou plus au début/à la fin, avec completeness_flag=2) exclues de l'export
    - Série chronologique complète pour chaque combinaison formation sanitaire-indicateur
    - Une formation sanitaire n'apparaît pour un indicateur que si elle a déclaré cet indicateur au moins une fois

    **Cas d'utilisation** :

    - Calcul des pourcentages de complétude
    - Repérage des lacunes de déclaration
    - Analyse de l'évolution des comportements de déclaration

??? "M1_output_consistency_geo.csv - cohérence au niveau géographique"

    **Objectif** : indicateurs de cohérence calculés au niveau géographique spécifié (par exemple le district)

    **Colonnes :**

    - `admin_area_[2-8]` : identifiants géographiques jusqu'au GEOLEVEL spécifié (inclus dynamiquement selon les données)
    - `period_id` : période (AAAAMM)
    - `ratio_type` : nom de la paire de cohérence (par exemple "pair_penta", "pair_anc")
    - `sconsistency` : indicateur binaire (1 = cohérent, 0 = incohérent, NA = calcul impossible)

    **Format** : format long avec une ligne par zone géographique-période-type de ratio

    **Cas d'utilisation** :

    - Comprendre les schémas de prestation des services au niveau du district
    - Repérer les zones géographiques présentant des problèmes de cohérence
    - Créer des cartes thermiques de cohérence par zone

??? "M1_output_dqa.csv - scores AQD finaux"

    **Objectif** : scores composites de qualité des données par formation sanitaire et par période

    **Colonnes :**

    - `facility_id` : identifiant de la formation sanitaire
    - `admin_area_[2-8]` : zones géographiques (incluses dynamiquement selon les données)
    - `period_id` : période (AAAAMM)
    - `dqa_mean` : moyenne des scores des composantes (0-1)
    - `dqa_score` : réussite/échec global binaire (1 = tous les contrôles réussis ; 0 = au moins un contrôle échoué)

    **Cas d'utilisation** :

    - Filtrer les données pour les modules suivants (par exemple n'utiliser que les formations sanitaires-mois avec dqa_score=1)
    - Suivre l'évolution de la qualité des données dans le temps
    - Repérer les formations sanitaires ayant besoin d'un appui pour améliorer la qualité des données

### Documentation des fonctions clés

??? "load_and_preprocess_data()"

    **Signature** : `load_and_preprocess_data(file_path)`

    **Objectif** : charge les données du SNIS et les prépare pour l'analyse, y compris l'indicateur composite du paludisme

    **Paramètres :**

    - `file_path` (caractère) : chemin du fichier CSV du SNIS

    **Retourne** : une liste contenant :

    - `data` : data.table prétraitée
    - `geo_cols` : vecteur des noms de colonnes géographiques détectées

    **Processus :**
    1. Détecte toutes les colonnes de zones administratives (admin_area_1 à admin_area_8)
    2. Lit uniquement les colonnes utilisées du fichier CSV du SNIS
    3. Conserve `period_id` sous forme d'entier au format AAAAMM, qui se trie correctement dans le temps
    4. Crée un indicateur composite du paludisme lorsque `rdt_positive`, `micro_positive` et `confirmed_malaria_treated_with_act` sont tous présents :
       - Combine `rdt_positive` + `micro_positive` en `rdt_positive_plus_micro`
       - Cet indicateur composite est utilisé pour le contrôle de cohérence du paludisme

    **Exemple :**

    ```r
    inputs <- load_and_preprocess_data("hmis_ISO3.csv")
    data <- inputs$data
    geo_cols <- inputs$geo_cols
    ```

??? "validate_consistency_pairs()"

    **Signature** : `validate_consistency_pairs(consistency_params, data)`

    **Objectif** : vérifie que les paires d'indicateurs requises existent dans le jeu de données avant l'analyse de cohérence

    **Paramètres :**

    - `consistency_params` : liste contenant consistency_pairs et consistency_ranges
    - `data` : le jeu de données du SNIS

    **Retourne** : consistency_params mis à jour avec uniquement les paires valides (liste vide s'il n'y a aucune paire valide)

    **Processus :**
    1. Vérifie quels indicateurs sont disponibles dans le jeu de données
    2. Supprime les paires de cohérence dont un indicateur ou les deux sont manquants
    3. Émet un avertissement listant les paires supprimées
    4. Retourne une liste vide s'il ne reste aucune paire valide

    **Exemple de sortie :**

    ```
    Warning: The following consistency pairs were removed due to missing indicators: pair_delivery, pair_malaria
    ```

??? "outlier_analysis()"

    **Signature** : `outlier_analysis(data, geo_cols, outlier_params)`

    **Objectif** : repère les valeurs aberrantes statistiques dans les volumes de services des formations sanitaires à l'aide de deux méthodes de détection

    **Paramètres :**

    - `data` : données du SNIS avec facility_id, indicator_common_id, period_id, count
    - `geo_cols` : vecteur des noms de colonnes géographiques
    - `outlier_params` : liste contenant :
      - `outlier_pc_threshold` : seuil de proportion (0,8 par défaut)
      - `count_threshold` : seuil de nombre minimum (100 par défaut)

    **Retourne** : un dataframe avec les indicateurs de valeurs aberrantes et les mesures de diagnostic pour chaque formation sanitaire-indicateur-période

    **Champs calculés :**

    - `median_volume` : nombre médian par formation sanitaire-indicateur
    - `mad_volume` : MAD calculé sur les valeurs >= médiane
    - `mad_residual` : résidu standardisé (|count - median| / MAD)
    - `outlier_mad` : indicateur binaire (1 si mad_residual > MADS)
    - `pc` : contribution proportionnelle au total des 12 mois glissants (fenêtre glissante se terminant à la période de la ligne)
    - `outlier_pc` : indicateur binaire (1 si pc > seuil)
    - `outlier_flag` : indicateur final (1 si l'une des deux méthodes signale la valeur ET count > seuil minimum)

    **Étapes de l'algorithme :**

    **Étape 1** : calculer le volume médian pour chaque combinaison formation sanitaire-indicateur

    **Étape 2** : calculer le MAD en utilisant uniquement les valeurs égales ou supérieures à la médiane
    - Évite le biais lié aux formations sanitaires comptant de nombreux mois à faible volume
    - Standardise les résidus en divisant la distance absolue |count - median| par le MAD
    - Fixe outlier_mad = 1 si mad_residual > paramètre MADS
    - La distance étant absolue, des valeurs très inférieures à la médiane peuvent aussi être signalées

    **Étape 3** : calculer la contribution proportionnelle
    - Pour chaque formation sanitaire-indicateur-période, additionner les nombres sur les 12 mois glissants se terminant à cette période (fenêtre glissante)
    - Calculer pc = count / window_total (pc vaut NA si le total de la fenêtre est 0)
    - Fixe outlier_pc = 1 si pc > OUTLIER_PROPORTION_THRESHOLD
    - Ce dénominateur à fenêtre glissante remplace un dénominateur par année civile, qui signalait à tort les formations sanitaires dont la seule déclaration tombait en début d'année civile (leur unique mois était son propre dénominateur)

    **Étape 4** : combiner les indicateurs
    - outlier_flag final = 1 si (outlier_mad = 1 OU outlier_pc = 1) ET count > MINIMUM_COUNT_THRESHOLD
    - Le seuil (100 par défaut) garantit que seuls des volumes substantiels sont signalés, ce qui évite les faux positifs dans les formations sanitaires à faible volume

??? "process_completeness()"

    **Signature** : `process_completeness(outlier_data_main)`

    **Objectif** : fonction principale d'orchestration qui génère des séries chronologiques complètes et attribue les indicateurs de complétude pour tous les indicateurs

    **Paramètres :**

    - `outlier_data_main` : résultats de l'analyse des valeurs aberrantes (contient toutes les combinaisons formation sanitaire-indicateur-période avec leurs nombres)

    **Retourne** : un jeu de données en format long avec les indicateurs de complétude pour toutes les combinaisons formation sanitaire-indicateur-période

    **Processus :**

    1. Détermine la première et la dernière période de déclaration de chaque indicateur, globalement
    2. Appelle `generate_full_series_per_indicator()` pour chaque indicateur
    3. Applique la logique de classement de la complétude (complet/incomplet/inactif)
    4. Fusionne avec les métadonnées géographiques
    5. Combine les résultats de tous les indicateurs
    6. Supprime les périodes inactives (completeness_flag = 2)

    **Structure de sortie :**

    - Lignes explicites pour les périodes déclarées et non déclarées
    - Indicateur de complétude : 0 (incomplet), 1 (complet), 2 (inactif - supprimé)
    - Série chronologique complète de la première à la dernière période de déclaration, par indicateur

??? "generate_full_series_per_indicator()"

    **Signature** : `generate_full_series_per_indicator(outlier_data, indicator_id, timeframe)`

    **Objectif** : crée une série chronologique mensuelle complète pour un indicateur donné, en comblant les périodes où des formations sanitaires n'ont pas déclaré

    **Paramètres :**

    - `outlier_data` : data.table avec les résultats des valeurs aberrantes
    - `indicator_id` : indicateur à traiter (par exemple "penta1")
    - `timeframe` : table de données avec first_pid et last_pid pour chaque indicateur

    **Retourne** : une série chronologique complète avec des lignes explicites pour les périodes déclarées et non déclarées

    **Processus :**

    1. Restreint les données à l'indicateur concerné
    2. Génère la séquence mensuelle de la première à la dernière period_id de cet indicateur
    3. Crée une grille complète formation sanitaire-période (toutes les formations sanitaires × tous les mois) avec la jointure croisée `CJ()`
    4. Fusionne avec les données effectivement déclarées
    5. Les nombres manquants indiquent les périodes sans déclaration
    6. Applique l'algorithme de détection des formations sanitaires inactives

    **Algorithme de détection des formations sanitaires inactives :**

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

    **Exemple de chronologie :**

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

    **Signature** : `geo_consistency_analysis(data, geo_cols, geo_level, consistency_params)`

    **Objectif** : calcule les ratios de cohérence au niveau géographique pour tenir compte des patients qui utilisent plusieurs formations sanitaires au sein d'un district ou d'une commune

    **Paramètres :**

    - `data` : données des valeurs aberrantes (valeurs aberrantes déjà signalées)
    - `geo_cols` : vecteur des noms de colonnes géographiques
    - `geo_level` : niveau géographique d'agrégation (par exemple "admin_area_3")
    - `consistency_params` : liste avec consistency_pairs et consistency_ranges

    **Retourne** : un dataframe en format long avec les résultats de cohérence au niveau géographique

    **Processus :**

    1. Exclut les valeurs aberrantes (count mis à NA lorsque outlier_flag = 1)
    2. Agrège les données au niveau géographique spécifié, par période (somme sur les formations sanitaires)
    3. Passe au format large (une colonne par indicateur)
    4. Calcule le ratio de chaque paire d'indicateurs
    5. Signale la cohérence selon des plages prédéfinies

    **Colonnes de sortie :**

    - Identifiants géographiques (jusqu'au niveau spécifié)
    - `period_id` : période
    - `ratio_type` : nom de la paire de cohérence (par exemple "pair_penta")
    - `consistency_ratio` : valeur du ratio calculé
    - `sconsistency` : indicateur binaire (1 = cohérent, 0 = incohérent, NA = calcul impossible)

    **Exemple de sortie :**

    ```
    admin_area_2  admin_area_3  period_id  ratio_type    consistency_ratio  sconsistency
    District_A    Ward_1        202401     pair_penta    1.05               1
    District_A    Ward_1        202401     pair_anc      0.88               0
    District_A    Ward_2        202401     pair_penta    0.97               1
    ```

    **Justification** : mesurer la cohérence au niveau géographique tient compte des déplacements des patients entre formations sanitaires et donne une image plus juste de l'utilisation des services au sein d'une communauté.

??? "expand_geo_consistency_to_facilities()"

    **Signature** : `expand_geo_consistency_to_facilities(facility_metadata, geo_consistency_results, geo_level)`

    **Objectif** : attribue les résultats de cohérence du niveau géographique à chaque formation sanitaire

    **Paramètres :**

    - `facility_metadata` : liste des formations sanitaires avec leur rattachement géographique
    - `geo_consistency_results` : sortie de geo_consistency_analysis()
    - `geo_level` : niveau géographique utilisé dans l'analyse de cohérence

    **Retourne** : un jeu de données au niveau des formations sanitaires avec les indicateurs de cohérence

    **Processus :**

    - Extrait la liste des formations sanitaires avec leur rattachement géographique
    - Effectue une jointure à gauche pour reporter les scores de cohérence du niveau géographique sur toutes les formations sanitaires de la zone
    - Utilise une relation plusieurs-à-plusieurs pour gérer plusieurs périodes et types de ratios

    **Justification** : la cohérence étant mesurée au niveau géographique (pour tenir compte des déplacements des patients entre formations sanitaires), toutes les formations sanitaires d'un même district ou d'une même commune reçoivent les mêmes scores de cohérence.

??? "dqa_with_consistency()"

    **Signature** : `dqa_with_consistency(completeness_data, consistency_data, outlier_data, geo_cols, dqa_rules)`

    **Objectif** : calcule des scores AQD complets, y compris les contrôles de cohérence, lorsque des paires de cohérence sont disponibles

    **Paramètres :**

    - `completeness_data` : sortie de process_completeness()
    - `consistency_data` : résultats de cohérence par formation sanitaire, en format large
    - `outlier_data` : sortie de outlier_analysis()
    - `geo_cols` : vecteur des noms de colonnes géographiques
    - `dqa_rules` : liste précisant les valeurs requises pour chaque dimension

    **Configuration des règles AQD :**

    ```r
    dqa_rules <- list(
      completeness = 1,   # Must be complete (flag = 1)
      outlier_flag = 0,   # Must NOT be an outlier (flag = 0)
      sconsistency = 1    # Must be consistent (flag = 1)
    )
    ```

    **Algorithme de notation :**

    **1. Score complétude-valeurs aberrantes** (par formation sanitaire-période) :
    - Chaque indicateur AQD rapporte de 0 à 2 points (1 pour la complétude + 1 pour l'absence de valeur aberrante)
    - Maximum possible = 2 × nombre d'indicateurs AQD
    - Score = total des points / maximum des points

    **2. Score de cohérence** (par formation sanitaire-période) :
    - La paire BCG/accouchements (`pair_delivery`) est d'abord retirée : elle n'est jamais comptée dans le score AQD
    - Ne compte que les paires dont les deux indicateurs existent (les paires NA sont exclues du dénominateur)
    - Score = nombre de paires réussies / nombre de paires disponibles
    - Si aucune paire n'est disponible, il n'y a pas de score de cohérence : la cohérence est laissée de côté pour cette formation sanitaire-période

    **3. Score AQD moyen :**
    - Moyenne du score complétude-valeurs aberrantes et du score de cohérence
    - Formule : `(completeness_outlier_score + consistency_score) / 2`
    - Lorsqu'aucune paire n'est disponible, `dqa_mean` est égal au score complétude-valeurs aberrantes

    **4. Score AQD binaire :**
    - 1 si tous les contrôles sont réussis (complet, sans valeur aberrante et cohérent pour chaque paire disponible)
    - 0 si un contrôle échoue

    **Gestion des indicateurs manquants :**
    La fonction gère intelligemment les cas où certains indicateurs de cohérence sont manquants :
    - Les valeurs NA des paires de cohérence ne sont PAS remplacées par 0
    - Seules les paires disponibles entrent dans le dénominateur
    - Cela évite de pénaliser les formations sanitaires pour des indicateurs qu'elles ne fournissent pas

    **Exemple de calcul :**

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

    **Signature** : `dqa_without_consistency(completeness_data, outlier_data, geo_cols, dqa_rules)`

    **Objectif** : calcule les scores AQD à partir des seuls contrôles de complétude et de valeurs aberrantes lorsque les données de cohérence ne sont pas disponibles ou qu'aucune paire de cohérence valide n'existe

    **Cas d'utilisation :**

    - Aucune paire de cohérence définie dans la configuration
    - Toutes les paires de cohérence ont des indicateurs manquants
    - Le jeu de données ne contient pas d'indicateurs appariés

    **Notation :**

    - Utilise uniquement les composantes complétude et valeurs aberrantes
    - `dqa_mean` = `completeness_outlier_score`
    - `dqa_score` = 1 si tous les contrôles de complétude et de valeurs aberrantes sont réussis, 0 sinon

    **Structure de sortie :**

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

### Méthodes statistiques et algorithmes

??? "Calcul de l'écart absolu médian (MAD)"

    Le MAD est une mesure robuste de la variabilité, moins sensible aux valeurs aberrantes que l'écart-type.

    **Algorithme MAD standard :**
    1. Calculer la médiane du jeu de données
    2. Calculer les écarts absolus : |valeur - médiane| pour chaque point
    3. Trouver la médiane de ces écarts absolus
    4. Multiplier par 1,4826 (valeur par défaut de la fonction `mad()` de R), afin que le MAD soit comparable à un écart-type pour des données de distribution normale

    **Modification FASTR :**
    Le module applique `mad()` uniquement aux valeurs égales ou supérieures à la médiane de la formation sanitaire, de sorte que le MAD reflète la dispersion des mois normaux et élevés et ne soit pas tiré vers le bas par de nombreux mois à faible volume. Le MAD est centré sur la médiane de ces valeurs ; le résidu est ensuite mesuré à partir de la médiane globale de la formation sanitaire.

    **Calcul du degré d'aberration :**

    $$
    \text{MAD Residual} = \frac{|\text{volume} - \text{median volume}|}{\text{MAD}}
    $$

    **Classement des valeurs aberrantes :**
    - Si le résidu MAD > 10 (configurable via le paramètre `MADS`), la valeur est signalée comme valeur aberrante selon le MAD (`outlier_mad = 1`)
    - Le résidu utilise la distance absolue : des valeurs très inférieures à la médiane peuvent donc être signalées aussi bien que des valeurs très supérieures
    - Le `outlier_flag` final exige aussi count > 100

    **Exemple :**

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

??? "Détection proportionnelle des valeurs aberrantes"

    Cette méthode repère les mois où une seule observation représente une part anormalement élevée du volume déclaré par la formation sanitaire pour l'indicateur sur les 12 mois précédents.

    **Algorithme :**
    1. Pour chaque formation sanitaire-indicateur-période, additionner les nombres sur les 12 mois glissants se terminant à cette période (fenêtre glissante par formation sanitaire × indicateur)
    2. Calculer la proportion : `pc = monthly_count / window_total` (NA si le total de la fenêtre est 0)
    3. Signaler comme valeur aberrante proportionnelle (`outlier_pc = 1`) si `pc > OUTLIER_PROPORTION_THRESHOLD` (0,8 par défaut)
    4. Le `outlier_flag` final exige aussi count > 100

    **Justification :**
    Une formation sanitaire qui déclare 80 % de son volume des 12 derniers mois en un seul mois signale probablement une erreur de saisie (par exemple une déclaration cumulée au lieu de mensuelle, ou un chiffre de trop). La fenêtre glissante de 12 mois remplace un ancien dénominateur par année civile : une formation sanitaire dont la seule déclaration tombait en début d'année civile était auparavant son propre dénominateur (pc ≈ 1,0) et était signalée à tort.

    **Exemple :**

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

??? "Critères de cohérence des ratios"

    Le module applique des critères définis selon les programmes pour les paires d'indicateurs :

    **Cohérence CPN :**

    $$
    \text{ANC consistency} =
    \begin{cases}
    1, & \frac{\text{ANC1 Volume}}{\text{ANC4 Volume}} \geq 0.95 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interprétation** : davantage de femmes devraient commencer les soins prénatals (CPN1) qu'en achever quatre visites (CPN4). Le ratio attendu est ≥ 0,95, avec une tolérance de 5 % pour les variations des données.

    **Cohérence Penta :**

    $$
    \text{Penta consistency} =
    \begin{cases}
    1, & \frac{\text{Penta1 Volume}}{\text{Penta3 Volume}} \geq 0.95 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interprétation** : davantage d'enfants devraient recevoir Penta1 qu'achever la série de trois doses (Penta3).

    **Cohérence BCG/accouchements :**

    $$
    \text{BCG/delivery consistency} =
    \begin{cases}
    1, & 0.7 \leq \frac{\text{BCG volume}}{\text{Delivery volume}} \leq 1.3 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interprétation** : le BCG est un vaccin administré à la naissance ; le nombre de vaccinations BCG devrait donc être à peu près égal au nombre d'accouchements en établissement. La plage plus large (±30 %) tient compte des nourrissons nés ailleurs qui reçoivent le BCG dans la formation sanitaire, ou des nourrissons nés dans la formation sanitaire qui le reçoivent ailleurs. Lorsque `delivery` n'est pas dans les données, `sba` (accouchements assistés par du personnel qualifié) est utilisé à la place. Cette paire figure dans les sorties de cohérence mais n'est jamais comptée dans le score AQD.

    **Cohérence paludisme** (paire facultative) :

    $$
    \text{Malaria consistency} =
    \begin{cases}
    1, & 0.9 \leq \frac{\text{RDT positive + microscopy positive}}{\text{Confirmed cases treated with ACT}} \leq 1.1 \\
    0, & \text{otherwise}
    \end{cases}
    $$

    **Interprétation** : les cas de paludisme confirmés devraient être à peu près égaux aux cas confirmés traités par CTA, à 10 % près. La paire n'est construite que lorsque `rdt_positive`, `micro_positive` et `confirmed_malaria_treated_with_act` sont tous présents dans les données, et elle n'est utilisée que si **Paires de cohérence utilisées** inclut `malaria`.

    **Détail de mise en œuvre :**
    La cohérence est évaluée au niveau du district ou de la commune (spécifié par `GEOLEVEL`) pour tenir compte des patients qui fréquentent plusieurs formations sanitaires de leur zone pour différents services.

??? "Calcul de la complétude"

    Pour un indicateur donné, au cours d'un mois donné :

    $$
    \text{Completeness} = \frac{\text{Number of reporting facilities}}{\text{Number of expected facilities}} \times 100
    $$

    **Définition des formations sanitaires attendues :**
    Une formation sanitaire est censée déclarer un indicateur si elle a déjà déclaré cet indicateur au cours de la période d'analyse ET n'est pas signalée comme inactive.

    **Définition d'une formation sanitaire inactive :**
    Une formation sanitaire est signalée comme inactive pour les périodes où elle n'a pas déclaré pendant six mois consécutifs ou plus avant sa première déclaration ou après sa dernière déclaration.

    **Exemple :**

    ```
    District has 20 facilities that have ever reported penta1 data in 2024
    In March 2024:
    - 18 facilities submitted penta1 data
    - 2 facilities did not submit (but are not inactive)

    Completeness = 18 / 20 × 100 = 90%
    ```

    **Remarque importante** : un niveau élevé de complétude ne signifie pas nécessairement que le SNIS est représentatif de l'ensemble des services fournis dans le pays, car certains services peuvent être fournis hors des formations sanitaires ou certaines formations sanitaires peuvent ne pas déclarer. Dans les pays où DHIS2 n'enregistre pas les zéros, la complétude des indicateurs peut être sous-estimée s'il y a de nombreuses formations sanitaires à faible volume.

??? "Calcul du score AQD composite"

    Le score AQD combine trois dimensions de la qualité pour un ensemble défini d'indicateurs de base.

    **Scores des composantes :**

    **1. Score complétude-valeurs aberrantes :**

    $$
    \text{Completeness-outlier score} = \frac{\sum (\text{completeness pass} + \text{outlier pass})}{2 \times \text{number of DQA indicators}}
    $$

    **2. Score de cohérence :**

    $$
    \text{Consistency score} = \frac{\text{Number of pairs passing benchmarks}}{\text{Number of available pairs}}
    $$

    La paire BCG/accouchements n'est pas comptée. Lorsqu'aucune paire n'est disponible pour une formation sanitaire-mois, il n'y a pas de score de cohérence et le score AQD moyen est égal au score complétude-valeurs aberrantes.

    **3. Score AQD moyen :**

    $$
    \text{DQA mean} = \frac{\text{Completeness-outlier score} + \text{Consistency score}}{2}
    $$

    **4. Score AQD binaire :**

    $$
    \text{DQA score} =
    \begin{cases}
    1, & \text{if all checks pass (complete, no outliers, consistent)} \\
    0, & \text{if any check fails}
    \end{cases}
    $$

    **Critères de réussite du score binaire :**
    - TOUS les indicateurs AQD doivent être complets (completeness_flag = 1)
    - TOUS les indicateurs AQD doivent être exempts de valeurs aberrantes (outlier_flag = 0)
    - TOUTES les paires de cohérence disponibles, à l'exception de BCG/accouchements, doivent satisfaire aux critères (sconsistency = 1)

    **Exemple de calcul :**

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

### Utilisation des fichiers de sortie

??? "Exemple : résumer le fichier de sortie de l'AQD dans R"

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

### Dépannage

??? "Problème : le module ignore l'analyse de cohérence"

    **Symptômes :**

    - Le journal du module affiche "No valid consistency pairs found"
    - `M1_output_consistency_geo.csv` ne contient que les en-têtes
    - Les scores AQD sont calculés sans la composante de cohérence

    **Cause :** pour chaque paire choisie, au moins un indicateur manque dans les données. Chaque paire a besoin de ses deux indicateurs :

    - `pair_penta` : `penta1` et `penta3`
    - `pair_anc` : `anc1` et `anc4`
    - `pair_delivery` : `bcg` et `delivery` (ou `sba` lorsque `delivery` n'est pas dans les données)
    - `pair_malaria` : `rdt_positive`, `micro_positive` et `confirmed_malaria_treated_with_act`

    **Solutions :**

    1. Dans **Paramètres par défaut des modules**, choisir une combinaison de paires de cohérence dont les indicateurs sont présents dans les données
    2. Vérifier que les indicateurs sont associés aux noms d'indicateurs FASTR attendus lors de l'importation des données
    3. Accepter que l'AQD soit calculée sans la composante de cohérence

??? "Problème : trop de valeurs signalées comme aberrantes"

    **Symptômes :**

    - Une part très élevée de `outlier_flag = 1` dans `M1_output_outliers.csv`
    - Un fichier `M1_output_outlier_list.csv` très long

    **Diagnostic :** les seuils sont peut-être trop sensibles pour le contexte de vos données.

    **Solutions** (toutes dans **Paramètres par défaut des modules**) :

    1. Augmenter **Nombre de MADs** (10 par défaut), par exemple à 15
    2. Augmenter **Seuil de proportion pour la détection des valeurs aberrantes** (0,8 par défaut), par exemple à 0,9
    3. Augmenter **Seuil de comptage minimum pour considération** (100 par défaut), par exemple à 200, pour se concentrer sur les volumes plus importants
    4. Examiner les données : vérifier s'il existe de réels problèmes de qualité qui demandent un nettoyage des données plutôt qu'un ajustement des paramètres

??? "Problème : aucun résultat AQD n'est produit"

    **Symptômes :**

    - `M1_output_dqa.csv` est vide ou ne contient que les en-têtes
    - Le journal du module affiche "Skipping DQA analysis - none of the required indicators found"

    **Cause :** aucun des indicateurs choisis dans **Indicateurs soumis à l'AQD** n'existe dans les données. Le module utilise ceux des indicateurs choisis qui sont présents ; ce problème ne survient donc que lorsqu'aucun ne l'est.

    **Solution :** dans **Paramètres par défaut des modules**, choisir une combinaison qui inclut des indicateurs présents dans les données.

??? "Problème : les ratios de cohérence semblent incorrects"

    **Symptômes :**

    - La plupart des zones échouent aux contrôles de cohérence

    **Diagnostic :** le niveau géographique utilisé pour la cohérence ne convient peut-être pas aux données, par exemple lorsque les zones ne comptent qu'une ou deux formations sanitaires.

    **Solutions :**

    1. Si les zones comptent très peu de formations sanitaires, choisir un niveau supérieur (par exemple `admin_area_2`) dans **Niveau administratif utilisé pour joindre les établissements à la cohérence géographique correspondante**, dans **Paramètres par défaut des modules**
    2. Si les ratios sont généralement inférieurs à 0,95 pour les paires CPN ou Penta, cela peut indiquer de réels problèmes programmatiques (abandons élevés) plutôt que des problèmes de qualité des données
    3. Les plages de référence sont fixées dans le code du module et ne peuvent pas être modifiées dans **Paramètres par défaut des modules**

??? "Problème : les pourcentages de complétude semblent faibles"

    **Symptômes :**

    - Une proportion élevée de `completeness_flag = 0` dans `M1_output_completeness.csv`

    **Diagnostic :** cela peut être légitime (déclarations insuffisantes) ou résulter de la façon dont votre DHIS2 enregistre les valeurs nulles.

    **Points à considérer :**

    1. Si votre DHIS2 n'enregistre pas les zéros, des formations sanitaires à faible volume peuvent paraître incomplètes alors qu'elles n'avaient légitimement aucun service à déclarer
    2. Les pourcentages de complétude doivent être interprétés en contexte : une complétude de 70 % peut être acceptable selon le système de santé

### Notes d'utilisation

??? "Directives d'interprétation"

    **Indicateurs de valeurs aberrantes :**
    - outlier_flag = 1 suggère un problème potentiel de qualité des données, qui demande une vérification
    - Toutes les valeurs aberrantes signalées ne sont pas des erreurs (de vraies campagnes de services peuvent déclencher un signalement)

    **Complétude :**
    - Le % de complétude varie selon le contexte du système de santé
    - 80-90 % ou plus est généralement bon, mais cela dépend du pays
    - L'évolution dans le temps est plus informative que le pourcentage absolu
    - Une faible complétude pour certains indicateurs peut refléter de réelles lacunes de services

    **Cohérence :**
    - sconsistency = 0 peut indiquer un problème de qualité des données OU un problème de performance programmatique (par exemple abandons élevés)
    - Son interprétation demande une connaissance des programmes
    - Les tendances géographiques peuvent aider à distinguer les problèmes systématiques des erreurs aléatoires

    **Scores AQD :**
    - dqa_score = 1 indique que les données ont passé tous les contrôles et peuvent être utilisées sans ajustement
    - dqa_score = 0 demande un examen plus approfondi
    - dqa_mean donne une vue nuancée (0,75 = plutôt bon, 0,25 = plutôt mauvais)

??? "Choisir les sorties à examiner"

    **Pour une première évaluation** :

    - Commencer par les cartes thermiques de synthèse de l'AQD pour repérer les zones et indicateurs qui posent problème
    - Se concentrer sur les indicateurs à volume élevé (CPN1, Penta1, accouchements), qui sont plus fiables
    - Examiner l'évolution de la complétude dans le temps avant les estimations ponctuelles

    **Pour un examen plus approfondi** :

    - Utiliser les fichiers détaillés des valeurs aberrantes pour voir les valeurs signalées
    - Croiser les problèmes de cohérence avec la connaissance des programmes
    - Comparer les tendances entre zones géographiques voisines

    **Ordre de priorité** :

    1. Complétude : détermine si les données représentent l'ensemble de la situation
    2. Valeurs aberrantes : faussent directement les statistiques agrégées
    3. Cohérence : peut indiquer des problèmes systémiques ou des erreurs de saisie

??? "Limites"

    **Limites statistiques** :

    - La détection des valeurs aberrantes fondée sur le MAD suppose des distributions à peu près symétriques
    - Les plages de référence de cohérence sont fixées dans le module et peuvent ne pas convenir à tous les contextes
    - L'évaluation de la complétude nécessite une liste de référence exacte des formations sanitaires

    **Mises en garde pour l'interprétation** :

    - Tous les problèmes signalés ne sont pas des erreurs (les campagnes et les épidémies provoquent de vrais pics)
    - Les échecs de cohérence peuvent refléter des problèmes programmatiques et non de qualité des données
    - Les agrégations géographiques peuvent masquer les variations entre formations sanitaires

    **Exigences relatives aux données** :

    - Au moins 12 mois de données recommandés pour une détection stable des valeurs aberrantes
    - Les identifiants des formations sanitaires doivent être cohérents d'une période à l'autre
    - L'absence d'identifiants géographiques limite l'analyse infranationale

---

<!--
////////////////////////////////////////////////////////////////////
// //
// _____ _ _____ ____ _____ ____ ___ _ _ _____ _ _ //

// | (___ | | | | | | | | |__ | | | | | | \| | | | | \| |//
// \___ \| | | | | | | | __| | | | | | | . . ` | | | | . ` |/
// ____) | |___ _| |_| |_| | |____ | |__| |_| | |\ | | | | |\ |//
// |_____/|_____|_____|____/|______| \____\___/|_| \_| |_| |_| \_|//
// //
// Modifiez les diapositives de l'atelier en dessous de cette ligne //
// //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m4_0 -->
## Pipeline analytique FASTR

![Pipeline analytique w:1000](../resources/diagrams_fr/analytical_pipeline.svg)

FASTR comprend six modules : **Évaluation de la qualité des données**, **Ajustements de la qualité des données**, **Utilisation des services**, **Détection des perturbations**, **Dénominateurs de couverture** et **Estimations de couverture**. Ils évaluent la qualité des données, ajustent les problèmes détectés, analysent les volumes de services, détectent les perturbations, construisent les dénominateurs de population cible, puis estiment la couverture.

<!--
NOTES DU PRÉSENTATEUR :
- Nous allons regarder comment chaque étape fonctionne.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_1 -->
## Approche FASTR de la qualité des données

FASTR adopte une approche multidimensionnelle : **la qualité des données ne doit pas être un obstacle à leur utilisation**. Utiliser les données et en faire un retour est déjà la première étape pour améliorer leur qualité.

- Nous évaluons et ajustons la qualité au niveau des formations sanitaires, à partir des données SNIS via API.
- Nous privilégions les indicateurs à haut volume : les services les plus utilisés donnent des estimations plus stables.
- Nous regardons les variations dans le temps et l'espace plutôt que des estimations ponctuelles précises.
- Nous interprétons les résultats avec les décideurs nationaux, pour que les conclusions mènent à l'action.
<!-- /SLIDE -->

<!-- SLIDE:m4_1b -->
## Raison d'être de l'évaluation de la qualité des données

**Défi :** Les données de routine des formations sanitaires peuvent présenter des limites de qualité :
- Les valeurs rapportées peuvent se situer en dehors des fourchettes plausibles
- Les lacunes dans les rapports affectent la complétude des données
- Il existe des incohérences entre les indicateurs connexes

&nbsp;

**Conséquences :** Les limites de la qualité des données affectent la prise de décision
- Évaluations inexactes des tendances en matière de prestation de services
- Mauvaise identification des domaines nécessitant une intervention
- Affectation sous-optimale des ressources
<!-- /SLIDE -->

<!-- SLIDE:m4_1a -->
<!-- _class: dense-table -->

## La qualité des données en détail

| Domaine : que mesure-t-il ? | Comment l'évaluer ? |
|---|---|
| **Complétude :** les données sont-elles toutes là ? | • Complétude du rapportage : toutes les formations sanitaires ont-elles rapporté ?<br>• Complétude des indicateurs : éléments de données présents ? |
| **Ponctualité :** les données sont-elles soumises à temps ? | • Rapports soumis avant la date limite |
| **Cohérence :** les valeurs sont-elles plausibles ? | • Valeurs aberrantes : extrêmes dans la série<br>• Cohérence dans le temps<br>• Cohérence entre indicateurs liés (par ex. CPN1 ≥ CPN4)<br>• Concordance avec d'autres sources<br>• Cohérence des données de population |
| **Exactitude :** les données reflètent-elles la réalité ? | • Documents sources comparés au SNIS (facteur de vérification des données) |

<!--
NOTES POUR LE PRÉSENTATEUR :
- La complétude des indicateurs regarde les éléments de données eux-mêmes, pas seulement la soumission du formulaire.
- La cohérence dans le temps regarde les tendances du même indicateur d'une période à l'autre.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_1e -->
<!-- _class: compact -->

## Analyse de la qualité : FASTR vs DHIS2

**Objectif de l'évaluation**

- **DHIS2 :** contrôle de routine pour améliorer la qualité dans le temps
- **FASTR :** contrôle au service d'une question politique urgente

**Ajustement de la qualité des données**

- **DHIS2 :** repérer les problèmes et améliorer le rapportage avec les formations sanitaires
- **FASTR :** ajuster l'analyse pour des estimations les plus robustes possibles

**Sélection des indicateurs, mesures et seuils**

- **Indicateurs :** DHIS2 tous ; FASTR ceux d'une analyse
- **Ponctualité :** dans l'AQD de DHIS2, pas dans FASTR
- **Complétude :** DHIS2 rapportage et indicateur ; FASTR indicateur seul

<!--
NOTES DU PRÉSENTATEUR :
- Question complète : en quoi l'analyse de la qualité des données FASTR diffère-t-elle de l'analyse AQD effectuée dans DHIS2 ?
- L'AQD de DHIS2 vise à renforcer la qualité des données de routine dans le temps ; FASTR évalue la qualité pour répondre à une question politique urgente, et ajuste les problèmes pour obtenir les estimations les plus robustes malgré les défis de qualité des données.
- L'objectif de l'évaluation guide le choix des indicateurs, mesures et seuils. DHIS2 permet un tableau de bord AQD pour n'importe quelle sélection d'indicateurs ; FASTR retient les indicateurs utilisés dans une analyse précise.
- La ponctualité compte pour renforcer le rapportage de routine, moins pour analyser les données disponibles aujourd'hui.
- La complétude du rapportage demande si un rapport a été soumis ; la complétude de l'indicateur, si une valeur a été saisie pour un élément de données.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_1f -->
<!-- _class: compact -->

## Analyse de la qualité : FASTR vs DHIS2

**Sélection des indicateurs, mesures et seuils (suite)**

- **Cohérence interne :** l'AQD de DHIS2 a quatre mesures : valeurs aberrantes, cohérence dans le temps, cohérence entre indicateurs liés, et concordance avec les registres (visite sur site). FASTR retient les valeurs aberrantes et les indicateurs liés, vérifiables à distance.
- **Valeurs aberrantes :** FASTR utilise les MAD, DHIS2 les écarts-types. FASTR cherche les valeurs TRÈS aberrantes à ajuster ; DHIS2 signale des valeurs à suivre dans la formation sanitaire.
- **Enquêtes et population :** l'AQD de DHIS2 peut les vérifier ; FASTR les utilise dans l'analyse de couverture.

<!--
NOTES POUR LE PRÉSENTATEUR :
- L'objectif de l'évaluation de la qualité des données guide la sélection des indicateurs, mesures et seuils.
- FASTR retient les valeurs aberrantes et la cohérence entre indicateurs liés car elles comptent pour l'analyse et se font en routine et à distance, sans visite des formations sanitaires.
- FASTR cherche les valeurs aberrantes TRÈS importantes, qui pèsent trop sur l'analyse et seront ajustées. L'AQD de DHIS2 signale des valeurs à suivre dans la formation sanitaire : quelques valeurs correctes signalées par erreur ne posent pas problème, car elles seront vérifiées.
- L'AQD de DHIS2 peut évaluer la concordance avec les enquêtes périodiques en population et la cohérence des données de population qui servent de dénominateur. FASTR traite ces points dans l'analyse de couverture plutôt que dans l'évaluation de la qualité des données.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_2 -->
<!-- _class: compact -->

## Complétude de l'indicateur

**Ce qui est mesuré :** La mesure dans laquelle les formations sanitaires rapportent les indicateurs de base choisis

**Pourquoi c'est important :** Plus elle est élevée et stable, plus les données et les tendances sont fiables.

**Distinction clé :** Complétude de l'indicateur ≠ Complétude du rapportage. Elle porte sur des éléments de données précis, pas seulement sur l'envoi du formulaire mensuel.

**Définition FASTR :** Le pourcentage de formations sanitaires déclarantes chaque mois parmi celles censées déclarer.
- Une formation sanitaire est considérée comme "déclarante" si une valeur non manquante est enregistrée pour l'indicateur et le mois
- Elle est censée déclarer si elle a déclaré un volume pour cet indicateur au moins une fois dans la période analysée
- Six mois consécutifs ou plus sans déclaration au début ou à la fin de sa période : elle est classée **inactive**, pas incomplète (pas encore ouverte, ou fermée)

<!--
**Notes :**
- Un niveau élevé de complétude n'indique pas nécessairement que le SNIS est représentatif de l'ensemble de la prestation de services — certains services peuvent ne pas être fournis dans les formations sanitaires, ou certaines formations sanitaires peuvent ne pas déclarer
- Pour les pays où DHIS2 ne stocke pas les 0, la complétude des indicateurs peut être sous-estimée s'il y a beaucoup de formations sanitaires à faible volume
-->

<!--
PRESENTER NOTES:
- La complétude de l'indicateur mesure dans quelle mesure les formations sanitaires censées déclarer des données sur les indicateurs de base sélectionnés le font effectivement
- Une complétude plus élevée améliore la fiabilité des données, surtout lorsque la complétude est stable dans le temps
- Ceci est différent de la complétude globale du rapportage car on examine la complétude d'éléments de données spécifiques et pas seulement la réception du formulaire mensuel
- Pour l'analyse FASTR, la complétude est définie comme : Le pourcentage de formations sanitaires déclarantes chaque mois par rapport au nombre total de formations sanitaires censées déclarer
- Une formation sanitaire est considérée comme "déclarante" si une valeur non manquante est enregistrée pour l'indicateur et le mois
- Une formation sanitaire est censée déclarer si elle a déclaré un volume quelconque pour cet indicateur au moins une fois au cours de la période analysée, et si elle n'est pas inactive
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_2a -->
## Notes sur la complétude

- Un niveau élevé de complétude n'indique pas nécessairement que le SNIS est représentatif de l'ensemble des prestations de services dans le pays, car certains services peuvent ne pas être délivrés dans les formations sanitaires, ou certaines formations sanitaires peuvent ne pas notifier

- Pour les pays où le système DHIS2 ne stocke pas les zéros, la complétude des indicateurs peut être sous-estimée s'il existe de nombreuses formations sanitaires à faible volume pour un indicateur donné
<!-- /SLIDE -->

<!-- SLIDE:m4_2b -->
<!-- _class: output -->
## Sortie : complétude des indicateurs

<div class="output-layout">
<div class="output-viz">

![Sortie complétude](../../resources/default_outputs/Default_2._Proportion_of_completed_records.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant la complétude par indicateur et par région dans le temps.

**Formule :** Complétude % = (formations sanitaires déclarantes / formations sanitaires attendues) × 100

**Interprétation :** Repérez les lacunes systématiques par région ou indicateur, les tendances à la baisse, ou les motifs saisonniers. Une faible complétude indique des obstacles au rapportage qui demandent attention.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_3 -->
## Valeurs aberrantes

La présence de valeurs aberrantes permet de déterminer si un point de données d'une série de valeurs est extrême (anormalement élevé ou bas) par rapport aux autres points de la série.

Les valeurs aberrantes peuvent être le résultat de changements dans les activités programmatiques (comme une campagne intensifiée) ou peuvent être des problèmes de qualité des données.

Pour l'analyse FASTR, nous identifions les valeurs très éloignées du volume habituel de services déclaré par la formation sanitaire. La plupart des valeurs signalées sont anormalement élevées ; une valeur anormalement basse peut aussi être signalée, mais seulement si le nombre reste supérieur à 100.

<!--
PRESENTER NOTES:
- La présence de valeurs aberrantes examine si un point de données dans une série de valeurs est extrême (anormalement élevé ou bas) par rapport aux autres de la série
- Les valeurs aberrantes peuvent résulter de changements dans les activités programmatiques (comme une campagne intensifiée) ou peuvent être des problèmes de qualité des données
- Pour l'analyse FASTR, les valeurs aberrantes sont les valeurs très éloignées du volume habituel de services déclaré par la formation sanitaire. La plupart des valeurs signalées sont anormalement élevées ; une valeur anormalement basse peut aussi être signalée, mais seulement si le nombre reste supérieur à 100
- Les valeurs aberrantes sont identifiées en évaluant la variation au sein de la formation sanitaire des rapports mensuels pour chaque indicateur
- Une valeur aberrante est définie comme : une valeur qui s'écarte de plus de 10 fois l'écart absolu médian (MAD) de la valeur médiane de la formation sanitaire pour l'indicateur, OU une valeur qui représente plus de 80 % du volume de la formation sanitaire pour cet indicateur sur les 12 mois glissants
- ET pour laquelle : le volume n'est pas manquant et le volume est supérieur à 100
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_3c -->
## Méthodologie de détection des valeurs aberrantes

Les valeurs aberrantes sont identifiées en évaluant la variation au sein de la formation sanitaire des rapports mensuels pour chaque indicateur.

Une valeur aberrante est définie comme :

Une valeur qui s'écarte de plus de **10 fois l'écart absolu médian (MAD)** de la valeur médiane de la formation sanitaire pour l'indicateur (au-dessus ou au-dessous), **OU** une valeur qui représente **plus de 80 %** du volume de la formation sanitaire pour cet indicateur sur les 12 mois glissants

*Le MAD (écart absolu médian, median absolute deviation en anglais) mesure la dispersion d'un jeu de données : c'est la médiane des écarts absolus par rapport à la médiane. Robuste face aux valeurs aberrantes, il exprime la variabilité dans les unités d'origine.*

**ET** pour laquelle :

- Le volume est **non manquant**
- Le volume est **supérieur à 100**

<!--
PRESENTER NOTES:
- Pour l'analyse FASTR, la période considérée pour identifier les valeurs aberrantes en utilisant l'approche MAD couvre l'ensemble du jeu de données. Cela signifie que si le jeu de données comprend cinq ans de données, la valeur médiane pour chaque indicateur sera calculée sur l'ensemble de la période de cinq ans
- Pour l'analyse FASTR, l'approche proportionnelle utilise une fenêtre glissante de 12 mois : le nombre de chaque mois est comparé au total de ce mois et des 11 mois précédents. Au début des données, lorsqu'il y a moins de mois, le total ne couvre que les mois disponibles
- La règle du MAD mesure l'écart à la médiane dans les deux sens : un mois très inférieur au niveau habituel de la formation sanitaire peut donc aussi être signalé. Le seuil de 100 écarte la plupart des mois bas : un mois bas n'est signalé que dans les formations sanitaires dont le volume habituel est élevé
- Les données manquantes d'un système DHIS2 peuvent être dues à l'absence de déclaration ou à la déclaration de zéro service fourni (les zéros ne sont souvent pas stockés dans DHIS2). Nous ne pouvons pas distinguer entre manquant dû à l'absence de déclaration et manquant dû à la déclaration de zéro service. En tant que tel, les valeurs manquantes sont exclues de l'analyse
- Nous restreignons la détection des valeurs aberrantes aux volumes de services supérieurs à 100 car cela aide à se concentrer sur des données significatives, stables et opérationnellement importantes. Cela réduit le bruit dû à la volatilité des petits volumes et se concentre sur les valeurs aberrantes plus impactantes (par exemple, les grands volumes sont susceptibles d'avoir des implications plus significatives sur l'analyse)
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_3a -->
## Investiguer une valeur aberrante signalée

Posez cinq questions avant de décider quoi faire :

| Question | Que rechercher |
|----------|----------------|
| 1. **Erreur de saisie ?** | Faute de frappe, zéro en trop, mauvais champ |
| 2. **Problème de rapportage ?** | Rapports manquants d'autres formations sanitaires qui modifient le total |
| 3. **Événement réel ?** | Campagne, épidémie, nouvelle formation sanitaire |
| 4. **Changement de définition ?** | Indicateur redéfini ou agrégation modifiée |
| 5. **Faut-il l'exclure ?** | Déforme-t-elle le tableau d'ensemble ? |
<!-- /SLIDE -->

<!-- SLIDE:m4_3d -->
<!-- _class: output -->
## Sortie : détection des valeurs aberrantes

<div class="output-layout">
<div class="output-viz">

![Sortie valeurs aberrantes](../../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant la proportion de valeurs signalées comme aberrantes par indicateur et par région.

**Formule :** Valeurs aberrantes % = (valeurs signalées / total des valeurs) × 100

**Interprétation :** Des taux élevés peuvent indiquer des erreurs de saisie ou des événements légitimes comme des campagnes. Examinez les registres des formations sanitaires pour distinguer les deux.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_4 -->
<!-- _class: dense-table -->

## Cohérence entre les indicateurs connexes

FASTR vérifie si les indicateurs liés par une relation prévisible la montrent dans les données rapportées.

<div class="columns-image-right">
<div>

| Paire d'indicateurs | Relation attendue |
|----------------|----------------------|
| CPN1 / CPN4 | Le rapport doit être ≥ 0,95 |
| Penta1 / Penta3 | Le rapport doit être ≥ 0,95 |
| BCG / Accouchement en établissement | Dans les 30 % (≥0,7 et ≤1,3) |
| Paludisme confirmé / Traité par CTA (facultatif) | Dans les 10 % (≥0,9 et ≤1,1) |

</div>
<div>

![Illustration de cohérence h:280](../resources/diagrams_fr/consistency_illustration.svg)

</div>
</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Plus de femmes enceintes devraient avoir une première visite CPN qu'une quatrième.
- Le BCG est un vaccin donné à la naissance : BCG et accouchements en formation sanitaire devraient être à peu près égaux ; la fourchette de 30 % tient compte d'une plus grande variabilité.
- Les vérifications de cohérence examinent les relations logiques : CPN1 doit toujours être ≥ CPN4 (on ne peut pas avoir une 4ème visite sans la 1ère)
- Nous évaluons au niveau du DISTRICT car les patients se déplacent entre les formations sanitaires au sein d'un district
- Exemple : une femme fait sa CPN1 au poste de santé, sa CPN4 à l'hôpital de district - toujours cohérent au niveau du district
- BCG vs accouchements permet une tolérance de 30 % car tous les accouchements n'ont pas lieu dans les formations sanitaires
- La paire BCG/accouchements figure dans les sorties de cohérence mais n'est pas comptée dans le score AQD
- La paire paludisme n'est utilisée que si elle est choisie dans les paramètres et si les indicateurs du paludisme sont dans les données
- Question : Dans votre contexte, les patients cherchent-ils couramment différents services dans différentes formations sanitaires ?
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_4b -->
<!-- _class: two-panel -->

## Pourquoi vérifier au niveau du district ?

<div class="panel-layout">
<div>

Les patients utilisent souvent plusieurs formations sanitaires d'un même district :

- Une femme fait sa **CPN1** au poste de santé voisin et sa **CPN4** au centre de santé
- Un enfant reçoit **Penta1** au dispensaire local et **Penta3** à l'hôpital de district

Au niveau de la formation sanitaire, ces parcours passent inaperçus. Le district donne une image complète de l'utilisation des services.

</div>
<div>

![Cohérence des districts](../resources/diagrams_fr/district_consistency.svg)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_4c -->
<!-- _class: output -->
## Sortie : cohérence interne

<div class="output-layout">
<div class="output-viz">

![Sortie cohérence](../../resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant le pourcentage de districts où les paires d'indicateurs respectent les relations attendues (par ex. CPN1 ≥ CPN4).

**Formule :** Cohérence % = (districts respectant le critère / total des districts) × 100

**Interprétation :** Une faible cohérence peut indiquer des problèmes de flux de données, des doubles comptages, ou un sous-rapportage systématique au niveau du district.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_5 -->
## Score résumé de la qualité des données

Valeurs aberrantes, complétude et cohérence se combinent en un score AQD global (Penta1, CPN1, OPD).

**Deux mesures complémentaires :**

- **Score AQD global :** % de formations sanitaires-mois qui passent **tous** les contrôles. 100 % seulement si tous les indicateurs clés sont complets, sans valeurs aberrantes et cohérents
- **Score AQD moyen :** moyenne du score complétude-valeurs aberrantes et du score de cohérence ; montre les progrès partiels

**Qualité adéquate pour une formation sanitaire-mois :**

- Tous les indicateurs clés sont rapportés
- Aucune valeur n'est signalée comme aberrante
- Les paires disponibles sont cohérentes (Penta1/Penta3, CPN1/CPN4 ; sans la paire BCG/accouchements)
<!-- /SLIDE -->

<!-- SLIDE:m4_5e -->
## Guide d'interprétation rapide

| Plage de score | Ce que cela signifie | Que faire |
|----------------|----------------------|-----------|
| **Au-dessus de 80 %** | Fiable — utiliser en confiance pour l'analyse | Procéder à l'analyse |
| **60-80 %** | Utilisable avec prudence — quelques lacunes de qualité | Noter les limites, investiguer les dimensions faibles |
| **En dessous de 60 %** | Investiguer avant d'utiliser | Identifier quelle dimension (complétude, valeurs aberrantes, cohérence) tire le score vers le bas |
<!-- /SLIDE -->

<!-- SLIDE:m4_5c -->
<!-- _class: output -->
## Sortie : score global de qualité des données

<div class="output-layout">
<div class="output-viz">

![Sortie score AQD](../../resources/default_outputs/Default_5._Overall_DQA_score.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant le pourcentage de formations sanitaires-mois qui passent **tous** les contrôles qualité, par région et par période.

**Score :** Binaire — chaque formation sanitaire-mois est soit adéquate (passe tous les contrôles), soit non. Le pourcentage reflète la part qui passe.

**Interprétation :** Mesure stricte. De faibles scores indiquent que de nombreuses formations sanitaires-mois échouent à au moins un contrôle. À utiliser pour identifier les régions et indicateurs nécessitant une amélioration de la qualité des données.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_5d -->
<!-- _class: output -->
## Sortie : score moyen de qualité des données

<div class="output-layout">
<div class="output-viz">

![Sortie score moyen AQD](../../resources/default_outputs/Default_6._Mean_DQA_score.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant le score AQD moyen par formation sanitaire-mois, par région et par période.

**Score :** Moyenne entre le score complétude-aberrants et le score de cohérence. Varie de 0 % à 100 %.

**Interprétation :** Mesure plus nuancée que le score global. Reflète les progrès partiels — une région peut atteindre 75 % même si tous les contrôles ne passent pas. À utiliser pour suivre l'amélioration dans le temps.

</div>
</div>

<!--
PRESENTER NOTES:
- Le score moyen AQD capte le progrès partiel — utile pour suivre l'amélioration d'un trimestre à l'autre.
- Cela clôt le module AQD. Nous regardons ensuite comment FASTR ajuste pour les problèmes que ce module met en lumière.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_6 -->
## Module AQD : paramètres de configuration

- **Seuil de proportion pour la détection des valeurs aberrantes** : seuil de contribution proportionnelle pour signaler une formation sanitaire-mois comme aberrante
- **Seuil de comptage minimum pour considération** : volume minimum pour qu'une formation sanitaire-mois soit considérée comme aberrante
- **Nombre de MADs** : une valeur est aberrante si elle s'écarte de plus de X écarts absolus médians (MAD) de la médiane de la formation sanitaire pour l'indicateur
- **Indicateurs soumis à l'AQD** : indicateurs évalués pour les valeurs aberrantes et la complétude, inclus dans le score AQD
- **Paires de cohérence utilisées** : paires d'indicateurs utilisées pour la cohérence (fourchettes de ratios fixées dans le module)
- **Niveau administratif utilisé pour joindre les établissements à la cohérence géographique correspondante** : niveau administratif où la cohérence est évaluée (admin_area_3 par défaut)

<!--
NOTES POUR LE PRÉSENTATEUR :
- Un administrateur définit ces paramètres dans **Paramètres par défaut des modules** (sous **Résultats**) ; ils s'appliquent à tous les paquets de résultats générés ensuite
- Les valeurs par défaut fonctionnent bien pour la plupart des contextes mais peuvent être personnalisées
- Le multiplicateur MAD de 10 est conservateur - ne signale que les valeurs aberrantes extrêmes
- Le comptage minimum de 100 empêche les formations sanitaires à faible volume d'être trop signalées
- Les paires de cohérence peuvent être modifiées en fonction des indicateurs que vous analysez
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s0 -->
## Pipeline analytique FASTR

![Pipeline analytique w:1000](../resources/diagrams_fr/analytical_pipeline.svg)

FASTR comprend six modules : **Évaluation de la qualité des données**, **Ajustements de la qualité des données**, **Utilisation des services**, **Détection des perturbations**, **Dénominateurs de couverture** et **Estimations de couverture**. Ils évaluent la qualité des données, ajustent les problèmes détectés, analysent les volumes de services, détectent les perturbations, construisent les dénominateurs de population cible, puis estiment la couverture.

<!--
NOTES DU PRÉSENTATEUR :
- Nous allons regarder comment chaque étape fonctionne.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s1b -->
## Approche FASTR de la qualité des données

FASTR adopte une approche multidimensionnelle : **la qualité des données ne doit pas être un obstacle à leur utilisation**.

- Évaluer la qualité des données au niveau des formations sanitaires
- Privilégier les indicateurs à haut volume, aux estimations plus stables
- Regarder la variation dans le temps et l'espace plutôt que les estimations ponctuelles
- Interpréter les résultats en collaboration avec les décideurs nationaux

**Utiliser les données et en faire un retour est la première étape pour améliorer leur qualité.**
<!-- /SLIDE -->

<!-- SLIDE:m4_s2 -->
## Raison d'être de l'évaluation de la qualité des données

Avant d'analyser, FASTR vérifie si les données sont fiables — comme un comptable qui vérifie les chiffres avant de préparer un rapport.

**Défi :** Les données de routine des formations sanitaires peuvent contenir des limites de qualité :
- Valeurs déclarées en dehors des fourchettes plausibles
- Lacunes de rapportage affectant la complétude
- Incohérences entre indicateurs connexes

**Conséquences :** Ces limites peuvent fausser la prise de décision :
- Évaluation inexacte des tendances de prestation de services
- Mauvaise identification des zones nécessitant une intervention
- Allocation sous-optimale des ressources
<!-- /SLIDE -->

<!-- SLIDE:m4_s2b -->
## Objectifs de l'évaluation de la qualité des données

**Objectif 1 : Permettre l'ajustement analytique**
L'évaluation systématique permet des ajustements ciblés, améliorant l'utilité des données du SNIS pour la prise de décision fondée sur des données probantes.

**Objectif 2 : Surveiller les tendances de qualité des données**
- Éclairer la sélection des indicateurs basée sur les profils de qualité
- Orienter les interventions ciblées et la supervision de soutien
- Évaluer l'efficacité des initiatives d'amélioration au fil du temps
<!-- /SLIDE -->

<!-- SLIDE:m4_s3 -->
<!-- _class: compact -->

## Complétude de l'indicateur

Les formations censées déclarer un indicateur le font-elles ? On regarde les éléments de données, pas seulement l'envoi du formulaire mensuel.

**Définition :** Pourcentage de formations sanitaires déclarantes chaque mois par rapport à celles censées déclarer.
- « Déclarante » : valeur non manquante pour l'indicateur ce mois-là
- « Censée déclarer » : a déclaré un volume pour cet indicateur au moins une fois dans la période analysée

Une complétude plus élevée et stable améliore la fiabilité des données.

<div class="highlight">

**Notes sur la complétude :**

- Une complétude élevée ne veut pas dire que le SNIS couvre tous les services : certains sont fournis ailleurs, et des formations ne déclarent pas.
- Si DHIS2 ne stocke pas les zéros, la complétude peut être sous-estimée quand beaucoup de formations ont de faibles volumes.

</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s3a -->
<!-- _class: output -->
## Sortie de la complétude de l'indicateur

<div class="output-layout">
<div class="output-viz">

![Sortie complétude](../resources/default_outputs/Default_2._Proportion_of_completed_records.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant la complétude par indicateur et région au fil du temps.

**Formule :** % Complétude = (formations sanitaires déclarantes / formations sanitaires attendues) × 100

**Interprétation :** Recherchez les lacunes systématiques par région ou indicateur, les tendances à la baisse ou les schémas saisonniers. Une faible complétude suggère des obstacles au rapportage nécessitant attention.

</div>
</div>

<!--
PRESENTER NOTES:
- Parcourez la heatmap : les lignes sont les indicateurs, les colonnes sont les périodes
- L'intensité de la couleur montre le niveau de complétude - plus foncé = plus complet
- Soulignez les schémas éventuels : baisses saisonnières ? Indicateurs spécifiques avec des problèmes ?
- Insistez : nous examinons la complétude de l'indicateur, pas la soumission du formulaire
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s3b -->
## Détection des valeurs aberrantes

Les valeurs aberrantes sont des valeurs très éloignées du volume de rapportage habituel d'une formation sanitaire, le plus souvent des valeurs anormalement **élevées**. Elles peuvent résulter d'erreurs de saisie de données ou de véritables changements programmatiques (ex. campagnes).

**Note :** le contrôle mesure l'écart à la médiane dans les deux sens : une valeur anormalement basse peut donc aussi être signalée, mais seulement si le nombre reste supérieur à 100. La plupart des mois bas sont sous ce seuil et ne sont pas signalés.

**Comment les valeurs aberrantes sont identifiées :** Pour chaque formation sanitaire et indicateur, nous évaluons la variation au sein de la formation des rapports mensuels. Une valeur est signalée si elle s'écarte significativement du schéma typique de la formation sanitaire (en utilisant des seuils statistiques basés sur l'écart absolu médian).

*Le MAD (écart absolu médian, median absolute deviation en anglais) mesure la dispersion d'un jeu de données : c'est la médiane des écarts absolus par rapport à la médiane. Robuste face aux valeurs aberrantes, il exprime la variabilité dans les unités d'origine.*

<!--
PRESENTER NOTES:
- La présence de valeurs aberrantes examine si un point de données dans une série de valeurs est extrême (anormalement élevé ou bas) par rapport aux autres de la série
- Les valeurs aberrantes peuvent résulter de changements dans les activités programmatiques (comme une campagne intensifiée) ou peuvent être des problèmes de qualité des données
- Pour l'analyse FASTR, les valeurs aberrantes sont les valeurs très éloignées du volume habituel de services déclaré par la formation sanitaire. La plupart des valeurs signalées sont anormalement élevées ; une valeur anormalement basse peut aussi être signalée, mais seulement si le nombre reste supérieur à 100
- Les valeurs aberrantes sont identifiées en évaluant la variation au sein de la formation sanitaire des rapports mensuels pour chaque indicateur
- Une valeur aberrante est définie comme : une valeur qui s'écarte de plus de 10 fois l'écart absolu médian (MAD) de la valeur médiane de la formation sanitaire pour l'indicateur, OU une valeur qui représente plus de 80 % du volume de la formation sanitaire pour cet indicateur sur les 12 mois glissants
- ET pour laquelle : le volume n'est pas manquant et le volume est supérieur à 100
- Pour l'analyse FASTR, la période considérée pour identifier les valeurs aberrantes en utilisant l'approche MAD couvre l'ensemble du jeu de données. Cela signifie que si le jeu de données comprend cinq ans de données, la valeur médiane pour chaque indicateur sera calculée sur l'ensemble de la période de cinq ans
- Pour l'analyse FASTR, l'approche proportionnelle utilise une fenêtre glissante de 12 mois : le nombre de chaque mois est comparé au total de ce mois et des 11 mois précédents. Au début des données, lorsqu'il y a moins de mois, le total ne couvre que les mois disponibles
- La règle du MAD mesure l'écart à la médiane dans les deux sens : un mois très inférieur au niveau habituel de la formation sanitaire peut donc aussi être signalé. Le seuil de 100 écarte la plupart des mois bas : un mois bas n'est signalé que dans les formations sanitaires dont le volume habituel est élevé
- Les données manquantes d'un système DHIS2 peuvent être dues à l'absence de déclaration ou à la déclaration de zéro service fourni (les zéros ne sont souvent pas stockés dans DHIS2). Nous ne pouvons pas distinguer entre manquant dû à l'absence de déclaration et manquant dû à la déclaration de zéro service. En tant que tel, les valeurs manquantes sont exclues de l'analyse
- Nous restreignons la détection des valeurs aberrantes aux volumes de services supérieurs à 100 car cela aide à se concentrer sur des données significatives, stables et opérationnellement importantes. Cela réduit le bruit dû à la volatilité des petits volumes et se concentre sur les valeurs aberrantes plus impactantes (par exemple, les grands volumes sont susceptibles d'avoir des implications plus significatives sur l'analyse)
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s3bb -->
<!-- _class: output -->
## Sortie de la détection des valeurs aberrantes

<div class="output-layout">
<div class="output-viz">

![Sortie valeurs aberrantes](../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant la proportion de valeurs signalées comme aberrantes par indicateur et région.

**Formule :** % Valeurs aberrantes = (valeurs signalées / total des valeurs) × 100

**Interprétation :** Des taux élevés peuvent indiquer des erreurs de saisie de données ou des événements légitimes comme des campagnes. Examinez les registres des formations sanitaires pour distinguer les deux.

</div>
</div>

<!--
PRESENTER NOTES:
- La présence de valeurs aberrantes examine si un point de données dans une série de valeurs est extrême (anormalement élevé ou bas) par rapport aux autres de la série
- Les valeurs aberrantes peuvent résulter de changements dans les activités programmatiques (comme une campagne intensifiée) ou peuvent être des problèmes de qualité des données
- Pour l'analyse FASTR, les valeurs aberrantes sont les valeurs très éloignées du volume habituel de services déclaré par la formation sanitaire. La plupart des valeurs signalées sont anormalement élevées ; une valeur anormalement basse peut aussi être signalée, mais seulement si le nombre reste supérieur à 100
- Les valeurs aberrantes sont identifiées en évaluant la variation au sein de la formation sanitaire des rapports mensuels pour chaque indicateur
- Une valeur aberrante est définie comme : une valeur qui s'écarte de plus de 10 fois l'écart absolu médian (MAD) de la valeur médiane de la formation sanitaire pour l'indicateur, OU une valeur qui représente plus de 80 % du volume de la formation sanitaire pour cet indicateur sur les 12 mois glissants
- ET pour laquelle : le volume n'est pas manquant et le volume est supérieur à 100
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s4 -->
<!-- _class: compact -->
## Cohérence interne

FASTR vérifie que les indicateurs liés gardent la relation attendue :

| Paire d'indicateurs | Relation attendue |
|----------------|----------------------|
| CPN1/CPN4 | Rapport d'au moins 0,95 |
| Penta1/Penta3 | Rapport d'au moins 0,95 |
| BCG/Accouchement en établissement | Rapport dans les 30 % (≥0,7 et ≤1,3) |

Le BCG est donné à la naissance : BCG et accouchements devraient être égaux ; la relation varie plus, d'où 30 %.

FASTR vérifie au **niveau du district** : une femme peut faire sa CPN1 au poste de santé et sa CPN4 à l'hôpital de district.

<!--
NOTES DU PRÉSENTATEUR :
- Les premières visites CPN doivent toujours dépasser les quatrièmes.
- Les patients consultent souvent différentes formations sanitaires d'un même district ; l'évaluation au niveau du district tient compte de ces déplacements.
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s4b -->
<!-- _class: output -->
## Sortie de la cohérence interne

<div class="output-layout">
<div class="output-viz">

![Sortie cohérence](../resources/default_outputs/Default_4._Proportion_of_sub-national_areas_meeting_consistency_criteria.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant le % de districts où les paires d'indicateurs respectent les relations attendues (ex. CPN1 ≥ CPN4).

**Formule :** % Cohérence = (districts respectant les critères / total des districts) × 100

**Interprétation :** Une faible cohérence peut indiquer des problèmes de flux de données, des doubles comptages ou une sous-déclaration systématique au niveau du district.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s5 -->
<!-- _class: compact -->

## Score résumé de la qualité des données

Valeurs aberrantes, complétude et cohérence se combinent en un score AQD global (Penta1, CPN1, OPD).

**Deux mesures complémentaires :**

- **Score AQD global :** % de formations sanitaires-mois qui passent **tous** les contrôles. 100 % seulement si tous les indicateurs clés sont complets, sans valeurs aberrantes et cohérents
- **Score AQD moyen :** moyenne du score complétude-valeurs aberrantes et du score de cohérence ; montre les progrès partiels

**Qualité adéquate pour une formation sanitaire-mois :**

- Tous les indicateurs clés sont rapportés
- Aucune valeur n'est signalée comme aberrante
- Les paires disponibles sont cohérentes (Penta1/Penta3, CPN1/CPN4 ; sans la paire BCG/accouchements)

<!--
NOTES POUR LE PRÉSENTATEUR :
- Guide rapide : au-dessus de 80 % = fiable pour l'analyse ; 60-80 % = utilisable avec prudence ; en dessous de 60 % = investiguer avant d'utiliser.
- Essayez : vérifiez le score AQD de votre région. Est-il au-dessus ou en dessous de 80 % ? Si en dessous, quelle dimension le tire vers le bas ?
- Le score AQD global est strict : tout ou rien. Un seul contrôle échoué = 0%
- Le score AQD moyen est plus nuancé : montre à quel point les formations sanitaires sont proches de répondre à tous les critères
- Exemple : si le score complétude-valeurs aberrantes est 1.0 mais la cohérence est 0.5, AQD moyen = 0.75 (75%)
- Utilisez le score global pour identifier les zones problématiques ; utilisez le score moyen pour suivre les améliorations
- Cela complète le module AQD - ensuite nous verrons comment ajuster pour ces problèmes
-->
<!-- /SLIDE -->

<!-- SLIDE:m4_s5b -->
<!-- _class: output -->
## Sortie du score global de qualité des données

<div class="output-layout">
<div class="output-viz">

![Sortie score AQD](../resources/default_outputs/Default_5._Overall_DQA_score.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant le pourcentage de formations sanitaires-mois qui passent **tous** les contrôles de qualité, par région et par période.

**Score :** Binaire — chaque formation sanitaire-mois est soit adéquate (passe tous les contrôles) soit non. Le pourcentage reflète la part qui réussit.

**Interprétation :** Une mesure stricte. Des scores bas indiquent que de nombreuses formations sanitaires-mois échouent à au moins un contrôle. Utilisez ceci pour identifier les régions et indicateurs nécessitant une amélioration.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m4_s5c -->
<!-- _class: output -->
## Sortie du score AQD moyen

<div class="output-layout">
<div class="output-viz">

![Score AQD moyen](../resources/default_outputs/Default_6._Mean_DQA_score.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant le score AQD moyen des formations sanitaires-mois, par région et par période.

**Score :** Moyenne du score complétude-valeurs aberrantes et du score de cohérence. Varie de 0% à 100%.

**Interprétation :** Une mesure plus nuancée que le score global. Capture les progrès partiels — une région peut obtenir 75% même si tous les contrôles ne sont pas réussis. Utilisez ceci pour suivre les améliorations au fil du temps.

</div>
</div>
<!-- /SLIDE -->
