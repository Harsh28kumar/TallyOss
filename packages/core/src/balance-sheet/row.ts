/** Turning one asset or liability ledger into one balance sheet row. */

import { movementOf, type Book } from "../book/index.js";
import type { Ledger } from "../ledger/index.js";
import { signedOpeningBalance } from "../ledger/index.js";
import { add, negate } from "../money/index.js";
import { isOnOrBefore } from "../period/index.js";
import type { BalanceSheetRow } from "./types.js";

/**
 * Builds the row for one ledger as at a date (all vouchers when omitted).
 *
 * Sign convention: asset rows carry the signed balance as it is, so an asset
 * with a credit balance (a bank overdraft, say) shows negative instead of being
 * silently flipped into looking like a healthy positive figure. Liability rows
 * carry the negated balance, so a normal credit balance is positive.
 */
export function rowFor(book: Book, ledger: Ledger, isLiability: boolean, asAt?: string): BalanceSheetRow {
  const signed = add(signedOpeningBalance(ledger), movementOf(book, ledger.name, (date) => isOnOrBefore(date, asAt)));
  return { ledger: ledger.name, group: ledger.group, amount: isLiability ? negate(signed) : signed };
}
