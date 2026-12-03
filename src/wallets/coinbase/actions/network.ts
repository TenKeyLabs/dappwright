import { Locator, Page } from 'playwright-core';
import { AddNetwork, UpdateNetworkRpc } from '../../../types';
import { goHome } from './helpers';

export const addNetwork =
  (page: Page) =>
  async (options: AddNetwork): Promise<void> => {
    await page.getByTestId('settings-navigation-link').click();
    await page.getByTestId('network-setting-cell-pressable').click();
    await page.getByTestId('add-custom-network').click();
    await page.getByTestId('custom-network-name-input').fill(options.networkName);
    await page.getByTestId('custom-network-rpc-url-input').fill(options.rpc);
    await page.getByTestId('custom-network-chain-id-input').fill(options.chainId.toString());
    await page.getByTestId('custom-network-currency-symbol-input').fill(options.symbol);
    await page.getByTestId('custom-network-save').click();

    // Saving returns to the network list once the network is stored, and a rejected network stays on the form
    const error = page.getByTestId('text-input-error-label');
    const networkList = page.getByTestId('network-list-search');
    await error.or(networkList).first().waitFor();
    // An error can be gone by the time it's read, which would otherwise wait for it to come back forever
    const message = (await error.first().isVisible())
      ? await error
          .first()
          .textContent({ timeout: 5000 })
          .catch(() => undefined)
      : undefined;
    if (message) throw new SyntaxError(message);

    await goHome(page);
  };

const findNetwork = async (page: Page, name: string): Promise<Locator> => {
  await page.getByTestId('settings-navigation-link').click();
  await page.getByTestId('network-setting-cell-pressable').click();
  await page.getByTestId('network-list-search').fill(name);
  const results = page.getByTestId('network-search-list');
  await results.waitFor();

  const exactName = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
  const title = page.getByTestId(/^list-item-.*-title$/).filter({ hasText: exactName });
  return results.getByRole('option').filter({ has: title });
};

export const deleteNetwork =
  (page: Page) =>
  async (name: string): Promise<void> => {
    let network = await findNetwork(page, name);
    const count = await network.count();
    if (count === 0) {
      await goHome(page);
      throw new Error(`Network "${name}" not found`);
    }
    if (count > 1) {
      // Coinbase renders each group's rows in the sibling after its heading container.
      const customGroup = page.getByRole('heading', { name: 'Custom', exact: true }).locator('..').locator('+ div');
      network = network.and(customGroup.getByRole('option'));
      if ((await network.count()) !== 1) {
        await goHome(page);
        throw new Error(`Cannot remove "${name}" because multiple networks match`);
      }
    }
    await network.getByTestId(/-edit-button$/).click();

    // The edit form is still sliding in when its remove button first reads as stable, and a press
    // landing mid-slide is dropped without a word, so press until the form has closed
    const remove = page.getByTestId('custom-network-delete');
    for (let attempt = 1; ; attempt++) {
      await remove.click();
      const removed = await remove.waitFor({ state: 'hidden', timeout: 2000 }).then(
        () => true,
        () => false,
      );
      if (removed) break;
      if (attempt === 3) throw new Error(`Coinbase did not remove the network "${name}"`);
    }

    await goHome(page);
  };

export const hasNetwork =
  (page: Page) =>
  async (name: string): Promise<boolean> => {
    const network = await findNetwork(page, name);
    const networkIsListed = (await network.count()) > 0;
    await goHome(page);
    return networkIsListed;
  };

export const switchNetwork = async (_: string): Promise<void> => {
  // eslint-disable-next-line no-console
  console.warn('switchNetwork not implemented');
};

// TODO: Cannot implement until verified coinbase wallet bug is fixed.
export const confirmNetworkSwitch = async (): Promise<void> => {
  // eslint-disable-next-line no-console
  console.warn('confirmNetworkSwitch not implemented');
};

export const updateNetworkRpc = async (_: UpdateNetworkRpc): Promise<void> => {
  // eslint-disable-next-line no-console
  console.warn('updateNetworkRpc not implemented - Coinbase uses different network management');
};
