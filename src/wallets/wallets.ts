import { BrowserContext, Page, Worker } from 'playwright-core';
import { extensionOrigin, isWalletHome } from '../helpers/actions';
import { CoinbaseWallet } from './coinbase/coinbase';
import { MetaMaskWallet } from './metamask/metamask';

export type WalletTypes = typeof CoinbaseWallet | typeof MetaMaskWallet;
const WALLETS: WalletTypes[] = [CoinbaseWallet, MetaMaskWallet];

export type Step<Options> = (page: Page, options?: Options) => Promise<void>;
export type WalletIdOptions = 'metamask' | 'coinbase';
export type WalletOptions = {
  seed?: string;
  password?: string;
  showTestNets?: boolean;
};

export const getWalletType = (id: WalletIdOptions): WalletTypes => {
  const walletType = WALLETS.find((wallet) => {
    return wallet.id === id;
  });

  if (!walletType) throw new Error(`Wallet ${id} not supported`);

  return walletType;
};

export const closeWalletSetupPopup = async (
  id: WalletIdOptions,
  browserContext: BrowserContext,
  activeWalletPage: Page,
): Promise<void> => {
  const { homePath } = getWalletType(id);
  let homePage = activeWalletPage;

  const closeStrayPage = async (page: Page): Promise<void> => {
    if (page === homePage || !isWalletHome(page, homePath)) return;
    // The caller may have closed the original home or navigated it to a dapp.
    if (isWalletHome(homePage, homePath)) await page.close().catch(() => undefined);
    else homePage = page;
  };

  await Promise.all(browserContext.pages().map(closeStrayPage));

  browserContext.on('page', async (page) => {
    // A newly opened page reports about:blank until it navigates. Checking the url straight off
    // the event is why the stray page used to survive setup.
    await page.waitForLoadState('domcontentloaded').catch(() => undefined);
    await closeStrayPage(page);
  });
};

// Actions wait for an element to stop moving before clicking it, so a wallet without animations responds
// sooner. This is set per page because a context-wide setting would also change the dapp under test.
export const reduceWalletMotion = async (browserContext: BrowserContext, walletPage: Page): Promise<void> => {
  await walletPage.emulateMedia({ reducedMotion: 'reduce' });

  browserContext.on('page', async (page) => {
    await page.waitForLoadState('domcontentloaded').catch(() => undefined);
    if (page.isClosed() || !page.url().startsWith(`${extensionOrigin}/`)) return;
    await page.emulateMedia({ reducedMotion: 'reduce' }).catch(() => undefined);
  });
};

const waitForPage = async (
  browserContext: BrowserContext,
  predicate: (page: Page) => boolean,
  timeoutMs: number,
): Promise<Page | undefined> => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const page = browserContext.pages().find(predicate);
    if (page) return page;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return undefined;
};

// Recent Chromium rejects a normal page.goto(chrome-extension://...) with
// ERR_BLOCKED_BY_CLIENT, so have the browser create the tab instead, which is the same
// browser-owned navigation as a toolbar click. It goes over CDP because MetaMask's LavaMoat
// rejects any evaluate in its service worker. If the wallet was only slow to open its own tab,
// that one is closed as a stray page.
export const openWalletHome = async (
  id: WalletIdOptions,
  browserContext: BrowserContext,
  background = false,
): Promise<Page> => {
  const { homePath } = getWalletType(id);
  const homeUrl = `${extensionOrigin}${homePath}`;
  const session = await browserContext.newCDPSession(browserContext.pages()[0] ?? (await browserContext.newPage()));
  try {
    await session.send('Target.createTarget', { url: homeUrl, background });
  } finally {
    await session.detach();
  }
  const home = await waitForPage(browserContext, (page) => isWalletHome(page, homePath), 60_000);
  if (!home) throw new Error(`Could not open the wallet home at ${homeUrl}`);
  return home;
};

export const getWallet = async (id: WalletIdOptions, browserContext: BrowserContext): Promise<MetaMaskWallet> => {
  const wallet = getWalletType(id);

  // MetaMask 13 opens its extension page asynchronously. Depending on the
  // Chromium build, it can be a new tab or an existing blank tab navigating
  // in place, so an event-only wait loses the latter case. Wallets that never
  // open one would only sit out the wait. Opening one ourselves too early gets
  // MetaMask's "Background connection unresponsive" error page in place of the
  // wallet, since it only opens its own once its background has started, which
  // can take well over a minute on a busy machine.
  const isExtensionPage = (page: Page): boolean => !page.isClosed() && page.url().startsWith(`${extensionOrigin}/`);
  const extensionPage = wallet.opensHomeOnInstall
    ? await waitForPage(browserContext, isExtensionPage, 180_000)
    : browserContext.pages().find(isExtensionPage);
  const homePage = browserContext.pages().find((page) => isWalletHome(page, wallet.homePath));
  if (homePage) return new wallet(homePage);

  // A request page tells us the extension has started and we can open its home.
  // Otherwise wait for the worker, which registers shortly after launch.
  const isExtensionWorker = (item: Worker): boolean => item.url().startsWith(`${extensionOrigin}/`);
  if (!extensionPage && !browserContext.serviceWorkers().some(isExtensionWorker)) {
    await browserContext
      .waitForEvent('serviceworker', { predicate: isExtensionWorker, timeout: 60_000 })
      .catch(() => undefined);
  }

  // Browser-owned navigation also works for older, workerless extensions.
  // Keep the dapp and its request focused when restoring a missing home.
  return new wallet(await openWalletHome(id, browserContext, Boolean(extensionPage)));
};
