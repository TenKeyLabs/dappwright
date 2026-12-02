import { EventEmitter } from 'events';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { setImmediate } from 'timers/promises';
import playwright, { type BrowserContext, type Page } from 'playwright-core';
import { afterEach, expect, it, vi } from 'vitest';

import { bootstrap } from './bootstrap';
import * as launcher from './launch';
import type { DappwrightLaunchResponse } from './types';
import { CoinbaseWallet } from './wallets/coinbase/coinbase';
import * as wallets from './wallets/wallets';

const options = { wallet: CoinbaseWallet.id, version: CoinbaseWallet.recommendedVersion };

afterEach(() => vi.restoreAllMocks());

it('reports an incompatible local wallet key before starting Chromium', async () => {
  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'dappwright-local-wallet-'));
  try {
    const source = JSON.stringify({ name: 'Local wallet', version: '1.0' });
    await fs.promises.writeFile(path.join(tempDir, 'manifest.json'), source);
    vi.spyOn(CoinbaseWallet, 'download').mockResolvedValue(tempDir);
    const start = vi
      .spyOn(playwright.chromium, 'launchPersistentContext')
      .mockRejectedValue(new Error('unexpected launch'));
    await expect(launcher.launchBrowser(CoinbaseWallet, tempDir, { ...options, version: '' })).rejects.toThrow(
      'Set "key"',
    );
    expect(start).not.toHaveBeenCalled();
    expect(await fs.promises.readFile(path.join(tempDir, 'manifest.json'), 'utf8')).toBe(source);
  } finally {
    await fs.promises.rm(tempDir, { recursive: true, force: true });
  }
});

it.each(['discovery', 'onboarding'])('waits for shutdown before reporting wallet %s failure', async (stage) => {
  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'dappwright-launch-test-'));
  try {
    vi.spyOn(os, 'tmpdir').mockReturnValue(tempDir);
    vi.spyOn(CoinbaseWallet, 'download').mockResolvedValue('extension');
    const events = new EventEmitter();
    const close = vi.fn(async () => {
      await setImmediate();
      events.emit('close');
    });
    const context = Object.assign(events, { close, pages: () => [] }) as unknown as BrowserContext;
    const start = vi.spyOn(playwright.chromium, 'launchPersistentContext').mockResolvedValue(context);
    const error = new Error(`wallet ${stage} failed`);
    const getWallet = vi.spyOn(wallets, 'getWallet');

    if (stage === 'discovery') {
      getWallet.mockRejectedValueOnce(error);
      await expect(launcher.launch('chromium', options)).rejects.toBe(error);
    } else {
      const wallet = new CoinbaseWallet({ emulateMedia: vi.fn() } as unknown as Page);
      getWallet.mockResolvedValueOnce(wallet);
      vi.spyOn(wallet, 'setup').mockRejectedValueOnce(error);
      await expect(bootstrap('chromium', options)).rejects.toBe(error);
    }

    expect(close).toHaveResolvedTimes(1);
    const [profile] = start.mock.calls[0];
    expect(fs.existsSync(profile)).toBe(false);
  } finally {
    await fs.promises.rm(tempDir, { recursive: true, force: true });
  }
});

it('preserves the initialization error and keeps the profile until Chromium shuts down', async () => {
  const tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'dappwright-launch-test-'));
  try {
    vi.spyOn(os, 'tmpdir').mockReturnValue(path.relative(process.cwd(), path.join(tempDir, 'new-temp-root')));
    vi.spyOn(CoinbaseWallet, 'download').mockResolvedValue('extension');
    const initError = new Error('wallet initialization failed');
    vi.spyOn(wallets, 'getWallet').mockRejectedValue(initError);
    const closeError = new Error('close failed');
    // Playwright marks the context as closing before trace disposal, so a retry can return early.
    const close = vi.fn().mockRejectedValueOnce(closeError).mockResolvedValue(undefined);
    const events = new EventEmitter();
    const browserCloseError = new Error('browser still running');
    const closeBrowser = vi
      .fn()
      .mockRejectedValueOnce(browserCloseError)
      .mockImplementationOnce(async () => {
        events.emit('close');
      });
    const context = Object.assign(events, {
      close,
      browser: () => ({ close: closeBrowser }),
    }) as unknown as BrowserContext;
    const start = vi.spyOn(playwright.chromium, 'launchPersistentContext');
    start.mockResolvedValue(context);
    const warn = vi.spyOn(process, 'emitWarning').mockImplementation(() => {});

    await expect(launcher.launch('chromium', options)).rejects.toBe(initError);
    expect(close).toHaveBeenCalledOnce();
    expect(closeBrowser).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith(browserCloseError);
    const [profile] = start.mock.calls[0];
    expect(path.isAbsolute(profile)).toBe(true);
    expect(fs.existsSync(profile)).toBe(true);

    await context.close();
    expect(closeBrowser).toHaveBeenCalledTimes(2);
    expect(fs.existsSync(profile)).toBe(false);
  } finally {
    await fs.promises.rm(tempDir, { recursive: true, force: true });
  }
});

it('preserves the wallet setup error when bootstrap also fails to close the context', async () => {
  const setupError = new Error('wallet setup failed');
  const closeError = new Error('close failed');
  const close = vi.fn().mockRejectedValue(closeError);
  vi.spyOn(launcher, 'launch').mockResolvedValue({
    wallet: { setup: vi.fn().mockRejectedValue(setupError) },
    browserContext: { close },
  } as unknown as DappwrightLaunchResponse);
  const warn = vi.spyOn(process, 'emitWarning').mockImplementation(() => {});

  await expect(bootstrap('chromium', options)).rejects.toBe(setupError);
  expect(close).toHaveBeenCalledOnce();
  expect(warn).toHaveBeenCalledWith(closeError);
});
