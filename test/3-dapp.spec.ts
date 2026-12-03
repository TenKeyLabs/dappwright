import { expect, type Page } from '@playwright/test';
import { CoinbaseWallet, type Dappwright, MetaMaskWallet } from '../src';
import { isPopup } from '../src/helpers/actions';
import { testWithWallet as test, useProjectAccount } from './helpers/walletTest';

const watchForWalletPopup = (wallet: Dappwright): (() => boolean) => {
  const context = wallet.page.context();
  const existingPages = new Set(context.pages());
  return () => context.pages().some((page) => !existingPages.has(page) && isPopup(wallet.page, page));
};

const switchTestNetwork = async (page: Page, wallet: Dappwright, network: 'live' | 'local'): Promise<void> => {
  const chainId = page.getByLabel('Chain ID');
  const target = network === 'local' ? '31337' : '11155111';
  if ((await chainId.innerText()) === target) return;

  const popupOpened = watchForWalletPopup(wallet);
  await page.click(`.switch-network-${network}-test-button`);
  if (wallet instanceof MetaMaskWallet) {
    await expect.poll(async () => popupOpened() || (await chainId.innerText()) === target).toBe(true);
    if (popupOpened()) await wallet.confirmNetworkSwitch();
  }
  await expect(chainId).toHaveText(target);
};

function walletRequest<T>(page: Page, method: string, params: unknown[] = []): Promise<T> {
  return page.evaluate(
    (args) => {
      const { ethereum } = window as typeof window & { ethereum: { request(request: typeof args): Promise<T> } };
      return ethereum.request(args);
    },
    { method, params },
  );
}

async function transferWithFees(
  page: Page,
  fees: Record<string, unknown>,
  confirm: () => Promise<void>,
  rpc = 'http://127.0.0.1:8545',
): Promise<{ hash: string; gas: string; maxFeePerGas?: string }> {
  const [from] = await walletRequest<string[]>(page, 'eth_accounts');
  const [hash] = await Promise.all([
    walletRequest<string>(page, 'eth_sendTransaction', [{ from, to: from, ...fees }]),
    confirm(),
  ]);
  const response = await page.request.post(rpc, {
    data: { jsonrpc: '2.0', id: 1, method: 'eth_getTransactionByHash', params: [hash] },
  });
  await expect(response).toBeOK();
  return (await response.json()).result;
}

async function withFeeTestNetwork(
  wallet: Dappwright,
  page: Page,
  config: { networkName: string; chainId: number; hardfork?: string; initialBaseFeePerGas?: number },
  run: (rpc: string) => Promise<void>,
): Promise<void> {
  const { startFeeTestNetwork } = await import('./dapp/feeTestNetwork.mjs');
  const { networkName, ...override } = config;
  const node = await startFeeTestNetwork(override);
  try {
    await wallet.addNetwork({ networkName, chainId: config.chainId, rpc: node.rpc, symbol: 'ETH' });
    try {
      const chainId = '0x' + config.chainId.toString(16);
      await page.bringToFront();
      await Promise.all([
        walletRequest(page, 'wallet_switchEthereumChain', [{ chainId }]),
        wallet.confirmNetworkSwitch(),
      ]);
      await run(node.rpc);
    } finally {
      await wallet.switchNetwork('GoChain Testnet');
      await wallet.deleteNetwork(networkName);
    }
  } finally {
    await node.close();
  }
}

// These are the only tests that transact, so make sure the wallet is back on the account this
// project owns - earlier specs share the same worker and move the wallet around
test.beforeAll(async ({ wallet }, info) => {
  await useProjectAccount(wallet, info);
});

// Adding manually only needed for Metamask since Coinbase does this automatically
test.beforeAll(async ({ wallet }) => {
  if (wallet instanceof MetaMaskWallet) {
    try {
      await wallet.addNetwork({
        networkName: 'GoChain Testnet',
        rpc: 'http://localhost:8545',
        chainId: 31337,
        symbol: 'GO',
      });
    } catch (_) {
      // Gracefully fail when running serially (ie. ci)
    }
  }
});

