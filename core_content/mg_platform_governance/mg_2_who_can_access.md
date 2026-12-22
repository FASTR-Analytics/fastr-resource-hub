---
marp: true
theme: fastr
paginate: true
---

## Who can access the data?

- Everyone signs in through a **specialist login service** (Clerk): the platform never stores passwords
- A new account sees nothing until a **ministry administrator approves it**
- Four permissions set what each person may do: view data, manage data, view users, manage users
- **Scopes** limit a user to part of the data, such as one region; each folder and product has its own viewers and editors

<!--
PRESENTER NOTES:
- Identity is checked on every request, before anything else runs.
- A small, named group of FASTR administrators handles deployment and support.
- Access to a product or folder can be given to a person or to a team; the owner decides.
-->
