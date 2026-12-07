/** Assembling the balance sheet from a book. */

import type { Book } from "../book/index.js";
import { natureOf } from "../groups/index.js";
import { sum } from "../money/index.js";
import { assertValidPeriod, type Period } from "../period/index.js";
import { profitAndLoss } from "../profit-and-loss/index.js";
import { assertValidDateIn } from "../voucher/date.js";
import { rowFor } from "./row.js";
import type { BalanceSheet, BalanceSheetRow } from "./types.js";

/** Name of the synthetic liabilities row that carries accumulated profit or loss. */
const PROFIT_AND_LOSS_LEDGER = "Profit & Loss A/c";

function byLedgerName(a: { ledger: string }, b: { ledger: string }): number {
  if (a.ledger < b.ledger) return -1;
  if (a.ledger > b.ledger) return 1;
  return 0;
}

/**
 * Builds the balance sheet as at a date (all vouchers when omitted).
 *
 * Accounting rule: only Asset and Liability ledgers get their own rows; Income
 * and Expense ledgers are folded into one "Profit & Loss A/c" row on the
 * liabilities side, equal to the net profit from the start of the books to
 * `asAt` (positive profit adds to liabilities, a loss reduces them).
 *
 * Why it ties: signed balances summed over ALL ledgers are zero whenever the
 * opening balances tie and every voucher balances. So Assets = -(Liabilities)
 * - (Income) - (Expenses), which is credit-positive Liabilities plus net
 * profit. The sheet therefore balances by construction, and, as with the trial
 * balance, `balanced === false` means the opening balances do not tie, not
 * that some voucher is wrong.
 * @throws if `asAt` is not a real YYYY-MM-DD date.
 */
export function balanceSheet(book: Book, asAt?: string): BalanceSheet {
  if (asAt !== undefined) assertValidDateIn(asAt, "asAt");
  const period: Period | undefined = asAt === undefined ? undefined : { to: asAt };
  assertValidPeriod(period);

  const ledgers = [...book.ledgers.values()];
  const assets = ledgers
    .filter((l) => natureOf(l.group) === "Asset")
    .map((l) => rowFor(book, l, false, asAt))
    .sort(byLedgerName);
  const profitRow: BalanceSheetRow = {
    ledger: PROFIT_AND_LOSS_LEDGER,
    group: "Primary",
    amount: profitAndLoss(book, period).netProfit,
  };
  const liabilities = [
    ...ledgers
      .filter((l) => natureOf(l.group) === "Liability")
      .map((l) => rowFor(book, l, true, asAt))
      .sort(byLedgerName),
    profitRow,
  ];
  const totalAssets = sum(assets.map((r) => r.amount));
  const totalLiabilities = sum(liabilities.map((r) => r.amount));
  return { assets, liabilities, totalAssets, totalLiabilities, balanced: totalAssets === totalLiabilities };
}
