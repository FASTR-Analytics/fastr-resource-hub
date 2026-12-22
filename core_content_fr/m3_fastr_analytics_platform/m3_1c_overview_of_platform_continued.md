---
marp: true
theme: fastr
paginate: true
---

## Des données au rapport : à la main et avec FASTR

![Le rapport mensuel à la main et avec FASTR w:580](../../resources/diagrams_fr/workflow_manual_vs_fastr.svg)

À la main, chaque rapport est refait depuis un export DHIS2. Avec FASTR, le rapport est **lié à un paquet de résultats** : passez-le au paquet du nouveau mois et tous les graphiques se mettent à jour.

<!--
PRESENTER NOTES:
- Les quatre étapes grises sont ce que la plupart des équipes font aujourd'hui ; demandez à la salle combien de temps prend un rapport.
- Les trois étapes vertes sont le circuit de la plateforme : Données → Importer, Résultats → Générer un paquet de résultats, Produits → rapport. Seules les deux premières demandent un administrateur.
- Les graphiques d'un rapport FASTR restent liés au paquet : mettre à jour le rapport, c'est changer de paquet, pas tout reconstruire.
-->
