---
marp: true
theme: fastr
paginate: true
---

## Méthodologie de détection des valeurs aberrantes

Les valeurs aberrantes sont identifiées en évaluant la variation au sein de la formation sanitaire des rapports mensuels pour chaque indicateur.

Une valeur aberrante est définie comme :

Une valeur qui s'écarte de plus de **10 fois l'écart absolu médian (MAD)** de la valeur médiane de la formation sanitaire pour l'indicateur (au-dessus ou au-dessous), **OU** une valeur qui représente **plus de 80 %** du volume de la formation sanitaire pour cet indicateur sur les 12 mois glissants

*Le MAD (écart absolu médian, median absolute deviation en anglais) mesure la dispersion d'un jeu de données : c'est la médiane des écarts absolus par rapport à la médiane. Robuste face aux valeurs aberrantes, il exprime la variabilité dans les unités d'origine.*

**ET** pour laquelle :

- Le volume est **non manquant**
- Le volume est **supérieur à 100**

<!--
PRESENTER NOTES:
- Pour l'analyse FASTR, la période considérée pour identifier les valeurs aberrantes en utilisant l'approche MAD couvre l'ensemble du jeu de données. Cela signifie que si le jeu de données comprend cinq ans de données, la valeur médiane pour chaque indicateur sera calculée sur l'ensemble de la période de cinq ans
- Pour l'analyse FASTR, l'approche proportionnelle utilise une fenêtre glissante de 12 mois : le nombre de chaque mois est comparé au total de ce mois et des 11 mois précédents. Au début des données, lorsqu'il y a moins de mois, le total ne couvre que les mois disponibles
- La règle du MAD mesure l'écart à la médiane dans les deux sens : un mois très inférieur au niveau habituel de la formation sanitaire peut donc aussi être signalé. Le seuil de 100 écarte la plupart des mois bas : un mois bas n'est signalé que dans les formations sanitaires dont le volume habituel est élevé
- Les données manquantes d'un système DHIS2 peuvent être dues à l'absence de déclaration ou à la déclaration de zéro service fourni (les zéros ne sont souvent pas stockés dans DHIS2). Nous ne pouvons pas distinguer entre manquant dû à l'absence de déclaration et manquant dû à la déclaration de zéro service. En tant que tel, les valeurs manquantes sont exclues de l'analyse
- Nous restreignons la détection des valeurs aberrantes aux volumes de services supérieurs à 100 car cela aide à se concentrer sur des données significatives, stables et opérationnellement importantes. Cela réduit le bruit dû à la volatilité des petits volumes et se concentre sur les valeurs aberrantes plus impactantes (par exemple, les grands volumes sont susceptibles d'avoir des implications plus significatives sur l'analyse)
-->
