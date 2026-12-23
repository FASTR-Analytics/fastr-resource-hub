---
marp: true
theme: fastr
paginate: true
---

## Protection des échanges et du serveur

- Tous les échanges entre les utilisateurs et la plateforme sont **chiffrés (HTTPS)**, avec des certificats renouvelés automatiquement
- Mots de passe, clés et autres secrets **restent sur le serveur** ; la plateforme refuse de démarrer s'il en manque un
- L'accès direct au serveur est limité à **deux ingénieurs autorisés**, avec des clés cryptographiques, pas des mots de passe
- Les analyses tournent dans des **conteneurs jetables** qui ne voient que leur propre dossier de travail et sont supprimés à la fin

<!--
NOTES DU PRÉSENTATEUR :
- Le chiffrement TLS est assuré par nginx, avec des certificats gérés par certbot ; l'accès SSH se fait uniquement par clé.
- Les secrets sont transmis aux conteneurs au démarrage et ne sont jamais envoyés au navigateur.
-->
