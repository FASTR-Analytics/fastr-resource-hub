---
marp: true
theme: fastr
paginate: true
---

## What the AI assistant can and cannot see

- The AI is **Claude, by Anthropic**; the access key stays on the server and every request passes through the platform
- It works through the same actions as the user, so it **can never see or do more than the user** it is helping
- It reads the computed results, the same figures a user sees; it **cannot run code or query the database**
- Every request is **logged**, with a daily limit per user and a weekly limit per country

<!--
PRESENTER NOTES:
- The AI can also build a chart or edit a slide, in the editor the user has open, where the user sees every change.
- Outside AI tools (connectors) can only read the pinned results package, with the user's own account and scopes; access tokens can be withdrawn at any time.
-->
