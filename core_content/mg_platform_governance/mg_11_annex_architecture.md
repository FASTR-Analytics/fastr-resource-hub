---
marp: true
theme: fastr
paginate: true
---

## Technical annex: architecture

- **Browser application** in TypeScript (SolidJS); nothing to install
- **Server** in TypeScript on Deno (Hono), with a **PostgreSQL** database and a Valkey cache, each in its own container, per country
- **Analyses** in R, run in short-lived Docker containers started by the server
- Hosted on DigitalOcean; traffic through nginx with a certificate per country

<!--
PRESENTER NOTES:
- Each country instance: an application container, a database container and a cache container, with its own folder on the storage volume (database, analysis sandbox, uploaded files).
- Source code: github.com/FASTR-Analytics/platform (application) and github.com/FASTR-Analytics/modules (analyses), under the MIT open-source licence.
-->
