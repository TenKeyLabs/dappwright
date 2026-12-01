---
'@tenkeylabs/dappwright': patch
---

Allow CommonJS and ESM consumers to import dAppwright without installing the Playwright test runner.
MetaMask account creation now uses the page or browser context's action timeout when waiting for the new account. Callers that disable action timeouts can set a finite wait with `page.setDefaultTimeout(ms)`.
