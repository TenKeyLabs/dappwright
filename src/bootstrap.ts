import { BrowserContext, Page } from 'playwright-core';
import { launch } from './launch';
import { Dappwright, OfficialOptions } from './types';
import { WalletOptions } from './wallets/wallets';

export const bootstrap = async (
  browserName: string,
  { seed, password, showTestNets, ...launchOptions }: OfficialOptions & WalletOptions,
): Promise<[Dappwright, Page, BrowserContext]> => {
  const { browserContext, wallet } = await launch(browserName, launchOptions);

  try {
    await wallet.setup({ seed, password, showTestNets });
  } catch (error) {
    await browserContext.close().catch((closeError: Error) => process.emitWarning(closeError));
    throw error;
  }

  return [wallet, wallet.page, browserContext];
};
