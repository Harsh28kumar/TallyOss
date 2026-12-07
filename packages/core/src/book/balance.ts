/** Computing a ledger's balance from its opening balance and posted vouchers. */

import { signedOpeningBalance } from "../ledger/index.js";
import { add, subtract, type Money } from "../money/index.js";
import { isDebitSide } from "../side.js";
import { unknownLedgerError } from "./errors.js";
import type { Book } from "./types.js";

/**
 * Signed balance of a ledger including its opening balance:
 * positive = debit balance, negative = credit balance.
 * @throws if the ledger is not in the book.
 */
export function balanceOf(book: Book, ledgerName: string): Money {
  const ledger = book.ledgers.get(ledgerName);
  if (ledger === undefined) {
    throw unknownLedgerError(ledgerName);
  }

  let balance = signedOpeningBalance(ledger);
  for (const voucher of book.vouchers) {
    for (const entry of voucher.entries) {
      if (entry.ledger !== ledgerName) continue;
      balance = isDebitSide(entry.side) ? add(balance, entry.amount) : subtract(balance, entry.amount);
    }
  }
  return balance;
}
