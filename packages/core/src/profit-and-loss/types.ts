/** The shape of a profit and loss statement. */

import type { Money } from "../money/index.js";

/** One income or expense ledger's amount for the period, presented as a positive figure in its normal direction. */
export interface ProfitAndLossRow {
  readonly ledger: string;
  readonly group: string;
  readonly amount: Money;
}

/**
 * The profit and loss statement. `netProfit` is `totalIncome - totalExpense`:
 * positive is a profit, negative is a loss.
 */
export interface ProfitAndLoss {
  readonly income: readonly ProfitAndLossRow[];
  readonly expenses: readonly ProfitAndLossRow[];
  readonly totalIncome: Money;
  readonly totalExpense: Money;
  readonly netProfit: Money;
}
