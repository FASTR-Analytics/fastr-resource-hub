---
marp: true
theme: fastr
paginate: true
---

## Qui peut accéder aux données ?

- Chacun se connecte par un **service de connexion spécialisé** (Clerk) : la plateforme ne stocke jamais de mots de passe
- Un nouveau compte ne voit rien tant qu'un **administrateur du ministère ne l'a pas approuvé**
- Quatre permissions fixent ce que chacun peut faire : voir les données, gérer les données, voir les utilisateurs, gérer les utilisateurs
- Les **portées** limitent un utilisateur à une partie des données, par exemple une région ; chaque dossier et chaque produit a ses propres lecteurs et éditeurs

<!--
NOTES DU PRÉSENTATEUR :
- L'identité est vérifiée à chaque requête, avant toute autre action.
- Un petit groupe nommé d'administrateurs FASTR assure le déploiement et l'appui.
- L'accès à un produit ou à un dossier peut être donné à une personne ou à une équipe ; c'est le propriétaire qui décide.
-->
