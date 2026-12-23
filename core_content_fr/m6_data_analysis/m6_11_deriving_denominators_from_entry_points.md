---
marp: true
theme: fastr
paginate: true
---

## Dérivation des dénominateurs à partir des points d'entrée

Chaque indicateur SNIS (CPN1, accouchements, BCG, Penta1) sert de **point d'entrée** pour calculer les dénominateurs. De là, la cascade dérive les autres populations dans les deux sens :

- **En aval :** appliquer les taux de mortalité/attrition
  - *Exemple :* éligible au DTC → éligible à la rougeole1 → éligible à la rougeole2
- **En amont :** inverser les taux de mortalité (rajouter les décès)
  - *Exemple :* Penta1 → naissances vivantes → naissances → grossesses

On obtient **plusieurs estimations indépendantes du dénominateur** pour chaque population cible. La plateforme en garde une : la chaîne CPN1, accouchements ou Penta1 la plus proche de UN WPP.

<!--
PRESENTER NOTES:
- Chaque indicateur SNIS peut servir de point d'entrée pour le calcul du dénominateur
- La cascade fonctionne dans deux directions - avant et arrière
- En aval : appliquer les taux de mortalité pour obtenir les populations en aval
- En amont : inverser la logique (rajouter les décès) pour obtenir les populations en amont
- Exemple : à partir de Penta1, on peut estimer les naissances vivantes, puis les naissances, puis les grossesses
- Plusieurs points d'entrée nous donnent plusieurs estimations de dénominateurs indépendantes
- Avoir plusieurs estimations permet de les comparer ; une seule chaîne est gardée, la plus proche de UN WPP
-->
