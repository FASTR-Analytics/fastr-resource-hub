---
marp: true
theme: fastr
paginate: true
---

## Annexe technique : données entrantes et sortantes

- **DHIS2** : les données sont importées par l'API web du DHIS2, qui ne demande qu'un accès en lecture ; rien n'est réécrit dans le DHIS2
- **Fichiers** : les données d'enquêtes et d'autres jeux de données peuvent être téléversés en CSV
- **Exports** : graphiques, présentations et rapports se téléchargent en PowerPoint, PDF ou Word ; les tableaux en CSV
- **Outils d'IA extérieurs** : une connexion en lecture seule (MCP) au paquet de résultats épinglé, avec le compte de l'utilisateur

<!--
NOTES DU PRÉSENTATEUR :
- La connexion au DHIS2 ne demande qu'un accès en lecture au DHIS2 du pays.
- La connexion en lecture seule n'admet que les routes explicitement prévues pour elle ; la gestion des comptes et des jetons n'est jamais accessible par elle.
-->
