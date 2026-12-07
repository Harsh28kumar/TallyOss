/** Assembling a ledger statement from a book. */

import { movementOf, unknownLedgerError, type Book } from "../book/index.js";
import { signedOpeningBalance } from "../ledger/index.js";
import { add, sum } from "../money/index.js";
import { assertValidPeriod, isBefore, type Period } from "../period/index.js";
import { rowsFor } from "./rows.js";
import type { LedgerStatement } from "./types.js";

/**
 * Builds the statement of one ledger for a period (all time when omitted).
 *
 * Accounting rule: the opening balance is the balance carried into the period,
 * i.e. the ledger's own opening balance plus every voucher dated strictly
 * before `period.from`. With no `from` it is just the ledger's opening balance.
 * Each row then moves a running signed balance (positive = debit balance,
 * negative = credit balance, as in `balanceOf`), and the closing balance is the
 * balance after the last row, or the opening balance when there are none. For
 * an unbounded period the closing balance therefore always equals `balanceOf`.
 * @throws if the period is invalid or the ledger is not in the book.
 */
export function ledgerStatement(book: Book, ledgerName: string, period?: Period): LedgerStatement {
  assertValidPeriod(period);
  const ledger = book.ledgers.get(ledgerName);
  if (ledger === undefined) throw unknownLedgerError(ledgerName);

  const from = period?.from;
  const openingBalance = add(
    signedOpeningBalance(ledger),
    movementOf(book, ledgerName, (date) => from !== undefined && isBefore(date, from)),
  );
  const rows = rowsFor(book, ledgerName, openingBalance, period);
  return {
    ledger: ledger.name,
    group: ledger.group,
    openingBalance,
    rows,
    totalDebit: sum(rows.map((r) => r.debit)),
    totalCredit: sum(rows.map((r) => r.credit)),
    closingBalance: rows.at(-1)?.balance ?? openingBalance,
  };
}
