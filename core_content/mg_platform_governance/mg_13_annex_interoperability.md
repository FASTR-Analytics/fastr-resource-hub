---
marp: true
theme: fastr
paginate: true
---

## Technical annex: data in and data out

- **DHIS2**: data are imported through the DHIS2 web API, which needs only read access; nothing is written back
- **Files**: survey data and other datasets can be uploaded as CSV
- **Exports**: charts, slide decks and reports download as PowerPoint, PDF or Word; tables as CSV
- **Outside AI tools**: a read-only connection (MCP) to the pinned results package, with the user's own account

<!--
PRESENTER NOTES:
- The DHIS2 connection needs only read access to the country's DHIS2.
- The read-only connection admits only routes explicitly marked for it; account and token management are never reachable through it.
-->
