---
marp: true
theme: fastr
paginate: true
---

## Estimer les dénominateurs à partir de CPN1

L'enquête dit que 80% des femmes enceintes reçoivent la CPN1 et le SNIS rapporte 10 000 visites CPN1, donc 10 000 ÷ 0,80 ≈ 12 500 grossesses. FASTR parcourt ensuite la cascade, avec un taux par étape. Chaque taux est un paramètre du module, avec une valeur par défaut que le pays peut remplacer.

![Exemple de cascade de dénominateurs h:320](../../resources/diagrams_fr/denominator_cascade_example.svg)

<!--
PRESENTER NOTES:
- Parcourir l'exemple lentement : visites CPN1 → taux de couverture → grossesses → étapes de la cascade
- Les 80% viennent de l'enquête, les 10 000 du SNIS : c'est la rencontre des deux sources de données
- Les étapes de la cascade : grossesses → accouchements (appliquer le taux de perte de grossesse) → naissances (ajouter les jumeaux) → naissances vivantes (appliquer le taux de mortinatalité) → nourrissons éligibles au DTC et à la rougeole (appliquer la mortalité néonatale et post-néonatale)
- La chaîne se termine par la population éligible pour chaque service en aval (DTC, rougeole, vitamine A, vaccination complète) sans avoir à interroger l'enquête pour chacun
- Le taux de chaque étape est propre au pays ; les chiffres au-dessus des flèches du diagramme sont illustratifs
- Point d'arrivée avec les taux par défaut : ~11 613 enfants éligibles à la vaccination DTC (à partir de 12 500 grossesses)
- Les chiffres sont illustratifs ; les taux réels varient selon les pays
-->
