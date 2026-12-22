<!-- AUTO-TRANSLATED from 05_data_quality_adjustment.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Ajustement de la qualité des données

## Contexte et objectif

### Objectif du module

Le module Ajustements de la qualité des données s'attaque à deux limitations courantes des données de routine des formations sanitaires : les valeurs extrêmes résultant d'erreurs de déclaration ou de saisie des données (**valeurs aberrantes**) et les lacunes résultant d'une déclaration incomplète (**données manquantes**). Plutôt que d'exclure les observations concernées, le module remplace ces valeurs par des estimations statistiquement dérivées, fondées sur les profils de déclaration historiques de chaque formation sanitaire.

Le processus d'ajustement applique des méthodes de lissage des séries temporelles qui s'appuient sur les tendances et la saisonnalité observées dans les données au niveau de la formation sanitaire. Les moyennes mobiles et les profils historiques propres à chaque formation sanitaire sont utilisés pour corriger les valeurs anormales tout en préservant les tendances sous-jacentes de la prestation de services.

Pour favoriser la transparence et la flexibilité analytique, le module génère quatre ensembles de données parallèles : données non ajustées, données avec corrections des valeurs aberrantes uniquement, données avec imputation des valeurs manquantes uniquement, et données avec les deux ajustements appliqués. Cela permet aux utilisateurs d'évaluer la sensibilité des résultats aux différentes hypothèses de qualité des données et de sélectionner l'ensemble de données le plus approprié à leur objectif analytique.

### Justification analytique

Les données de routine du système national d'information sanitaire (SNIS) contiennent souvent des erreurs de déclaration et des lacunes qui peuvent fausser les tendances observées et masquer les schémas sous-jacents de la prestation de services. Les valeurs extrêmes peuvent créer des pics artificiels dans les volumes de services, tandis que les rapports incomplets peuvent entraîner des baisses apparentes qui reflètent des problèmes de qualité des données plutôt que de véritables changements dans la prestation de services. Ces limites sont particulièrement importantes lorsque les données du SNIS sont utilisées pour le suivi des performances, la comparaison entre unités géographiques ou l'analyse des tendances.

En traitant systématiquement les valeurs aberrantes et les données manquantes avant l'analyse, ce module améliore la cohérence et l'interprétabilité des données du SNIS. Cela permet de s'assurer que les résultats analytiques ultérieurs reposent sur les tendances observées de la prestation de services plutôt que sur des artefacts introduits par la variabilité des rapports ou les contraintes liées à la qualité des données.

### Points clés

| Composante | Détails |
|-----------|---------|
| **Entrées** | Données brutes du SNIS (`hmis_ISO3.csv`)<br>Indicateurs de valeurs aberrantes du module Évaluation de la qualité des données (`M1_output_outliers.csv`)<br>Indicateurs de complétude du module Évaluation de la qualité des données (`M1_output_completeness.csv`) |
| **Sorties** | Données ajustées au niveau de la formation sanitaire (`M2_adjusted_data.csv`)<br>Données agrégées sous-nationales (`M2_adjusted_data_admin_area.csv`)<br>Données agrégées nationales (`M2_adjusted_data_national.csv`)<br>Métadonnées d'exclusion (`M2_low_volume_exclusions.csv`) |
| **Objectif** | Remplacer les valeurs aberrantes et compléter les données manquantes à l'aide des profils historiques propres à chaque formation sanitaire ; quatre scénarios d'ajustement sont produits (aucun, valeurs aberrantes uniquement, complétude uniquement, les deux) |

---

## Flux de travail analytique

### Aperçu des étapes analytiques

Le module applique un processus standardisé en plusieurs étapes pour ajuster les données de routine des formations sanitaires tout en préservant les tendances sous-jacentes de la prestation de services :

**Étape 1 : Chargement et préparation des données**
Le module intègre trois entrées : les volumes de services déclarés au niveau de la formation sanitaire (`hmis_ISO3.csv`), les indicateurs de valeurs aberrantes identifiant les valeurs anormales (`M1_output_outliers.csv` du module Évaluation de la qualité des données) et les indicateurs de complétude signalant les mois pour lesquels la déclaration est incomplète (`M1_output_completeness.csv` du module Évaluation de la qualité des données). Les indicateurs pour lesquels l'ajustement n'est pas approprié (tout indicateur dont le nom contient `death`, `still_birth` ou `stillbirth`, sans tenir compte de la casse) sont identifiés et exclus des étapes d'ajustement ultérieures.

**Étape 2 : Identifier les indicateurs à faible volume**
Avant d'appliquer tout ajustement, chaque indicateur est évalué pour s'assurer qu'il présente un volume suffisant. Les indicateurs qui n'atteignent jamais 100 événements déclarés au cours d'un mois sur l'ensemble de la série chronologique (`count >= 100`) sont signalés et exclus de l'ajustement, car les méthodes statistiques de lissage n'ont pas de sens pour des indicateurs dont les volumes restent faibles. La liste des indicateurs à faible volume exclus est enregistrée dans `M2_low_volume_exclusions.csv`.

**Étape 3 : Ajuster les valeurs aberrantes**
Pour les observations signalées comme aberrantes, le module estime les valeurs de remplacement à partir des profils historiques de déclaration de la formation sanitaire elle-même. Un ensemble hiérarchique de méthodes est appliqué séquentiellement :

- Moyenne mobile centrée sur sept mois (le mois lui-même, avec les trois mois précédents et les trois mois suivants)

- Moyenne mobile prospective sur sept mois (le mois et les six mois suivants)

- Moyenne mobile rétrospective sur sept mois (le mois et les six mois précédents)

Une moyenne mobile n'est utilisée que si au moins trois des sept mois ont des valeurs valides.

- Même mois civil de l'année précédente

- Moyenne historique propre à la formation sanitaire

**Étape 4 : Remplir les données manquantes et incomplètes**
Pour les mois identifiés comme manquants ou incomplets, les valeurs sont imputées selon la même séquence que pour l'ajustement des valeurs aberrantes : moyennes mobiles centrée, prospective et rétrospective, puis même mois de l'année précédente, puis moyenne de la formation sanitaire. Cette approche évite les chutes artificielles à zéro causées par des lacunes temporaires dans les rapports, tout en maintenant la cohérence avec les tendances propres à la formation sanitaire.

Seuls les mois compris dans la période de déclaration active d'une formation sanitaire sont remplis. Les mois où la formation sanitaire était inactive (six mois manquants consécutifs ou plus avant sa première déclaration ou après sa dernière déclaration) et les indicateurs que la formation sanitaire n'a jamais déclarés ne sont pas remplis, car ils ne figurent pas dans la sortie de complétude du module Évaluation de la qualité des données.

**Étape 5 : Créer plusieurs scénarios**
Pour favoriser la transparence et l'analyse de sensibilité, le module produit quatre ensembles de données parallèles :

- Données non ajustées (valeurs déclarées originales)

- Données avec ajustement des valeurs aberrantes uniquement

- Données avec ajustement des déclarations manquantes ou incomplètes uniquement

- Données avec ajustement des valeurs aberrantes et de la complétude

**Étape 6 : Agrégation aux niveaux géographiques**
Après ajustement, les données au niveau de la formation sanitaire sont agrégées aux niveaux sous-national et national. Tous les scénarios d'ajustement sont conservés à chaque niveau géographique, ce qui permet une analyse à différentes échelles administratives.

