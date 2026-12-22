---
marp: true
theme: fastr
paginate: true
---

## Construction du volume attendu

Pour chaque zone et chaque mois, le modèle compare volume attendu et volume rapporté **des seuls établissements qui ont rapporté ce mois-là**.

<div style="font-size: 0.9em;">

| | Approche antérieure | Approche bayésienne |
|---|---|---|
| **Unité modélisée** | Total du district ou de la province | Chaque établissement |
| **Rapports manquants** | Comblés, puis modélisés | Modélisés à part |
| **Volume attendu** | Tendance + saison sur le total | Tendance + saison + niveau de l'établissement |
| **Incertitude** | Seuils fixes | Bande de crédibilité à 95 % |
| **Arrêt du rapportage** | Ressemble à une baisse | Retiré des deux côtés |

</div>

<!--
NOTES POUR LE PRÉSENTATEUR :
- Pour chaque zone et chaque mois, le modèle additionne le volume attendu des seuls établissements qui ont rapporté ce mois-là, et le compare à ce que ces mêmes établissements ont réellement rapporté.
- Les rapports manquants sont modélisés comme une question à part ; le volume attendu inclut le niveau propre à chaque établissement.
- La ligne clé est la dernière. Quand un établissement cesse de rapporter, l'ancien modèle voyait une baisse du total. Le nouveau retire cet établissement de l'observé et de l'attendu pour ce mois, et la comparaison reste à périmètre égal.
- « Bande de crédibilité » : la fourchette qui contient le volume attendu avec une probabilité de 95 %, compte tenu des données. Elle dit à quel point le modèle est sûr du volume attendu, pas où chaque comptage rapporté doit tomber. Un observé hors de la bande est un signal à regarder ; dedans, il n'est pas signalé.
- La bande est plus large pour les petites zones et les indicateurs à faible volume, et c'est normal : moins de données, moins de certitude.
-->
