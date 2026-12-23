---
marp: true
theme: fastr
paginate: true
---

## Comment fonctionne l'ajustement

Valeurs aberrantes et valeurs manquantes sont remplacées à partir de l'historique de chaque formation sanitaire, dans cet ordre :

| Priorité | Méthode | Quand l'appliquer |
|---|---|---|
| 1 | Moyenne centrée sur 7 mois | Assez de données avant et après la valeur |
| 2 | Moyenne sur 7 mois vers l'avant | Valeur en début de série |
| 3 | Moyenne sur 7 mois vers l'arrière | Valeur en fin de série |
| 4 | Même mois, année précédente | Moyennes mobiles impossibles |
| 5 | Moyenne historique de la formation sanitaire | Dernier recours |
