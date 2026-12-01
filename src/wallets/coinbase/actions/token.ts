import { Locator, Page } from 'playwright-core';
import { AddToken } from '../../../types';

const waitForVisible = (locator: Locator, timeout = 5000): Promise<boolean> =>
  locator
    .waitFor({ timeout })
    .then(() => true)
    .catch(() => false);

export const getTokenBalance =
  (page: Page) =>
  async (tokenSymbol: string): Promise<number> => {
    const symbol = tokenSymbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const balanceText = new RegExp(String.raw`^\d[\d,.]*\s+${symbol}$`);
    const balanceOn = (portfolio: 'portfolio' | 'testnet'): Locator =>
      page
        .getByTestId(new RegExp(`^${portfolio}-asset-item-.*-cell-pressable$`))
        // The trailing column of Coinbase's asset cell contains its fiat and token amounts.
        .locator(':scope > [data-testid] > :last-child')
        .getByText(balanceText)
        .first();

    await page.bringToFront();
    await page.getByTestId('portfolio-selector-nav-tabLabel--crypto').click();
    const cryptoRows = page.getByTestId(/^portfolio-asset-item-.*-cell-pressable$/);
    const cryptoReady = cryptoRows.or(page.getByTestId('add-funds-container')).first();
    let amount = balanceOn('portfolio');
    // A populated list can still be syncing the requested asset after a network import.
    if (!(await waitForVisible(cryptoReady)) || !(await waitForVisible(amount, 1000))) {
      await page.getByTestId('portfolio-selector-nav-tabLabel--testnet').click();
      amount = balanceOn('testnet');
      if (!(await waitForVisible(amount))) throw new Error(`Token ${tokenSymbol} not found`);
    }

    return parseFloat((await amount.textContent()).replaceAll(',', ''));
  };

export const addToken = async (_: AddToken): Promise<void> => {
  // eslint-disable-next-line no-console
  console.warn('addToken not implemented - Coinbase does not support adding custom tokens');
};
