# dAppwright API

Methods provided by dAppwright.
For additional information read root [readme](../README.md)

- [Launch dAppwright](#launch)
- [Setup Metamask](#setup)
- [Bootstrap dAppwright](#bootstrap)
- [Get Metamask Window](#getMetamask)
- [dAppwright methods](#methods)
  - [switchAccount](#switchAccount)
  - [importPK](#importPK)
  - [lock](#lock)
  - [unlock](#unlock)
  - [switchNetwork](#switchNetwork)
  - [addNetwork](#addNetwork)
  - [updateNetworkRpc](#updateNetworkRpc)
  - [addToken](#addToken)
  - [confirmTransaction](#confirmTransaction)
  - [sign](#sign)
  - [approve](#approve)
  - [helpers](#helpers)
    - [getTokenBalance](#getTokenBalance)
    - [deleteAccount](#deleteAccount)
    - [deleteNetwork](#deleteNetwork)
  - [page](#page)

# dAppwright setup methods

<a name="launch"></a>

## `dappwright.launch(browserName: string, options: OfficialOptions): Promise<DappwrightLaunchResponse>`

```typescript
interface OfficialOptions {
  wallet: 'metamask' | 'coinbase';
  version: string;
  headless?: boolean;
  additionalExtensions?: string[];
}
```

Set `version` to the selected wallet’s `recommendedVersion` or an exact release tag, such as `'v12.16.0'` for MetaMask. Set it to `'latest'` to check GitHub for the newest compatible Chrome release at launch. An empty string selects a local build, as does omitting the option in JavaScript. The result contains the wallet and its Playwright browser context.

For a local build, set the manifest’s `key` to dAppwright’s `EXTENSION_PUB_KEY` so it opens with the wallet extension ID dAppwright uses. [Extension constants](../src/downloader/constants.ts)

<a name="setup"></a>

## `dappwright.setupMetamask(browser: BrowserContext, options: MetamaskOptions = {}, steps: Step[]): Promise<Dappwright>`

```typescript
interface MetamaskOptions {
  seed?: string;
  password?: string;
  showTestNets?: boolean;
}
```

MetaMask shows test networks by default. Set `showTestNets` to `false` to hide them after onboarding.

```typescript
type Step = (page: Page, options?: Options) => void;
```

<a name="bootstrap"><a/>

## `dappwright.bootstrap(browserName: string, options: OfficialOptions & WalletOptions): Promise<[Dappwright, Page, BrowserContext]>`

`bootstrap` accepts the same wallet version options as `launch`, runs wallet setup, and returns the wallet, its page, and the browser context.

<a name="getMetamask"></a>

## `dappwright.getMetamaskWindow(browser: Browser, version?: string): Promise<Dappwright>`

<a name="methods"></a>

# dAppwright methods

`metamask` is used as placeholder for dAppwright returned by [`setupMetamask`](setup) or [`getMetamaskWindow`](getMetamask)

<a name="switchAccount"></a>

## `metamask.switchAccount(accountNumber: number): Promise<void>`

it commands MetaMask to switch to a different account, by passing the index/position of the account in the accounts list.

<a name="importPK"></a>

## `metamask.importPK(privateKey: string): Promise<void>`

it commands MetaMask to import an private key. It can only be used while you haven't signed in yet, otherwise it throws.

<a name="lock"></a>

## `metamask.lock(): Promise<void>`

signs out from MetaMask. It can only be used if you arelady signed it, otherwise it throws.

<a name="unlock"></a>

## `metamask.unlock(password: string): Promise<void>`

it unlocks the MetaMask extension. It can only be used in you locked/signed out before, otherwise it throws. The password is optional, it defaults to `password1234`.

<a name="switchNetwork"></a>

## `metamask.switchNetwork(network: string): Promise<void>`

it changes the current selected network. `networkName` can take the following values: `"main"`, `"ropsten"`, `"rinkeby"`, `"kovan"`, `"localhost"`.

<a name="addNetwork"></a>

## `metamask.addNetwork(options: AddNetwork): Promise<void>`

```typescript
interface AddNetwork {
  networkName: string;
  rpc: string;
  chainId: number;
  symbol: string;
}
```

it adds a custom network to MetaMask.

<a name="updateNetworkRpc"></a>

## `metamask.updateNetworkRpc(options: UpdateNetworkRpc): Promise<void>`

```typescript
interface UpdateNetworkRpc {
  chainId: number;
  rpc: string;
}
```

updates the RPC URL for an existing network in MetaMask. This method leverages MetaMask's error flow to locate and modify pre-existing networks (e.g., Ethereum Mainnet).

### Example

```typescript
await metamask.updateNetworkRpc({ chainId: 1, rpc: 'https://custom-eth-rpc.com' });
```

<a name="addToken"></a>

## `metamask.addToken(tokenAddress: string): Promise<void>`

```typescript
interface AddToken {
  tokenAddress: string;
  symbol?: string;
  decimals?: number;
}
```

it adds a custom token to MetaMask.

<a name="confirmTransaction"></a>

## `wallet.confirmTransaction(options?: TransactionOptions): Promise<void>`

```typescript
interface TransactionOptions {
  gas?: number;
  gasLimit?: number;
  priority: number;
}
```

Confirms a pending transaction in MetaMask. Pass `priority` in Gwei. Omitted `gas` and `gasLimit` fields keep the values in the wallet's fee editor.

MetaMask 13.56.0 rejects edits that change the priority fee to zero. To submit a zero tip with this version, set `maxPriorityFeePerGas: '0x0'` in the dApp's transaction request. Calling `confirmTransaction({ priority: 0 })` then confirms the existing zero. If the editor rejects a priority fee, the method reports the wallet's validation error.

For Coinbase Wallet, set the gas limit in the dApp's transaction request using `gas`, then call `wallet.confirmTransaction()`. Passing a `TransactionOptions` object rejects the call and leaves the transaction pending.

<a name="sign"></a>

## `metamask.sign(): Promise<void>`

commands MetaMask to sign a message. For this to work MetaMask must be in a sign confirmation state.

<a name="approve"></a>

## `metamask.approve(): Promise<void>`

enables the app to connect to MetaMask account in privacy mode

<a name="helpers"></a>

## `metamask.helpers`

<a name="getTokenBalance"></a>

### `metamask.helpers.getTokenBalance(tokenSymbol: string): Promise<number>`

get balance of specific token

<a name="deleteAccount"></a>

### `metamask.helpers.deleteAccount(accountNumber: number): Promise<void>`

deletes account containing name with specified number

<a name="deleteNetwork"></a>

### `metamask.helpers.deleteNetwork(): Promise<void>`

deletes custom network from metamask

<a name="page"></a>

## `metamask.page` is Metamask plugin `Page`

**for advanced usages** in case you need custom features.
