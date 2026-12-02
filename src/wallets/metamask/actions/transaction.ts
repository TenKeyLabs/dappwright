import { Locator, Page } from 'playwright-core';
import { performPopupAction } from '../../../helpers';
import { TransactionOptions } from '../../../types';
import { errorMessage, readError } from './helpers';

export const approve = (page: Page) => async (): Promise<void> => {
  await performPopupAction(page, async (popup) => {
    await clickConfirm(popup);
  });
};

export const clickConfirm = async (popup: Page): Promise<void> => {
  await popup.getByTestId('confirm-btn').click();
};

export const reject = (page: Page) => async (): Promise<void> => {
  await performPopupAction(page, async (popup) => {
    const cancelButton = popup.getByTestId('confirm-footer-cancel-button');
    const rejectButton = popup.getByTestId('cancel-btn');

    await cancelButton.or(rejectButton).click();
  });
};

export const sign = (page: Page) => async (): Promise<void> => {
  await performPopupAction(page, async (popup) => {
    await popup.bringToFront();

    await popup.getByTestId('confirm-footer-button').click();
  });
};

const matchesRequestedValue = async (input: Locator, value?: number): Promise<boolean> => {
  if (value === undefined) return true;
  const displayed = await input.inputValue();
  // MetaMask displays decimal Gwei even when JavaScript prints the same number in scientific notation.
  return (
    displayed === String(value) ||
    displayed ===
      value.toLocaleString('en-US', {
        useGrouping: false,
        maximumSignificantDigits: 21,
      })
  );
};

const editGasFees = async (popup: Page, { gas, priority, gasLimit }: TransactionOptions): Promise<void> => {
  await popup.getByTestId('edit-gas-fee-icon').click();
  await popup.getByTestId('gas-option-advanced').click();

  const save = popup.getByTestId('gas-fee-modal-save-button');
  await save.waitFor();
  const baseFeeInput = popup.getByTestId('max-base-fee-input').getByRole('textbox');
  if (priority !== undefined) {
    // On pre-London chains, MetaMask shows type-1 requests in the EIP-1559 editor with both
    // missing fees displayed as zero. Only EIP-1559 confirmations offer the Speed row.
    const gasPriceOnly =
      (await popup.getByTestId('gas-price-input').isVisible()) ||
      ((await matchesRequestedValue(baseFeeInput, 0)) &&
        !(await popup.getByTestId('gas-fee-details-speed').isVisible()));
    if (gasPriceOnly) {
      await popup.keyboard.press('Escape');
      throw new Error('MetaMask cannot set a priority fee on a legacy transaction');
    }
  }

  const priorityFee = popup.getByTestId('priority-fee-input');
  const priorityInput = priorityFee.getByRole('textbox');
  const gasLimitInput = popup.getByTestId('gas-input').getByRole('textbox');
  // MetaMask can confirm a dApp-supplied zero tip even when its editor refuses to save zero.
  if (
    priority === 0 &&
    (await matchesRequestedValue(priorityInput, priority)) &&
    (await matchesRequestedValue(baseFeeInput, gas)) &&
    (await matchesRequestedValue(gasLimitInput, gasLimit))
  ) {
    await popup.keyboard.press('Escape');
    return;
  }

  if (gas) {
    await baseFeeInput.fill(String(gas));
  }

  if (priority !== undefined) {
    await priorityInput.fill(String(priority));
    const error = await readError(errorMessage(priorityFee));
    if (error) {
      await popup.keyboard.press('Escape');
      throw new Error(error);
    }
  }

  if (gasLimit) {
    await gasLimitInput.fill(String(gasLimit));
  }

  await save.click();
};

export const confirmTransaction =
  (page: Page) =>
  async (options?: TransactionOptions): Promise<void> => {
    await performPopupAction(page, async (popup) => {
      if (options) await editGasFees(popup, options);
      await popup.getByTestId('confirm-footer-button').click();
    });
  };
