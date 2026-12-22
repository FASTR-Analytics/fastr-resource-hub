---
marp: true
theme: fastr
paginate: true
---

## Technical annex: sign-in and access control

- Sign-in by **Clerk**; identity checked on every request before any action runs
- **Account approval**, then four instance permissions: view data, manage data, view users, manage users
- **Scopes** limit a user to a set of areas, years or modules, everywhere in the platform
- **Products and folders**: an owner, then view or edit access for people or teams; a **log** records changes to settings, data and users

<!--
PRESENTER NOTES:
- Every route declares its guard (signed in, approved, permission, product or folder level); a route without a guard is reachable only by an authenticated user.
- Personal access tokens for outside tools are checked against the database on every call, so withdrawing one takes effect at once.
-->
