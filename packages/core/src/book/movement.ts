/** Summing a ledger's voucher movements over a chosen set of dates. */

import { ZERO, add, subtract, type Money } from "../money/index.js";
import { isDebitSide } from "../side.js";
import type { Book } from "./types.js";

/**
 * Net movement on a ledger across the vouchers whose date satisfies
 * `includeDate`: positive = net debit, negative = net credit. The opening
 * balance is NOT included; callers decide whether it belongs to their period.
 * A ledger name absent from the book simply has no movement.
 * @internal
 */
export function movementOf(book: Book, ledgerName: string, includeDate: (date: string) => boolean): Money {
  return book.vouchers
    .filter((voucher) => includeDate(voucher.date))
    .flatMap((voucher) => voucher.entries)
    .filter((entry) => entry.ledger === ledgerName)
    .reduce<Money>((net, entry) => (isDebitSide(entry.side) ? add(net, entry.amount) : subtract(net, entry.amount)), ZERO);
}
