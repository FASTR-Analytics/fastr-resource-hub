---
marp: true
theme: fastr
paginate: true
---

## Comment fonctionne l'ajustement de la complétude

Un établissement qui omet un mois de rapportage apparaît, dans les données brutes, comme une chute soudaine à zéro — une baisse de services qui n'a en réalité pas eu lieu. FASTR comble ces lacunes par des estimations issues d'un cadre de moyenne mobile sur sept mois, ancré dans l'historique propre à l'établissement.

| Priorité | Méthode | Quand l'appliquer |
|---|---|---|
| 1 | Moyenne centrée sur 7 mois | Données suffisantes avant et après la lacune |
| 2 | Moyenne sur 7 mois vers l'avant | Lacune située au début de la série |
| 3 | Moyenne sur 7 mois vers l'arrière | Lacune située à la fin de la série |
| 4 | Même mois, année précédente | Quand les moyennes mobiles ne sont pas possibles |
| 5 | Moyenne historique de l'établissement | Solution de repli finale |

Seuls les mois compris dans la période de déclaration active de l'établissement sont remplis ; les mois où l'établissement était inactif ne le sont pas.

Résultat : les lacunes temporaires de rapportage ne se traduisent plus par des baisses artificielles du volume de services mesuré.
