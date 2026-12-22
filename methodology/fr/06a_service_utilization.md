<!-- AUTO-TRANSLATED from 06a_service_utilization.md -->
<!-- Add REVIEWED marker after human review to protect from overwrite -->

# Analyse de l'utilisation des services

## Contexte et objectif

### Objectif du module

Le module Utilisation des services montre la quantité de chaque service de santé délivrée au fil du temps : combien de consultations prénatales, d'accouchements, de vaccinations ou de consultations sont enregistrés chaque mois, et comment ces chiffres évoluent d'un trimestre à l'autre et d'une année à l'autre. Il présente aussi les indicateurs calculés, comme les taux et les proportions, et un tableau de bord qui colore chaque indicateur selon ses propres cibles.

Il répond à la première question qu'un programme pose à ses données de routine : les gens utilisent-ils le service plus ou moins qu'avant, et où ? Il ne dit pas si un changement est inhabituel une fois prises en compte la tendance et la saisonnalité habituelles. À cette question répond le [module Détection des perturbations](06b_disruption_detection.md), qui estime le volume attendu pour chaque mois et signale les mois qui s'en écartent.

### Raison d'être de l'analyse

Les comptages mensuels bruts sont difficiles à lire directement. Les volumes montent et descendent avec la saison, une formation sanitaire qui cesse de rapporter tire le total vers le bas, et une seule saisie erronée peut doubler le chiffre d'un district pour un mois. Le module Utilisation des services part donc des données ajustées produites par le module Ajustements de la qualité des données, additionne les comptages par zone et par période, et les présente dans quelques vues standard faciles à comparer.

L'analyse est descriptive : elle montre ce qui a été enregistré, pas pourquoi. Pour bien la lire, il faut savoir quel sens est favorable pour chaque indicateur. Plus d'accouchements en établissement, c'est une bonne nouvelle ; plus de mort-nés, non.

### Points clés

| Composante | Détails |
|-----------|---------|
| **Entrées** | Comptages mensuels ajustés du module Ajustements de la qualité des données, avec un seul comptage choisi dans **Paramètres par défaut des modules** (ajusté pour les valeurs aberrantes par défaut)<br>Chiffres de population, pour les indicateurs dont la formule utilise une population |
| **Sorties** | Une valeur par indicateur, zone et mois, que les graphiques additionnent par trimestre, année et zone<br>Cinq vues prêtes à l'emploi : Tableau de bord ; Valeurs des indicateurs dans le temps (mensuel) ; Variation trimestrielle ; Variation annuelle ; Variation annuelle par Zone administrative 2 |
| **Objectif** | Décrire et comparer les volumes de services et les valeurs des indicateurs dans le temps et entre zones, comme point de départ de l'interprétation |

---

## Flux de travail analytique

### Aperçu des étapes analytiques

1. **Partir des données ajustées.** Le module Ajustements de la qualité des données produit des comptages mensuels par formation sanitaire et par indicateur en quatre versions : non ajustés, ajustés pour les valeurs aberrantes, ajustés pour la complétude, et ajustés pour les deux. Le module Utilisation des services en utilise une, choisie dans **Paramètres par défaut des modules** avant la génération d'un paquet de résultats. Par défaut, c'est le comptage ajusté pour les valeurs aberrantes.

2. **Additionner par zone.** Les comptages des formations sanitaires sont additionnés par zone administrative de l'instance, mois par mois. Les graphiques peuvent ensuite afficher n'importe quel niveau de zone et n'importe quelle période (mois, trimestre ou année).

3. **Calculer les indicateurs calculés.** Pour les indicateurs définis par une formule, par exemple une proportion d'accouchements ou un taux rapporté à la population, le module prépare les éléments de la formule (numérateur, dénominateur, population). Quand un graphique est affiché, ces éléments sont additionnés pour la zone et la période montrées, puis la formule est appliquée une seule fois.

4. **Comparer les périodes.** Les vues trimestrielle et annuelle montrent le total de chaque période à côté du précédent, avec la variation en pourcentage écrite sur chaque barre. Les variations de plus de 10 % dans un sens ou dans l'autre sont colorées.

