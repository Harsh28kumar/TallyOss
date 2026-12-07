/** Turning one income or expense ledger into one profit and loss row. */

import { movementOf, type Book } from "../book/index.js";
import type { Ledger } from "../ledger/index.js";
import { signedOpeningBalance } from "../ledger/index.js";
import { ZERO, add, type Money } from "../money/index.js";
import { isWithinPeriod, type Period } from "../period/index.js";

/**
 * The ledger's signed (debit-positive) result for the period.
 *
 * Accounting rule for the opening balance: it is included if and only if the
 * period has no explicit `from`. A period that starts at inception includes
 * everything the ledger has ever carried, opening balance included. A period
 * with an explicit start excludes it, because an opening balance represents
 * activity from an earlier period.
 *
 * Assumption worth revisiting: a business migrated mid-year may carry
 * year-to-date revenue and expenses in the opening balances of its income and
 * expense ledgers. Such figures do belong to the current year, and a period
 * starting at the beginning of that year would wrongly leave them out here.
 */
export function signedResult(book: Book, ledger: Ledger, period?: Period): Money {
  const opening = period?.from === undefined ? signedOpeningBalance(ledger) : ZERO;
  return add(opening, movementOf(book, ledger.name, (date) => isWithinPeriod(date, period)));
}
