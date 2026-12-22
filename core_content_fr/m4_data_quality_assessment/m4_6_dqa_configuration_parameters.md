---
marp: true
theme: fastr
paginate: true
---

## Module AQD : paramètres de configuration

- **Seuil de proportion pour la détection des valeurs aberrantes** : seuil de contribution proportionnelle pour signaler une formation sanitaire-mois comme aberrante
- **Seuil de comptage minimum pour considération** : volume minimum pour qu'une formation sanitaire-mois soit considérée comme aberrante
- **Nombre de MADs** : une valeur est aberrante si elle s'écarte de plus de X écarts absolus médians (MAD) de la médiane de la formation sanitaire pour l'indicateur
- **Indicateurs soumis à l'AQD** : indicateurs évalués pour les valeurs aberrantes et la complétude, inclus dans le score AQD
- **Paires de cohérence utilisées** : paires d'indicateurs utilisées pour la cohérence (fourchettes de ratios fixées dans le module)
- **Niveau administratif utilisé pour joindre les établissements à la cohérence géographique correspondante** : niveau administratif où la cohérence est évaluée (admin_area_3 par défaut)

<!--
NOTES POUR LE PRÉSENTATEUR :
- Un administrateur définit ces paramètres dans **Paramètres par défaut des modules** (sous **Résultats**) ; ils s'appliquent à tous les paquets de résultats générés ensuite
- Les valeurs par défaut fonctionnent bien pour la plupart des contextes mais peuvent être personnalisées
- Le multiplicateur MAD de 10 est conservateur - ne signale que les valeurs aberrantes extrêmes
- Le comptage minimum de 100 empêche les formations sanitaires à faible volume d'être trop signalées
- Les paires de cohérence peuvent être modifiées en fonction des indicateurs que vous analysez
-->
