---
marp: true
theme: fastr
paginate: true
---

## Utiliser les relations démographiques pour estimer les dénominateurs

Une fois qu'on a un point d'entrée — par exemple, le nombre de grossesses dérivé de CPN1 — on peut enchaîner des ratios démographiques pour calculer la population cible de chaque autre service. Chaque flèche de la cascade est un taux fixé dans le module, avec une valeur par défaut que l'on peut remplacer par des chiffres nationaux (EDS, UN IGME, statistiques d'état civil) :

- Grossesses → naissances vivantes utilise les taux de perte de grossesse, de jumeaux et de mortinatalité
- Naissances vivantes → nourrissons éligibles au DTC utilise la mortalité néonatale
- Nourrissons éligibles au DTC → enfants éligibles à la rougeole utilise la mortalité post-néonatale

Combinez la chaîne et FASTR peut déduire le dénominateur de n'importe quel service à partir d'une seule entrée.
