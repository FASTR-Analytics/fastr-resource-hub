---
marp: true
theme: fastr
paginate: true
---

## Des données au rapport : à la main et avec FASTR

<div class="columns-image-right">
<div>

À la main, chaque rapport est refait depuis un export DHIS2. Avec FASTR, le rapport est **lié à un paquet de résultats** : passez-le au paquet du nouveau mois et tous les graphiques se mettent à jour.

</div>
<div>

![Le rapport mensuel à la main et avec FASTR](../../resources/diagrams_fr/workflow_manual_vs_fastr.svg)

</div>
</div>

<!--
PRESENTER NOTES:
- Les quatre étapes grises sont ce que la plupart des équipes font aujourd'hui ; demandez à la salle combien de temps prend un rapport.
- Les trois étapes vertes sont le circuit de la plateforme : Données → Importer, Résultats → Générer un paquet de résultats, Produits → rapport. Seules les deux premières demandent un administrateur.
- Les graphiques d'un rapport FASTR restent liés au paquet : mettre à jour le rapport, c'est changer de paquet, pas tout reconstruire.
-->
