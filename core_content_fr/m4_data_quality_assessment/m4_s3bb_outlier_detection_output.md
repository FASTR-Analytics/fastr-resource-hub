---
marp: true
theme: fastr
paginate: true
---

<!-- _class: output -->
## Sortie de la détection des valeurs aberrantes

<div class="output-layout">
<div class="output-viz">

![Sortie valeurs aberrantes](../../resources/default_outputs/Default_1._Proportion_of_outliers.png)

</div>
<div class="output-text">

**Ce que vous voyez :** Heatmap montrant la proportion de valeurs signalées comme aberrantes par indicateur et région.

**Formule :** % Valeurs aberrantes = (valeurs signalées / total des valeurs) × 100

**Interprétation :** Des taux élevés peuvent indiquer des erreurs de saisie de données ou des événements légitimes comme des campagnes. Examinez les registres des formations sanitaires pour distinguer les deux.

</div>
</div>

<!--
PRESENTER NOTES:
- La présence de valeurs aberrantes examine si un point de données dans une série de valeurs est extrême (anormalement élevé ou bas) par rapport aux autres de la série
- Les valeurs aberrantes peuvent résulter de changements dans les activités programmatiques (comme une campagne intensifiée) ou peuvent être des problèmes de qualité des données
- Pour l'analyse FASTR, les valeurs aberrantes sont les valeurs très éloignées du volume habituel de services déclaré par la formation sanitaire. La plupart des valeurs signalées sont anormalement élevées ; une valeur anormalement basse peut aussi être signalée, mais seulement si le nombre reste supérieur à 100
- Les valeurs aberrantes sont identifiées en évaluant la variation au sein de la formation sanitaire des rapports mensuels pour chaque indicateur
- Une valeur aberrante est définie comme : une valeur qui s'écarte de plus de 10 fois l'écart absolu médian (MAD) de la valeur médiane de la formation sanitaire pour l'indicateur, OU une valeur qui représente plus de 80 % du volume de la formation sanitaire pour cet indicateur sur les 12 mois glissants
- ET pour laquelle : le volume n'est pas manquant et le volume est supérieur à 100
-->
