import fs from 'fs';
import os from 'os';
import * as path from 'path';
import playwright, { BrowserContext } from 'playwright-core';

import { EXTENSION_PUB_KEY } from './downloader/constants';
import { DappwrightLaunchResponse, OfficialOptions } from './types';
import { closeWalletSetupPopup, getWallet, getWalletType, reduceWalletMotion, WalletTypes } from './wallets/wallets';

/**
 * Launch Playwright chromium instance with wallet plugin installed
 * */

export async function launch(browserName: string, options: OfficialOptions): Promise<DappwrightLaunchResponse> {
  const { ...officialOptions } = options;
  const wallet = getWalletType(officialOptions.wallet);
  if (!wallet) throw new Error('Wallet not supported');

  const sessionPath = path.resolve(os.tmpdir(), 'dappwright', 'session');
  await fs.promises.mkdir(sessionPath, { recursive: true });
  const userDataDir = await fs.promises.mkdtemp(path.join(sessionPath, `${wallet.id}-`));
  const removeProfile = (): Promise<void> =>
    fs.promises.rm(userDataDir, { recursive: true, force: true, maxRetries: 3 }).catch((error: Error) => {
      process.emitWarning(error);
    });
  let browserContext: BrowserContext;
  try {
    await writeBrowserPreferences(userDataDir);
    browserContext = await launchBrowser(wallet, userDataDir, officialOptions);
  } catch (error) {
    await removeProfile();
    throw error;
  }

  removeProfileOnClose(browserContext, removeProfile);
  try {
    const walletInstance = await getWallet(wallet.id, browserContext);
    await closeWalletSetupPopup(wallet.id, browserContext, walletInstance.page);
    await reduceWalletMotion(browserContext, walletInstance.page);

    return { wallet: walletInstance, browserContext };
  } catch (error) {
    await browserContext.close().catch((closeError: Error) => process.emitWarning(closeError));
    throw error;
  }
}

function removeProfileOnClose(context: BrowserContext, removeProfile: () => Promise<void>): void {
  const close = context.close.bind(context);
  let closing: Promise<void>;
  let removal: Promise<void>;
  const removeOnce = (): Promise<void> => (removal ??= removeProfile());
  let closed = false;
  context.once('close', () => {
    closed = true;
    if (!closing) void removeOnce();
  });

  // Chromium can still be writing when the close event fires. For an explicit close,
  // wait for Playwright's shutdown to finish, then keep the worker alive through removal.
  context.close = (options) => {
    closing ??= close(options).finally(async () => {
      try {
        // A trace or request disposal failure can interrupt Playwright before it stops Chromium.
        if (!closed) await context.browser()?.close(options);
      } finally {
        if (closed) await removeOnce();
        closing = undefined;
      }
    });
    return closing;
  };
}

async function writeBrowserPreferences(userDataDir: string): Promise<void> {
  const prefsDir = path.join(userDataDir, 'Default');
  await fs.promises.mkdir(prefsDir, { recursive: true });
  await fs.promises.writeFile(
    path.join(prefsDir, 'Preferences'),
    // eslint-disable-next-line @typescript-eslint/naming-convention
    JSON.stringify({ intl: { accept_languages: 'en', selected_languages: 'en' } }),
  );
}

export async function launchBrowser(
  wallet: WalletTypes,
  userDataDir: string,
  options: OfficialOptions,
): Promise<BrowserContext> {
  const extensionPath = await wallet.download(options);
  if (!options.version) await checkLocalWalletKey(extensionPath);
  const extensionList = [extensionPath].concat(options.additionalExtensions || []);
  const browserArgs = [
    `--disable-extensions-except=${extensionList.join(',')}`,
    `--load-extension=${extensionList.join(',')}`,
  ];

  if (options.headless != false) {
    browserArgs.push(`--headless=new`);
    // Headless Chromium's virtual screen defaults to 800x600, which is smaller than the
    // browser window. Wallets right-align their approval popup to the browser window
    // (MetaMask: left = window.left + window.width - 400), so chrome.windows.create lands
    // off-screen and is rejected with "Bounds must be at least 50% within visible screen
    // space." The rejection escapes the wallet's own error handling, so the approval never
    // opens and every popup-driven action hangs. A larger virtual screen keeps the popup
    // in bounds. This does not affect page viewports, which Playwright emulates separately.
    browserArgs.push(`--screen-info={1920x1080}`);
  }
  return await playwright.chromium.launchPersistentContext(userDataDir, {
    headless: false,
    args: browserArgs,
  });
}

async function checkLocalWalletKey(extensionPath: string): Promise<void> {
  const manifestPath = path.join(extensionPath, 'manifest.json');
  const source = await fs.promises.readFile(manifestPath, 'utf8');
  let manifest: { key?: string };
  try {
    manifest = JSON.parse(source);
  } catch {
    // Chromium also accepts manifest syntax outside strict JSON. Let it load those local builds itself.
    return;
  }
  const key =
    typeof manifest?.key === 'string'
      ? manifest.key.replace(/-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----|\s/g, '')
      : '';
  if (key !== EXTENSION_PUB_KEY) {
    throw new Error(`Set "key" in ${manifestPath} to "${EXTENSION_PUB_KEY}" so dAppwright can find the local wallet.`);
  }
}