5. **Comparer aux cibles.** Le tableau de bord montre les 12 derniers mois pour chaque indicateur et chaque zone, en vert, jaune ou rouge selon les seuils définis pour cet indicateur.

### Points de décision clés

**Quel comptage utiliser**

Le comptage ajusté pour les valeurs aberrantes est la valeur par défaut et le choix habituel pour les rapports. Les comptages ajustés pour la complétude estiment ce qu'aurait été le volume si toutes les formations sanitaires avaient rapporté ; ils sont utiles pour la planification mais doivent être présentés comme des estimations. Le choix se fait une fois dans **Paramètres par défaut des modules** et s'applique à tous les paquets de résultats générés ensuite ; chaque paquet garde le réglage avec lequel il a été produit. Le module Ajustements de la qualité des données montre de combien chaque ajustement modifie les volumes.

**Niveau géographique**

Les totaux nationaux et régionaux sont assez stables pour être lus mois par mois. Les totaux de district sont plus irréguliers, surtout pour les indicateurs à faible volume, où un petit changement en nombre devient un grand pourcentage. Vérifiez les variations de district par rapport à la tendance régionale avant d'agir.

**Sens de l'indicateur**

Pour la plupart des indicateurs de services de santé maternelle, néonatale et infantile, une hausse est favorable. Pour quelques-uns, comme les mort-nés ou les décès maternels, une hausse est défavorable. Chaque indicateur a une **Direction** (Plus élevé = meilleur ou Plus bas = meilleur) sur la page **Indicateurs**, et ses seuils suivent ce sens. La direction détermine les couleurs du tableau de bord. Elle ne change pas les couleurs des graphiques de variation trimestrielle et annuelle, qui montrent toujours une hausse en vert sauf si l'option **Inverser rouge/vert pour plus élevé/plus bas** est cochée dans les réglages du graphique.

### Résultats de l'analyse et visualisation

Le module propose cinq vues prêtes à l'emploi. Chacune peut être filtrée par indicateur et par zone, et modifiée dans l'éditeur de visualisation.

**1. Tableau de bord**

Un tableau avec une colonne par indicateur et une ligne par région (Zone administrative 2), sur les 12 derniers mois. Chaque cellule est colorée selon la règle propre à l'indicateur : vert quand la cible est atteinte, jaune quand elle est proche, rouge quand elle est loin. Les seuils et la direction sont définis pour chaque indicateur calculé sur la page **Indicateurs**. Les indicateurs sans règle s'affichent sans couleur.

**2. Valeurs des indicateurs dans le temps (mensuel)**

Un graphique linéaire des valeurs mensuelles, avec un panneau par indicateur. Il sert à voir la tendance générale et à repérer les chutes ou pics soudains.

