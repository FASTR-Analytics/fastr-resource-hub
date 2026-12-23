---
marp: true
theme: fastr
paginate: true
---

## Une vague d'enquête est un point temporel

Chaque vague de l'enquête téléphonique est enregistrée comme un **point temporel** : un libellé, par exemple « Vague 3 », et un mois.

- Une vague s'importe à partir de deux fichiers : le **fichier de données**, avec une ligne par formation sanitaire, et le **questionnaire XLSForm** qui l'a produit
- L'importation crée et met à jour la liste des formations sanitaires de l'enquête : unités administratives, type, statut (public, privé, confessionnel)
- Importer à nouveau une vague remplace les données de cette vague, sans toucher aux autres
- Les **pondérations d'échantillonnage** se téléversent pour chaque vague, après les données

> L'ordre des vagues sur la page **Points temporels** est celui utilisé dans les résultats.

<!--
PRESENTER NOTES:
- Une question à choix multiples donne une variable oui/non par option. Les questions texte ne sont pas enregistrées.
- L'assistant d'importation compte six étapes ; c'est à l'étape Modifications qu'on choisit de conserver ou de mettre à jour les attributs des formations sanitaires.
- Fiches : 03 Ajouter une vague d'enquête, 04 Importer une vague d'enquête, 05 Ajouter les pondérations d'échantillonnage.
-->
