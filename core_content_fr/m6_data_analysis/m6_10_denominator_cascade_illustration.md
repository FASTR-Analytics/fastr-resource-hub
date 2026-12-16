---
marp: true
theme: fastr
paginate: true
---

## Estimation des dénominateurs à partir de CPN1

Exemple travaillé. L'enquête dit que 80% des femmes enceintes reçoivent une visite CPN1. Le SNIS rapporte 10 000 visites CPN1 sur la période, donc 10 000 ÷ 0,80 ≈ 12 500 grossesses. À partir des grossesses, FASTR parcourt la cascade : grossesses → accouchements (appliquer le taux de perte de grossesse) → naissances (ajouter les jumeaux) → naissances vivantes (appliquer le taux de mortinatalité) → nourrissons éligibles au DTC et à la rougeole (appliquer la mortalité néonatale et post-néonatale). Chaque taux est un paramètre du module, avec une valeur par défaut que le pays peut remplacer par ses propres chiffres. La chaîne se termine par la population éligible pour chaque service en aval (DTC, rougeole, vitamine A, vaccination complète) sans avoir à interroger l'enquête pour chacun.

![Exemple de cascade de dénominateurs h:340](../../resources/diagrams_fr/denominator_cascade_example.svg)

<!--
PRESENTER NOTES:
- Parcourir l'exemple lentement : visites CPN1 → taux de couverture → grossesses → étapes de la cascade
- Les 80% viennent de l'enquête, les 10 000 du SNIS : c'est la rencontre des deux sources de données
- Le taux de chaque étape est propre au pays ; les chiffres au-dessus des flèches du diagramme sont illustratifs
- Point d'arrivée avec les taux par défaut : ~11 613 enfants éligibles à la vaccination DTC (à partir de 12 500 grossesses)
- Les chiffres sont illustratifs ; les taux réels varient selon les pays
-->
