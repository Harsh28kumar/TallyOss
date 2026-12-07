/** The shape of a balance sheet. */

import type { Money } from "../money/index.js";

/** One asset or liability ledger's balance, or the Profit & Loss A/c line. */
export interface BalanceSheetRow {
  readonly ledger: string;
  readonly group: string;
  readonly amount: Money;
}

/** The balance sheet; `balanced` is true when total assets equal total liabilities. */
export interface BalanceSheet {
  readonly assets: readonly BalanceSheetRow[];
  readonly liabilities: readonly BalanceSheetRow[];
  readonly totalAssets: Money;
  readonly totalLiabilities: Money;
  readonly balanced: boolean;
}
