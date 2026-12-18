---
marp: true
theme: fastr
paginate: true
---

## Un indicateur FOSA est une petite formule

| Élément | Rôle | Exemple |
|---|---|---|
| **Code de l'indicateur** | Donne la valeur de chaque établissement : oui/non ou un nombre | `inf_07d == 1` (véhicule en état de marche, avec carburant et chauffeur) |
| **Code filtre** | Détermine quels établissements sont pris en compte | `inf_07 == 1` (l'établissement dispose d'un véhicule) |
| **Type** | **Booléen** (oui/non) ou **Numérique** | Booléen |
| **Agrégation** | Moyenne ou somme sur les établissements | Moyenne : % d'établissements |

Le code s'écrit pour chaque vague, car une question peut changer d'une vague à l'autre. Un jeu d'indicateurs standard sert de point de départ.

<!--
PRESENTER NOTES:
- « == 1 » signifie « le code de réponse est 1 », en général le code du oui. S'il y a deux codes pour oui : « x IN (1, 2) ».
- « Parmi les établissements qui... » va toujours dans le filtre : le filtre, c'est le dénominateur.
- Un indicateur composite (tous les éléments présents, ou un score) fait appel à d'autres indicateurs par leur identifiant.
- Fiches : 06 Constituer le jeu d'indicateurs, 07 Écrire et vérifier le code des indicateurs.
-->
