import { Locator, Page } from 'playwright-core';

// A form can report more than one problem at once, so this is the first of them
export const errorMessage = (scope: Page | Locator): Locator => {
  return scope.locator('.mm-help-text.mm-box--color-error-default').first();
};

// The network form reports both a clashing chain id and an RPC that answers with another one here
export const networkFormError = (page: Page): Locator => {
  return page.getByTestId('network-form-chain-id-error').first();
};

// An error can be gone by the time it's read, which would otherwise wait for it to come back forever
export const readError = async (error: Locator): Promise<string | undefined> => {
  if (!(await error.isVisible())) return undefined;
  return error.innerText({ timeout: 5000 }).catch(() => undefined);
};

export const accountList = (page: Page): Locator => {
  return page.locator('.multichain-account-cell');
};

export const accountListItem = (page: Page, name: string): Locator => {
  return accountList(page).filter({ has: page.getByText(name, { exact: true }) });
};

const networkMenuItemRegex = /^network-list-item-(?!options)\w+:\S+$/;
const networkList = (page: Page): Locator => {
  return page.getByTestId(networkMenuItemRegex);
};

export const networkListItem = (page: Page, name: string): Locator => {
  return networkList(page).filter({ has: page.getByText(name, { exact: true }) });
};

// The network picker groups its rows into default, custom, test and additional networks
const networkPickerItemRegex = /^home-network-filter-(network|custom|test|additional)-/;

export const findNetworkListItem = async (page: Page, name: string): Promise<Locator> => {
  const networkPicker = page
    .getByRole('dialog')
    .filter({ has: page.getByRole('heading', { name: 'Select network', exact: true }) });
  await networkPicker.waitFor({ state: 'visible' });

  const item = networkPicker
    .getByTestId(networkPickerItemRegex)
    .filter({ has: page.getByText(name, { exact: true }) })
    .first();
  try {
    await item.waitFor({ state: 'visible', timeout: 30_000 });
  } catch {
    throw new Error(`MetaMask network "${name}" was not found in the network picker`);
  }

  return item;
};
