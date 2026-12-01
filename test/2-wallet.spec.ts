import { expect } from '@playwright/test';
import crypto from 'crypto';
import { Dappwright, MetaMaskWallet } from '../src';
import {
  accountList as metaMaskAccountList,
  clickBackButton as metaMaskClickBackButton,
  openAccountMenu,
} from '../src/wallets/metamask/actions/helpers';
import { coinbasePortfolioTest as coinbaseTest } from './helpers/coinbasePortfolioTest';
import { forCoinbase, forMetaMask } from './helpers/itForWallet';
import { startRpc } from './helpers/rpcServer';
import { testWithWallet as test } from './helpers/walletTest';

// TODO: Add this to the wallet interface
const countAccounts = async (wallet: Dappwright): Promise<number> => {
  let count: number;

  if (wallet instanceof MetaMaskWallet) {
    await openAccountMenu(wallet.page);
    count = await metaMaskAccountList(wallet.page).count();
    await metaMaskClickBackButton(wallet.page);
  } else {
    await wallet.page.getByTestId('portfolio-header--switcher-cell-pressable').click();
    count = (await wallet.page.$$('//button[@data-testid="wallet-switcher--wallet-item-cell-pressable"]')).length;

    // The open switcher's backdrop covers the header toggle, so close it by clicking the backdrop
    const dropdown = wallet.page.getByTestId('wallet-switcher--dropdown');
    const backdrop = dropdown.locator('..');
    const box = await backdrop.boundingBox();
    await backdrop.click({ position: { x: box!.width - 10, y: 10 } });
    await dropdown.waitFor({ state: 'hidden' });
  }

  return count;
};

// Adding manually only needed for Metamask since Coinbase does this automatically
test.beforeAll(async ({ wallet }) => {
  if (wallet instanceof MetaMaskWallet) {
    await wallet.addNetwork({
      networkName: 'GoChain Testnet',
      rpc: 'http://localhost:8545',
      chainId: 31337,
      symbol: 'GO',
    });
  }
});

