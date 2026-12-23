---
marp: true
theme: fastr
paginate: true
---

## Annexe technique : architecture

- **Application web** en TypeScript (SolidJS) ; rien à installer
- **Serveur** en TypeScript sur Deno (Hono), avec une base **PostgreSQL** et un cache Valkey, chacun dans son conteneur, pour chaque pays
- **Analyses** en R, exécutées dans des conteneurs Docker éphémères lancés par le serveur
- Hébergement chez DigitalOcean ; trafic par nginx, avec un certificat par pays

<!--
NOTES DU PRÉSENTATEUR :
- Chaque instance pays : un conteneur d'application, un conteneur de base de données et un conteneur de cache, avec son propre dossier sur le volume de stockage (base, bac à sable des analyses, fichiers téléversés).
- Code source : github.com/FASTR-Analytics/platform (application) et github.com/FASTR-Analytics/modules (analyses), sous licence libre MIT.
-->
