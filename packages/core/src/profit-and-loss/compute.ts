/** Assembling the profit and loss statement from a book. */

import type { Book } from "../book/index.js";
import { natureOf } from "../groups/index.js";
import type { Ledger } from "../ledger/index.js";
import { negate, subtract, sum } from "../money/index.js";
import { assertValidPeriod, type Period } from "../period/index.js";
import { signedResult } from "./row.js";
import type { ProfitAndLoss, ProfitAndLossRow } from "./types.js";

function byLedgerName(a: { ledger: string }, b: { ledger: string }): number {
  if (a.ledger < b.ledger) return -1;
  if (a.ledger > b.ledger) return 1;
  return 0;
}

function rowsFor(book: Book, ledgers: readonly Ledger[], period: Period | undefined, isIncome: boolean): readonly ProfitAndLossRow[] {
  return ledgers
    .map((ledger) => {
      const signed = signedResult(book, ledger, period);
      return { ledger: ledger.name, group: ledger.group, amount: isIncome ? negate(signed) : signed };
    })
    .sort(byLedgerName);
}

/**
 * Builds the profit and loss statement for a period (all time when omitted).
 *
 * Accounting rule: only Income and Expense ledgers take part, and every one is
 * listed even when its amount is zero, as the trial balance lists every ledger.
 * Expense rows carry the debit-positive amount; income rows carry its negation,
 * so a normal credit balance reads as a positive figure. Net profit is total
 * income less total expense: positive is a profit, negative a loss. The period
 * bounds are inclusive; see {@link signedResult} for the opening balance rule.
 * @throws if the period is invalid.
 */
export function profitAndLoss(book: Book, period?: Period): ProfitAndLoss {
  assertValidPeriod(period);
  const all = [...book.ledgers.values()];
  const income = rowsFor(book, all.filter((l) => natureOf(l.group) === "Income"), period, true);
  const expenses = rowsFor(book, all.filter((l) => natureOf(l.group) === "Expense"), period, false);
  const totalIncome = sum(income.map((r) => r.amount));
  const totalExpense = sum(expenses.map((r) => r.amount));
  return { income, expenses, totalIncome, totalExpense, netProfit: subtract(totalIncome, totalExpense) };
}
