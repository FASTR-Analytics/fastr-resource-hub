---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Récapitulatif méthodologique · Utilisation des services"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Récapitulatif méthodologique · Utilisation des services</span>

# Utilisation des services

<p class="meta-line"><strong>Ce que fait le module</strong> · <strong>Comment lire ses résultats</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Ce qu'il fait</p>

Ce module montre **combien de services** sont délivrés chaque mois (consultations prénatales, accouchements, vaccinations, consultations) et comment ces chiffres évoluent d'un trimestre ou d'une année à l'autre.

<p class="sb-label">La question à laquelle il répond</p>

*« Ce service est-il plus ou moins utilisé qu'avant, et où ? »*

<p class="sb-label">Bâti sur des données propres</p>

Il utilise les données **ajustées** du module Ajustements de la qualité des données : un mois manquant ou une saisie erronée ne fausse pas les totaux.

</aside>
<div class="p1-main">

## Comment il fonctionne

Le module additionne les chiffres mensuels de chaque établissement, zone par zone. Un graphique peut ensuite montrer n'importe quel niveau (national, région, district) et n'importe quelle période (mois, trimestre ou année).

Il propose des vues prêtes à l'emploi :

- **Valeurs des indicateurs dans le temps** : une ligne par indicateur, mois par mois
- **Variation trimestrielle** et **Variation annuelle** : une barre par trimestre ou par année, avec la variation en pourcentage par rapport à la barre précédente
- **Variation annuelle par région** : la même chose, région par région, côte à côte
- **Tableau de bord** : les 12 derniers mois pour chaque indicateur et chaque région, en vert, jaune ou rouge selon les cibles fixées pour cet indicateur

Pour les indicateurs calculés, comme un taux par habitant, les éléments de la formule sont d'abord additionnés, puis la formule est appliquée une seule fois aux totaux. Une valeur régionale n'est jamais une moyenne de pourcentages de districts.

<div class="callout-footer">Ce module décrit ce qui a été enregistré. Pour savoir si une variation est inhabituelle une fois la saison et la tendance prises en compte, utilisez le module Détection des perturbations.</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Résultat 1 · mois par mois</span>

## Valeurs des indicateurs dans le temps

![Volumes mensuels de services, un panneau par indicateur w:100%](../../../resources/default_outputs/Module3_5_Number_of_services_reported.png)

- **Ce qu'il montre** : un panneau par indicateur, avec le nombre de services enregistrés chaque mois
- **Comment le lire** : suivez chaque ligne pour la direction générale (hausse, stable ou baisse), puis cherchez les marches ou les creux soudains. Comparez les panneaux : un creux aux mêmes mois sur plusieurs indicateurs indique un événement qui a touché tout le système, comme une grève ou une rupture de stock
- **Points d'attention** : les derniers mois peuvent encore augmenter, car des rapports arrivent en retard après la génération des résultats

<div class="callout-footer">Exemple : dans ce graphique, la 1re consultation prénatale passe lentement d'environ 23 000 par mois en 2019 à plus de 30 000 en 2025.</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Résultat 2 · de combien cela a bougé</span>

## Variation annuelle et trimestrielle

![Volume de services par année, avec la variation en pourcentage par rapport à l'année précédente w:100%](../../../resources/default_outputs/Module3_1_Change_in_service_volume.png)

- **Ce qu'il montre** : le total de chaque année (ou trimestre), une ligne par indicateur. L'étiquette d'une barre est la variation en pourcentage par rapport à la barre précédente. Une barre est **verte** quand elle a augmenté de plus de 10 %, **rouge** quand elle a baissé de plus de 10 %, et grise sinon. Le seuil de 10 % peut être modifié dans les réglages du graphique
- **Comment le lire** : lisez une ligne pour voir si un service augmente, diminue ou reste stable, puis lisez l'étiquette d'une barre colorée pour voir de combien
- **Points d'attention** : une dernière période incomplète. Une année qui s'arrête en septembre est comparée à une année précédente complète, elle paraîtra donc en baisse. Vérifiez toujours les dates sous le titre du graphique avant de lire la dernière barre

<div class="callout-footer">Exemple : tous les indicateurs ont une barre rouge pour 2025, entre −13 % et −19 % environ. Mais le graphique s'arrête en septembre 2025 : 2025 ne compte que 9 mois contre 12 en 2024. Le graphique mensuel montre que ces mêmes services continuent d'augmenter. Ces barres rouges ne sont pas une vraie baisse.</div>
