---
marp: true
theme: fastr
paginate: true
---

## Un indicateur FOSA est une petite formule

| Élément | Rôle | Exemple |
|---|---|---|
| **Code de l'indicateur** | Valeur par formation sanitaire : oui/non ou nombre | `inf_07d == 1` (véhicule en marche, avec carburant et chauffeur) |
| **Code filtre** | Choisit les formations comptées | `inf_07 == 1` (a un véhicule) |
| **Type** | **Booléen** (oui/non) ou **Numérique** | Booléen |
| **Agrégation** | Moyenne ou somme | Moyenne : % de formations |

Le code s'écrit pour chaque vague, car une question peut changer. Point de départ : un jeu d'indicateurs standard.

<!--
PRESENTER NOTES:
- « == 1 » signifie « le code de réponse est 1 », en général le code du oui. S'il y a deux codes pour oui : « x IN (1, 2) ».
- « Parmi les formations sanitaires qui... » va toujours dans le filtre : le filtre, c'est le dénominateur.
- Un indicateur composite (tous les éléments présents, ou un score) fait appel à d'autres indicateurs par leur identifiant.
- Fiches : 06 Constituer le jeu d'indicateurs, 07 Écrire et vérifier le code des indicateurs.
-->
