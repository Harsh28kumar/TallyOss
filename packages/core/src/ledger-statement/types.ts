/** The shape of a ledger statement. */

import type { Money } from "../money/index.js";
import type { VoucherType } from "../voucher/index.js";

/** One entry on the ledger; the unused column is ZERO and `balance` is the running signed balance after it. */
export interface LedgerStatementRow {
  readonly date: string;
  readonly voucherId: string;
  readonly type: VoucherType;
  readonly narration: string;
  readonly debit: Money;
  readonly credit: Money;
  readonly balance: Money;
}

/**
 * One ledger's account for a period. Balances are signed: positive is a debit
 * balance and negative a credit balance, consistent with `balanceOf`.
 */
export interface LedgerStatement {
  readonly ledger: string;
  readonly group: string;
  readonly openingBalance: Money;
  readonly rows: readonly LedgerStatementRow[];
  readonly totalDebit: Money;
  readonly totalCredit: Money;
  readonly closingBalance: Money;
}
