---
marp: true
theme: fastr
paginate: true
---

## Vérifier les paramètres avant de générer


| Paramètre | Par défaut | Effet |
|---|---|---|
| **Utiliser les pondérations de l'échantillon pour les calculs** | Désactivé | Toutes les formations sanitaires comptent pareil, même avec des pondérations téléversées |
| **Comment traiter les réponses « Ne sait pas » (-99) dans les indicateurs binaires** | Traitées comme manquantes | La formation sanitaire est exclue de l'indicateur |
| **Arrêter le script si un indicateur échoue** | Désactivé | Les indicateurs en échec sont ignorés ; les autres sont calculés |

> Ces réglages sont dans **Paramètres par défaut des modules**. Si l'échantillon est pondéré, activer les pondérations avant de générer.

<!--
PRESENTER NOTES:
- Le module FOSA s'exécute lorsqu'un paquet de résultats est généré avec des données FOSA. Trois réglages des Paramètres par défaut des modules influent sur les résultats.
- Pondérations activées, une formation sanitaire sans pondération compte avec une pondération de 1.
- La strate d'échantillonnage est enregistrée mais pas encore utilisée : pas d'intervalles de confiance.
- Les paramètres ne se modifient pas dans la fenêtre Générer le paquet de résultats : modifier d'abord les Paramètres par défaut des modules, puis générer un nouveau paquet.
- Fiche : 09 Générer les résultats FOSA.
-->
