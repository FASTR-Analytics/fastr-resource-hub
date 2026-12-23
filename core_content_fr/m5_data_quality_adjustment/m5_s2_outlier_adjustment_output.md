---
marp: true
theme: fastr
paginate: true
---

<!-- _class: output -->
## Résultat de l'ajustement des valeurs aberrantes

<div class="output-layout">
<div class="output-viz">

![Ajustement des valeurs aberrantes](../../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant dans quelle mesure le volume de services a changé après le remplacement des valeurs aberrantes par des moyennes mobiles.

**Formule :** % de changement = |original - ajusté| / original × 100

**Interprétation :** Les valeurs indiquent l'ampleur de la variation, jamais son sens. Le remplacement des valeurs aberrantes diminue généralement le volume, car la plupart des valeurs signalées sont élevées. Les ajustements importants justifient une investigation de leur source.

</div>
</div>
