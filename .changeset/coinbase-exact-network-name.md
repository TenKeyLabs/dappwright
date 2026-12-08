---
'@tenkeylabs/dappwright': patch
---

fix: Coinbase `hasNetwork` and `deleteNetwork` match the full displayed network name. Deletion preserves partial matches and reports an error if multiple custom networks share the requested name.
