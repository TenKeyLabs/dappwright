import { expect } from '@playwright/test';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { BrowserContext } from 'playwright-core';
import { bootstrap, CoinbaseWallet, launch, MetaMaskWallet, OfficialOptions } from '../src';
import { launchBrowser } from '../src/launch';
import { openNetworkSettings } from '../src/wallets/metamask/actions/helpers';
import { closeWalletSetupPopup, getWallet, openWalletHome, WalletOptions } from '../src/wallets/wallets';
import { testWithWallet as test } from './helpers/walletTest';

async function userDataDir(context: BrowserContext): Promise<string> {
  const page = await context.newPage();
  await page.goto('chrome://version');
  const profilePath = await page.locator('#profile_path').innerText();
  return path.dirname(profilePath);
}

test.describe(`when the test environment is initialized`, () => {
  test('should open, test page', async ({ page }) => {
    expect(page).toBeTruthy();

    await page.goto('http://localhost:8080');
    expect(await page.title()).toEqual('Local wallet test');
  });

  test('should open the wallet', async ({ wallet }) => {
    expect(wallet.page).toBeTruthy();
  });

  for (const showTestNets of [false, true]) {
    test(`should persist showTestNets=${showTestNets} after MetaMask onboarding`, async ({}, info) => {
      const options = info.project.metadata as OfficialOptions & WalletOptions;
      test.skip(options.wallet !== 'metamask');
      test.setTimeout(300_000);

      const [, page, context] = await bootstrap('chromium', {
        ...options,
        headless: info.project.use.headless,
        showTestNets,
      });
      try {
        await openNetworkSettings(page);
        await expect(page.getByTestId('networks-page-show-test-networks')).toHaveAttribute(
          'value',
          String(showTestNets),
        );
      } finally {
        await context.close();
      }
    });
  }

  test('should close concurrent launches of the same wallet independently', async ({}, info) => {
    test.setTimeout(300_000);
    const options = { ...(info.project.metadata as OfficialOptions), headless: info.project.use.headless };
    const launches = [launch('chromium', options), launch('chromium', options)];
    try {
      const [first, second] = await Promise.all(launches);
      const [firstDir, secondDir] = await Promise.all([
        userDataDir(first.browserContext),
        userDataDir(second.browserContext),
      ]);
      expect(firstDir).not.toBe(secondDir);
      expect(fs.existsSync(firstDir)).toBe(true);

      await first.browserContext.close();
      expect(fs.existsSync(firstDir)).toBe(false);
      expect(fs.existsSync(secondDir)).toBe(true);
      await second.wallet.page.reload({ waitUntil: 'domcontentloaded' });

      await second.browserContext.close();
      expect(fs.existsSync(secondDir)).toBe(false);
    } finally {
      const results = await Promise.allSettled(launches);
      await Promise.all(results.map((result) => result.status === 'fulfilled' && result.value.browserContext.close()));
    }
  });

  test('should leave motion alone on the dapp', async ({ page }) => {
    await page.goto('http://localhost:8080');

    await expect(page.getByLabel('Motion preference')).toHaveText('No preference');
  });

  test('should open the wallet itself if the wallet did not', async ({}, info) => {
    test.setTimeout(300_000);

    const options = info.project.metadata as OfficialOptions;
    const wallet = options.wallet === 'metamask' ? MetaMaskWallet : CoinbaseWallet;
    const userDataDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'dappwright-open-home-'));
    const browserContext = await launchBrowser(wallet, userDataDir, {
      ...options,
      headless: info.project.use.headless,
    });

    // Only MetaMask opens its own tab, so take that away from it
    if (wallet.opensHomeOnInstall) {
      const ownTab = await browserContext.waitForEvent('page', { timeout: 240_000 });
      await ownTab.close();
    }

    const walletPage = await openWalletHome(wallet.id, browserContext);
    await walletPage.waitForLoadState('domcontentloaded');
    expect(walletPage.url()).toContain(wallet.homePath);
    if (wallet === MetaMaskWallet)
      await walletPage.getByTestId('onboarding-import-wallet').waitFor({ timeout: 120_000 });

    await browserContext.close();
    await fs.promises.rm(userDataDir, { recursive: true, force: true });
  });

  test('should recover the wallet home while the navigated tab is waiting for approval', async ({}, info) => {
    const { seed, password, ...options } = info.project.metadata as OfficialOptions & WalletOptions;
    // Connecting right after setup doesn't open Coinbase's popup, whichever page the dapp is on
    test.skip(options.wallet !== 'metamask');
    test.setTimeout(300_000);

    const userDataDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'dappwright-navigated-'));
    const browserContext = await launchBrowser(MetaMaskWallet, userDataDir, {
      ...options,
      headless: info.project.use.headless,
    });
    try {
      const wallet = await getWallet(options.wallet, browserContext);
      await closeWalletSetupPopup(options.wallet, browserContext, wallet.page);
      await wallet.setup({ seed, password });
      const homeUrl = wallet.page.url().split('#')[0];

      await wallet.page.goto(info.config.webServer.url);
      await wallet.page.waitForSelector('#ready');
      await wallet.page.click('.connect-button');
      await expect
        .poll(() => browserContext.pages().map((page) => new URL(page.url()).pathname), { timeout: 60_000 })
        .toContain('/notification.html');

      const recovered = await getWallet(options.wallet, browserContext);
      expect(recovered.page.url().split('#')[0]).toBe(homeUrl);
      await recovered.approve();
      await wallet.page.waitForSelector('#connected');

      await wallet.page.click('.signin-button');
      await wallet.signin();
      await wallet.page.waitForSelector('#signedIn');
      expect(recovered.page.isClosed()).toBe(false);
    } finally {
      await browserContext.close();
      await fs.promises.rm(userDataDir, { recursive: true, force: true });
    }
  });
});
