import { test as base, TestInfo, WorkerInfo } from '@playwright/test';
import { BrowserContext } from 'playwright-core';
import { bootstrap, Dappwright, getWallet, OfficialOptions } from '../../src';

type ProjectMetadata = OfficialOptions & { account?: string };

/**
 * Point the wallet at the account its project owns.
 *
 * Both projects import the same seed, so without this they drive the same address on the shared
 * chain. The project runs on a single worker, which means every spec file shares one wallet -
 * so a spec that switches accounts leaves the next one somewhere unexpected. Any file that
 * transacts should call this to put the wallet back on its own account.
 */
export const useProjectAccount = async (wallet: Dappwright, info: TestInfo): Promise<void> => {
  const { account } = info.project.metadata as ProjectMetadata;
  if (account) await wallet.switchAccount(account);
};

/**
 * Open the test dapp in a page that stays open for the worker's lifetime.
 *
 * A freshly set up Coinbase wallet doesn't open its popup for a dapp's connect or sign request unless
 * another page on the dapp is already open. The first spec file used to leave one open by accident,
 * since pages aren't closed in this shared context, so a spec that started in a fresh worker -
 * including the one Playwright starts after a failed test - waited out the test timeout for a popup
 * that never came.
 */
const primeCoinbase = async (context: BrowserContext, info: WorkerInfo): Promise<void> => {
  const dappUrl = info.config.webServer?.url;
  if (!dappUrl) return;

  const page = await context.newPage();
  await page.goto(dappUrl);
  await page.waitForSelector('#ready');
};

export const testWithWallet = base.extend<{ wallet: Dappwright }, { walletContext: BrowserContext }>({
  walletContext: [
    async ({}, use, info) => {
      const { account: _account, ...projectMetadata } = info.project.metadata as ProjectMetadata;
      const [wallet, __, browserContext] = await bootstrap('', {
        ...projectMetadata,
        headless: info.project.use.headless,
      });

      await useProjectAccount(wallet, info);
      if (projectMetadata.wallet === 'coinbase') await primeCoinbase(browserContext, info);

      await use(browserContext);
      await browserContext.close();
    },
    // Installing and setting up a wallet is the slowest thing the suite does, so don't let a slow
    // machine fail on it with a budget meant for a single test
    { scope: 'worker', timeout: 600_000 },
  ],
  context: async ({ walletContext }, use) => {
    await use(walletContext);
  },
  wallet: async ({ walletContext }, use, info) => {
    const projectMetadata = info.project.metadata;
    const wallet = await getWallet(projectMetadata.wallet, walletContext);
    await use(wallet);
  },
});
