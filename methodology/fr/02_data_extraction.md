<!-- AUTO-TRANSLATED from 02_data_extraction.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Extraction des données

**Note :** Ce chapitre s'appuie sur les supports de présentation existants du FASTR et peut être révisé.

## Vue d'ensemble

Ce chapitre explique pourquoi FASTR extrait de DHIS2 les données de routine sur la prestation des services, quelle forme les données extraites doivent avoir, et comment les extraire pour l'analyse FASTR.

### Pourquoi extraire les données de DHIS2 ?

**Ajustement de la qualité des données**

L'approche FASTR ajuste de façon systématique les données de routine de DHIS2 pour les problèmes de qualité. Les pays peuvent ainsi utiliser ces données avec plus de confiance et produire des estimations fiables et utiles pour les politiques. La méthode comprend des étapes standard pour :

- Repérer les valeurs aberrantes et les corriger
- Ajuster pour les rapports incomplets
- Appliquer les mêmes mesures de qualité des données à tous les indicateurs et à toutes les formations sanitaires

Ces étapes demandent des traitements de données et des opérations statistiques que les outils d'analyse propres à DHIS2 ne permettent pas.

**Une analyse plus poussée**

FASTR utilise des méthodes statistiques qui tiennent compte de la saisonnalité (la hausse et la baisse normales des services à certaines périodes de l'année) et des lacunes de rapportage. Elles vont au-delà de l'analyse descriptive des tendances disponible dans DHIS2. DHIS2 permet de tracer les tendances brutes de la prestation des services. FASTR ajoute :

- La détection des hausses ou des baisses statistiquement significatives des volumes de services
- L'ajustement pour les problèmes de qualité des données
- La prise en compte explicite des variations saisonnières attendues
- La comparaison de la prestation des services entre des périodes clés, par exemple avant et après une réforme politique, un choc ou une perturbation

Le choix entre les seules analyses de DHIS2 et l'approche FASTR dépend du but de l'analyse. FASTR est conçu pour les analyses qui demandent plus de rigueur statistique, des résultats comparables dans le temps et une cohérence entre les niveaux géographiques.

> **Extraire des volumes, pas des pourcentages**
>
> Le pipeline FASTR a besoin de **volumes bruts de services** : le nombre réel d'événements déclarés par chaque formation sanitaire chaque mois (par exemple, *« 152 enfants ont reçu Penta1 dans cette formation sanitaire en mars 2024 »*). Il **n'accepte pas** les pourcentages, les proportions, les taux ni les chiffres de couverture calculés à l'avance.
>
> **Pourquoi c'est important :**
>
> - **La détection des valeurs aberrantes repose sur la taille des nombres.** Une formation sanitaire qui déclare 850 visites CPN1 alors qu'elle en déclare d'habitude 100 à 200 présente clairement une valeur aberrante. Si la même formation sanitaire déclare *« 92 % de couverture »*, on n'apprend rien : un pourcentage ne peut pas dépasser 100, il cache le nombre de visites qui se trouve derrière, et il efface le signal qui sert à repérer les erreurs de déclaration.
> - **On peut additionner des volumes entre formations sanitaires, pas des pourcentages.** Pour obtenir un total régional ou national, la plateforme additionne les volumes des formations sanitaires. Faire la moyenne des pourcentages de formations sanitaires de tailles différentes donne un mauvais résultat, car un hôpital de 100 lits et un poste de santé de 5 lits pèseraient autant l'un que l'autre.
> - **La plateforme construit elle-même le dénominateur.** Le module Dénominateurs de couverture estime la population cible (femmes enceintes, nourrissons, etc.) à partir des données SNIS, des enquêtes et des projections de l'ONU. Le module Estimations de couverture calcule ensuite la couverture comme `volume ÷ dénominateur`. Si l'on saisit directement un pourcentage de couverture, il n'y a plus de volume à diviser ni rien à comparer.
> - **L'ajustement impute des volumes.** Les modules d'évaluation et d'ajustements de la qualité des données détectent les valeurs aberrantes au moyen de seuils statistiques appliqués aux valeurs brutes, et comblent les mois manquants par la moyenne des mois voisins. Aucune de ces deux méthodes n'a de sens statistique sur des pourcentages.
>
> **Ce qu'il faut extraire :** uniquement le numérateur, c'est-à-dire le nombre de services rendus, de doses administrées, de visites enregistrées, de décès déclarés, etc. La plateforme se charge de l'agrégation, de l'ajustement et du calcul de la couverture.
>
> **Erreurs courantes à éviter :**
>
> - Les *« data elements »* DHIS2 qui stockent directement un pourcentage de couverture (par exemple `Taux de couverture CPN1`) : extraire plutôt le volume qui se trouve derrière (par exemple `Visites CPN1 — premier contact`)
> - Les indicateurs déjà totalisés par mois ou par trimestre au niveau du district : extraire plutôt une ligne par formation sanitaire et par mois
> - Les indicateurs calculés comme *« % d'enfants complètement vaccinés »* : saisir plutôt les composants séparément (BCG, Penta1, Rougeole 1, etc.)

### Quel format et quel niveau de détail ?

Extrayez les données pour chaque **indicateur d'intérêt**, au **niveau de la formation sanitaire**, **mois par mois**, sur toute la **période d'analyse**.

- Stockez les données au **format long**, avec une ligne par observation (un indicateur, une formation sanitaire, un mois)
- Enregistrez les données au format **.csv**
- Les données peuvent être dans un seul fichier ou réparties entre plusieurs fichiers ; les fichiers peuvent être combinés lors de leur téléversement sur la plateforme d'analyse

**Pourquoi des données mensuelles par formation sanitaire ?**

Les données les plus détaillées donnent la vue la plus précise des habitudes de déclaration et des problèmes de qualité des données. Les données mensuelles par formation sanitaire permettent d'ajuster de façon fiable pour les rapports incomplets, de repérer les problèmes propres à une formation sanitaire, et d'estimer les tendances dans le temps en tenant compte des variations saisonnières. Ce niveau de détail est nécessaire pour appliquer toute la méthode FASTR.

### Variables clés

Le jeu de données extrait doit comprendre au moins les variables suivantes :

| Élément | Description |
|--------|-------------|
| Unités org. | Identifiant de l'unité organisationnelle |
| Période | Période de l'observation |
| Nom de l'indicateur | Nom de l'indicateur |
| Total / compte | Valeur agrégée de l'indicateur |

**Termes de l'unité organisationnelle**

Une unité organisationnelle (« org unit ») est tout lieu de la hiérarchie DHIS2, du pays jusqu'à la formation sanitaire.

| Terme | Description |
|------|-------------|
| `orgunitlevel1` | Niveau administratif le plus élevé (par exemple, pays) |
| `orgunitlevel2` | Niveau administratif intermédiaire (par exemple, état ou province) |
| `orgunitlevel3` | District ou équivalent |
| `orgunitlevel4` | Sous-district ou formation sanitaire |
| `orgunitlevel5` | Unité ou service au sein d'une formation sanitaire |
| `organisationunitid` | Identifiant DHIS2 unique de l'unité organisationnelle |
| `organisationunitname` | Nom de l'unité organisationnelle |
| `organisationunitcode` | Code normalisé de l'unité organisationnelle |
| `organisationunitdescription` | Description de l'unité organisationnelle |

**Termes de la période**

| Terme | Description |
|------|-------------|
| `periodid` | Identifiant unique de la période de déclaration |
| `periodname` | Libellé lisible de la période (par exemple, janvier 2024, T1 2024) |
| `periodcode` | Code normalisé de la période (par exemple, 202401) |
| `perioddescription` | Description avec les dates de début et de fin de la période |

**Termes de l'élément de données**

| Terme | Description |
|------|-------------|
| `dataid` | Identifiant unique de l'élément de données |
| `dataname` | Nom de l'élément de données |
| `datacode` | Code normalisé de l'élément de données |
| `datadescription` | Description de l'élément de données |

**Autres termes**

| Terme | Description |
|------|-------------|
| `total` | Valeur agrégée de l'élément de données par unité organisationnelle et période |
| `date_downloaded` | Date d'extraction des données, pour l'audit et le suivi des versions |

### Combien de données ?

**Première analyse FASTR**

Pour une première analyse, extrayez environ **cinq ans de données passées**. Fixez la période exacte en fonction :

- De la disponibilité et de la complétude des données
- De la stabilité des définitions des indicateurs dans le temps
- Du fonctionnement du système national de données de routine

Une série chronologique de plusieurs années donne des estimations plus fiables des tendances et des variations saisonnières.

**Mises à jour régulières de l'analyse FASTR**

Pour les mises à jour régulières (par exemple, chaque trimestre) :

- Partez de la base de données FASTR existante et extrayez les mois les plus récents qui n'y sont pas encore (en général une **période de trois mois**)
- Extrayez à nouveau les **trois mois qui précèdent**, pour prendre en compte les rapports tardifs et les corrections des données récentes
- Si vous soupçonnez des corrections importantes des données plus anciennes, extrayez à nouveau une période passée plus longue

### Outils d'extraction des données

*La documentation complète reste à rédiger.*

Cette section couvrira :
- Les options d'exportation des données DHIS2
- L'extraction par l'API de DHIS2 (interface de programmation)
- Les transformations à apporter aux données
- Les contrôles de qualité des données extraites

## Importer les données dans la plateforme FASTR

L'extraction avec le Data Downloader produit des fichiers. Sur une instance pays de la plateforme FASTR, la plateforme tire elle-même les mêmes données directement de DHIS2, sans fichier intermédiaire. Trois éléments doivent être en place, dans cet ordre : une connexion DHIS2 enregistrée, une liste d'indicateurs, et une importation.

### La connexion DHIS2

Un administrateur enregistre une connexion DHIS2 par instance, sur la page **Données**, dans la carte **Connexion DHIS2**. La connexion contient l'URL de DHIS2 et les identifiants d'un utilisateur DHIS2 qui peut lire les données et les métadonnées. Elle est enregistrée chiffrée et sert à chaque recherche et à chaque importation ; personne n'a besoin de retaper les identifiants.

### La liste des indicateurs

Tous les indicateurs de l'instance se trouvent dans une seule table (**Données → SNIS → Indicateurs**). Chaque ligne a un **ID de l'indicateur** (lettres minuscules, chiffres et tirets bas, par exemple `anc1`), un **libellé** affiché sur les graphiques, et un **type** :

| Type | Ce que c'est | Comment il reçoit ses données |
|------|--------------|-------------------------------|
| **Élément DHIS2** | Un élément de données ou un indicateur DHIS2, avec au besoin une combinaison d'options de catégorie | Récupéré par une importation DHIS2 |
| **Téléversé** | Des valeurs fournies dans un fichier CSV | Téléversé sur la page Importations |
| **Somme** | La somme d'autres indicateurs | Calculé à partir de ses membres |
| **Calculé** | Une formule sur d'autres indicateurs et des chiffres de population | Calculé par le module Utilisation des services à la génération d'un paquet de résultats |

Les lignes marquées **Spécial** sont les indicateurs que les modules d'analyse lisent par leur ID (`anc1`, `delivery`, `bcg`, `penta1` et les autres). Remplissez ces lignes avec le bon code DHIS2 ; ne les recréez pas.

Pour ajouter des éléments DHIS2, cliquez sur **Ajouter depuis DHIS2** et cherchez dans DHIS2 par nom ou par ID. Cliquez sur **Ajouter** à côté de chaque élément, puis sur **Suivant : nommer les indicateurs**. Donnez à chaque élément un ID et un libellé, puis cliquez sur **Enregistrer**. Pour ajouter un sous-groupe, comme une tranche d'âge, utilisez la ligne de combinaison d'options de catégorie de l'élément, pas sa ligne principale.

### L'importation

La page **Données → SNIS → Données → Importations** a trois onglets, **En cours**, **À venir** et **Historique**, et un bouton **Nouvelle importation DHIS2**. L'assistant d'importation a quatre étapes :

1. **Indicateurs** : cochez les indicateurs à récupérer. Une importation DHIS2 ne peut pas récupérer les indicateurs calculés, sommes ou téléversés ; ils sont donc laissés de côté, et l'assistant le signale.
2. **Heure** : **Maintenant**, **Une fois, à une heure donnée**, ou **Récurrente** (chaque jour, chaque semaine, chaque mois ou tous les trois mois, avec une heure de début et un fuseau horaire). Une importation récurrente garde une instance à jour sans que personne ait à penser à la lancer.
3. **Configuration** : la plage de périodes, donnée par une année et un mois de départ et un nombre de mois.
4. **Vérifier et lancer** : la connexion, les indicateurs, la période et le nombre de paires (élément DHIS2, mois) à récupérer. Avant le lancement, cette étape vérifie aussi la sélection auprès de DHIS2. Elle avertit des ID qui pointent vers une formule DHIS2 plutôt que vers un élément de données, et des ID que DHIS2 ne reconnaît plus. Cliquez sur **Démarrer l'importation**.

L'importation tourne sur le serveur. L'onglet **En cours** montre sa progression, et **Historique** garde le résultat. L'importation conserve toutes les paires réussies, même si certaines ont échoué. L'onglet **Registre** de la page Données SNIS liste, pour chaque indicateur, les mois qui ont des données, la dernière importation et les mois en échec, et permet de relancer seulement ces mois-là.

Une importation change les données de l'instance. Elle ne change pas ce que montrent les visualisations, les présentations et les rapports, car ces produits lisent un paquet de résultats. Après une importation, un administrateur génère donc un nouveau paquet (**Résultats → Générer un nouveau paquet de résultats**), l'ouvre quand il est **Prêt**, l'épingle, puis déplace chaque produit vers ce paquet. Importer, générer, épingler : c'est la routine mensuelle d'une instance.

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
//            Modifiez les diapositives de l'atelier              //
//                   en dessous de cette ligne                    //
//                                                                //
////////////////////////////////////////////////////////////////////
-->

<!-- SLIDE:m2_0 -->
## À main levée...

![w:120](../resources/icons/raise-hand.svg)

Extrayez-vous régulièrement des données du DHIS2 ?

Si oui, quelles en sont les principales raisons ?
<!-- /SLIDE -->

<!-- SLIDE:m2_1 -->
## Pourquoi extraire les données du DHIS2 ?

**Ajustement de la qualité des données**

FASTR ajuste la qualité des données pour élargir les analyses possibles avec les données DHIS2 et produire des estimations plus robustes.

**Complexité de l'analyse**

FASTR utilise des méthodes statistiques absentes de DHIS2, comme des modèles des volumes attendus. Alors que DHIS2 permet de tracer des tendances dans le temps à partir de données brutes, FASTR peut aller plus loin en identifiant les augmentations ou diminutions significatives du volume de services, en ajustant les problèmes de qualité des données, en tenant compte des variations saisonnières attendues et en comparant des périodes clés, par exemple avant et après une réforme.

Choisissez DHIS2 ou l'approche FASTR selon l'objectif de votre analyse.
<!-- /SLIDE -->

<!-- SLIDE:m2_1a -->
## Des volumes, pas des pourcentages

<div class="columns">
<div>

| À extraire | À **ne pas** extraire |
|------------|------------------------|
| Visites CPN1 par formation sanitaire et par mois | Taux de couverture CPN1 (%) |
| Doses Penta1 administrées | Proportion de couverture vaccinale |
| Accouchements en établissement | Indicateurs de couverture pré-calculés |

</div>
<div>

**Pourquoi des volumes ?**

- Un pourcentage plafonne à 100 et masque le volume et les valeurs aberrantes.
- Des pourcentages de formations sanitaires de tailles différentes ne s'additionnent pas.
- La plateforme calcule la couverture avec les volumes et les dénominateurs (modules **Dénominateurs de couverture** et **Estimations de couverture**).
- Les modules **Évaluation** et **Ajustements de la qualité des données** ont besoin de volumes bruts.

</div>
</div>

<!--
NOTES DU PRÉSENTATEUR :
- FASTR analyse des volumes bruts de services, pas des pourcentages, des proportions ou des chiffres de couverture pré-calculés.
- C'est la règle la plus importante pour l'extraction des données.
- Les ajustements pour valeurs aberrantes et complétude ne fonctionnent que sur des volumes bruts.
- Erreur fréquente : extraire des « data elements » DHIS2 qui contiennent déjà la couverture en %.
- Toujours extraire le numérateur (volume de services) ; la plateforme s'occupe du reste.
- Si l'indicateur DHIS2 contient « taux », « % » ou « proportion », ce n'est pas le bon champ.
- Exemple concret à utiliser : visites CPN1 (volume) vs taux de couverture CPN1 (%).
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_1b -->
<!-- _class: columns-image-right -->

## Format et granularité des données

![h:200 Data format wide](resources/screenshots/data_format_wide.png)

- Les données doivent être téléchargées pour chaque **indicateur d'intérêt**, au **niveau de la formation sanitaire**, et **mensuellement** pour la **période d'intérêt**
- Les données doivent être sauvegardées en format long, ce qui signifie que chaque ligne représente une observation ou une mesure unique (voir l'exemple)
- Les données doivent être enregistrées au format .csv et peuvent être enregistrées dans un seul fichier .csv ou dans plusieurs fichiers .csv qui seront combinés lors du téléchargement vers la plateforme d'analyse

<!--
PRESENTER NOTES:
- Nous voulons utiliser les données les plus granulaires auxquelles nous avons accès afin de procéder à des évaluations plus fines de la qualité des données et des ajustements
- Nous voulons également pouvoir observer les tendances dans le temps, en tenant compte de la saisonnalité
- L'utilisation de données mensuelles au niveau de la formation sanitaire nous permet de réaliser l'analyse la plus solide
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_1d -->
## Combien de données ?

**Analyse FASTR initiale**

- Téléchargez environ cinq ans de données historiques, assez pour bien évaluer les tendances dans le temps
- La période exacte dépend de la disponibilité des données, de la stabilité des définitions des indicateurs et du système de données de routine du pays

**Mise à jour régulière de l'analyse FASTR**

- Partez de la base existante et téléchargez les mois récents pas encore inclus (en général trois mois pour une analyse trimestrielle)
- Incluez aussi les trois mois précédents, car les données récentes changent souvent avec les rapports tardifs ou les ajustements de qualité
- Si les données historiques ont pu changer de façon importante, retéléchargez une période plus longue
<!-- /SLIDE -->

<!-- SLIDE:m2_2 -->
## Extraction des données

<div class="columns">
<div>

Nous proposons deux outils pour l'extraction en masse des données DHIS2 : un Data Downloader convivial et une fonction d'importation directe au sein de la plateforme analytique FASTR.

Le Data Downloader fournit une interface simplifiée pour télécharger les données DHIS2. Cet outil est particulièrement utile pour explorer les métadonnées DHIS2 et télécharger des indicateurs nécessitant des dimensions désagrégées.

Le Data Downloader est disponible à l'adresse : https://github.com/worldbank/DHIS2-Downloader/releases/

</div>
<div>

![Data Downloader h:380](../resources/screenshots/data_downloader.png)

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2a -->
## Extraction des données

La **plateforme analytique FASTR** peut importer les données directement depuis le DHIS2. C'est souvent l'approche la plus simple une fois les indicateurs choisis.

![h:185 Direct import feature](resources/screenshots/platform/direct_import_1.png)

![h:185 Direct import interface](resources/screenshots/platform/direct_import_2.png)

<!-- /SLIDE -->

<!-- SLIDE:m2_2b -->
## DHIS2 Data Downloader

Le Data Downloader est une application de bureau permettant d'extraire des données du DHIS2.

**Caractéristiques principales :**
- Connexion à n'importe quelle instance DHIS2
- Parcourir et sélectionner les éléments de données et les indicateurs
- Télécharger les données au niveau de la formation sanitaire au format CSV
- Conserver l'historique des téléchargements

**Télécharger sur GitHub :** https://github.com/worldbank/DHIS2-Downloader/releases/

![demo h:35](../resources/icons/demo.svg) *Le facilitateur fera une démonstration du Data Downloader*
<!-- /SLIDE -->

<!-- SLIDE:m2_2c -->
## Data Downloader : Connexion

![Écran de connexion Data Downloader h:450](../resources/screenshots/data_downloader/01_login.png)

<!--
PRESENTER NOTES:
- Pratiquez le téléchargement de données + structure des formations sanitaires
- Besoin de vérifier les niveaux auxquels les formations sanitaires sont déclarées pour savoir si nous pouvons utiliser la fonction d'importation directe
-->
<!-- /SLIDE -->

<!-- SLIDE:m2_2d -->
## Data Downloader : Vue d'ensemble

<div class="columns">
<div>

![Data Downloader overview h:380](../resources/screenshots/data_downloader/02_overview.png)

</div>
<div>

**Interface principale**

- Parcourir les éléments de données et les indicateurs disponibles
- Sélectionner les périodes et les unités d'organisation
- Configurer les options de téléchargement
- Démarrer l'extraction des données

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2e -->
## Data Downloader : Historique des téléchargements

<div class="columns">
<div>

![Data Downloader history h:380](../resources/screenshots/data_downloader/03_history.png)

</div>
<div>

**Suivez vos téléchargements**

- Afficher toutes les sessions de téléchargement précédentes
- Retélécharger les données avec les mêmes paramètres
- Accéder aux journaux et à l'état des téléchargements
- Gérer les fichiers téléchargés

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2f -->
## Data Downloader : Dictionnaire de données

<div class="columns">
<div>

![Data Downloader dictionary h:380](../resources/screenshots/data_downloader/04_dictionary.png)

</div>
<div>

**Explorer les données disponibles**

- Parcourir tous les éléments de données de votre DHIS2
- Rechercher par nom ou par code
- Voir les métadonnées et les définitions
- Identifier les indicateurs pour votre analyse

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2g -->
## Data Downloader : liste des formations sanitaires

<div class="columns">
<div>

![Data Downloader facility list h:380](../resources/screenshots/data_downloader/05_facility_list.png)

</div>
<div>

**Gestion des formations sanitaires**

- Voir la liste complète des formations sanitaires
- Filtrer par niveau administratif
- Rechercher par nom de formation sanitaire
- Exporter les données de la formation sanitaire

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m2_2h -->
## Data Downloader : carte des formations sanitaires

<div class="columns">
<div>

![Data Downloader facility map h:380](../resources/screenshots/data_downloader/06_facility_map.png)

</div>
<div>

**Visualisation géographique**

- Télécharger les fichiers de limites GeoJSON
- Basculer les limites administratives par niveau (Niveau 1 = pays, Niveau 2 = régions, etc.)
- Les niveaux supérieurs affichent les points des formations sanitaires
- Utile pour vérifier la structure géographique

</div>
</div>
<!-- /SLIDE -->

---

**Contact** : <fastr@worldbank.org>
