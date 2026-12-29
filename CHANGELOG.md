# Changelog

## 2.13.21

### Patch Changes

- [#672](https://github.com/TenKeyLabs/dappwright/pull/672) [`b87115f`](https://github.com/TenKeyLabs/dappwright/commit/b87115f5467f6961edecc8fc021768c62e61a613) Thanks [@osis](https://github.com/osis)! - chore(coinbase): bump version to 3.151.1

- [#673](https://github.com/TenKeyLabs/dappwright/pull/673) [`205c0d3`](https://github.com/TenKeyLabs/dappwright/commit/205c0d3c9b81089e2ad713e80c00e2022e6148f6) Thanks [@osis](https://github.com/osis)! - chore(metamask): bump version to 13.61.1

- [#659](https://github.com/TenKeyLabs/dappwright/pull/659) [`6a8d954`](https://github.com/TenKeyLabs/dappwright/commit/6a8d9544c1ad78a949228bd9e26c2fb70309a086) Thanks [@osis](https://github.com/osis)! - fix: Coinbase `hasNetwork` and `deleteNetwork` match the full displayed network name. Deletion preserves partial matches and reports an error if multiple custom networks share the requested name.

- [#658](https://github.com/TenKeyLabs/dappwright/pull/658) [`a4ef498`](https://github.com/TenKeyLabs/dappwright/commit/a4ef498d6b330d7a43a70903cf40c030db8a1f86) Thanks [@osis](https://github.com/osis)! - fix: reject gas overrides passed to Coinbase Wallet's `confirmTransaction` before confirming the transaction.

- [#663](https://github.com/TenKeyLabs/dappwright/pull/663) [`b0214b6`](https://github.com/TenKeyLabs/dappwright/commit/b0214b6bd667468a3424f013841fb415d3d15804) Thanks [@osis](https://github.com/osis)! - fix: verify the test harness owns the Hardhat RPC endpoint and receives the configured chain ID before deploying contracts. Fail startup if the Hardhat process exits.

- [#662](https://github.com/TenKeyLabs/dappwright/pull/662) [`bacbdbf`](https://github.com/TenKeyLabs/dappwright/commit/bacbdbf1c8584b1ff374d0ccab0e856b916ee00c) Thanks [@osis](https://github.com/osis)! - fix: honor `showTestNets: false` during MetaMask setup.

- [#660](https://github.com/TenKeyLabs/dappwright/pull/660) [`7729ab2`](https://github.com/TenKeyLabs/dappwright/commit/7729ab2c696457cb9a8a9685da800d19819ee9e6) Thanks [@osis](https://github.com/osis)! - fix: resolve the wallet home tab by URL so pending MetaMask and Coinbase approvals remain available to wallet actions.

- [#661](https://github.com/TenKeyLabs/dappwright/pull/661) [`1df842e`](https://github.com/TenKeyLabs/dappwright/commit/1df842e6fe7c69abfbc28bf0bd6562701cae8290) Thanks [@osis](https://github.com/osis)! - fix: allow `wallet.setup()` to use the default seed and password for MetaMask and Coinbase when called without options.

## 2.13.20

### Patch Changes

- [#646](https://github.com/TenKeyLabs/dappwright/pull/646) [`0bfbb42`](https://github.com/TenKeyLabs/dappwright/commit/0bfbb4265f4fac8d87d0e674802a6e747354f243) Thanks [@osis](https://github.com/osis)! - Resolve pinned wallet versions by exact GitHub release tag, including historical releases. Launches using `version: 'latest'` check for a new compatible release and reuse the download cached for the resolved tag.

- [#641](https://github.com/TenKeyLabs/dappwright/pull/641) [`2ac8aea`](https://github.com/TenKeyLabs/dappwright/commit/2ac8aea05e38ab149d88975ff786df49961e0fd2) Thanks [@osis](https://github.com/osis)! - Callers can now catch GitHub release lookup errors from `await bootstrap()` when the request fails, the response is interrupted, or the body contains invalid JSON.

- [#644](https://github.com/TenKeyLabs/dappwright/pull/644) [`84cb7d0`](https://github.com/TenKeyLabs/dappwright/commit/84cb7d08c785a87ea80889f152cd773c93c0382f) Thanks [@osis](https://github.com/osis)! - Fix MetaMask token balance parsing for amounts with multiple thousands separators.

- [#653](https://github.com/TenKeyLabs/dappwright/pull/653) [`64c86f6`](https://github.com/TenKeyLabs/dappwright/commit/64c86f69e8b2cb40f8c7bd197403ae9fda906da4) Thanks [@osis](https://github.com/osis)! - Enter an explicit zero priority fee in MetaMask and report the wallet's validation error if it rejects the fee.

## 2.13.19

### Patch Changes

- [#627](https://github.com/TenKeyLabs/dappwright/pull/627) [`1e0c42d`](https://github.com/TenKeyLabs/dappwright/commit/1e0c42d8394b2dad78c05a1761650069fa60678d) Thanks [@osis](https://github.com/osis)! - chore: bumps metamask to 13.56.0

- [#640](https://github.com/TenKeyLabs/dappwright/pull/640) [`42c5bf7`](https://github.com/TenKeyLabs/dappwright/commit/42c5bf7010882bdb1a4f5978d9401978034622ef) Thanks [@osis](https://github.com/osis)! - Allow CommonJS and ESM consumers to import dAppwright without installing the Playwright test runner.
  MetaMask account creation now uses the page or browser context's action timeout when waiting for the new account. Callers that disable action timeouts can set a finite wait with `page.setDefaultTimeout(ms)`.

## 2.13.18

### Patch Changes

- [#626](https://github.com/TenKeyLabs/dappwright/pull/626) [`e6f4418`](https://github.com/TenKeyLabs/dappwright/commit/e6f441831bb4738a789bfd88efc5f61881e6852f) Thanks [@osis](https://github.com/osis)! - chore(coinbase): bump version to 3.151.0

- [#624](https://github.com/TenKeyLabs/dappwright/pull/624) [`f29cebc`](https://github.com/TenKeyLabs/dappwright/commit/f29cebc76d05790518dc84abd2e67ddeee253c05) Thanks [@osis](https://github.com/osis)! - fix: Coinbase `deleteNetwork` presses remove again when the first press lands while the edit form is still sliding in, rather than returning with the network still configured

## 2.13.17

### Patch Changes

- [#613](https://github.com/TenKeyLabs/dappwright/pull/613) [`d5fcd4d`](https://github.com/TenKeyLabs/dappwright/commit/d5fcd4d991717730c62d076a1d3409fc1dfc5473) Thanks [@osis](https://github.com/osis)! - fix: wallet actions that use a popup find it again when the page returned by `bootstrap` has been navigated to a dapp, rather than failing after 120s

## 2.13.16

### Patch Changes

- [#609](https://github.com/TenKeyLabs/dappwright/pull/609) [`970f268`](https://github.com/TenKeyLabs/dappwright/commit/970f2688690332dcc61adec83c1b3765193ba965) Thanks [@osis](https://github.com/osis)! - fix: MetaMask's `addNetwork` no longer risks saving a network whose RPC is on another chain, and fails with a `SyntaxError` rather than hanging when the RPC can't be reached

- [#612](https://github.com/TenKeyLabs/dappwright/pull/612) [`fb98341`](https://github.com/TenKeyLabs/dappwright/commit/fb9834189bb33ade10884a87bac2700ade73dd2b) Thanks [@osis](https://github.com/osis)! - fix: wallet actions that use a popup take the newest popup if another extension page is open, and fail straight away if the wallet page closes while they wait for one

- [#611](https://github.com/TenKeyLabs/dappwright/pull/611) [`e3a51df`](https://github.com/TenKeyLabs/dappwright/commit/e3a51df2068c757b7c9236ad6bcb5cf138a67730) Thanks [@osis](https://github.com/osis)! - chore: raises the `playwright-core` peer dependency to `>=1.44.0`, the first version with the locator handler APIs that wallet setup now relies on

- [#609](https://github.com/TenKeyLabs/dappwright/pull/609) [`970f268`](https://github.com/TenKeyLabs/dappwright/commit/970f2688690332dcc61adec83c1b3765193ba965) Thanks [@osis](https://github.com/osis)! - fix: wallet actions that use a popup, such as `approve`, `reject`, `sign` and `confirmTransaction`, no longer hang when the popup opened before the action was called, and now fail with an error if no popup opens within 120s

- [#609](https://github.com/TenKeyLabs/dappwright/pull/609) [`970f268`](https://github.com/TenKeyLabs/dappwright/commit/970f2688690332dcc61adec83c1b3765193ba965) Thanks [@osis](https://github.com/osis)! - chore: reduces motion on wallet pages and removes MetaMask's fixed waits, dismissing its popups whenever they block an action instead of pausing to look for them

- [#609](https://github.com/TenKeyLabs/dappwright/pull/609) [`970f268`](https://github.com/TenKeyLabs/dappwright/commit/970f2688690332dcc61adec83c1b3765193ba965) Thanks [@osis](https://github.com/osis)! - fix: holds up on slow machines by waiting for what the wallets do rather than fixed windows, including MetaMask's home tab, form errors in `addNetwork` and Coinbase's optional prompts, and setup now recovers from MetaMask's "trouble starting" page. `getTokenBalance` now takes up to 5s to report a missing token, and `addToken` up to 5s when a contract's decimals can't be read

## 2.13.15

### Patch Changes

- [#608](https://github.com/TenKeyLabs/dappwright/pull/608) [`660d80d`](https://github.com/TenKeyLabs/dappwright/commit/660d80df99864c21549fed824c9bacc91de9cacb) Thanks [@osis](https://github.com/osis)! - chore: waits for the wallet tab, `importPK` and `addNetwork` results instead of sleeping
  chore: stops Coinbase setup reloading while it adds discovered accounts

- [#604](https://github.com/TenKeyLabs/dappwright/pull/604) [`832e062`](https://github.com/TenKeyLabs/dappwright/commit/832e0626c25978bbcd0b22a2b2669c2e559b8190) Thanks [@osis](https://github.com/osis)! - chore: swaps out the fixed `waitForChromeState` sleep in favour of waiting for MetaMask and Coinbase to apply each change

## 2.13.14

### Patch Changes

- [#600](https://github.com/TenKeyLabs/dappwright/pull/600) [`5a8cee3`](https://github.com/TenKeyLabs/dappwright/commit/5a8cee3254db8fd1aed9b5053730aae4632505b6) Thanks [@osis](https://github.com/osis)! - chore(coinbase): bump version to 3.149.0

## 2.13.13

### Patch Changes

- [#598](https://github.com/TenKeyLabs/dappwright/pull/598) [`3814499`](https://github.com/TenKeyLabs/dappwright/commit/3814499e51bd9644a3003ac8f1db58cb07cc21c6) Thanks [@osis](https://github.com/osis)! - fix: release downloads skip Flask builds and signature files now that their names also contain "chrome"

- [#598](https://github.com/TenKeyLabs/dappwright/pull/598) [`3814499`](https://github.com/TenKeyLabs/dappwright/commit/3814499e51bd9644a3003ac8f1db58cb07cc21c6) Thanks [@osis](https://github.com/osis)! - chore: bumps metamask to 13.50.0

## 2.13.12

### Patch Changes

- [#582](https://github.com/TenKeyLabs/dappwright/pull/582) [`db2617a`](https://github.com/TenKeyLabs/dappwright/commit/db2617a728f040fba423d40b127bb4538a305b16) Thanks [@osis](https://github.com/osis)! - chore(coinbase): bump version to 3.143.0

## 2.13.11

### Patch Changes

- [#579](https://github.com/TenKeyLabs/dappwright/pull/579) [`0db98a0`](https://github.com/TenKeyLabs/dappwright/commit/0db98a0663b22e3610ffc200ccdf2f29effc67f7) Thanks [@osis](https://github.com/osis)! - chore: stops building a browser (UMD) bundle

## 2.13.10

### Patch Changes

- [#573](https://github.com/TenKeyLabs/dappwright/pull/573) [`dc5685c`](https://github.com/TenKeyLabs/dappwright/commit/dc5685c0b1ccd243edc6537d96e8bb6c615dcb19) Thanks [@osis](https://github.com/osis)! - fix(metamask): closes the duplicate wallet page left open after setup

## 2.13.9

### Patch Changes

- [#571](https://github.com/TenKeyLabs/dappwright/pull/571) [`465e71d`](https://github.com/TenKeyLabs/dappwright/commit/465e71d2c30b4f2f27330b311f68d7eb4fa3b0b8) Thanks [@osis](https://github.com/osis)! - fix: coordinates concurrent extension downloads to unlock the ability to run wallet projects in parallel

- [#571](https://github.com/TenKeyLabs/dappwright/pull/571) [`465e71d`](https://github.com/TenKeyLabs/dappwright/commit/465e71d2c30b4f2f27330b311f68d7eb4fa3b0b8) Thanks [@osis](https://github.com/osis)! - fix: waits for the downloaded extension archive to be flushed to disk before extracting it. Also follows all redirect statuses rather than only 302, and fails loudly on a non-200 response instead of writing the error body out as the archive
  fix: follows all redirect statuses rather than only 302, and fails loudly on a non-200 response instead of writing the error body out as the archive

## 2.13.8

### Patch Changes

- [#568](https://github.com/TenKeyLabs/dappwright/pull/568) [`e84f75e`](https://github.com/TenKeyLabs/dappwright/commit/e84f75e28ff4884d9392c4fc5c325a0fcb77f84a) Thanks [@osis](https://github.com/osis)! - fix(coinbase): wait for or bypass the recovery phrase warning dialog when bootstrapping

- [#570](https://github.com/TenKeyLabs/dappwright/pull/570) [`e4f3a84`](https://github.com/TenKeyLabs/dappwright/commit/e4f3a84b2c171295e79848a6283aca2e338c59a8) Thanks [@osis](https://github.com/osis)! - fix: approval popups now open in headless mode

  Wallets position their approval popup relative to the browser window, which placed it outside
  headless Chromium's default 800x600 virtual screen. Chromium rejected the `chrome.windows.create`
  call with "Bounds must be at least 50% within visible screen space", so the approval never opened
  and every popup-driven action hung until the test timed out. dAppwright now passes `--screen-info`
  in headless mode. Running under `xvfb-run` with `headless: false` is no longer necessary.

## 2.13.7

### Patch Changes

- [`de40fb1`](https://github.com/TenKeyLabs/dappwright/commit/de40fb1e8abbf7d10d8d5610d0e97e351b5c54bb) Thanks [@mnemonik-dev](https://github.com/mnemonik-dev)! - feat: re-adds custom network support for MetaMask 13

## 2.13.6

### Patch Changes

- [#560](https://github.com/TenKeyLabs/dappwright/pull/560) [`d82385a`](https://github.com/TenKeyLabs/dappwright/commit/d82385a65840f31171459ff23ec0999f49a911e3) Thanks [@Rowen-S](https://github.com/Rowen-S)! - fix(metamask): commit the final SRP word during import so the Continue button enables on MetaMask 13.17. After `pressSequentially(seed)` the last word could stay uncommitted, leaving `import-srp-confirm` disabled and timing out the click. Press Space on the SRP input to validate the full phrase.

## 2.13.5

### Patch Changes

- [#557](https://github.com/TenKeyLabs/dappwright/pull/557) [`4ecf6c7`](https://github.com/TenKeyLabs/dappwright/commit/4ecf6c793cc8f8aa706e6bf9eed1d57ada50e565) Thanks [@osis](https://github.com/osis)! - fix(metamask): updates switchNetwork logic to handle new tabbed modal

- [#545](https://github.com/TenKeyLabs/dappwright/pull/545) [`88a7935`](https://github.com/TenKeyLabs/dappwright/commit/88a793524f404321f438a7e66247dbca8670c52e) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bumps node support from v20 to v22

## 2.13.4

### Patch Changes

- [#541](https://github.com/TenKeyLabs/dappwright/pull/541) [`d89c3ec`](https://github.com/TenKeyLabs/dappwright/commit/d89c3ecdf948474b2265ab65b576c6e01ccf855e) Thanks [@osis](https://github.com/osis)! - fix: swaps out language chromium flag for preference setting injection

## 2.13.3

### Patch Changes

- [#536](https://github.com/TenKeyLabs/dappwright/pull/536) [`9a5104d`](https://github.com/TenKeyLabs/dappwright/commit/9a5104d97e9fc08d1f1c665733f3c66af93888f0) Thanks [@osis](https://github.com/osis)! - fix: bootstrap steps disables MetaMask sidepanel

- [#536](https://github.com/TenKeyLabs/dappwright/pull/536) [`9a5104d`](https://github.com/TenKeyLabs/dappwright/commit/9a5104d97e9fc08d1f1c665733f3c66af93888f0) Thanks [@osis](https://github.com/osis)! - chore: bumps metamask to 13.17.0

## 2.13.2

### Patch Changes

- [#526](https://github.com/TenKeyLabs/dappwright/pull/526) [`686fc20`](https://github.com/TenKeyLabs/dappwright/commit/686fc2030183ea0987e7a6625e35a80b60adf92e) Thanks [@osis](https://github.com/osis)! - fix: additional support for handling newer metamask popups

- [#527](https://github.com/TenKeyLabs/dappwright/pull/527) [`918a50e`](https://github.com/TenKeyLabs/dappwright/commit/918a50e46192c1259505fc2951748e26a1c68d2d) Thanks [@osis](https://github.com/osis)! - chore: bumps Coinbase wallet from v3.123.0 to v3.136.0

## 2.13.1

### Patch Changes

- [#519](https://github.com/TenKeyLabs/dappwright/pull/519) [`6b82b06`](https://github.com/TenKeyLabs/dappwright/commit/6b82b066b7efc23b714b01ffe83089a63e0b1f79) Thanks [@osis](https://github.com/osis)! - fix: increased timeout for error message selector

## 2.13.0

### Minor Changes

- [#514](https://github.com/TenKeyLabs/dappwright/pull/514) [`0ff83e0`](https://github.com/TenKeyLabs/dappwright/commit/0ff83e0ab342f4fa35512054b8f5350b87230f30) Thanks [@osis](https://github.com/osis)! - metamask 13 with sidepanel support

## 2.12.0

### Minor Changes

- [#500](https://github.com/TenKeyLabs/dappwright/pull/500) [`2d177c3`](https://github.com/TenKeyLabs/dappwright/commit/2d177c35a553de36e10632f4a4a8e427bad77db0) Thanks [@arthurgeron](https://github.com/arthurgeron)! - Add `updateNetworkRpc` method to update RPC URLs for existing networks in MetaMask

## 2.11.4

### Patch Changes

- [#508](https://github.com/TenKeyLabs/dappwright/pull/508) [`b625cce`](https://github.com/TenKeyLabs/dappwright/commit/b625ccea310109730d57b2c491a3a33c4ece3da8) Thanks [@osis](https://github.com/osis)! - fix: larger pagination window for github releases

- [#509](https://github.com/TenKeyLabs/dappwright/pull/509) [`026382d`](https://github.com/TenKeyLabs/dappwright/commit/026382de2cf356a2394d8c156145545195610304) Thanks [@osis](https://github.com/osis)! - chore: bumps Metamask to 12.23.1

## 2.11.3

### Patch Changes

- [#479](https://github.com/TenKeyLabs/dappwright/pull/479) [`1bc09ab`](https://github.com/TenKeyLabs/dappwright/commit/1bc09ab22dbe8eea50363762de1e5ebb5c2f9998) Thanks [@osis](https://github.com/osis)! - chore: downloader state files with tests

## 2.11.2

### Patch Changes

- [#474](https://github.com/TenKeyLabs/dappwright/pull/474) [`80e7586`](https://github.com/TenKeyLabs/dappwright/commit/80e7586a033fa75875f5bd897b290745cc61a015) Thanks [@osis](https://github.com/osis)! - chore: adjusts the matching for downloaded versions more explicit

- [#477](https://github.com/TenKeyLabs/dappwright/pull/477) [`b86e542`](https://github.com/TenKeyLabs/dappwright/commit/b86e542310a9453311bb43df475bf84cfaadc20c) Thanks [@osis](https://github.com/osis)! - chore: bumps metamask to 12.23.0

- [#475](https://github.com/TenKeyLabs/dappwright/pull/475) [`8ddcca0`](https://github.com/TenKeyLabs/dappwright/commit/8ddcca0a211e04ea31bf946ac5397d7bb5d8b441) Thanks [@osis](https://github.com/osis)! - chore: bumps coinbase to v3.123.0

- [#476](https://github.com/TenKeyLabs/dappwright/pull/476) [`d7d8c58`](https://github.com/TenKeyLabs/dappwright/commit/d7d8c58b2938a9c9a253b86684e38ccb1dbb5cd6) Thanks [@osis](https://github.com/osis)! - fix: moves multi-tab listener before first getWallet call

## 2.11.1

### Patch Changes

- [#471](https://github.com/TenKeyLabs/dappwright/pull/471) [`fa554e4`](https://github.com/TenKeyLabs/dappwright/commit/fa554e4f8473228364e788a03bded3156c9b0cc2) Thanks [@osis](https://github.com/osis)! - chore(metamask): opt to click close buttons instead of the metamask logo to return home

## 2.11.0

### Minor Changes

- [#459](https://github.com/TenKeyLabs/dappwright/pull/459) [`f70ebd4`](https://github.com/TenKeyLabs/dappwright/commit/f70ebd474e43429c47d75bf024ef55a68e6803d2) Thanks [@osis](https://github.com/osis)! - chore: bumps supported node version to >= 20

## 2.10.2

### Patch Changes

- [#449](https://github.com/TenKeyLabs/dappwright/pull/449) [`a3560a8`](https://github.com/TenKeyLabs/dappwright/commit/a3560a8977ea204df0789885e6b6ee567727f5aa) Thanks [@osis](https://github.com/osis)! - fix(metamask): race condition can lead to acquiring dormant page context

## 2.10.1

### Patch Changes

- [#444](https://github.com/TenKeyLabs/dappwright/pull/444) [`918c779`](https://github.com/TenKeyLabs/dappwright/commit/918c779be0156871270afb92e6967f1ff09ea293) Thanks [@osis](https://github.com/osis)! - chore: bumps metamask to 12.16.0

- [#446](https://github.com/TenKeyLabs/dappwright/pull/446) [`3c0a444`](https://github.com/TenKeyLabs/dappwright/commit/3c0a444e70b0e6411c7df75febe4a76bf4dfbdab) Thanks [@osis](https://github.com/osis)! - chore: clearer worker downloader logging

## 2.10.0

### Minor Changes

- [#440](https://github.com/TenKeyLabs/dappwright/pull/440) [`9fa6543`](https://github.com/TenKeyLabs/dappwright/commit/9fa6543b39d13ea16ed2dc2729493fc57f2268b6) Thanks [@osis](https://github.com/osis)! - feat: support for full names when creating/switching/deleting accounts

## 2.9.4

### Patch Changes

- [#437](https://github.com/TenKeyLabs/dappwright/pull/437) [`ebf5315`](https://github.com/TenKeyLabs/dappwright/commit/ebf5315c018cdb6624e058d92bb74657d3cfed24) Thanks [@osis](https://github.com/osis)! - fix(metamask): scroll account menu button into view before clicking

## 2.9.3

### Patch Changes

- [#432](https://github.com/TenKeyLabs/dappwright/pull/432) [`186dcf0`](https://github.com/TenKeyLabs/dappwright/pull/432/commits/186dcf07ca990bc958cd02e1d05019714de0f7b1) Thanks [@osis](https://github.com/osis)! - chore: downloader supports multiple workers
- [#431](https://github.com/TenKeyLabs/dappwright/pull/431) [`813eb68`](https://github.com/TenKeyLabs/dappwright/commit/813eb68a9694d92475e97b764bbcb35942c394ca) Thanks [@osis](https://github.com/osis)! - chore(coinbase): bump to 3.109.0

## 2.9.2

### Patch Changes

- [#429](https://github.com/TenKeyLabs/dappwright/pull/429) [`9ba53a5`](https://github.com/TenKeyLabs/dappwright/commit/9ba53a5c65865a6fb8fb039a398de4a111d8581a) Thanks [@osis](https://github.com/osis)! - parallel test & tracing support
  - chore(coinbase): wait for chrome state to settle after adding a network
  - chore: use the first page as the main page for extension navigation so no blank pages are lingering

- [#428](https://github.com/TenKeyLabs/dappwright/pull/428) [`4ae4ed8`](https://github.com/TenKeyLabs/dappwright/commit/4ae4ed832e56703121109fe265ca3ad0fc48dbf3) Thanks [@osis](https://github.com/osis)! - bumps metamask to 12.14.2
  - chore(metamask): updates regex for matching token balances
  - fix(metamask): getErrorMessage now returns the error message instead of a locator

## 2.9.1

### Patch Changes

- [#402](https://github.com/TenKeyLabs/dappwright/pull/402) [`096d4b2`](https://github.com/TenKeyLabs/dappwright/commit/096d4b21d2578aae809a1453746a383ff4641ed8) Thanks [@osis](https://github.com/osis)! - chore: bumps Coinbase to 3.96.0 and implements new token balance error handling

## 2.9.0

### Minor Changes

- [#400](https://github.com/TenKeyLabs/dappwright/pull/400) [`adc3e41`](https://github.com/TenKeyLabs/dappwright/commit/adc3e410c9884dcb5ed985e09b34bb671c182152) Thanks [@osis](https://github.com/osis)! - feature: implements the ability to pull specified token balances
  feature: unfound specified token balances now throw an error
  chore: bumps ethers to 6.13.4 for the test dapp for compatibility
  chore: test dapp now has two network switch buttons for convenience
  chore: metamask - several button click target adjustments for changes in the UI
  chore: metamask - supports for the newer mechanism for adding a network
  chore: metamask - local test network details updated to avoid validation errors in the add network form. "Localhost 8545" is now "GoChain Testnet"

## 2.8.6

### Patch Changes

- [`8ff1efa`](https://github.com/TenKeyLabs/dappwright/commit/8ff1efa4172d14d8900ef9d4f562f4549fbb0691) Thanks [@iankressin](https://github.com/iankressin)! - fix: fixes the signIn action for MetaMask to support SIWE-compliant messages

## 2.8.5

### Patch Changes

- [#347](https://github.com/TenKeyLabs/dappwright/pull/347) [`667c39f`](https://github.com/TenKeyLabs/dappwright/commit/667c39fc943e5fa6db914dc76a70de5f13fab5ab) Thanks [@osis](https://github.com/osis)! - bumps metamask to 11.16.13

## 2.8.4

### Patch Changes

- [#330](https://github.com/TenKeyLabs/dappwright/pull/330) [`e198acb`](https://github.com/TenKeyLabs/dappwright/commit/e198acb6dd5296f7e868ed036b303cf27d6e4e71) Thanks [@lushunming](https://github.com/lushunming)! - adds flag that sets chromium to US-en

## 2.8.3

### Patch Changes

- [#339](https://github.com/TenKeyLabs/dappwright/pull/339) [`9253c67`](https://github.com/TenKeyLabs/dappwright/commit/9253c676b82a91bc16f3713b84a466a74bb33914) Thanks [@osis](https://github.com/osis)! - chore: bumps coinbase wallet to 3.70.0

- [#338](https://github.com/TenKeyLabs/dappwright/pull/338) [`7ecd56e`](https://github.com/TenKeyLabs/dappwright/commit/7ecd56e20e8dd8360ceb64c09b6a643742f966f8) Thanks [@osis](https://github.com/osis)! - chore: bumps MetaMask to 11.16.3

## 2.8.2

### Patch Changes

- [#312](https://github.com/TenKeyLabs/dappwright/pull/312) [`14f38d9`](https://github.com/TenKeyLabs/dappwright/commit/14f38d938fa89790a1ad281a8ff21d97af750557) Thanks [@osis](https://github.com/osis)! - Bumps Coinbase Wallet to 3.54.0

- [#314](https://github.com/TenKeyLabs/dappwright/pull/314) [`16cf86e`](https://github.com/TenKeyLabs/dappwright/commit/16cf86e371080a9d6063d591dca7bee41eb7c168) Thanks [@osis](https://github.com/osis)! - Bumps MetaMask to 11.10.0

## 2.8.1

### Minor Changes

- [#303](https://github.com/TenKeyLabs/dappwright/pull/303) [`8bed417`](https://github.com/TenKeyLabs/dappwright/commit/8bed41719b5be9aa0c421b5bd77700e4242de85d) Thanks [@IGoRFonin](https://github.com/IGoRFonin)! - feat: 🎸 update metamask version to 2.7.5

## 2.8.0

### Minor Changes

- [#293](https://github.com/TenKeyLabs/dappwright/pull/293) [`9c255dc`](https://github.com/TenKeyLabs/dappwright/commit/9c255dcbc18c21888442923af814d3c24a1e1fc0) Thanks [@IGoRFonin](https://github.com/IGoRFonin)! - feat: 🎸 adds new parameter to the bootstrap interface that enables additional extensions to be loaded

## 2.7.2

### Patch Changes

- [#291](https://github.com/TenKeyLabs/dappwright/pull/291) [`3027d3f`](https://github.com/TenKeyLabs/dappwright/commit/3027d3fae7f3698bd6b21be9ed892dabba45ef56) Thanks [@IGoRFonin](https://github.com/IGoRFonin)! - fix: 🐛 metamask add network got it popup

## 2.7.1

### Patch Changes

- [#282](https://github.com/TenKeyLabs/dappwright/pull/282) [`b83d0ea9342989cca00de63014a010ff5b370dbf`](https://github.com/TenKeyLabs/dappwright/commit/b83d0ea9342989cca00de63014a010ff5b370dbf) Thanks [@osis](https://github.com/osis)! - fix: wallet interface includes reject

## 2.7.0

### Minor Changes

- [#280](https://github.com/TenKeyLabs/dappwright/pull/280) [`9e67323110628660007740e31ecd4940811898ff`](https://github.com/TenKeyLabs/dappwright/commit/9e67323110628660007740e31ecd4940811898ff) Thanks [@osis](https://github.com/osis)! - feat: adds reject action for metamask and coinbase wallet

## 2.6.0

### Minor Changes

- [#279](https://github.com/TenKeyLabs/dappwright/pull/279) [`7041e0970b190b4bdeac9c07316f53218116b84a`](https://github.com/TenKeyLabs/dappwright/commit/7041e0970b190b4bdeac9c07316f53218116b84a) Thanks [@osis](https://github.com/osis)! - feat: adds support for signin actions

### Patch Changes

- [#277](https://github.com/TenKeyLabs/dappwright/pull/277) [`7f9cbd1e4628b6f390ea75b741ed300a13abe423`](https://github.com/TenKeyLabs/dappwright/commit/7f9cbd1e4628b6f390ea75b741ed300a13abe423) Thanks [@osis](https://github.com/osis)! - fix: Coinbase network settings menu selector

## 2.5.5

### Patch Changes

- [#260](https://github.com/TenKeyLabs/dappwright/pull/260) [`8f34c0f`](https://github.com/TenKeyLabs/dappwright/commit/8f34c0f270d64ce4655da63a5e73700d93c6c243) Thanks [@osis](https://github.com/osis)! - fixes network confirmation action for metamsk

## 2.5.4

### Patch Changes

- [#248](https://github.com/TenKeyLabs/dappwright/pull/248) [`d3e29a0`](https://github.com/TenKeyLabs/dappwright/commit/d3e29a0a6e9de40cd332c4830f1bdbc2093cf330) Thanks [@osis](https://github.com/osis)! - fix: metamask not settling on the homescreen after settings adjustments

## 2.5.3

### Patch Changes

- [#242](https://github.com/TenKeyLabs/dappwright/pull/242) [`2fb8624`](https://github.com/TenKeyLabs/dappwright/commit/2fb862406e013ab6c37760bf55e253c567870431) Thanks [@osis](https://github.com/osis)! - fix: scope of switch account selector to the menu dialog

## 2.5.2

### Patch Changes

- [#244](https://github.com/TenKeyLabs/dappwright/pull/244) [`f270313`](https://github.com/TenKeyLabs/dappwright/commit/f270313681fe900a1a02811650f015e51d562de3) Thanks [@osis](https://github.com/osis)! - chore: bumps coinbase wallet to 3.42.0

## 2.5.1

### Patch Changes

- [#241](https://github.com/TenKeyLabs/dappwright/pull/241) [`521923a`](https://github.com/TenKeyLabs/dappwright/commit/521923a9e3d8ad2853f4a283467cdfa05713f30a) Thanks [@osis](https://github.com/osis)! - fix: exact text matches for switching networks

## 2.5.0

### Minor Changes

- [#225](https://github.com/TenKeyLabs/dappwright/pull/225) [`7dc3279`](https://github.com/TenKeyLabs/dappwright/commit/7dc327945090baed94f3dba9111b93752df15bc2) Thanks [@panteo](https://github.com/panteo)! - Add support for parallel testing.

## 2.4.1

### Patch Changes

- [#228](https://github.com/TenKeyLabs/dappwright/pull/228) [`10862b0`](https://github.com/TenKeyLabs/dappwright/commit/10862b0d45075515cd83d8c5f4acab96718909f3) Thanks [@osis](https://github.com/osis)! - feat: support for MetaMask 11.3

## 2.4.0

### Minor Changes

- [#193](https://github.com/TenKeyLabs/dappwright/pull/193) [`89ee48d`](https://github.com/TenKeyLabs/dappwright/commit/89ee48df8873793e7f55499de95084fb4d61fa8c) Thanks [@osis](https://github.com/osis)! - feat: Adds countAccounts to the wallet interface

### Patch Changes

- [#191](https://github.com/TenKeyLabs/dappwright/pull/191) [`89ee48d`](https://github.com/TenKeyLabs/dappwright/commit/e14b814c6606072150cd184a47cd941f4dbb5865) Thanks [@erin-at-work](https://github.com/erin-at-work)! - fix: Update input name in coinbase wallet onboarding flow

- [#194](https://github.com/TenKeyLabs/dappwright/pull/194) [`9169864`](https://github.com/TenKeyLabs/dappwright/commit/9169864ccc379d298a741510f3686f71f917f88c) Thanks [@osis](https://github.com/osis)! - feat: Adds countAccounts to the wallet interface

## 2.3.4

### Patch Changes

- [#175](https://github.com/TenKeyLabs/dappwright/pull/175) [`286fb35`](https://github.com/TenKeyLabs/dappwright/commit/286fb3528c1ddbaa6fc566d70afe38b349daa1e2) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump @playwright/test from 1.35.0 to 1.35.1

## 2.3.3

### Patch Changes

- [#171](https://github.com/TenKeyLabs/dappwright/pull/171) [`aec40c6`](https://github.com/TenKeyLabs/dappwright/commit/aec40c671a3747e2238dac8677df7a442b46c41d) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump @playwright/test from 1.34.3 to 1.35.0

## 2.3.2

### Patch Changes

- [#159](https://github.com/TenKeyLabs/dappwright/pull/159) [`3eee5fc`](https://github.com/TenKeyLabs/dappwright/commit/3eee5fc2f0e90ce8a0abd0e5576d9808c28b33b0) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump @playwright/test from 1.33.0 to 1.34.3

## 2.3.1

### Patch Changes

- [#147](https://github.com/TenKeyLabs/dappwright/pull/147) [`8815d91`](https://github.com/TenKeyLabs/dappwright/commit/8815d91bf35acd96dbdf0f78e88ecc9576989649) Thanks [@dependabot](https://github.com/apps/dependabot)! - Bumps playwright to 1.33.0

- [#147](https://github.com/TenKeyLabs/dappwright/pull/147) [`8815d91`](https://github.com/TenKeyLabs/dappwright/commit/8815d91bf35acd96dbdf0f78e88ecc9576989649) Thanks [@dependabot](https://github.com/apps/dependabot)! - Removes unnecessary references to playwirght in the package.json

## 2.3.0

### Minor Changes

- [#130](https://github.com/TenKeyLabs/dappwright/pull/130) [`0d4a415`](https://github.com/TenKeyLabs/dappwright/commit/0d4a4159e79fb9ad649acc3559d78fff4d119f05) Thanks [@osis](https://github.com/osis)! - chore: bumps playwright and playwright/core to 1.32.3

### Patch Changes

- [#132](https://github.com/TenKeyLabs/dappwright/pull/132) [`f1e0d5f`](https://github.com/TenKeyLabs/dappwright/commit/f1e0d5fee13b0eb507ff896db3a2ec04cd578650) Thanks [@osis](https://github.com/osis)! - chore: enables support for engines > 16

## 2.2.7

### Patch Changes

- [#114](https://github.com/TenKeyLabs/dappwright/pull/114) [`59e9889`](https://github.com/TenKeyLabs/dappwright/commit/59e9889f8aa2556da7051a7da056c22b8559d81f) Thanks [@agualis](https://github.com/agualis)! - Improved error message when connecting to github to get the extension's release

## 2.2.6

### Patch Changes

- [#88](https://github.com/TenKeyLabs/dappwright/pull/88) [`359e44a`](https://github.com/TenKeyLabs/dappwright/commit/359e44a014ec10be2603f6258301db81e05b7b6a) Thanks [@osis](https://github.com/osis)! - chore: provides an explicit default export for the lib

## 2.2.5

### Patch Changes

- [#83](https://github.com/TenKeyLabs/dappwright/pull/83) [`37b82a2`](https://github.com/TenKeyLabs/dappwright/commit/37b82a2a0c7e107ffb71a47813241603a5bc23bd) Thanks [@osis](https://github.com/osis)! - updates the releases repo for coinbase wallet

## 2.2.4

### Patch Changes

- [#70](https://github.com/TenKeyLabs/dappwright/pull/70) [`71f66b3`](https://github.com/TenKeyLabs/dappwright/commit/71f66b314d7316f12054d86ef7eed17076d092ed) Thanks [@osis](https://github.com/osis)! - Fixes a cache path mismatch in the downloader

- [#76](https://github.com/TenKeyLabs/dappwright/pull/76) [`e8256b3`](https://github.com/TenKeyLabs/dappwright/commit/e8256b32d5fa8098c0181ab9b72739b48c70452f) Thanks [@osis](https://github.com/osis)! - extensions load with consistent ids

## 2.2.3

### Patch Changes

- [#69](https://github.com/TenKeyLabs/dappwright/pull/69) [`88e2281`](https://github.com/TenKeyLabs/dappwright/commit/88e22815707d2cc6be46be22fe33554366cdc8ac) Thanks [@osis](https://github.com/osis)!
  - Support for Coinbase Wallet 3.6.0
  - Fixes static token symbol reference for Coinbase Wallet when using getTokenBalance

## 2.2.2

### Patch Changes

- [#68](https://github.com/TenKeyLabs/dappwright/pull/68) [`c24d645`](https://github.com/TenKeyLabs/dappwright/commit/c24d64545545a7af27a8bb3d551219ffdbbc2495) Thanks [@osis](https://github.com/osis)! - Support for MetaMask 10.25.0

## 2.2.1

### Minor Changes

- [#66](https://github.com/TenKeyLabs/dappwright/pull/66) [`9f551e2`](https://github.com/TenKeyLabs/dappwright/commit/9f551e2c7354e86809835357adc5c0314102c783) Thanks [@witem](https://github.com/witem)! - Add headless option to bootstrap

### Patch Changes

- [#64](https://github.com/TenKeyLabs/dappwright/pull/64) [`e7a3eed`](https://github.com/TenKeyLabs/dappwright/commit/e7a3eeda9ce23a9afca96dbd5d82652795809bca) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump jest from 29.3.1 to 29.4.1

- [#65](https://github.com/TenKeyLabs/dappwright/pull/65) [`bbc88af`](https://github.com/TenKeyLabs/dappwright/commit/bbc88af5c68b9755e963868cf99f55a2f0ff1a04) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump playwright-core from 1.29.2 to 1.30.0

- [#62](https://github.com/TenKeyLabs/dappwright/pull/62) [`672f0b1`](https://github.com/TenKeyLabs/dappwright/commit/672f0b19ad8c79055ae4f40eb2df3ccf8476aa9c) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump typescript from 4.9.4 to 4.9.5

- [#63](https://github.com/TenKeyLabs/dappwright/pull/63) [`62ea98a`](https://github.com/TenKeyLabs/dappwright/commit/62ea98a1406e41648f2d477f343e769cd42aaf51) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump solc from 0.8.17 to 0.8.18

- [#61](https://github.com/TenKeyLabs/dappwright/pull/61) [`cd2caaa`](https://github.com/TenKeyLabs/dappwright/commit/cd2caaab84ef0636542d15b47e25cc021fe25592) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore: bump ganache from 7.7.3 to 7.7.4

## 2.2.0

### Minor Changes

- [#56](https://github.com/TenKeyLabs/dappwright/pull/56) [`381d229`](https://github.com/TenKeyLabs/dappwright/commit/381d22910755a87dfd66df18f38bc2b26883833f) Thanks [@osis](https://github.com/osis)! - export wallet types

### Patch Changes

- [#58](https://github.com/TenKeyLabs/dappwright/pull/58) [`f6bfcab`](https://github.com/TenKeyLabs/dappwright/commit/f6bfcab42eb738ba2b3028db51648ba4affa79a2) Thanks [@osis](https://github.com/osis)! - adds missing await for coinbase account switch click

- [#57](https://github.com/TenKeyLabs/dappwright/pull/57) [`6187ce6`](https://github.com/TenKeyLabs/dappwright/commit/6187ce61e3bb654cf60463c8115c998b9e7de3f0) Thanks [@osis](https://github.com/osis)! - navigate home after coinbase setup

- [#58](https://github.com/TenKeyLabs/dappwright/pull/58) [`f6bfcab`](https://github.com/TenKeyLabs/dappwright/commit/f6bfcab42eb738ba2b3028db51648ba4affa79a2) Thanks [@osis](https://github.com/osis)! - adds missing await for coinbase accountSwitch & deleteNetwork clicks

## 2.1.0

### Minor Changes

- [#29](https://github.com/TenKeyLabs/dappwright/pull/29) [`3a41607`](https://github.com/TenKeyLabs/dappwright/commit/3a4160702861fbf8efa90baad5e416e0c131c190) Thanks [@osis](https://github.com/osis)! - Adds Coinbase Wallet support
  Adds `hasNetwork` action for all wallets
  Adds `confirmNetworkSwitch` action for MetaMask

### Patch Changes

- [#51](https://github.com/TenKeyLabs/dappwright/pull/51) [`8e464ca`](https://github.com/TenKeyLabs/dappwright/commit/8e464cac16609aeb679cc2e8aaf61720e8ac5c3e) Thanks [@osis](https://github.com/osis)! - Fixes extension url mismatch issue

- [#39](https://github.com/TenKeyLabs/dappwright/pull/39) [`e3aecc6`](https://github.com/TenKeyLabs/dappwright/commit/e3aecc61853fb652a590842b4feda51f58f8a08a) Thanks [@osis](https://github.com/osis)! - Fixes import name case mismatch issue
  Adds wallet context to chromium session/download paths
  Changes popup actions behaviour to wait for a natural close event instead of potentially closing immaturely
  Able to handle when the extension doesn't pop up automatically on re-launches
