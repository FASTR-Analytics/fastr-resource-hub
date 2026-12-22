---
marp: true
theme: fastr
paginate: true
---

## Chaque pays est entièrement séparé

- Chaque pays a **sa propre application et sa propre base de données**
- **Rien n'est partagé** entre pays : ni base de données, ni fichiers
- L'application de chaque pays ne se connecte qu'à sa propre base : **une fuite d'un pays à l'autre est structurellement impossible**
- Au sein d'un pays, les portées et les accès aux dossiers et aux produits décident qui voit quoi

<!--
NOTES DU PRÉSENTATEUR :
- L'isolement est inscrit dans l'architecture, ce n'est pas seulement une règle : des conteneurs séparés, une base PostgreSQL séparée et un dossier de stockage séparé pour chaque pays.
- C'est la réponse la plus forte à la question « nos données pourraient-elles atteindre un autre pays ? ».
-->
