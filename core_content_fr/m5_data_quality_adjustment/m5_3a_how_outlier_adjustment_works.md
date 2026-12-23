---
marp: true
theme: fastr
paginate: true
---

## Ajustement des valeurs aberrantes

Chaque valeur signalée est remplacée par une **moyenne mobile** des mois voisins, tirée de l'historique de la formation sanitaire. Sans fenêtre centrée possible, FASTR passe à l'option suivante :

| Méthode | Quand l'appliquer |
|---|---|
| 1. Moyenne centrée sur 7 mois | 3 mois avant + 3 après, au moins 3 valides |
| 2. Moyenne sur 7 mois vers l'avant | Valeur en début de série |
| 3. Moyenne sur 7 mois vers l'arrière | Valeur en fin de série |
| 4. Même mois, année précédente | Moyennes mobiles impossibles |
| 5. Moyenne historique de la formation sanitaire | Dernier recours |

<!--
NOTES POUR LE PRÉSENTATEUR :
- La fenêtre de sept mois capte le niveau de rapportage habituel de la formation sanitaire sans être faussée par la valeur aberrante elle-même
- Fenêtre centrée : 3 mois avant + le mois + 3 mois après, avec au moins 3 mois valides
- Même mois, année précédente : utile pour les indicateurs fortement saisonniers
- Moyenne historique : solution de repli finale quand aucune donnée comparable récente n'est disponible
- Le remplacement reste toujours ancré dans l'historique propre à la formation sanitaire, jamais importé d'une autre formation ou d'une moyenne nationale
-->
