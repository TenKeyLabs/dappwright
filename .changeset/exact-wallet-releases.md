---
'@tenkeylabs/dappwright': major
---

Wallet downloads use exact release versions, including historical releases. If you used `version: 'latest'`, omit `version` to use the wallet version pinned by dAppwright, or pass a concrete version to keep your own pin. An empty version now raises an error. Omitting the version previously selected an unversioned local build.
