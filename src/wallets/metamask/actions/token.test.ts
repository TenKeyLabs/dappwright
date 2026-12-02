import type { Page } from 'playwright-core';
import { expect, it, vi } from 'vitest';
import { getTokenBalance } from './token';

it('reads the full fractional MetaMask balance across multiple thousands separators', async () => {
  const row = {
    waitFor: vi.fn().mockResolvedValue(undefined),
    textContent: vi.fn().mockResolvedValue('1,234,567.89 ETH'),
  };
  const rows = { first: () => row, filter: () => row };
  const page = { bringToFront: vi.fn(), getByTestId: () => rows } as unknown as Page;

  expect(await getTokenBalance(page)('ETH')).toBe(1_234_567.89);
});
