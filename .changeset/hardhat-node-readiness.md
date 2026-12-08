---
'@tenkeylabs/dappwright': patch
---

fix: verify the test harness owns the Hardhat RPC endpoint and receives the configured chain ID before deploying contracts. Fail startup if the Hardhat process exits.
