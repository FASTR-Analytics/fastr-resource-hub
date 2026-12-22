---
marp: true
theme: fastr
paginate: true
---

## Sauvegardes et restauration

- Une copie de la base de chaque pays est prise **toutes les 30 minutes** et conservée 3 jours
- Des **copies complètes du stockage** sont conservées chaque jour, chaque semaine et chaque mois
- Une instance pays entière peut être **reconstruite à partir d'une copie**, même dans le pire des cas
- Les sauvegardes sont faites et conservées **en dehors de l'application** : un problème dans l'application ne peut pas les atteindre

<!--
NOTES DU PRÉSENTATEUR :
- Deux niveaux indépendants : des copies de la base toutes les 30 minutes pour réparer une suppression accidentelle ou un mauvais import, et des copies du volume de stockage qui couvrent bases, fichiers et journaux.
- La restauration d'une sauvegarde est une tâche d'exploitation, faite par l'équipe d'ingénierie FASTR.
-->
