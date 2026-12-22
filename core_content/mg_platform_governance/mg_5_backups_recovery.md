---
marp: true
theme: fastr
paginate: true
---

## Backups and recovery

- A snapshot of every country's database is taken **every 30 minutes** and kept for 3 days
- **Full storage snapshots** are kept on a daily, weekly and monthly schedule
- An entire country instance can be **rebuilt from a snapshot**, even in a worst-case scenario
- Backups are made and stored **outside the application**, so a problem in the application cannot reach them

<!--
PRESENTER NOTES:
- Two independent layers: database snapshots every 30 minutes for recovering from an accidental deletion or a bad import, and storage-volume snapshots covering databases, files and logs.
- Restoring a backup is an operations task done by the FASTR engineering team.
-->
