---
marp: true
theme: fastr
paginate: true
---

## Module AQD : paramètres de configuration

| Paramètre | Description |
|-----------|-------------|
| **Seuil de proportion pour la détection des valeurs aberrantes** | Ajuste le seuil de contribution proportionnelle pour signaler un mois d'établissement comme aberrant |
| **Seuil de comptage minimum pour considération** | Définit le comptage minimum requis pour qu'un mois d'établissement soit considéré comme une valeur aberrante |
| **Nombre de MADs** | Les valeurs aberrantes sont définies comme des observations qui s'écartent de plus de X fois l'écart absolu médian (MAD) de la valeur médiane de l'établissement pour l'indicateur |
| **Indicateurs soumis à l'AQD** | Définit quels indicateurs sont inclus pour l'évaluation des valeurs aberrantes et de la complétude pour l'inclusion dans le score de l'AQD |
| **Paires de cohérence utilisées** | Définit les paires d'indicateurs utilisées pour l'analyse de cohérence (les fourchettes de ratios attendues sont fixées dans le module) |
| **Niveau administratif utilisé pour joindre les établissements à la cohérence géographique correspondante** | Définit le niveau administratif auquel la cohérence est évaluée (admin_area_3 par défaut) |

<!--
PRESENTER NOTES:
- Un administrateur définit ces paramètres dans **Paramètres par défaut des modules** (sous **Résultats**) ; ils s'appliquent à tous les paquets de résultats générés ensuite
- Les valeurs par défaut fonctionnent bien pour la plupart des contextes mais peuvent être personnalisées
- Le multiplicateur MAD de 10 est conservateur - ne signale que les valeurs aberrantes extrêmes
- Le comptage minimum de 100 empêche les établissements à faible volume d'être trop signalés
- Les paires de cohérence peuvent être modifiées en fonction des indicateurs que vous analysez
-->