test.describe('when interacting with dapps', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8080');
    await page.waitForSelector('#ready');
  });

  test('should be able to reject to connect', async ({ wallet, page }) => {
    await page.click('.connect-button');
    await wallet.reject();

    await page.waitForSelector('#connect-rejected');
  });

  test('should be able to connect', async ({ wallet, page }) => {
    test.skip(!(wallet instanceof CoinbaseWallet), 'MetaMask connects during sign-in.');

    await page.click('.connect-button');
    await wallet.approve();

    await page.waitForSelector('#connected');
  });

  test('should be able to sign in', async ({ wallet, page }) => {
    test.skip(!(wallet instanceof MetaMaskWallet), 'Coinbase does not implement the sign-in action.');

    await page.click('.signin-button');
    await wallet.signin();

    await page.waitForSelector('#signedIn');
  });

  test('should sign SIWE complient message', async ({ wallet, page }) => {
    test.skip(!(wallet instanceof MetaMaskWallet), 'This SIWE signing flow uses MetaMask.');

    await page.click('.sign-siwe-message');
    await wallet.sign();

    await page.waitForSelector('#siweSigned');
  });

  test('should be able to sign in again', async ({ wallet, page }) => {
    test.skip(!(wallet instanceof MetaMaskWallet), 'Coinbase does not implement the sign-in action.');

    await page.click('.signin-button');
    await wallet.signin();

    await page.waitForSelector('#signedIn');
  });

  test('should be able to switch networks', async ({ wallet, page }) => {
    await switchTestNetwork(page, wallet, 'live');
    await switchTestNetwork(page, wallet, 'local');
  });

  test('should be able to sign messages', async ({ wallet, page }) => {
    await page.click('.sign-button');
    await wallet.sign();

    await page.waitForSelector('#signed');
  });

  test.describe('when confirming a transaction', () => {
    test.beforeEach(async ({ page, wallet }) => {
      const account = page.getByLabel('Account', { exact: true });
      const connect = page.locator('.connect-button');
      if ((await account.innerText()) === 'Not connected') {
        const popupOpened = watchForWalletPopup(wallet);
        let requested = false;
        await expect
          .poll(
            async () => {
              if (requested && (popupOpened() || (await account.innerText()) !== 'Not connected')) return true;
              // Coinbase can drop Connect while loading its blocklists on the first visit.
              if (!requested || wallet instanceof CoinbaseWallet) {
                await connect.click();
                requested = true;
              }
              return false;
            },
            { intervals: [1000], timeout: test.info().timeout, message: 'The wallet responds to Connect' },
          )
          .toBe(true);
        if (popupOpened()) await wallet.approve();
      }
      await expect(account).toHaveText(/^0x[0-9a-f]{40}$/i);
      await switchTestNetwork(page, wallet, 'local');
    });

    test('should be able to reject', async ({ wallet, page }) => {
      await page.click('.transfer-button');
      await wallet.reject();

      await page.waitForSelector('#transfer-rejected');
    });

    test('should handle a popup that opened before the wallet was asked to', async ({ wallet, page, context }) => {
      const popupOpened = context.waitForEvent('page');
      await page.click('.transfer-button');
      await popupOpened;

      await wallet.reject();

      await page.waitForSelector('#transfer-rejected');
    });

    test('should be able to confirm without altering gas settings', async ({ wallet, page }) => {
      if (wallet instanceof CoinbaseWallet && process.env.CI) test.skip(); // this page doesn't load in github actions

      await page.click('.increase-button');
      await wallet.confirmTransaction();

      await page.waitForSelector('#increased');
    });

    test('should be able to confirm with custom gas settings', async ({ wallet, page }) => {
      if (wallet instanceof CoinbaseWallet) test.skip();

      await page.click('.transfer-button');

      await wallet.confirmTransaction({
        gas: 4,
        priority: 3,
        gasLimit: 202020,
      });

      await page.waitForSelector('#transferred');
    });

    test('leaves the Coinbase transaction pending when gas overrides are requested', async ({ wallet, page }) => {
      test.skip(!(wallet instanceof CoinbaseWallet), 'Requires Coinbase Wallet');

      const popupOpened = watchForWalletPopup(wallet);
      const submitted = await transferWithFees(page, { gas: '0x7530' }, async () => {
        await expect.poll(popupOpened, { timeout: test.info().timeout }).toBe(true);
        await expect(wallet.confirmTransaction({ gasLimit: 45_000, priority: 0 })).rejects.toThrow(
          'Coinbase Wallet does not support gas overrides',
        );
        await wallet.confirmTransaction();
      });
      expect(Number(submitted.gas)).toBe(30_000);
    });

    test.describe('when editing MetaMask transaction fees', () => {
      test.skip(({ wallet }) => !(wallet instanceof MetaMaskWallet), 'Requires the MetaMask fee editor');

      const zeroTip = {
        gas: '0x7530', // 30,000 gas
        maxFeePerGas: '0xee6b2800', // 4 Gwei
        maxPriorityFeePerGas: '0x0',
      };

      for (const { name, options } of [
        { name: 'omitted', options: { priority: 0 } },
        { name: 'explicitly matched', options: { priority: 0, gas: 4, gasLimit: 30000 } },
      ]) {
        test(`submits a zero tip with ${name} gas settings`, async ({ wallet, page }) => {
          const submitted = await transferWithFees(page, zeroTip, () => wallet.confirmTransaction(options));
          expect(submitted).toMatchObject(zeroTip);
        });
      }

      test('can confirm the original fees after MetaMask rejects changing the tip to zero', async ({
        wallet,
        page,
      }) => {
        const fees = { ...zeroTip, maxPriorityFeePerGas: '0x3b9aca00' }; // 1 Gwei
        const submitted = await transferWithFees(page, fees, async () => {
          await expect(wallet.confirmTransaction({ priority: 0 })).rejects.toThrow(
            'Priority fee must be greater than 0',
          );
          await wallet.confirmTransaction();
        });
        expect(submitted).toMatchObject(fees);
      });

      test('preserves a zero-tip transaction when the editor rejects a gas change', async ({ wallet, page }) => {
        const submitted = await transferWithFees(page, zeroTip, async () => {
          await expect(wallet.confirmTransaction({ priority: 0, gas: 5, gasLimit: 40000 })).rejects.toThrow(
            'Priority fee must be greater than 0',
          );
          await wallet.confirmTransaction({ priority: 0 });
        });
        expect(submitted).toMatchObject(zeroTip);
      });

      test('can reject the pending transfer after MetaMask refuses a zero tip', async ({ wallet, page }) => {
        await page.click('.transfer-button');
        await expect(wallet.confirmTransaction({ priority: 0 })).rejects.toThrow('Priority fee must be greater than 0');
        await wallet.reject();
        await expect(page.locator('#transfer-rejected')).toBeVisible();
      });

      test('reports an unsupported legacy priority fee and leaves the original transaction pending', async ({
        wallet,
        page,
      }) => {
        const legacyFees = { type: '0x0', gas: '0x7530', gasPrice: '0xee6b2800' };
        const submitted = await transferWithFees(page, legacyFees, async () => {
          await expect(wallet.confirmTransaction({ priority: 0, gasLimit: 40000 })).rejects.toThrow(
            'legacy transaction',
          );
          await wallet.confirmTransaction();
        });
        expect(submitted).toMatchObject(legacyFees);
        expect(submitted).not.toHaveProperty('maxPriorityFeePerGas');
      });

      test('preserves the wallet-estimated fee cap and gas limit with an explicit zero tip', async ({
        wallet,
        page,
      }) => {
        // Keep the base fee constant so MetaMask estimates both transfers under the same conditions.
        const network = { networkName: 'Fee estimates', chainId: 31340, initialBaseFeePerGas: 0 };
        await withFeeTestNetwork(wallet, page, network, async (rpc) => {
          const fees = { type: '0x2', maxPriorityFeePerGas: '0x0' };
          const control = await transferWithFees(page, fees, () => wallet.confirmTransaction(), rpc);
          expect(control).toMatchObject({ ...fees, gas: expect.any(String), maxFeePerGas: expect.any(String) });

          const submitted = await transferWithFees(page, fees, () => wallet.confirmTransaction({ priority: 0 }), rpc);
          expect(submitted.hash).not.toBe(control.hash);
          expect(submitted).toMatchObject({ ...fees, gas: control.gas, maxFeePerGas: control.maxFeePerGas });
        });
      });

      test('matches tiny and zero fee caps on an EIP-1559 network', async ({ wallet, page }) => {
        const network = { networkName: 'Zero base fee', chainId: 31338, initialBaseFeePerGas: 0 };
        await withFeeTestNetwork(wallet, page, network, async (rpc) => {
          for (const [maxFeePerGas, gwei] of [
            ['0x64', 1e-7],
            ['0x0', 0],
          ] as const) {
            const fees = { ...zeroTip, maxFeePerGas };
            const submitted = await transferWithFees(
              page,
              fees,
              () => wallet.confirmTransaction({ priority: 0, gas: gwei }),
              rpc,
            );
            expect(submitted).toMatchObject(fees);
          }
        });
      });

      test('reports an unsupported priority fee on a Berlin access-list transaction', async ({ wallet, page }) => {
        const network = { networkName: 'Berlin', chainId: 31339, hardfork: 'berlin' };
        await withFeeTestNetwork(wallet, page, network, async (rpc) => {
          const fees = { type: '0x1', accessList: [], gas: '0x7530', gasPrice: '0xee6b2800' };
          const submitted = await transferWithFees(
            page,
            fees,
            async () => {
              await expect(wallet.confirmTransaction({ priority: 0 })).rejects.toThrow(/priority fee/);
              await wallet.confirmTransaction();
            },
            rpc,
          );
          expect(submitted).toMatchObject(fees);
          expect(submitted).not.toHaveProperty('maxPriorityFeePerGas');
        });
      });
    });
  });
});
