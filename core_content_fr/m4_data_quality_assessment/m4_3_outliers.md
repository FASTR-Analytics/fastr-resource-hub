---
marp: true
theme: fastr
paginate: true
---

## Valeurs aberrantes

La présence de valeurs aberrantes permet de déterminer si un point de données d'une série de valeurs est extrême (anormalement élevé ou bas) par rapport aux autres points de la série.

Les valeurs aberrantes peuvent être le résultat de changements dans les activités programmatiques (comme une campagne intensifiée) ou peuvent être des problèmes de qualité des données.

Pour l'analyse FASTR, nous identifions les valeurs très éloignées du volume habituel de services déclaré par la formation sanitaire. La plupart des valeurs signalées sont anormalement élevées ; une valeur anormalement basse peut aussi être signalée, mais seulement si le nombre reste supérieur à 100.

<!--
PRESENTER NOTES:
- La présence de valeurs aberrantes examine si un point de données dans une série de valeurs est extrême (anormalement élevé ou bas) par rapport aux autres de la série
- Les valeurs aberrantes peuvent résulter de changements dans les activités programmatiques (comme une campagne intensifiée) ou peuvent être des problèmes de qualité des données
- Pour l'analyse FASTR, les valeurs aberrantes sont les valeurs très éloignées du volume habituel de services déclaré par la formation sanitaire. La plupart des valeurs signalées sont anormalement élevées ; une valeur anormalement basse peut aussi être signalée, mais seulement si le nombre reste supérieur à 100
- Les valeurs aberrantes sont identifiées en évaluant la variation au sein de la formation sanitaire des rapports mensuels pour chaque indicateur
- Une valeur aberrante est définie comme : une valeur qui s'écarte de plus de 10 fois l'écart absolu médian (MAD) de la valeur médiane de la formation sanitaire pour l'indicateur, OU une valeur qui représente plus de 80 % du volume de la formation sanitaire pour cet indicateur sur les 12 mois glissants
- ET pour laquelle : le volume n'est pas manquant et le volume est supérieur à 100
-->
