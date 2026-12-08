import { expect, type Locator, type Page } from '@playwright/test';
import { testWithWallet, useProjectAccount } from './walletTest';

export const importCoinbaseNetworks = async (page: Page, networks: { chainName: string }[]): Promise<void> => {
  await page.getByTestId('settings-navigation-link').click();
  await page.getByTestId('network-setting-cell-pressable').click();
  await page.getByTestId('add-custom-network').click();
  await page.getByTestId('import-custom-networks-button').click();
  await page.getByRole('textbox', { name: 'Networks JSON' }).fill(JSON.stringify(networks));
  await page.getByTestId('custom-network-import-submit').click();
  await expect(page.getByTestId('network-list-search')).toBeVisible();
  await page.getByTestId('portfolio-navigation-link').click();
};

export const coinbasePortfolioTest = testWithWallet.extend<{
  cryptoSymbol: string;
  portfolio: { crypto: Locator; testnet: Locator };
}>({
  cryptoSymbol: ['ST-DWT', { option: true }],
  portfolio: async ({ wallet, cryptoSymbol }, use, info) => {
    const { withBalanceNetworks } = await import('../dapp/balance-networks.mjs');
    const page = wallet.page;
    // Coinbase syncs newly added networks for the first address of the imported seed.
    await wallet.switchAccount('Address 1');
    try {
      await withBalanceNetworks(cryptoSymbol, async (networks: { chainName: string }[]) => {
        try {
          await importCoinbaseNetworks(page, networks);

          await page.getByTestId('portfolio-selector-nav-tabLabel--crypto').click();
          const crypto = page.getByTestId(
            `portfolio-asset-item-ETHEREUM_CHAIN:314151/false-${cryptoSymbol}-cell-pressable`,
          );
          await expect(crypto.getByText('1 DWT', { exact: true })).toBeVisible();
          await expect(crypto.getByText(`1.25 ${cryptoSymbol}`, { exact: true })).toBeVisible();

          await page.getByTestId('portfolio-selector-nav-tabLabel--testnet').click();
          const testnet = page.getByTestId('testnet-asset-item-ETHEREUM_CHAIN:314152/true-DWT-cell-pressable');
          await expect(testnet.getByText('99 DWT', { exact: true })).toBeVisible();
          await use({ crypto, testnet });
        } finally {
          await page.getByTestId('portfolio-navigation-link').click();
          for (const { chainName } of networks) {
            if (await wallet.hasNetwork(chainName)) await wallet.deleteNetwork(chainName);
          }
        }
      });
    } finally {
      await useProjectAccount(wallet, info);
    }
  },
});
