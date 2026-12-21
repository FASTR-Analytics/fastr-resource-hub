---
marp: true
theme: fastr-handout
paginate: true
class: redesign
footer: "FASTR · Récapitulatif méthodologique · Détection des perturbations"
---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Récapitulatif méthodologique · Détection des perturbations</span>

# Détection des perturbations

<p class="meta-line"><strong>Ce que fait le module</strong> · <strong>Comment lire ses résultats</strong></p>

<div class="p1-grid">
<aside class="p1-sidebar">

<p class="sb-label">Ce qu'il fait</p>

Ce module repère les mois où un service a été **nettement plus bas ou plus haut que prévu**, une fois pris en compte la saison, la tendance de long terme et le niveau propre à chaque établissement.

<p class="sb-label">La question à laquelle il répond</p>

*« Les établissements qui ont rapporté ont-ils délivré moins que d'habitude à cette période de l'année ? »*

<p class="sb-label">Bâti sur des données propres</p>

Il utilise les données du module Ajustements de la qualité des données corrigées des valeurs aberrantes, mais **sans** combler les rapports manquants. Il a besoin de voir ces trous, car il les traite à part.

</aside>
<div class="p1-main">

## Comment il fonctionne

Un total peut baisser pour deux raisons : certains établissements n'ont pas envoyé leur rapport, ou les établissements qui ont rapporté ont délivré moins de services. Seul le second cas est une perturbation des services. Le module pose donc deux questions sur chaque établissement, chaque mois :

1. **L'établissement a-t-il rapporté ?**
2. **Quand il a rapporté, combien a-t-il délivré** par rapport à ce qu'il délivre habituellement à cette période de l'année ?

À partir de l'historique de chaque établissement, le module calcule un nombre **attendu** de services pour chaque mois. Pour chaque zone, il additionne ensuite les nombres attendus **des seuls établissements qui ont rapporté** ce mois-là, et les compare à ce que ces mêmes établissements ont rapporté. Un établissement resté silencieux est retiré des deux côtés : il ne peut pas créer de fausse perturbation.

Autour du nombre attendu, le module trace une **bande** qui montre son degré de certitude. Un mois est signalé comme **déficit** quand le chiffre rapporté tombe sous la bande, et comme **excédent** quand il passe au-dessus.

<div class="callout-footer">La méthode est bayésienne : elle estime à partir des données à quel point chaque valeur attendue est probable, et la bande contient le nombre attendu avec une probabilité de 95 %.</div>

</div>
</div>

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Comment il fonctionne · en image</span>

## Deux questions pour chaque établissement

![Deux questions par établissement : a-t-il rapporté ce mois-ci, et quand il a rapporté, combien a-t-il délivré w:100%](../../../resources/diagrams_fr/disruption_bayes_two_questions.svg)

La grille montre trois établissements sur six mois. Les cases grises sont les mois sans rapport. La première question est posée pour chaque case ; la seconde seulement pour les cases avec un rapport.

Chaque établissement est comparé à son **propre** historique : un grand hôpital et un petit poste de santé ont chacun leur propre niveau attendu.

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Résultat 1 · le graphique des perturbations</span>

## Lire le graphique

![Ligne observée, ligne attendue en pointillé et bande grise à 95 %, en rouge quand l'observé passe sous la bande et en vert quand il passe au-dessus w:100%](../../../resources/diagrams_fr/disruption_bayes_chart.svg)

- **Ce qu'il montre** : le nombre rapporté chaque mois (**ligne pleine**), le nombre attendu (**ligne pointillée**) et la **bande** grise autour. Quand la ligne pleine tombe sous la bande, l'écart est ombré en **rouge** (un déficit) ; quand elle passe au-dessus, en **vert** (un excédent). Un panneau par indicateur, au niveau national ou pour chaque région ou district
- **Comment le lire** : un mois dans la bande est une variation normale et n'est pas signalé. Un seul mois rouge mérite un coup d'œil ; plusieurs mois rouges de suite sont le signal sur lequel agir. Du rouge aux mêmes mois sur plusieurs indicateurs indique un événement qui a touché tout le système
- **Points d'attention** : les derniers mois peuvent encore changer, car des rapports arrivent en retard après la génération des résultats. Pour les indicateurs où une hausse est défavorable, comme les décès, cochez **Inverser rouge/vert pour excédent/déficit** dans les réglages du graphique. La bande est plus large pour les petites zones et les services rares, car il y a moins de données

---

<div class="brand-line"><span class="rule"></span><img src="../../../resources/logos/FASTR_Primary_01_FullName.png" alt="FASTR" height="28"></div>

<span class="eyebrow">Résultat 2 · dans la plateforme</span>

## Graphique des perturbations et tableau des écarts

![Le graphique des perturbations dans la plateforme : un panneau par indicateur, ligne observée pleine, ligne attendue en pointillé et bande grise w:100%](../../../resources/screenshots/platform_v2_en/13h_explore_disruption.png)

- **Graphique des perturbations** : dans **Explorer**, choisissez **Détection des perturbations** et la métrique observé et attendu. Changez le niveau de zone pour voir les régions ou les districts
- **Tableau et carte des écarts** : l'écart en pourcentage entre rapporté et attendu, (rapporté − attendu) ÷ attendu, par région ou district, sur le dernier trimestre par défaut. Les cellules sont colorées à 5 %, 10 % et 20 % sous ou au-dessus de l'attendu. Ce sont des paliers fixes : seul le graphique montre si un mois sort de la bande

<div class="callout-footer">Un mois rouge signifie que les établissements qui ont rapporté ont délivré moins que prévu. C'est une invitation à chercher ce qui s'est passé ces mois-là (ruptures de stock, grèves, insécurité, campagne), pas une preuve de baisse.</div>
