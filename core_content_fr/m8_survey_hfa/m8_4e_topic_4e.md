---
marp: true
theme: fastr
paginate: true
---

## Vérifier les pondérations et les paramètres avant de générer les résultats

Le module FOSA s'exécute lorsqu'un paquet de résultats est généré avec des données FOSA. Trois paramètres des **Paramètres par défaut des modules** influent sur les résultats :

| Paramètre | Par défaut | Effet |
|---|---|---|
| **Utiliser les pondérations de l'échantillon pour les calculs** | Désactivé | S'il est désactivé, tous les établissements comptent de la même façon, même si des pondérations ont été téléversées |
| **Comment traiter les réponses « Ne sait pas » (-99) dans les indicateurs binaires** | Traitées comme manquantes | L'établissement est exclu de l'indicateur |
| **Arrêter le script si un indicateur échoue** | Désactivé | Les indicateurs dont le code ne peut pas s'exécuter sont ignorés ; les autres sont calculés |

> Si l'échantillon a été conçu avec des pondérations, activer les pondérations avant de générer le paquet.

<!--
PRESENTER NOTES:
- Pondérations activées, un établissement sans pondération compte avec une pondération de 1.
- La strate d'échantillonnage est enregistrée mais pas encore utilisée : pas d'intervalles de confiance.
- Les paramètres ne se modifient pas dans la fenêtre Générer le paquet de résultats : modifier d'abord les Paramètres par défaut des modules, puis générer un nouveau paquet.
- Fiche : 09 Générer les résultats FOSA.
-->