test.describe('when interacting with the wallet', () => {
  test('should lock and unlock', async ({ wallet }) => {
    await wallet.lock();
    await wallet.unlock('password1234!@#$');
  });

  test.describe('network configurations', () => {
    const networkOptions = {
      networkName: 'Cronos Mainnet',
      rpc: 'https://evm.cronos.org',
      chainId: 25,
      symbol: 'CRO',
    };

    test.describe('hasNetwork', () => {
      test('should return true if a network has been configured', async ({ wallet }) => {
        expect(await wallet.hasNetwork('Ethereum')).toBeTruthy();
      });

      test('should return false if a network has not been configured', async ({ wallet }) => {
        expect(await wallet.hasNetwork('not there')).toBeFalsy();
      });
    });

    test.describe('addNetwork', () => {
      test('should configure a new network', async ({ wallet }) => {
        await wallet.addNetwork(networkOptions);

        expect(await wallet.hasNetwork(networkOptions.networkName)).toBeTruthy();
      });

      test('should fail if network already exists', async ({ wallet }) => {
        await expect(wallet.addNetwork(networkOptions)).rejects.toThrowError(SyntaxError);
      });
    });

    test.describe('switchNetwork', () => {
      test('should switch from a custom to popular network', async ({ wallet }) => {
        if (wallet instanceof MetaMaskWallet) {
          await wallet.switchNetwork('Ethereum');

          const selectedNetwork = wallet.page.getByTestId('sort-by-networks').getByText('Ethereum');
          expect(selectedNetwork).toBeVisible();
        } else {
          console.warn('Coinbase skips network switching');
        }
      });

      test('should switch from a popular to custom network', async ({ wallet }) => {
        if (wallet instanceof MetaMaskWallet) {
          await wallet.switchNetwork('Sepolia');

          const selectedNetwork = wallet.page.getByTestId('sort-by-networks').getByText('Sepolia');
          expect(selectedNetwork).toBeVisible();
        } else {
          console.warn('Coinbase skips network switching');
        }
      });
    });

    test.describe('deleteNetwork', () => {
      test('should delete a network configuration', async ({ wallet }) => {
        await wallet.deleteNetwork(networkOptions.networkName);

        expect(await wallet.hasNetwork(networkOptions.networkName)).toBeFalsy();
      });
    });

    test.describe('updateNetworkRpc', () => {
      test('should update RPC URL for an existing network', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          await wallet.updateNetworkRpc({
            chainId: 31337,
            rpc: 'http://127.0.0.1:8545',
          });
        });
      });
    });

    test.describe('addNetwork with a bad RPC', () => {
      const badNetwork = { networkName: 'Bad RPC', symbol: 'BAD', chainId: 12345 };
      const expectRejected = async (wallet: Dappwright, rpc: string): Promise<void> => {
        await expect(wallet.addNetwork({ ...badNetwork, rpc })).rejects.toThrowError(SyntaxError);
        expect(await wallet.hasNetwork(badNetwork.networkName)).toBeFalsy();
      };

      test('should fail if the RPC is on another chain', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          await expectRejected(wallet, 'http://localhost:8545');
        });
      });

      test('should fail if the RPC takes its time to say it is on another chain', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          const rpc = await startRpc({ chainId: 1, delayMs: 1000 });
          await expectRejected(wallet, rpc.url);
          await rpc.close();
        });
      });

      test('should fail if the RPC cannot be reached', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          const rpc = await startRpc({ chainId: badNetwork.chainId });
          await rpc.close();
          await expectRejected(wallet, rpc.url);
        });
      });
    });
  });

  // Metamask only
  test.describe('private keys', () => {
    test.describe('importPK', () => {
      test('should import private key', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          const beforeCount = await countAccounts(wallet);
          await wallet.importPK('4f3edf983ac636a65a842ce7c78d9aa706d3b113bce9c46f30d7d21715b23b10');
          const afterCount = await countAccounts(wallet);

          expect(afterCount).toEqual(beforeCount + 1);
        });
      });

      test('should throw error on duplicated private key', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          await expect(
            wallet.importPK('4f3edf983ac636a65a842ce7c78d9aa706d3b113bce9c46f30d7d21715b23b10'),
          ).rejects.toThrowError(SyntaxError);
        });
      });

      test('should throw error on wrong key', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          await expect(
            wallet.importPK('4f3edf983ac636a65a$@!ce7c78d9aa706d3b113bce9c46f30d7d21715b23b10'),
          ).rejects.toThrowError(SyntaxError);
        });
      });

      test('should throw error on to short key', async ({ wallet }) => {
        await forMetaMask(wallet, async () => {
          await expect(
            wallet.importPK('4f3edf983ac636a65ace7c78d9aa706d3b113bce9c46f30d7d21715b23b10'),
          ).rejects.toThrowError(SyntaxError);
        });
      });
    });

    test('should be able to delete an imported account', async ({ wallet }) => {
      await forMetaMask(wallet, async () => {
        const beforeCount = await countAccounts(wallet);
        await wallet.deleteAccount(`Imported Account 1`);
        const afterCount = await countAccounts(wallet);

        expect(afterCount).toEqual(beforeCount - 1);
      });
    });
  });

  test.describe('getTokenBalance', () => {
    test.beforeEach(async ({ wallet }) => {
      if (wallet instanceof MetaMaskWallet) await wallet.switchNetwork('GoChain Testnet');
    });

    test('should return token balance', async ({ wallet }) => {
      let tokenBalance: number;

      await forMetaMask(wallet, async () => {
        tokenBalance = await wallet.getTokenBalance('GO');
        expect(tokenBalance).toBeLessThanOrEqual(1000);
        expect(tokenBalance).toBeGreaterThanOrEqual(999.999);
      });

      // Unable to get local balance from Coinbase wallet. This is Sepolia value for now.
      await forCoinbase(wallet, async () => {
        tokenBalance = await wallet.getTokenBalance('ETH');
        // expect(tokenBalance).toEqual(999.999);
      });
    });

    test('should return 0 token balance when token not found', async ({ wallet }) => {
      await expect(wallet.getTokenBalance('TKLBUCKS')).rejects.toThrowError(new Error('Token TKLBUCKS not found'));
    });

    coinbaseTest.describe('Coinbase portfolio tabs', () => {
      coinbaseTest.skip(() => coinbaseTest.info().project.metadata.wallet !== 'coinbase', 'Coinbase portfolio tabs');

      coinbaseTest('reads a symbol found only on Crypto', async ({ wallet, portfolio }) => {
        await expect(wallet.page.getByTestId(/testnet-asset-item-.*-ST-DWT-cell-pressable$/)).toHaveCount(0);
        expect(await wallet.getTokenBalance('ST-DWT')).toBe(1.25);
        await expect(portfolio.crypto).toBeVisible();
      });

      coinbaseTest.describe('when both tabs list DWT', () => {
        coinbaseTest.use({ cryptoSymbol: 'DWT' });

        coinbaseTest('prefers the Crypto balance', async ({ wallet, portfolio }) => {
          expect(await wallet.getTokenBalance('DWT')).toBe(1.25);
          await expect(portfolio.crypto).toBeVisible();
        });

        coinbaseTest('cannot read a masked balance from the asset name', async ({ wallet, portfolio }) => {
          const page = wallet.page;
          const togglePrivacy = async (switchId: string): Promise<void> => {
            await page.getByTestId('settings-navigation-link').click();
            await page.getByTestId('display-setting-cell-pressable').click();
            await page.getByTestId(switchId).click();
            await page.getByTestId('portfolio-navigation-link').click();
          };

          await togglePrivacy('privacy-mode-switch');
          try {
            await page.getByTestId('portfolio-selector-nav-tabLabel--crypto').click();
            await expect(portfolio.crypto.getByText('1 DWT', { exact: true })).toBeVisible();
            await expect(portfolio.crypto.getByText('1.25 DWT', { exact: true })).toHaveCount(0);
            await expect(wallet.getTokenBalance('DWT')).rejects.toThrow('Token DWT not found');
          } finally {
            await togglePrivacy('privacy-mode-switch-checked');
          }
        });
      });

      coinbaseTest('finds Testnet funds when a Crypto asset is named "1 DWT"', async ({ wallet, portfolio }) => {
        expect(await wallet.getTokenBalance('DWT')).toBe(99);
        await expect(portfolio.testnet).toBeVisible();
      });
    });
  });

  test.describe('when working with tokens', () => {
    test('should add token', async ({ wallet }) => {
      await forMetaMask(wallet, async () => {
        await wallet.addToken({
          tokenAddress: '0x4f96fe3b7a6cf9725f59d353f723c1bdb64ca6aa',
          symbol: 'KAKI',
        });
      });
    });
  });

  // Metamask has a long "Syncing..." cycle on setup, keeping this low to avoid timeouts.
  test.describe('account management', () => {
    test.describe('createAccount', () => {
      test('should create a new wallet/account', async ({ wallet }) => {
        const accountName = crypto.randomBytes(20).toString('hex');
        const walletCount = await countAccounts(wallet);

        expect(await countAccounts(wallet)).toEqual(walletCount);

        await wallet.createAccount(accountName);

        const expectedAccountName = wallet instanceof MetaMaskWallet ? accountName : 'Address 2';
        expect(wallet.page.getByText(expectedAccountName));
        expect(await countAccounts(wallet)).toEqual(walletCount + 1);
      });
    });

    test.describe('switchAccount', () => {
      test('should switch accounts', async ({ wallet }) => {
        const accountName: string = wallet instanceof MetaMaskWallet ? 'Account 1' : 'Address 1';
        await wallet.switchAccount(accountName);

        expect(wallet.page.getByText(accountName));
      });
    });
  });
});
