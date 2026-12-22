---
marp: true
theme: fastr
paginate: true
---

## Each country is fully separate

- Every country runs its **own application and its own database**
- **Nothing is shared** between countries: no shared database, no shared files
- Each country's application connects only to its own database: **cross-country leaks are structurally impossible**
- Within a country, scopes and folder and product access decide who sees what

<!--
PRESENTER NOTES:
- Isolation is built into the architecture, not just a policy: separate containers, a separate PostgreSQL database and a separate storage folder for each country.
- This is the strongest answer to "could our data reach another country".
-->
