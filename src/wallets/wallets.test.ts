import type { BrowserContext, Page } from 'playwright-core';
import { expect, it, vi } from 'vitest';
import { EXTENSION_ID } from '../downloader/constants';
import { getWallet } from './wallets';

const extension = `chrome-extension://${EXTENSION_ID}`;

const pageAt = (url: string): Page => ({ url: () => url, isClosed: () => false }) as Page;

it.each(['/index.html#/assets', '/index.html?launchedForOnboarding=true'])(
  'selects Coinbase %s even when a request on the same path opened first',
  async (path) => {
    const home = pageAt(`${extension}${path}`);
    const context = {
      pages: () => [
        pageAt(`${extension}/index.html?action=request`),
        pageAt(`${extension}/index.html?launchedForOnboarding=true&action=request`),
        pageAt(`${extension}/home.html`),
        pageAt(`https://${EXTENSION_ID}/index.html`),
        pageAt('chrome-extension://anotherextension/index.html'),
        home,
      ],
    } as BrowserContext;

    expect((await getWallet('coinbase', context)).page).toBe(home);
  },
);

it('opens a separate home in a workerless context whose only tab is a dapp', async () => {
  const dapp = pageAt('http://localhost:8080/');
  const home = pageAt(`${extension}/index.html`);
  const pages = [dapp];
  const session = {
    send: vi.fn(async () => {
      pages.push(home);
    }),
    detach: vi.fn(),
  };
  const context = {
    pages: () => pages,
    serviceWorkers: () => [],
    waitForEvent: vi.fn().mockRejectedValue(new Error('No service worker')),
    newCDPSession: vi.fn().mockResolvedValue(session),
  } as unknown as BrowserContext;

  expect((await getWallet('coinbase', context)).page).toBe(home);
  expect(context.newCDPSession).toHaveBeenCalledWith(dapp);
  expect(session.send).toHaveBeenCalledWith('Target.createTarget', {
    url: `${extension}/index.html`,
    background: false,
  });
});
