---
marp: true
theme: fastr
paginate: true
---

<!-- _class: output -->
## Sortie de l'ajustement des valeurs aberrantes

<div class="output-layout">
<div class="output-viz">

![Ajustement des valeurs aberrantes](../../resources/default_outputs/Default_1._Percent_change_in_volume_due_to_outlier_adjustment.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Carte de chaleur montrant l'évolution du volume de services après remplacement des valeurs aberrantes par des moyennes mobiles.

**Formule :** % de variation = |initial − ajusté| / initial × 100

**Interprétation :** Les valeurs indiquent l'ampleur de la variation, jamais son sens. Le remplacement des valeurs aberrantes diminue généralement le volume, car la plupart des valeurs signalées sont élevées. De larges ajustements justifient une enquête sur leur origine.

</div>
</div>
