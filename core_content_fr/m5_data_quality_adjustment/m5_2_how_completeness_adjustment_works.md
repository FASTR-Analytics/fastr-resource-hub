---
marp: true
theme: fastr
paginate: true
---

## Ajustement de la complétude

Un mois non rapporté ressemble à une chute à zéro dans les données brutes. FASTR comble la lacune à partir de l'historique de la formation sanitaire, dans cet ordre :

| Méthode | Quand l'appliquer |
|---|---|
| 1. Moyenne centrée sur 7 mois | Assez de données avant et après la lacune |
| 2. Moyenne sur 7 mois vers l'avant | Lacune en début de série |
| 3. Moyenne sur 7 mois vers l'arrière | Lacune en fin de série |
| 4. Même mois, année précédente | Moyennes mobiles impossibles |
| 5. Moyenne historique de la formation sanitaire | Dernier recours |

Les mois où la formation sanitaire était inactive ne sont pas remplis.

<!--
NOTES POUR LE PRÉSENTATEUR :
- Une formation sanitaire qui omet un mois de rapportage apparaît, dans les données brutes, comme une chute soudaine à zéro : une baisse de services qui n'a pas eu lieu
- Seuls les mois compris dans la période de rapportage active de la formation sanitaire sont remplis
- Résultat : les lacunes temporaires de rapportage ne se traduisent plus par des baisses artificielles du volume de services mesuré
-->