**Étape 7 : Exportation des résultats**
Le module génère des fichiers de sortie structurés pour les ensembles de données au niveau de la formation sanitaire, au niveau sous-national et au niveau national, ainsi qu'un fichier de métadonnées documentant les indicateurs exclus de l'ajustement et les raisons de leur exclusion.

### Diagramme de flux de travail

<iframe src="../../resources/diagrams/mod2_workflow_FR.html" width="100%" height="800" style="border : 1px solid #ccc ; border-radius : 4px ;" title="Ajustements de la qualité des données : flux de travail interactif"></iframe>

### Points de décision clés

**Identification des valeurs sujettes à ajustement**

Le module applique des ajustements à deux catégories d'observations :

- Les valeurs signalées comme aberrantes par les procédures de détection statistique mises en œuvre dans le module Évaluation de la qualité des données
- Les valeurs correspondant aux mois identifiés comme incomplets ou manquants en raison de lacunes dans les déclarations, dans la période de déclaration active de la formation sanitaire

Les mois où une formation sanitaire était inactive, et les indicateurs qu'une formation sanitaire n'a jamais déclarés, ne sont pas remplis. Il faut en tenir compte en lisant les volumes ajustés pour la complétude : une formation sanitaire qui a cessé de déclarer pendant six mois ou plus à la fin de la série n'ajoute rien pour ces mois.

Certains indicateurs sont explicitement exclus de l'ajustement :

