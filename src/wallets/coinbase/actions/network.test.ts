import { describe, expect, it, vi } from 'vitest';
import type { Page } from 'playwright-core';

import { deleteNetwork } from './network';

type Mocked = { click: ReturnType<typeof vi.fn>; waitFor?: ReturnType<typeof vi.fn>; fill?: ReturnType<typeof vi.fn> };

const setup = (removeClosesForm: boolean[], matchCount = 1): { page: Page; remove: Mocked; other: Mocked } => {
  const remove = {
    click: vi.fn().mockResolvedValue(undefined),
    waitFor: vi.fn(),
  };
  for (const closes of removeClosesForm) {
    if (closes) remove.waitFor.mockResolvedValueOnce(undefined);
    else remove.waitFor.mockRejectedValueOnce(new Error('timeout'));
  }

  const other = {
    click: vi.fn(),
    fill: vi.fn(),
    waitFor: vi.fn(),
    getByRole: vi.fn().mockReturnThis(),
    filter: vi.fn().mockReturnThis(),
    count: vi.fn().mockResolvedValue(matchCount),
    locator: vi.fn().mockReturnThis(),
    and: vi.fn().mockReturnThis(),
    getByTestId: vi.fn().mockReturnThis(),
  };
  const page = {
    getByTestId: vi.fn((id: string | RegExp) => (id === 'custom-network-delete' ? remove : other)),
    getByRole: vi.fn().mockReturnValue(other),
  } as unknown as Page;

  return { page, remove, other };
};

describe('deleteNetwork', () => {
  it('returns home without removing either of two custom networks with the same name', async () => {
    const { page, remove } = setup([], 2);

    await expect(deleteNetwork(page)('Local')).rejects.toThrow('Cannot remove "Local" because multiple networks match');

    expect(remove.click).not.toHaveBeenCalled();
    expect(page.getByTestId).toHaveBeenLastCalledWith('portfolio-navigation-link');
  });

  it('presses remove once when the form closes', async () => {
    const { page, remove, other } = setup([true]);

    await deleteNetwork(page)('Cronos Mainnet');

    expect(other.fill).toHaveBeenCalledWith('Cronos Mainnet');
    expect(remove.click).toHaveBeenCalledOnce();
    expect(remove.waitFor).toHaveBeenCalledWith({ state: 'hidden', timeout: 2000 });
    expect(page.getByTestId).toHaveBeenLastCalledWith('portfolio-navigation-link');
  });

  it('presses remove again when a press lands while the form is still sliding in', async () => {
    const { page, remove } = setup([false, true]);

    await deleteNetwork(page)('Cronos Mainnet');

    expect(remove.click).toHaveBeenCalledTimes(2);
    expect(page.getByTestId).toHaveBeenLastCalledWith('portfolio-navigation-link');
  });

  it('gives up after three presses that do not close the form', async () => {
    const { page, remove } = setup([false, false, false]);

    await expect(deleteNetwork(page)('Cronos Mainnet')).rejects.toThrow(
      'Coinbase did not remove the network "Cronos Mainnet"',
    );
    expect(remove.click).toHaveBeenCalledTimes(3);
    expect(page.getByTestId).not.toHaveBeenCalledWith('portfolio-navigation-link');
  });
});
