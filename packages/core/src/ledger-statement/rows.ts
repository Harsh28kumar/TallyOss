/** Building the ordered rows of a ledger statement. */

import type { Book } from "../book/index.js";
import { ZERO, add, subtract, type Money } from "../money/index.js";
import { isWithinPeriod, type Period } from "../period/index.js";
import { isDebitSide } from "../side.js";
import type { LedgerStatementRow } from "./types.js";

/**
 * One row per entry naming the ledger, from vouchers dated within the period,
 * ordered by voucher date, then voucher id, then the entry's original position
 * in the voucher. The running balance starts from `openingBalance`.
 */
export function rowsFor(book: Book, ledgerName: string, openingBalance: Money, period?: Period): readonly LedgerStatementRow[] {
  const ordered = book.vouchers
    .filter((v) => isWithinPeriod(v.date, period))
    .slice()
    .sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  return ordered
    .flatMap((voucher) =>
      voucher.entries
        .filter((entry) => entry.ledger === ledgerName)
        .map((entry) => ({ voucher, entry })),
    )
    .reduce<readonly LedgerStatementRow[]>((rows, { voucher, entry }) => {
      const previous = rows.at(-1)?.balance ?? openingBalance;
      const isDebit = isDebitSide(entry.side);
      const row: LedgerStatementRow = {
        date: voucher.date,
        voucherId: voucher.id,
        type: voucher.type,
        narration: voucher.narration,
        debit: isDebit ? entry.amount : ZERO,
        credit: isDebit ? ZERO : entry.amount,
        balance: isDebit ? add(previous, entry.amount) : subtract(previous, entry.amount),
      };
      return [...rows, row];
    }, []);
}