- Les indicateurs de mortalité et de mortinaissance (tout `indicator_common_id` dont le nom contient `death`, `still_birth` ou `stillbirth`, sans tenir compte de la casse, ce qui couvre les décès d'enfants de moins de cinq ans, les décès maternels, les décès néonatals, les mortinaissances, etc.), car ils représentent des événements discrets pour lesquels le lissage ou l'imputation ne sont pas appropriés
- Les indicateurs à faible volume qui n'atteignent jamais 100 événements déclarés au cours d'un mois, pour lesquels l'ajustement statistique n'a pas de sens

**Sélection du scénario d'ajustement**

Le module génère quatre scénarios d'ajustement pour tenir compte des différents contextes analytiques et des conditions de qualité des données :

- **Aucun ajustement** : conserve les valeurs déclarées ; convient aux exercices de validation ou aux contextes où la qualité des données est jugée élevée
- **Ajustement des valeurs aberrantes uniquement** : applique des corrections lorsque des valeurs extrêmes sont présentes mais que la complétude de la déclaration est par ailleurs stable
- **Ajustement de la complétude uniquement** : corrige les lacunes de déclaration tout en préservant les valeurs déclarées pour les périodes où les données sont complètes
- **Ajustement des valeurs aberrantes et de la complétude** : applique les deux corrections lorsque la qualité des données présente des limites dans les deux dimensions

### Traitement des données et résultats

**Structure d'entrée**
Le module reçoit les volumes de services mensuels au niveau de la formation sanitaire ainsi que les indicateurs de qualité des données générés par le module Évaluation de la qualité des données, y compris les indicateurs de valeurs aberrantes et le statut de complétude. Chaque combinaison formation sanitaire–indicateur–mois est traitée comme une observation distincte en vue d'un éventuel ajustement.

**Application des ajustements**
Selon le scénario sélectionné, des comptes de services ajustés sont générés. Les observations signalées comme aberrantes sont remplacées par des valeurs dérivées de moyennes historiques propres à la formation sanitaire, en excluant les périodes anormales. Pour les mois où la déclaration est incomplète ou manquante, les valeurs sont imputées à l'aide des profils historiques de la formation sanitaire afin de maintenir la continuité de la série temporelle.

**Génération d'ensembles de données parallèles**
Quatre versions parallèles des comptes ajustés sont produites : valeurs non ajustées, valeurs ajustées pour les valeurs aberrantes, valeurs ajustées pour la complétude, et valeurs avec les deux ajustements appliqués. Cette structure permet aux analyses en aval d'évaluer explicitement la sensibilité aux différentes hypothèses de qualité des données.

**Agrégation et structure des sorties**
Les données ajustées au niveau de la formation sanitaire sont agrégées aux niveaux du district, sous-national et national, en conservant les quatre scénarios d'ajustement. Chaque enregistrement de sortie comprend l'unité géographique, l'indicateur, la période et les comptes de services correspondants pour chaque scénario, ce qui permet une analyse flexible selon les cas d'utilisation et les objectifs analytiques.

### Résultats de l'analyse et visualisation

L'analyse FASTR génère quatre principaux résultats visuels comparant les volumes de services avant et après les ajustements :

**1. Impact de l'ajustement des valeurs aberrantes**

Tableau en carte de chaleur (**Tableau d'impact de l'ajustement des valeurs aberrantes**) montrant la variation en pourcentage du volume de services due à l'ajustement des valeurs aberrantes, par indicateur et par zone géographique.

![Variation en pourcentage du volume due à l'ajustement des valeurs aberrantes.](../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

**2. Impact de l'ajustement de la complétude**

Tableau en carte de chaleur (**Tableau d'impact de l'ajustement de complétude**) montrant la variation en pourcentage du volume de services due à l'ajustement de la complétude (données manquantes), par indicateur et par zone géographique.

![Variation en pourcentage du volume due à l'ajustement de la complétude.](../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

**3. Impact de l'ajustement combiné**

Tableau en carte de chaleur (**Tableau d'impact de l'ajustement combiné**) montrant la variation en pourcentage du volume de services lorsque les ajustements des valeurs aberrantes et de la complétude sont tous deux appliqués.

![Variation en pourcentage du volume due aux ajustements des valeurs aberrantes et de la complétude.](../resources/default_outputs/Default_3._Percent_change_in_volume_due_to_both_outlier_and_completeness_adjustment.png)

**4. Comparaison des ajustements de qualité des données**

Graphique linéaire comparant le volume annuel de services selon chacun des quatre scénarios (volume déclaré, ajusté pour les valeurs aberrantes, ajusté pour la complétude, ajusté pour les valeurs aberrantes et la complétude), avec un panneau par indicateur.

**Guide d'interprétation**

Pour toutes les cartes de chaleur (résultats 1 à 3) :

- **Lignes** : zones géographiques (zones/régions)
- **Colonnes** : indicateurs de santé
- **Valeurs** : ampleur de la variation du volume de services après ajustement, en proportion du volume déclaré : |non ajusté − ajusté| / non ajusté. La valeur n'est jamais négative : elle indique de combien le volume a changé, pas dans quel sens

Pour la carte de chaleur de l'ajustement des valeurs aberrantes (résultat 1) :

- Le remplacement des valeurs aberrantes diminue généralement le volume, car la plupart des valeurs signalées sont anormalement élevées
- Des valeurs proches de zéro indiquent que peu de valeurs aberrantes ont été détectées

Pour la carte de chaleur de l'ajustement de la complétude (résultat 2) :

- Le remplissage des mois manquants augmente le volume
- Des valeurs proches de zéro indiquent que la déclaration était déjà complète

Pour la carte de chaleur de l'ajustement combiné (résultat 3) :

- Montre l'ampleur de la variation nette après les deux ajustements
- L'étape des valeurs aberrantes diminue généralement le volume et l'étape de complétude l'augmente, de sorte que les deux peuvent se compenser en partie. Une petite valeur ne signifie pas toujours qu'il y a eu peu d'ajustements ; comparer avec les résultats 1 et 2

Pour le graphique de comparaison (résultat 4) :

- Montre le sens de chaque ajustement : si chaque courbe ajustée se situe au-dessus ou au-dessous du volume déclaré

---

## Référence détaillée

### Paramètres de configuration

**Le module Ajustements de la qualité des données n'a aucun paramètre dans les Paramètres par défaut des modules** : les ajustements s'exécutent avec la même logique interne pour chaque paquet de résultats. Les paramètres documentés ci-dessous sont codés en dur dans le module et sont décrits ici à des fins de transparence, et non de configuration.

??? "Indicateurs exclus (codé en dur)"

    Certains indicateurs sont exclus de tous les ajustements en raison de leur caractère sensible. L'exclusion se fait par une expression régulière insensible à la casse appliquée à `indicator_common_id` :

    ```r
    EXCLUDED_PATTERN <- "death|still_?birth"
    ```

    Ce motif correspond à tout indicateur dont le nom contient `death` (par exemple `u5_deaths`, `maternal_deaths`, `neonatal_deaths`), `still_birth` ou `stillbirth`. Pour ces indicateurs, le `count` brut original est conservé dans toutes les colonnes de scénarios (`count_final_none`, `count_final_outliers`, `count_final_completeness`, `count_final_both`).

    **Justification** : les comptes de décès et de mortinaissances ne doivent pas être lissés ou imputés, car ils représentent des événements discrets qui peuvent présenter une véritable variation temporelle. Leur ajustement pourrait masquer d'importantes tendances épidémiologiques ou des signaux d'épidémie.

??? "Exclusions pour faible volume (codé en dur)"

    Les indicateurs sont également exclus automatiquement de l'**ajustement** si aucune observation mensuelle d'une formation sanitaire n'atteint jamais 100 (`count >= 100`) dans l'ensemble des données. Cela évite des ajustements statistiques sans signification sur des indicateurs dont les comptes restent faibles. Pour les indicateurs à faible volume exclus, le `count` brut est conservé dans les quatre colonnes de scénarios, comme pour les indicateurs de mortalité et de mortinaissance exclus.

    **Logique d'exclusion** :

    ```r
    low_volume_check <- raw_data[, .(has_volume = any(count >= 100, na.rm = TRUE)),
                                 by = indicator_common_id]
    low_volume_check[, low_volume_exclude := !has_volume]
    LOW_VOLUME_INDICATORS <- low_volume_check[has_volume == FALSE, indicator_common_id]
    ```

    La liste complète (avec un indicateur `low_volume_exclude` TRUE/FALSE par indicateur) est enregistrée dans `M2_low_volume_exclusions.csv` à des fins de transparence.

??? "Configuration de la fenêtre mobile (codé en dur)"

    Le module utilise une **fenêtre de 7 mois** pour toutes les moyennes mobiles (`WINDOW_MONTHS <- 7` ; une largeur impaire, de sorte que la fenêtre centrée est symétrique). Une fenêtre n'est utilisée que si au moins 3 de ses 7 mois ont des valeurs valides (`MIN_VALID_MONTHS <- 3`). Ce choix permet d'équilibrer :

    **Avantages** :

    - Capte les tendances à moyen terme
    - Réduit l'impact des fluctuations à court terme
    - Suffisamment de points de données pour obtenir des moyennes stables
    - Fonctionne bien pour les indicateurs stables comme pour les indicateurs saisonniers

    **Compromis** :

    - Peut ne pas saisir les changements rapides dans la prestation de services
    - Risque de lissage excessif en cas de véritables changements programmatiques
    - Nécessite au moins 3 mois valides dans la fenêtre ; sinon, la méthode suivante est essayée

### Spécifications des entrées/sorties

??? "Fichiers d'entrée"

    Le module nécessite trois fichiers d'entrée provenant des étapes de traitement précédentes :

    | Fichier | Source | Description | Variables clés |
    |------|--------|-------------|---------------|
    | `hmis_ISO3.csv` | Données brutes du SNIS | Volumes de services au niveau de la formation sanitaire | `facility_id`, `indicator_common_id`, `period_id`, `count`, colonnes des zones administratives |
    | `M1_output_outliers.csv` | Module Évaluation de la qualité des données | Indicateurs de valeurs aberrantes pour chaque combinaison formation sanitaire-mois-indicateur | `facility_id`, `indicator_common_id`, `period_id`, `outlier_flag` |
    | `M1_output_completeness.csv` | Module Évaluation de la qualité des données | Indicateurs de complétude pour chaque combinaison formation sanitaire-mois-indicateur | `facility_id`, `indicator_common_id`, `period_id`, `completeness_flag` |

??? "Structure des données d'entrée"

    **Données brutes du SNIS (`hmis_ISO3.csv`)** :

    ```text
    facility_id | admin_area_1 | admin_area_2 | admin_area_3 | period_id | indicator_common_id | count
    ------------|--------------|--------------|--------------|-----------|---------------------|-------
    FAC001      | ISO3         | Province_A   | District_A   | 202301    | anc1                | 145
    FAC001      | ISO3         | Province_A   | District_A   | 202302    | anc1                | 152
    FAC001      | ISO3         | Province_A   | District_A   | 202303    | anc1                | 890  # Outlier
    ```

    Il n'y a pas de ligne pour 202304 : la formation sanitaire n'a pas déclaré ce mois-là.

    **Indicateurs de valeurs aberrantes (`M1_output_outliers.csv`)** :

    ```text
    facility_id | indicator_common_id | period_id | outlier_flag
    ------------|---------------------|-----------|-------------
    FAC001      | anc1                | 202301    | 0
    FAC001      | anc1                | 202302    | 0
    FAC001      | anc1                | 202303    | 1           # Flagged as outlier
    ```

    **Indicateurs de complétude (`M1_output_completeness.csv`)** :

    ```text
    facility_id | indicator_common_id | period_id | completeness_flag
    ------------|---------------------|-----------|------------------
    FAC001      | anc1                | 202301    | 1             # Complete
    FAC001      | anc1                | 202302    | 1             # Complete
    FAC001      | anc1                | 202303    | 1             # Complete
    FAC001      | anc1                | 202304    | 0             # Incomplete (not reported)
    ```

??? "Fichiers de sortie"

    Le module génère quatre fichiers de sortie :

    | Fichier | Niveau | Description | Colonnes clés |
    |------|-------|-------------|-------------|
    | `M2_adjusted_data.csv` | Formation sanitaire | Volumes ajustés pour tous les scénarios au niveau de la formation sanitaire | `facility_id`, zones administratives (sauf admin_area_1), `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_adjusted_data_admin_area.csv` | Sous-national | Volumes ajustés agrégés par zone administrative sous-nationale | Zones administratives (sauf admin_area_1), `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_adjusted_data_national.csv` | National | Volumes ajustés agrégés au niveau national | `admin_area_1`, `period_id`, `indicator_common_id`, `count_final_*` |
    | `M2_low_volume_exclusions.csv` | Métadonnées | Indicateurs exclus de l'ajustement en raison de leur faible volume | `indicator_common_id`, `low_volume_exclude` |

??? "Structure des données de sortie"

    **Sortie au niveau de la formation sanitaire** (`M2_adjusted_data.csv`) :

    ```text
    facility_id | admin_area_2 | admin_area_3 | period_id | indicator_common_id | count_final_none | count_final_outliers | count_final_completeness | count_final_both
    ------------|--------------|--------------|-----------|---------------------|------------------|----------------------|--------------------------|------------------
    FAC001      | Province_A   | District_A   | 202301    | anc1                | 145              | 145                  | 145                      | 145
    FAC001      | Province_A   | District_A   | 202302    | anc1                | 152              | 152                  | 152                      | 152
    FAC001      | Province_A   | District_A   | 202303    | anc1                | 890              | 148.5                | 890                      | 148.5
    FAC001      | Province_A   | District_A   | 202304    | anc1                | NA               | NA                   | 148.5                    | 148.5
    ```

    Avec seulement quatre mois de données, aucune fenêtre de 7 mois n'a 3 valeurs valides ; la valeur aberrante (202303) et le mois manquant (202304) sont donc tous deux remplacés par la moyenne des valeurs valides de la formation sanitaire, (145 + 152) / 2 = 148,5.

    Chaque colonne `count_final_*` représente un scénario d'ajustement différent :

    - `count_final_none` : aucun ajustement appliqué (valeurs originales)
    - `count_final_outliers` : seul l'ajustement des valeurs aberrantes est appliqué
    - `count_final_completeness` : seul l'ajustement de la complétude est appliqué
    - `count_final_both` : les ajustements des valeurs aberrantes et de la complétude sont appliqués

### Documentation des fonctions clés

??? "Bibliothèques requises"

    Le module dépend des paquets R suivants :

    -   `data.table` - Manipulation et agrégation de données à haute performance, et calculs de fenêtres mobiles (`frollmean` et `frollsum`)
    -   `zoo` et `lubridate` - Chargés par le script ; le mois et l'année sont lus directement dans `period_id`

??? "1. `roll_fill()`"

    Calcule une moyenne mobile sur la série d'une formation sanitaire pour un indicateur.

    **Paramètres** : la table de données, la colonne des valeurs valides, la colonne de sortie et l'alignement (`"center"`, `"left"` pour prospectif, `"right"` pour rétrospectif).

    **Logique** : calcule la moyenne des valeurs valides dans une fenêtre de `WINDOW_MONTHS` (7) lignes, et ne conserve le résultat que lorsqu'au moins `MIN_VALID_MONTHS` (3) des 7 valeurs sont valides. Les lignes correspondent à des mois consécutifs, car la sortie de complétude comporte une ligne par mois de la période active de la formation sanitaire.

??? "2. `smly_lookup()`"

    Recherche la valeur du même mois de l'année précédente pour les lignes encore à remplir : le compte brut du même mois civil un an plus tôt, utilisé seulement si ce compte n'est pas manquant, n'est pas signalé comme aberrant et s'il existe exactement un tel enregistrement.

??? "3. `adjust_outliers_step()`"

    Remplace les valeurs ayant `outlier_flag == 1`, en utilisant dans l'ordre : moyenne mobile centrée, moyenne mobile prospective, moyenne mobile rétrospective, même mois de l'année précédente, moyenne de la formation sanitaire. Les valeurs valides sont les comptes non manquants qui ne sont pas signalés comme aberrants.

??? "4. `adjust_completeness_step()`"

    Remplit les mois d'une formation sanitaire où le compte de travail est manquant, dans le même ordre : moyennes mobiles centrée, prospective et rétrospective, même mois de l'année précédente, moyenne de la formation sanitaire.

??? "5. `apply_adjustments_scenarios()`"

    Exécute les quatre scénarios sur une seule table et la renvoie avec quatre colonnes `count_final_*`.

    **Paramètres** :

    - `raw_data` (data.table) : données SNIS originales
    - `completeness_data` (data.table) : sortie de complétude du module Évaluation de la qualité des données
    - `outlier_data` (data.table) : indicateurs de valeurs aberrantes

    **Logique de traitement** :

    - Les lignes proviennent de la sortie de complétude : une ligne par formation sanitaire, indicateur et mois de la période active de la formation sanitaire. Les indicateurs de valeurs aberrantes et les comptes bruts sont rattachés à ces lignes
    - `none` conserve le compte brut ; `outliers` exécute `adjust_outliers_step()` ; `both` exécute ensuite `adjust_completeness_step()` sur les valeurs ajustées pour les valeurs aberrantes ; `completeness` exécute `adjust_completeness_step()` sur les comptes bruts
    - Conserve le `count` brut dans tous les scénarios pour les indicateurs correspondant au motif `death|still_?birth` et pour les indicateurs à faible volume

### Méthodes statistiques et algorithmes

??? "Méthodologie d'ajustement des valeurs aberrantes"

    L'ajustement des valeurs aberrantes s'applique à toute valeur mensuelle d'une formation sanitaire signalée dans le module Évaluation de la qualité des données (`outlier_flag == 1`). L'objectif est de remplacer ces valeurs aberrantes à l'aide de données historiques valides de la même formation sanitaire et du même indicateur.

    **Approche statistique** :

    Les moyennes mobiles sont utilisées pour estimer les valeurs attendues. Une moyenne mobile (également appelée moyenne glissante) est la moyenne d'un ensemble de périodes entourant la période cible. Cette technique lisse les fluctuations à court terme et met en évidence les tendances à plus long terme.

    **Définition des valeurs valides** :

    Seules les valeurs répondant à TOUS les critères suivants sont utilisées dans les calculs :

    - `!is.na(count)` (non manquantes)
    - `outlier_flag == 0` (non signalées comme aberrantes)

    **Mise en œuvre** :

    Le module utilise `frollmean()` et `frollsum()` du paquet `data.table`. Une fenêtre de 7 mois n'est utilisée que si au moins 3 de ses mois ont des valeurs valides :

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

??? "Hiérarchie d'ajustement pour les valeurs aberrantes"

    Le processus d'ajustement suit cet **ordre hiérarchique** (en s'arrêtant à la première méthode disponible) :

    1.  **Moyenne centrée sur 7 mois**

        -   Utilise le mois aberrant avec les trois mois précédents et les trois mois suivants ; la valeur aberrante elle-même n'est pas une valeur valide
        -   Fournit une moyenne équilibrée fondée sur les tendances proches
        -   S'applique lorsqu'au moins 3 des 7 mois ont des valeurs valides
        -   Étiquette de la méthode dans le journal : `roll6`

    2.  **Moyenne prospective sur 7 mois**

        -   Utilisée si la moyenne centrée ne peut pas être calculée (par exemple, au début de la série temporelle)
        -   Utilise le mois et les six mois suivants
        -   Étiquette de la méthode : `forward`

    3.  **Moyenne rétrospective sur 7 mois**

        -   Utilisée si ni la moyenne centrée ni la moyenne prospective ne sont disponibles
        -   Utilise le mois et les six mois précédents
        -   Étiquette de la méthode : `backward`

    4.  **Même mois de l'année précédente**

        -   Si aucune moyenne mobile n'est disponible, la valeur du **même mois civil de l'année précédente** est utilisée (par exemple, janvier 2023 pour janvier 2024)
        -   Ne s'applique que si cette valeur précédente est valide (non signalée comme aberrante et non manquante) et uniquement lorsqu'un seul enregistrement correspondant de l'année précédente est trouvé
        -   Particulièrement utile pour les indicateurs saisonniers (par exemple, paludisme, infections respiratoires)
        -   Étiquette de la méthode : `same_month_last_year` (fonction `smly_lookup()`)

    5.  **Moyenne de toutes les valeurs historiques (repli)**

        -   Si toutes les méthodes précédentes échouent, la moyenne de toutes les valeurs historiques valides pour cette formation sanitaire et cet indicateur est utilisée
        -   Fournit une base de référence propre à la formation sanitaire lorsqu'aucun profil temporel n'est disponible
        -   Étiquette de la méthode : `fallback`

    **Cas limite** :

    Si même la moyenne de repli de la formation sanitaire ne peut pas être calculée (par exemple, la formation sanitaire n'a aucune observation valide non aberrante pour cet indicateur), la valeur aberrante reste `NA` dans les colonnes de scénarios ajustées.

??? "Méthodologie d'ajustement de la complétude"

    L'ajustement de la complétude s'applique à tout mois d'une formation sanitaire où le compte de travail est manquant (`is.na(count_working)`). Dans le scénario `completeness`, cela découle d'un `count` original `NA` (c'est-à-dire que la formation sanitaire n'a pas déclaré ce mois-là). Dans le scénario `both`, le compte de travail peut aussi être `NA` parce que l'étape des valeurs aberrantes n'a pas produit de remplacement.

    **Quels mois peuvent être remplis** : les lignes proviennent de la sortie de complétude du module Évaluation de la qualité des données. Celle-ci comporte une ligne par mois de la période active de chaque formation sanitaire pour chaque indicateur qu'elle a déclaré, y compris les mois non déclarés (`completeness_flag = 0`). Deux types de mois ne figurent pas dans cette sortie et ne sont donc **jamais remplis** :

    - les mois où la formation sanitaire était inactive (six mois manquants consécutifs ou plus avant sa première déclaration ou après sa dernière déclaration)
    - les indicateurs que la formation sanitaire n'a jamais déclarés

    **Approche statistique** :

    La même méthodologie de moyenne mobile est appliquée, mais la définition des « valeurs valides » diffère légèrement :

    **Valeurs valides pour l'ajustement de la complétude** :

    - `!is.na(count_working)` (non manquantes, éventuellement déjà ajustées pour les valeurs aberrantes)
    - `outlier_flag == 0` (non signalées comme aberrantes dans les données d'origine)

    **Principales différences avec l'ajustement des valeurs aberrantes** :

    - Le compte de travail peut déjà être ajusté pour les valeurs aberrantes (dans le scénario `both`)
    - Les mois dont la valeur d'origine a été signalée comme aberrante ne sont pas utilisés comme valeurs valides, même après ajustement

    **Mise en œuvre** :

    ```r
    dt[, valid_count := fifelse(!is.na(count_working) & outlier_flag == 0L, count_working, NA_real_)]
    roll_fill(dt, "valid_count", "roll6", "center")
    roll_fill(dt, "valid_count", "fwd6",  "left")
    roll_fill(dt, "valid_count", "bwd6",  "right")
    ```

??? "Hiérarchie d'ajustement pour la complétude"

    Le remplacement suit cet **ordre hiérarchique** :

    1.  **Moyenne centrée sur 7 mois**

        -   Utilise le mois manquant avec les trois mois précédents et les trois mois suivants
        -   S'applique lorsqu'au moins 3 des 7 mois ont des valeurs valides
        -   Étiquette de la méthode : `roll6`

    2.  **Moyenne prospective sur 7 mois**

        -   Utilisée si la moyenne centrée ne peut pas être calculée (par exemple, au début de la série temporelle)
        -   Étiquette de la méthode : `forward`

    3.  **Moyenne rétrospective sur 7 mois**

        -   Utilisée si aucune valeur centrée ou prospective n'est disponible (par exemple, à la fin de la série temporelle)
        -   Étiquette de la méthode : `backward`

    4.  **Même mois de l'année précédente**

        -   Le compte brut du même mois civil un an plus tôt, s'il n'est pas manquant, n'est pas aberrant et s'il existe exactement un tel enregistrement
        -   Étiquette de la méthode : `same_month_last_year`

    5.  **Moyenne de toutes les valeurs historiques (repli)**

        -   Si aucune autre méthode ne fonctionne, utilise la moyenne de toutes les valeurs valides pour cette formation sanitaire et cet indicateur
        -   Fournit une base de référence propre à la formation sanitaire
        -   Étiquette de la méthode : `fallback`

    **Cas limite** :

    Si la formation sanitaire n'a aucune valeur valide pour cet indicateur, la moyenne de repli est elle-même `NA` et la valeur reste manquante dans les colonnes de scénarios ajustées.

??? "Logique de traitement des scénarios"

    Le module calcule les quatre scénarios d'ajustement sur une seule table dans `apply_adjustments_scenarios()` :

    **Scénario 1 : Aucun** (`count_final_none`)

    - Données brutes originales sans aucune modification
    - Sert de référence pour la comparaison

    **Scénario 2 : Valeurs aberrantes** (`count_final_outliers`)

    - Seules les valeurs aberrantes sont remplacées (`adjust_outliers_step()`)
    - Les valeurs manquantes restent manquantes
    - Cas d'utilisation : lorsque la complétude est élevée mais que les valeurs aberrantes posent problème

    **Scénario 3 : Complétude** (`count_final_completeness`)

    - Seules les valeurs manquantes sont remplies (`adjust_completeness_step()` sur les comptes bruts)
    - Les valeurs aberrantes sont conservées dans les données
    - Cas d'utilisation : lorsque la qualité des données est bonne mais que la déclaration est irrégulière

    **Scénario 4 : Les deux** (`count_final_both`)

    - **Traitement séquentiel** : les valeurs aberrantes sont d'abord ajustées, puis la complétude
    - Ajustement le plus complet
    - Cas d'utilisation : lorsque les deux problèmes de qualité des données sont fréquents

    **Ordre de traitement pour le scénario « Les deux »** :

    1. L'ajustement des valeurs aberrantes crée `count_working` avec les valeurs aberrantes remplacées
    2. L'ajustement de la complétude opère ensuite sur `count_working`, en utilisant les valeurs déjà ajustées
    3. Cela garantit que l'imputation de la complétude utilise des valeurs nettoyées (non aberrantes) lorsqu'elles sont disponibles

    **Important** :

    Les indicateurs exclus conservent leur `count` brut original dans tous les scénarios. Cela s'applique à la fois aux indicateurs de mortalité et de mortinaissance (correspondant à la regex `EXCLUDED_PATTERN`) et aux indicateurs à faible volume :

    ```r
    data_adj[, excluded := grepl(EXCLUDED_PATTERN, indicator_common_id, ignore.case = TRUE) |
                           indicator_common_id %in% LOW_VOLUME_INDICATORS]
    data_adj[, count_final_outliers := fifelse(excluded, as.numeric(count), count_working)]
    ```

    Par conséquent, les quatre colonnes `count_final_*` de ces indicateurs sont toutes égales à la valeur brute.

??? "Méthodes d'agrégation"

    Toutes les agrégations géographiques utilisent des **sommes simples** :

    ```r
    sum(count_final_both, na.rm = TRUE)
    ```

    **Justification** :

    - Les volumes de services sont additifs (par exemple, total des accouchements = somme des accouchements des formations sanitaires)
    - Les valeurs manquantes (`NA`) sont traitées comme des zéros lors de l'agrégation
    - Conforme aux pratiques standard de déclaration du SNIS

    **Mise en garde** :

    Si de nombreuses formations sanitaires ont des valeurs `NA` après ajustement, les totaux sous-nationaux et nationaux peuvent être sous-estimés. Le scénario `count_final_none` fournit un point de référence pour évaluer l'impact.

??? "Traitement des données manquantes dans les calculs"

    Le module applique `na.rm = TRUE` dans tous les calculs mobiles :

    ```r
    frollmean(valid_count, 7, na.rm = TRUE, align = "center")
    ```

    **Implication** :

    Les moyennes mobiles sont calculées à partir des seules valeurs valides disponibles. Une fenêtre n'est utilisée que si au moins 3 de ses 7 mois ont des valeurs valides ; sinon, la méthode suivante de la hiérarchie est essayée. Une fenêtre qui dépasserait le début ou la fin de la série de la formation sanitaire n'est pas disponible.

### Exemples de code

??? "Exemple 1 : Ajustement des valeurs aberrantes"

    **Scénario** :

    Une formation sanitaire déclare un nombre anormalement élevé de premières consultations prénatales (CPN1) en avril 2023.

    **Données** :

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

    **Calcul de l'ajustement** (moyenne centrée sur 7 mois, de 202301 à 202307) :

    - Valeurs valides : [145, 152, 148, 155, 147, 150] (la valeur aberrante 890 est exclue)
    - Moyenne : (145 + 152 + 148 + 155 + 147 + 150) / 6 = 149,5
    - **Valeur ajustée** : 149,5

    **Méthode utilisée** :

    `roll6`

??? "Exemple 2 : Ajustement de la complétude"

    **Scénario** :

    Une formation sanitaire ne déclare pas les tests de paludisme en avril 2023.

    **Données** :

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

    **Calcul de l'ajustement** (moyenne centrée sur 7 mois, de 202301 à 202307) :

    - Valeurs valides : [45, 47, 48, 52, 50, 49]
    - Moyenne : 291 / 6 = 48,5
    - **Valeur imputée** : 48,5

    **Méthode utilisée** :

    `roll6`

??? "Exemple 3 : Indicateur saisonnier avec le même mois de l'année précédente"

    **Scénario** :

    Les cas de paludisme présentent une forte saisonnalité, et une valeur aberrante de juin 2023 doit être ajustée.

    **Données** :

    ```text
    period_id | count | outlier_flag | Notes
    ----------|-------|--------------|-------
    202206    | 234   | 0            | June 2022 (valid)
    202207-202305 | NA | 0           | not reported
    202306    | 1850  | 1            | June 2023 (OUTLIER)
    ```

    **Logique d'ajustement** :

    1. Moyennes mobiles centrée, prospective et rétrospective indisponibles (moins de 3 mois valides dans chaque fenêtre)
    2. La méthode du même mois de l'année précédente est activée
    3. Valeur de juin 2022 = 234 (valide)
    4. **Valeur ajustée** : 234

    **Méthode utilisée** :

    `same_month_last_year`

??? "Exemple 4 : Comparaison des scénarios"

    **Formation sanitaire** :

    FAC001

    **Indicateur** :

    Accouchements en établissement

    **Période** :

    T1 2023

    **Données originales** :

    ```text
    Month    | Count | Outlier? | Complete?
    ---------|-------|----------|----------
    Jan 2023 | 78    | No       | Yes
    Feb 2023 | 450   | Yes      | Yes       # Outlier
    Mar 2023 | NA    | -        | No        # Incomplete
    ```

    **Résultats par scénario** :

    | Mois | Aucun | Valeurs aberrantes | Complétude | Les deux |
    |----------|------|----------|--------------|------|
    | Janv. 2023 | 78   | 78       | 78           | 78   |
    | Févr. 2023 | 450  | 82 (a)   | 450          | 82 (a) |
    | Mars 2023 | NA   | NA       | 80 (b)       | 80 (b) |

    (a) Ajusté à l'aide d'une moyenne mobile (les mois voisins, non montrés, fournissent les valeurs valides)

    (b) Imputé à l'aide d'une moyenne mobile

    **Interprétation** :

    - **Aucun** : données brutes avec des problèmes évidents
    - **Valeurs aberrantes** : février est corrigé, mais mars reste manquant
    - **Complétude** : mars est rempli, mais la valeur aberrante de février est conservée
    - **Les deux** : l'ensemble de données le plus complet et le plus propre

??? "Exemple 5 : Agrégation géographique"

    **Code d'agrégation sous-nationale** :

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

    **Code d'agrégation nationale** :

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

### Dépannage

??? "Problèmes courants"

    **Problème 1 : toutes les valeurs restent non ajustées**

    **Causes possibles** :

    - Le nom de l'indicateur correspond au motif d'exclusion `death|still_?birth`
    - L'indicateur est marqué comme étant à faible volume (aucune observation n'a jamais atteint `count >= 100`)
    - Aucun indicateur de valeur aberrante (`outlier_flag == 1`) et aucune valeur manquante dans les données d'entrée

    **Solution** :

    Vérifier `M2_low_volume_exclusions.csv` et vérifier que les sorties du module Évaluation de la qualité des données contiennent des indicateurs

    **Problème 2 : les valeurs ajustées semblent déraisonnables**

    **Causes possibles** :

    - Données historiques valides insuffisantes pour les moyennes mobiles
    - De véritables changements de programme sont lissés
    - Tendances saisonnières non captées par la fenêtre de 7 mois

    **Solution** :

    - Examiner les graphiques de séries temporelles propres à la formation sanitaire
    - Envisager le scénario « valeurs aberrantes uniquement » si la complétude est bonne
    - Valider par rapport aux registres de mise en œuvre des programmes

    **Problème 3 : nombreuses valeurs NA après ajustement**

    **Causes possibles** :

    - La formation sanitaire dispose de très peu de données
    - Aucune valeur valide n'est disponible pour aucune méthode d'ajustement
    - Les mois où la formation sanitaire était inactive ne figurent pas du tout dans les données ajustées et ne sont donc jamais remplis

    **Solution** :

    - Attendu pour les formations sanitaires ayant un historique de déclaration limité
    - Envisager un filtrage de la qualité des données au niveau de la formation sanitaire
    - Les agrégats nationaux et sous-nationaux additionnent les valeurs disponibles

    **Problème 4 : les totaux sous-nationaux ou nationaux ne correspondent pas aux attentes**

    **Causes possibles** :

    - Les valeurs NA sont traitées comme des zéros lors de l'agrégation
    - Les différents scénarios produisent des totaux différents
    - Faible complétude des déclarations dans l'ensemble

    **Solution** :

    - Comparer `count_final_none` et `count_final_both` pour évaluer l'impact de l'ajustement
    - Examiner les statistiques de complétude du module Évaluation de la qualité des données
    - Envisager un seuil de qualité des données pour l'inclusion

??? "Contrôles d'assurance qualité"

    Le module comprend plusieurs contrôles de qualité :

    1. **Exclusions pour faible volume** : identifie et exclut automatiquement les indicateurs qui n'atteignent jamais `count >= 100`
    2. **Suivi des ajustements** : compte et rapporte le nombre de valeurs ajustées par chaque méthode (`roll6`, `forward`, `backward`, `same_month_last_year`, `fallback`)
    3. **Indicateurs exclus** : garantit que les indicateurs de mortalité et de mortinaissance (correspondant à la regex `death|still_?birth`) ne sont jamais ajustés
    4. **Journal de la console** : fournit des informations détaillées sur l'avancement et des statistiques récapitulatives

    **Exemple de sortie de la console** :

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


### Notes d'utilisation

??? "Choisir le bon scénario"

    | Situation | Scénario recommandé | Justification |
    |-----------|---------------------|-----------|
    | Données de haute qualité, problèmes minimes | `none` | Aucun ajustement nécessaire |
    | Valeurs aberrantes sporadiques, bonne complétude | `outliers` | Traiter la qualité sans imputation |
    | Bonne qualité, faible fréquence de déclaration | `completeness` | Combler les lacunes tout en préservant les valeurs réelles |
    | Qualité et complétude médiocres | `both` | Nettoyage complet |
    | Incertitude sur la qualité des données | Comparer tous les scénarios | Analyse de sensibilité |

??? "Étapes de validation"

    Après l'exécution de ce module, envisager les points suivants :

    1. **Comparer les scénarios** : examiner les différences entre `count_final_none` et `count_final_both`
    2. **Examiner les exclusions** : vérifier que `M2_low_volume_exclusions.csv` ne contient pas d'indicateurs inattendus
    3. **Analyse agrégée** : s'assurer que les totaux sous-nationaux et nationaux sont raisonnables
    4. **Graphiques temporels** : visualiser les tendances avant et après ajustement pour repérer un lissage excessif
    5. **Vérifications ponctuelles au niveau de la formation sanitaire** : examiner les ajustements pour un échantillon de formations sanitaires

??? "Limites"

    1. **Les fenêtres mobiles supposent la stabilité** : les ajustements fonctionnent mieux lorsque la prestation de services est relativement stable. De véritables changements de programme (par exemple, de nouvelles campagnes) peuvent être lissés à tort.

    2. **Pas d'incertitude sur les ajustements** : le module fournit des estimations ponctuelles sans intervalles de confiance. Les valeurs ajustées doivent être considérées comme des estimations.

    3. **Ajustements propres à chaque formation sanitaire** : aucune information n'est empruntée à d'autres formations sanitaires. Les formations disposant de très peu de données peuvent avoir des ajustements instables.

    4. **Tendances saisonnières** : même si la méthode du même mois de l'année précédente aide, une forte saisonnalité au sein de l'année peut ne pas être entièrement captée par des fenêtres de 7 mois.

    5. **Traitement des NA dans l'agrégation** : les valeurs manquantes sont traitées comme des zéros lors de la somme aux niveaux géographiques supérieurs, ce qui peut sous-estimer les totaux si les données manquantes sont nombreuses.

---

**Contact** : <fastr@worldbank.org>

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

<!-- SLIDE:m5_1 -->
## De la détection à la correction

Le module Évaluation de la qualité des données a signalé les problèmes de qualité des données — valeurs extrêmes, rapports manquants, incohérences internes. Le module Ajustements de la qualité des données prend le relais.

Plutôt que de jeter les valeurs signalées, FASTR les remplace par des estimations raisonnables tirées de l'historique de chaque formation sanitaire — comme remplacer une lecture de compteur illisible par la moyenne des mois voisins — pour que les analyses d'utilisation des services et de couverture en aval travaillent à partir de données plus propres.

Pour assurer la transparence, FASTR produit **quatre jeux de données parallèles** :

- **Non ajusté** — valeurs déclarées initiales
- **Valeurs aberrantes ajustées** — valeurs extrêmes remplacées
- **Complétude ajustée** — valeurs manquantes imputées
- **Les deux ajustements** — toutes les corrections appliquées

Les diapositives suivantes présentent chaque ajustement et sa sortie.
<!-- /SLIDE -->

<!-- SLIDE:m5_3 -->
## Pourquoi ajuster les valeurs aberrantes ?

![Pourquoi ajuster les valeurs aberrantes — avant et après](../resources/diagrams_fr/outlier_impact.svg)

<!--
PRESENTER NOTES:
- Exemple visuel illustrant l'impact de l'ajustement des valeurs aberrantes.
- Le panneau de gauche montre les données brutes avec un pic dû à une erreur de saisie.
- Le panneau de droite montre les mêmes données après ajustement par moyennes mobiles.
- La tendance sous-jacente est préservée tandis que le pic artificiel est retiré.
- Les estimations d'utilisation des services et de couverture en aval gagnent en fiabilité.
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_3a -->
## Ajustement des valeurs aberrantes

Chaque valeur signalée est remplacée par une **moyenne mobile** des mois voisins, tirée de l'historique de la formation sanitaire. Sans fenêtre centrée possible, FASTR passe à l'option suivante :

| Méthode | Quand l'appliquer |
|---|---|
| 1. Moyenne centrée sur 7 mois | 3 mois avant + 3 après, au moins 3 valides |
| 2. Moyenne sur 7 mois vers l'avant | Valeur en début de série |
| 3. Moyenne sur 7 mois vers l'arrière | Valeur en fin de série |
| 4. Même mois, année précédente | Moyennes mobiles impossibles |
| 5. Moyenne historique de la formation sanitaire | Dernier recours |

<!--
NOTES POUR LE PRÉSENTATEUR :
- La fenêtre de sept mois capte le niveau de rapportage habituel de la formation sanitaire sans être faussée par la valeur aberrante elle-même
- Fenêtre centrée : 3 mois avant + le mois + 3 mois après, avec au moins 3 mois valides
- Même mois, année précédente : utile pour les indicateurs fortement saisonniers
- Moyenne historique : solution de repli finale quand aucune donnée comparable récente n'est disponible
- Le remplacement reste toujours ancré dans l'historique propre à la formation sanitaire, jamais importé d'une autre formation ou d'une moyenne nationale
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_3b -->
<!-- _class: output -->
## Sortie de l'ajustement des valeurs aberrantes

<div class="output-layout">
<div class="output-viz">

![Ajustement des valeurs aberrantes](../../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant l'évolution du volume de services après remplacement des valeurs aberrantes par des moyennes mobiles.

**Formule :** % de variation = |initial − ajusté| / initial × 100

**Interprétation :** Les valeurs indiquent l'ampleur de la variation, jamais son sens. Le remplacement des valeurs aberrantes diminue généralement le volume, car la plupart des valeurs signalées sont élevées. De larges ajustements justifient une enquête sur leur origine.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m5_2 -->
## Ajustement de la complétude

Un mois non rapporté ressemble à une chute à zéro dans les données brutes. FASTR comble la lacune à partir de l'historique de la formation sanitaire, dans cet ordre :

| Méthode | Quand l'appliquer |
|---|---|
| 1. Moyenne centrée sur 7 mois | Assez de données avant et après la lacune |
| 2. Moyenne sur 7 mois vers l'avant | Lacune en début de série |
| 3. Moyenne sur 7 mois vers l'arrière | Lacune en fin de série |
| 4. Même mois, année précédente | Moyennes mobiles impossibles |
| 5. Moyenne historique de la formation sanitaire | Dernier recours |

Les mois où la formation sanitaire était inactive ne sont pas remplis.

<!--
NOTES POUR LE PRÉSENTATEUR :
- Une formation sanitaire qui omet un mois de rapportage apparaît, dans les données brutes, comme une chute soudaine à zéro : une baisse de services qui n'a pas eu lieu
- Seuls les mois compris dans la période de rapportage active de la formation sanitaire sont remplis
- Résultat : les lacunes temporaires de rapportage ne se traduisent plus par des baisses artificielles du volume de services mesuré
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_2a -->
<!-- _class: output -->
## Sortie de l'ajustement de la complétude

<div class="output-layout">
<div class="output-viz">

![Ajustement de la complétude](../../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant l'évolution du volume de services après imputation des données manquantes par des moyennes mobiles.

**Formule :** % de variation = |initial − ajusté| / initial × 100

**Interprétation :** Les valeurs indiquent l'ampleur de la variation, jamais son sens ; le remplissage des mois manquants ajoute du volume. De larges ajustements signalent des zones où la complétude doit être améliorée à la source.

</div>
</div>
<!-- /SLIDE -->


<!-- ═══════════════════════════════════════════════════════════════════════════
     DIAPOSITIVES CONDENSEES : Méthodes + Interprétation combinées
═══════════════════════════════════════════════════════════════════════════ -->

<!-- SLIDE:m5_s1 -->
## Comment fonctionne l'ajustement

Valeurs aberrantes et valeurs manquantes sont remplacées à partir de l'historique de chaque formation sanitaire, dans cet ordre :

| Priorité | Méthode | Quand l'appliquer |
|---|---|---|
| 1 | Moyenne centrée sur 7 mois | Assez de données avant et après la valeur |
| 2 | Moyenne sur 7 mois vers l'avant | Valeur en début de série |
| 3 | Moyenne sur 7 mois vers l'arrière | Valeur en fin de série |
| 4 | Même mois, année précédente | Moyennes mobiles impossibles |
| 5 | Moyenne historique de la formation sanitaire | Dernier recours |
<!-- /SLIDE -->

<!-- SLIDE:m5_s0a -->
## Indicateurs exclus de l'ajustement

Deux catégories d'indicateurs sont exclues du processus d'ajustement :

- **Indicateurs de mortalité et de mortinaissance** (décès maternels, néonataux, infanto-juvéniles, mortinaissances) — événements discrets pour lesquels lissage et imputation ne sont pas appropriés.
- **Indicateurs à faible volume** — indicateurs qui ne dépassent jamais 100 événements rapportés par mois. L'ajustement ajouterait du bruit à des données déjà clairsemées.
<!-- /SLIDE -->

<!-- SLIDE:m5_s2 -->
<!-- _class: output -->
## Résultat de l'ajustement des valeurs aberrantes

<div class="output-layout">
<div class="output-viz">

![Ajustement des valeurs aberrantes](../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant dans quelle mesure le volume de services a changé après le remplacement des valeurs aberrantes par des moyennes mobiles.

**Formule :** % de changement = |original - ajusté| / original × 100

**Interprétation :** Les valeurs indiquent l'ampleur de la variation, jamais son sens. Le remplacement des valeurs aberrantes diminue généralement le volume, car la plupart des valeurs signalées sont élevées. Les ajustements importants justifient une investigation de leur source.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m5_1a -->
## Indicateurs exclus de l'ajustement

Certains indicateurs sont exclus du processus d'ajustement :

- **Indicateurs de mortalité et de mortinaissance** (décès maternels, décès néonatals, décès d'enfants de moins de 5 ans, mortinaissances) : Ils représentent des événements discrets pour lesquels le lissage ou l'imputation ne sont pas appropriés
- **Indicateurs de faible volume** : Les indicateurs qui ne dépassent jamais 100 événements déclarés au cours d'un mois donné sont exclus de l'ajustement

<!--
PRESENTER NOTES:
- Ce module traite les problèmes identifiés dans l'évaluation de la qualité des données
- Concept clé : nous remplaçons les valeurs problématiques par des estimations basées sur l'historique propre de la formation sanitaire
- Quatre ensembles de données parallèles permettent l'analyse de sensibilité - dans quelle mesure les résultats changent-ils ?
- La mortalité est exclue car le lissage d'événements rares et discrets n'est pas approprié
- Les faibles volumes sont exclus car l'ajustement ajoute du bruit à des données déjà éparses
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_s0 -->
## De la détection à la correction

Le module Évaluation de la qualité des données a signalé les problèmes de qualité des données — valeurs extrêmes, rapports manquants, incohérences internes. Le module Ajustements de la qualité des données prend le relais.

Plutôt que de jeter les valeurs signalées, FASTR les remplace par des estimations raisonnables tirées de l'historique de chaque formation sanitaire — comme remplacer une lecture de compteur illisible par la moyenne des mois voisins — pour que les analyses d'utilisation des services et de couverture en aval travaillent à partir de données plus propres.

Pour assurer la transparence, FASTR produit **quatre jeux de données parallèles** :

- **Non ajusté** — valeurs déclarées initiales
- **Valeurs aberrantes ajustées** — valeurs extrêmes remplacées
- **Complétude ajustée** — valeurs manquantes imputées
- **Les deux ajustements** — toutes les corrections appliquées

Les diapositives suivantes présentent chaque ajustement et sa sortie.
<!-- /SLIDE -->

<!-- SLIDE:m5_s1a -->
## Pourquoi ajuster les valeurs aberrantes ?

![Pourquoi ajuster les valeurs aberrantes — avant et après](../resources/diagrams_fr/outlier_impact.svg)

<!--
PRESENTER NOTES:
- Exemple visuel montrant l'impact de l'ajustement des valeurs aberrantes
- Le panneau de gauche montre les données brutes avec un pic causé par une erreur de saisie
- Le panneau de droite montre les mêmes données après ajustement en utilisant des moyennes mobiles
- Point clé : la tendance sous-jacente est préservée tandis que le pic artificiel est supprimé
- Cela rend les estimations d'utilisation des services et de couverture plus fiables
-->
<!-- /SLIDE -->

<!-- SLIDE:m5_s2b -->
<!-- _class: output -->
## Résultat de l'ajustement de la complétude

<div class="output-layout">
<div class="output-viz">

![Ajustement de la complétude](../resources/default_outputs/Default_2._Percent_change_in_volume_due_to_completeness_adjustment.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant dans quelle mesure le volume de services a changé après l'imputation des données manquantes par des moyennes mobiles.

**Formule :** % de changement = |original - ajusté| / original × 100

**Interprétation :** Les valeurs indiquent l'ampleur de la variation, jamais son sens ; le remplissage des mois manquants ajoute du volume. Les ajustements importants indiquent les zones nécessitant une amélioration de la complétude.

</div>
</div>

<!--
PRESENTER NOTES:
- Deux résultats présentés : ajustement des valeurs aberrantes et ajustement de la complétude
- Les deux heatmaps montrent l'ampleur de la variation en pourcentage du volume déclaré ; les valeurs ne sont jamais négatives
- Heatmap des valeurs aberrantes : surtout des comptages gonflés ramenés à la baisse ; heatmap de la complétude : lacunes comblées, ce qui ajoute du volume
- Les ajustements importants (couleurs foncées) indiquent les zones/indicateurs avec des problèmes de qualité des données
- Utilisez ces résultats pour identifier où concentrer les efforts d'amélioration de la qualité des données
- Comparez les régions : lesquelles ont plus de problèmes de valeurs aberrantes vs de problèmes de complétude ?
-->
<!-- /SLIDE -->
