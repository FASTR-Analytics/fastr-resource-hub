---
marp: true
theme: fastr
paginate: true
---

## Utiliser les relations démographiques pour estimer les dénominateurs

À partir d'un point d'entrée (ex. : grossesses issues de la CPN1), on enchaîne des ratios démographiques pour obtenir la population cible de chaque autre service. Chaque flèche de la cascade est un taux du module ; sa valeur par défaut peut être remplacée par des chiffres nationaux (EDS, UN IGME, état civil) :

- Grossesses → naissances vivantes : perte de grossesse, jumeaux, mortinatalité
- Naissances vivantes → nourrissons éligibles au DTC : mortalité néonatale
- Éligibles au DTC → éligibles à la rougeole : mortalité post-néonatale

Ainsi, FASTR déduit le dénominateur de tout service d'une seule entrée.
