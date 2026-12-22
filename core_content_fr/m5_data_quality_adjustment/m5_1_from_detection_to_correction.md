---
marp: true
theme: fastr
paginate: true
---

## De la détection à la correction

Le module Évaluation de la qualité des données a signalé les problèmes de qualité des données — valeurs extrêmes, rapports manquants, incohérences internes. Le module Ajustements de la qualité des données prend le relais.

Plutôt que de jeter les valeurs signalées, FASTR les remplace par des estimations raisonnables tirées de l'historique de chaque formation sanitaire — comme remplacer une lecture de compteur illisible par la moyenne des mois voisins — pour que les analyses d'utilisation des services et de couverture en aval travaillent à partir de données plus propres.

Pour assurer la transparence, FASTR produit **quatre jeux de données parallèles** :

- **Non ajusté** — valeurs déclarées initiales
- **Valeurs aberrantes ajustées** — valeurs extrêmes remplacées
- **Complétude ajustée** — valeurs manquantes imputées
- **Les deux ajustements** — toutes les corrections appliquées

Les diapositives suivantes présentent chaque ajustement et sa sortie.
