---
marp: true
theme: fastr
paginate: true
---

## Annexe technique : connexion et contrôle d'accès

- Connexion par **Clerk** ; identité vérifiée à chaque requête, avant toute action
- **Approbation du compte**, puis quatre permissions d'instance : voir les données, gérer les données, voir les utilisateurs, gérer les utilisateurs
- Les **portées** limitent un utilisateur à un ensemble de zones, d'années ou de modules, partout dans la plateforme
- **Produits et dossiers** : un propriétaire, puis des accès en lecture ou en édition pour des personnes ou des équipes ; un **journal** enregistre les modifications des paramètres, des données et des utilisateurs

<!--
NOTES DU PRÉSENTATEUR :
- Chaque route déclare sa garde (connecté, approuvé, permission, niveau produit ou dossier) ; une route sans garde n'est accessible qu'à un utilisateur authentifié.
- Les jetons d'accès personnels des outils extérieurs sont vérifiés dans la base à chaque appel : en retirer un prend effet immédiatement.
-->
