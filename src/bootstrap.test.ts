import { mkdtemp, rm } from 'fs/promises';
import os from 'os';
import path from 'path';
import playwright, { BrowserContext, Page } from 'playwright-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bootstrap } from './bootstrap';
import { launch } from './launch';
import { CoinbaseWallet } from './wallets/coinbase/coinbase';
import { getWallet } from './wallets/wallets';

vi.mock('./wallets/wallets', () => ({
  getWalletType: () => ({ id: 'coinbase', download: async () => 'test-extension' }),
  getWallet: vi.fn(),
  closeWalletSetupPopup: vi.fn(),
  reduceWalletMotion: vi.fn(),
}));

describe('failed wallet initialization', () => {
  const options = { wallet: 'coinbase', version: 'latest' } as const;
  const close = vi.fn<BrowserContext['close']>();

  beforeEach(async ({ onTestFinished }) => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), 'dappwright-launch-test-'));
    onTestFinished(async () => {
      vi.restoreAllMocks();
      await rm(tempDir, { recursive: true, force: true });
    });
    vi.spyOn(os, 'tmpdir').mockReturnValue(tempDir);
    close.mockReset().mockRejectedValue(new Error('Chromium close failed'));
    vi.spyOn(playwright.chromium, 'launchPersistentContext').mockResolvedValue({ close } as unknown as BrowserContext);
  });

  it('closes the context and preserves the discovery error from launch', async () => {
    const error = new Error('wallet discovery failed');
    vi.mocked(getWallet).mockRejectedValueOnce(error);

    await expect(launch('chromium', options)).rejects.toBe(error);
    expect(close).toHaveBeenCalledOnce();
  });

  it('closes the context and preserves the onboarding error from bootstrap', async () => {
    const error = new Error('wallet onboarding failed');
    const wallet = new CoinbaseWallet({} as Page);
    vi.spyOn(wallet, 'setup').mockRejectedValueOnce(error);
    vi.mocked(getWallet).mockResolvedValueOnce(wallet);

    await expect(bootstrap('chromium', options)).rejects.toBe(error);
    expect(close).toHaveBeenCalledOnce();
  });
});
