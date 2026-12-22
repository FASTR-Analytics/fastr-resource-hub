---
marp: true
theme: fastr
paginate: true
---

## After launch: Current, History, Ledger

<div class="columns-text-left">
<div>

The import runs **on the server**: close the tab or log off, it keeps running.

- **Current** tab: progress of the running import
- **History** tab: when it finished, how many pairs succeeded or failed
- **Ledger** tab (HMIS Data page): per indicator, months with data, last import, failed months to retry

Nothing that succeeded is rolled back. A few failures usually mean no DHIS2 data that month; many point to the indicator mapping.

</div>
<div>

![w:100%](../../resources/screenshots/m9a_setup/24_ledger.png)

</div>
</div>

**Then:** an administrator generates a results package and pins it, so products use the new data.

<!--
PRESENTER NOTES:
- You can work elsewhere while the import runs.
- The Ledger offers a retry for just the failed months.
- Imports change the instance; products read packages.
-->
