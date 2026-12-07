/** Assembling the day book from a book. */

import type { Book } from "../book/index.js";
import { sum } from "../money/index.js";
import { assertValidPeriod, isWithinPeriod, type Period } from "../period/index.js";
import { totalDebits } from "../voucher/index.js";
import type { DayBook, DayBookRow } from "./types.js";

function byDateThenId(a: DayBookRow, b: DayBookRow): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.id < b.id) return -1;
  if (a.id > b.id) return 1;
  return 0;
}

/**
 * Lists the vouchers dated within the period (inclusive; all when omitted),
 * oldest first, with ties on a date broken by voucher id so the order is
 * deterministic.
 *
 * Accounting rule: each row's amount is the voucher's total debits. A posted
 * voucher always balances, so debits equal credits and either side is the
 * voucher's value; debits are used by convention.
 * @throws if the period is invalid.
 */
export function dayBook(book: Book, period?: Period): DayBook {
  assertValidPeriod(period);
  const rows = book.vouchers
    .filter((v) => isWithinPeriod(v.date, period))
    .map((v) => ({ id: v.id, date: v.date, type: v.type, narration: v.narration, amount: totalDebits(v) }))
    .sort(byDateThenId);
  return { rows, total: sum(rows.map((r) => r.amount)), count: rows.length };
}