![Volumes mensuels de services, un panneau par indicateur](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

**3. Variation trimestrielle**

Un diagramme à barres des totaux trimestriels sur les 12 derniers mois, avec une ligne par indicateur. Chaque barre porte la variation en pourcentage par rapport au trimestre précédent.

![Variation trimestrielle](../resources/default_outputs/Module3_QoQ_change.png)

**4. Variation annuelle**

Un diagramme à barres des totaux annuels, avec une ligne par indicateur. Chaque barre porte la variation en pourcentage par rapport à l'année précédente.

**5. Variation annuelle par Zone administrative 2**

Le même graphique annuel, avec une colonne par région, pour comparer les régions côte à côte.

**Lire les graphiques de variation**

- La hauteur d'une barre est le total du trimestre ou de l'année.
- L'étiquette est la variation en pourcentage par rapport à la barre précédente. La première barre n'a pas d'étiquette, faute de point de comparaison.
- Les barres vertes ont augmenté de plus de 10 %, les rouges ont baissé de plus de 10 %, les grises ont moins varié. Le seuil peut être réglé entre 0 % et 25 % dans les réglages du graphique.
- La variation annuelle compare les totaux des années civiles. Si la dernière année est incomplète, par exemple de janvier à septembre seulement, son total paraîtra bien plus bas que l'année précédente complète et la barre montrera une forte baisse. Il en va de même pour un dernier trimestre incomplet. Vérifiez la période indiquée sous le titre du graphique avant de lire la dernière barre.

---

## Référence détaillée

### Entrées et réglages

| Entrée | Source |
|-------|--------|
| Comptages ajustés | Module Ajustements de la qualité des données, une ligne par formation sanitaire, mois et indicateur |
| Comptage utilisé | **Paramètres par défaut des modules** › Utilisation des services › Variable de comptage à utiliser : non ajusté, ajusté pour les valeurs aberrantes (par défaut), ajusté pour la complétude, ou ajusté pour les deux |
| Formules des indicateurs | Page **Indicateurs** : le type de chaque indicateur (Téléversé, Élément DHIS2, Somme, Calculé) et, pour les indicateurs calculés, sa formule |
| Population | Chiffres de population de l'instance, utilisés seulement quand une formule contient une population |

Le module enregistre une ligne par indicateur, zone et mois. Quand aucune formule n'utilise de population, les lignes sont au niveau administratif le plus fin des données du SNIS. Quand une formule utilise une population, elles sont au niveau des chiffres de population, et les niveaux plus fins sont additionnés.

### Indicateurs calculés et taux

Un indicateur calculé est une formule construite à partir d'autres indicateurs et, au besoin, d'une population. Le module garde séparément les éléments de chaque formule. Un graphique additionne chaque élément pour la zone et la période qu'il montre, puis applique la formule une seule fois. Une valeur régionale ou annuelle est donc la formule appliquée aux totaux, jamais une moyenne de pourcentages mensuels ou de district.

Les éléments sont préparés à la génération d'un paquet de résultats : une modification d'un indicateur ou de sa formule apparaît dans le paquet suivant.

Les taux rapportés à la population sont annualisés : le numérateur est divisé par la population multipliée par le nombre de mois couverts puis divisée par 12. Un taux mensuel ou trimestriel se lit donc comme un taux annuel et se compare directement à une valeur annuelle.

Les chiffres de population sont répartis entre les valeurs annuelles et prolongés d'au plus un an au-delà de la dernière. Quand une zone ou une année n'a pas de chiffre de population dans cette fenêtre, le taux n'a pas de valeur pour cette zone et cette période, et les totaux plus larges ne comptent que les zones et périodes qui en ont un. Un taux n'est jamais plus précis que les estimations de population sur lesquelles il repose.

Une ligne n'est gardée que si la formule donne un nombre. Un indicateur dont la formule ne peut être calculée nulle part, par exemple parce qu'un de ses éléments n'est jamais rapporté, n'apparaît pas dans le paquet.

### Mesures de variation

**La variation trimestrielle** compare le total d'un trimestre au trimestre précédent :

$$
\text{Variation trimestrielle (\%)} = \frac{\text{ce trimestre} - \text{trimestre précédent}}{\text{trimestre précédent}} \times 100
$$

**La variation annuelle** compare le total d'une année civile (janvier à décembre) à l'année civile précédente :

$$
\text{Variation annuelle (\%)} = \frac{\text{cette année} - \text{année précédente}}{\text{année précédente}} \times 100
$$

Les deux sont calculées pour chaque indicateur et chaque zone affichés. Quand la valeur précédente est nulle ou manquante, aucune variation n'est affichée. Les instances qui utilisent le calendrier éthiopien regroupent les trimestres selon ce calendrier.

### Couleurs et seuils

| Vue | Ce qui détermine la couleur |
|------|---------------------|
| Variation trimestrielle, Variation annuelle | La variation en pourcentage comparée à un seuil (10 % par défaut, réglable de 0 % à 25 %). Au-dessus du seuil : vert ; en dessous de moins le seuil : rouge ; entre les deux : gris. **Inverser rouge/vert pour plus élevé/plus bas** échange le rouge et le vert pour les indicateurs dont la hausse est défavorable. |
| Tableau de bord | La règle de mise en forme conditionnelle de chaque indicateur, définie sur la page **Indicateurs**. La règle suit la **Direction** de l'indicateur. |

### Interprétation

- Une barre colorée pose une question ; la réponse vient du contexte. Cherchez les campagnes, ruptures de stock, grèves, changements de politique et problèmes de rapportage sur les mêmes mois.
- Avant de lire la dernière barre d'un graphique annuel ou trimestriel, vérifiez que la période est complète.
- Pour les indicateurs à faible volume et les petites zones, lisez la variation en nombre à côté du pourcentage.
- Les mouvements soutenus sur plusieurs périodes pèsent plus qu'un seul trimestre coloré.
- Les derniers mois d'une série sont provisoires, car des rapports tardifs arrivent après la génération du paquet.
- Pour savoir si une variation dépasse ce que la tendance et la saisonnalité habituelles laisseraient prévoir, utilisez le module Détection des perturbations.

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

<!-- SLIDE:m6_0 -->
## Des données ajustées à l'analyse

Le module Ajustements de la qualité des données a produit le jeu de données ajustées : valeurs aberrantes remplacées, lacunes comblées.

Le module Utilisation des services utilise **un seul comptage**, choisi dans **Paramètres par défaut des modules** avant la génération d'un paquet de résultats : non ajusté, ou ajusté pour les valeurs aberrantes, la complétude ou les deux. Par défaut : ajusté pour les valeurs aberrantes.

Les diapositives suivantes couvrent deux regards sur la prestation de services :

- **Utilisation des services** : volumes et indicateurs calculés dans le temps, variation trimestrielle et annuelle, tableau de bord
- **Détection des perturbations** : un modèle statistique qui signale quand les volumes s'écartent de ce que l'historique de la formation sanitaire prévoit

<!--
NOTES POUR LE PRÉSENTATEUR :
- L'analyse de l'utilisation des services est l'étape où le travail d'ajustement porte ses fruits
- Les données ajustées révèlent les tendances de fond ; les données non ajustées montrent ce qui a été effectivement rapporté
- L'estimation de la couverture, qui rapporte les services à une population cible, vient ensuite
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_1 -->
## Analyse de l'utilisation des services

L'analyse de l'utilisation des services mesure les changements dans les volumes de services de santé au fil du temps. En comparant la prestation de services sur des années consécutives, cette analyse identifie les augmentations ou les diminutions des schémas d'utilisation selon les régions et les indicateurs.

La mesure principale est le **pourcentage de variation d'une année sur l'autre**, qui quantifie les changements dans la prestation de services entre deux années consécutives. La formule calcule la différence entre les volumes de l'année en cours et de l'année précédente, exprimée en pourcentage de l'année précédente. Les changements dépassant ±10 % sont colorés pour examen, car ils représentent généralement des changements significatifs dans la prestation de services plutôt que des variations normales. La comparaison porte sur les totaux des années civiles : une dernière année incomplète apparaît comme une baisse.
<!-- /SLIDE -->

<!-- SLIDE:m6_1c -->
## Sortie de l'utilisation des services

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Nombre de services déclarés h:300](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**Ce que vous voyez :** Graphique linéaire montrant les volumes de services absolus dans le temps par indicateur.

**Ce que cela représente :** Nombre de services délivrés chaque mois/trimestre.

**Interprétation :** Repérez les tendances globales (croissance/baisse) et les chutes ou pics soudains qui nécessitent une investigation.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1d -->
## Variation trimestre par trimestre

<div style="display: flex; gap: 1em;">
<div style="flex: 1.2;">

![Variation trimestre par trimestre h:300](../resources/default_outputs/Module3_QoQ_change.png)

</div>
<div style="flex: 1; font-size: 0.85em;">

**Ce que vous voyez :** Diagramme à barres des totaux trimestriels. Chaque barre porte la variation en pourcentage par rapport au trimestre précédent ; les variations au-delà de ±10 % sont colorées en vert (hausse) ou en rouge (baisse).

**Formule :** Variation TT % = (trimestre actuel – trimestre précédent) / trimestre précédent × 100

**Interprétation :** Les variations signalées appellent un suivi — s'agit-il d'un vrai changement programmatique, d'un problème de données ou d'un événement attendu ?

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1e -->
<!-- _class: output -->
## Variation annuelle

<div class="output-layout">
<div class="output-viz">

![Variation du volume de services h:300](../resources/default_outputs/Module3_1_Change_in_service_volume.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Diagramme à barres des totaux par année civile. Chaque barre porte la variation en pourcentage par rapport à l'année précédente ; les variations au-delà de ±10 % sont colorées en vert (hausse) ou en rouge (baisse). Une dernière année incomplète apparaît comme une forte baisse.

**Formule :** Variation AA % = (cette année - l'an dernier) / l'an dernier × 100

**Interprétation :** Les variations signalées appellent un suivi — vrai changement programmatique, problème de données ou événement attendu ?

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_1f -->
## Directionnalité des indicateurs

Une variation signalée ne devient un constat qu'une fois la direction souhaitée connue.

- **Indicateurs d'utilisation de services** (visites CPN, accouchements assistés, vaccinations) doivent **augmenter** quand le système se renforce.
- **Indicateurs de morbidité et mortalité** (décès maternels, malnutrition sévère, incidence des maladies) doivent **diminuer**.
- **Indicateurs à plage** se situent entre deux seuils. Le taux de césarienne en est le cas typique — trop bas signifie sous-accès, trop élevé signifie sur-médicalisation.

Une hausse de 15% des soins postnatals est une bonne nouvelle ; la même hausse des décès maternels ne l'est pas. Vérifiez toujours la direction avant de lire le signal.
<!-- /SLIDE -->





<!-- SLIDE:m6_s00 -->
## Analyse des données

Trois choses que FASTR fait avec vos données :

1. **Utilisation des services** — combien de services ont été délivrés, comment cela a changé trimestre par trimestre et d'une année à l'autre, et quelle direction est « bonne » pour chaque indicateur.
2. **Détection des perturbations** — séparer les vraies baisses de services des variations saisonnières normales en apprenant le rythme attendu de chaque indicateur.
3. **Couverture** — combiner le numérateur (volumes SNIS) avec un dénominateur défendable (population cible) pour estimer la part des personnes qui avaient besoin d'un service et l'ont reçu.

Chaque sous-thème se termine par les sorties FASTR que vous verrez dans la plateforme, et comment les lire.
<!-- /SLIDE -->

<!-- SLIDE:m6_s0b -->
## Qu'est-ce que l'utilisation des services ?

L'utilisation des services mesure **combien de services de santé sont délivrés** — visites prénatales, vaccinations, accouchements, consultations externes — pour qui, où, et dans le temps.

La suivre vous dit si le système répond à la demande. Une tendance à la hausse peut indiquer un meilleur accès ; une baisse peut signaler une rupture de stock, une grève, un choc, ou une vraie baisse du besoin.

FASTR calcule l'utilisation des services à partir des données SNIS, ventilées par indicateur, géographie et période. Les sorties qui suivent montrent le volume lui-même, comment il a varié trimestre par trimestre et d'une année à l'autre, et quelle direction est bonne pour chaque indicateur.
<!-- /SLIDE -->

<!-- SLIDE:m6_s2 -->
## Utilisation des services : détecter les changements

Les volumes de services montent et descendent naturellement — plus de cas de paludisme en saison des pluies, par exemple. Comment distinguer une **variation normale** d'une **vraie perturbation** ?

**FASTR apprend le rythme normal** de chaque indicateur dans chaque zone :
- Tendance à long terme (les services augmentent-ils ou diminuent-ils ?)
- Saisonnalité (quels mois sont habituellement plus élevés ?)

Puis il compare les **volumes observés** aux **volumes attendus** :

- **En dessous** de l'attendu → perturbation potentielle (rupture de stock ? grève ? conflit ?)
- **Au-dessus** de l'attendu → hausse inhabituelle (campagne de vaccination ? nouveau programme ?)

Le module mesure **combien de services ont été perdus ou gagnés** et sur quelle durée.
<!-- /SLIDE -->


<!-- SLIDE:m6_s1 -->
## Analyse de l'utilisation des services

L'analyse de l'utilisation des services suit le nombre de services de santé fournis au fil du temps, identifiant les tendances, les anomalies et les comparaisons entre les zones.

<!-- _class: output -->

<div class="output-layout">
<div class="output-viz">

![Nombre de services déclarés h:300](../resources/default_outputs/Module3_5_Number_of_services_reported.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Graphique linéaire montrant les volumes de services absolus au fil du temps par indicateur.

**Ce qu'il montre :** Comptage des services fournis chaque mois/trimestre.

**Interprétation :** Recherchez les tendances globales (augmentation/diminution) et les baisses ou pics soudains qui peuvent nécessiter une investigation.

</div>
</div>
<!-- /SLIDE -->

<!-- SLIDE:m6_s1b -->
<!-- _class: output -->
## Résultat de la variation d'une année sur l'autre

<div class="output-layout">
<div class="output-viz">

![Changement du volume de service h:300](../resources/default_outputs/Module3_1_Change_in_service_volume.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Diagramme à barres des totaux par année civile. Chaque barre porte la variation en pourcentage par rapport à l'année précédente ; les variations au-delà de ±10 % sont colorées en vert (hausse) ou en rouge (baisse). Une dernière année incomplète apparaît comme une forte baisse.

**Formule :** Changement annuel % = (cette année - année dernière) / année dernière × 100

**Interprétation :** Les changements signalés nécessitent un suivi - s'agit-il d'un vrai changement de programme, d'un problème de données ou d'un événement attendu ?

</div>
</div>

<!--
PRESENTER NOTES:
- Version condensée combinant les tendances de service et la comparaison annuelle
- Le premier graphique montre les volumes absolus - identifier les schémas globaux
- Le deuxième graphique montre les changements relatifs - plus facile à comparer entre les indicateurs
- Les changements annuels > ±10 % sont colorés - le seuil est configurable
- Vérifiez la période : une dernière année incomplète apparaît comme une baisse
- Pour les changements signalés, demandez : problème de qualité des données, vrai changement de programme ou événement externe ?
- Les indicateurs de comptage ne nécessitent pas de dénominateurs de population - utile quand les dénominateurs sont incertains
-->
<!-- /SLIDE -->

<!-- SLIDE:m6_s0c -->
## Directionnalité des indicateurs

Un changement signalé ne devient un résultat utile qu'une fois connue la direction dans laquelle l'indicateur doit évoluer.

- **Indicateurs d'utilisation des services** (CPN, accouchement assisté, vaccinations) : devraient **monter** quand les systèmes se renforcent.
- **Indicateurs de morbidité et de mortalité** (décès maternels, malnutrition sévère, incidence des maladies) : devraient **baisser**.
- **Indicateurs à plage** : se situent entre deux seuils. Le taux de césarienne en est l'exemple type — trop bas signale un manque d'accès, trop élevé signale une médicalisation excessive.

Une hausse de 15 % des consultations postnatales est une bonne nouvelle ; la même hausse pour les décès maternels ne l'est pas. Toujours vérifier la direction avant de lire le signal.
<!-- /SLIDE -->

<!-- SLIDE:m6_s1a -->
<!-- _class: output -->
## Variation trimestrielle

<div class="output-layout">
<div class="output-viz">

![Variation trimestrielle h:300](../resources/default_outputs/Module3_QoQ_change.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Diagramme à barres des totaux trimestriels. Chaque barre porte la variation en pourcentage par rapport au trimestre précédent ; les variations au-delà de ±10 % sont colorées en vert (hausse) ou en rouge (baisse).

**Formule :** Variation trimestrielle % = (trimestre en cours – trimestre précédent) / trimestre précédent × 100

**Interprétation :** Les variations signalées nécessitent un suivi — s'agit-il d'un changement réel du programme, d'un problème de données ou d'un événement attendu ?

</div>
</div>

<!--
NOTES DU PRÉSENTATEUR :
- Les variations trimestrielles >±10 % sont colorées — le seuil est configurable
- Pour les variations signalées, demandez : problème de qualité des données, changement réel du programme ou événement externe ?
- Les indicateurs de comptage ne nécessitent pas de dénominateurs de population — utile lorsque les dénominateurs sont incertains
- Complémentaire à la vue annuelle : capture les changements plus récents
-->
<!-- /SLIDE -->

